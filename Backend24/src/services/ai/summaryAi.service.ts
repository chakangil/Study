import { AppError } from "../../utils/errors";
import { findDocumentById, updateDocumentStatus } from "../../repositories/documents.repo";
import { listChunksByDocumentId, ChunkRow } from "../../repositories/chunk.repo";
import {
  createSummary,
  deleteSummariesByDocumentId,
} from "../../repositories/summary.repo";

interface AiSummaryResponse {
  summaryText?: unknown;
  summary_text?: unknown;
  keywords?: unknown;
}

interface SectionSummaryResult {
  chunkId: number;
  summaryText: string;
  keywords: string[];
  startTimeOffset: number | null;
  endTimeOffset: number | null;
}

export interface GenerateSummariesWithAIResult {
  documentId: number;
  overallSummaryId: number;
  sectionSummaryIds: number[];
  sectionCount: number;
}

const DEFAULT_TIMEOUT_MS = 20_000;

function toSafeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeKeywords(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 10);
}

function buildFallbackSectionSummary(chunk: ChunkRow): SectionSummaryResult {
  const content = chunk.content.replace(/\s+/g, " ").trim();
  const preview = content.length > 250 ? `${content.slice(0, 250)}...` : content;

  return {
    chunkId: chunk.chunk_id,
    summaryText: `이 구간은 다음 내용을 중심으로 구성됩니다: ${preview}`,
    keywords: extractFallbackKeywords(content),
    startTimeOffset: chunk.start_time_offset,
    endTimeOffset: chunk.end_time_offset,
  };
}

function buildFallbackOverallSummary(
  documentId: number,
  sections: SectionSummaryResult[]
): { summaryText: string; keywords: string[] } {
  const summaryText = sections
    .map((section, index) => `${index + 1}. ${section.summaryText}`)
    .join("\n");

  const keywords = Array.from(
    new Set(sections.flatMap((section) => section.keywords))
  ).slice(0, 10);

  return {
    summaryText:
      summaryText.trim().length > 0
        ? `문서 ${documentId}의 전체 요약입니다.\n${summaryText}`
        : `문서 ${documentId}의 전체 요약을 생성할 내용이 부족합니다.`,
    keywords,
  };
}

function extractFallbackKeywords(text: string): string[] {
  const tokens = text
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);

  return Array.from(new Set(tokens)).slice(0, 5);
}

function buildSectionPrompt(chunk: ChunkRow): string {
  return [
    "너는 AI Study Indexer의 학습자료 요약 엔진이다.",
    "아래 document chunk 하나만 기준으로 section summary를 생성하라.",
    "",
    "반드시 JSON만 반환하라.",
    "마크다운 코드블록은 사용하지 마라.",
    "",
    "반환 형식:",
    '{ "summary_text": "구간 핵심 요약", "keywords": ["키워드1", "키워드2", "키워드3"] }',
    "",
    `chunk_id: ${chunk.chunk_id}`,
    `chunk_order: ${chunk.chunk_order}`,
    `page_number: ${chunk.page_number ?? "unknown"}`,
    "",
    "chunk_content:",
    chunk.content,
  ].join("\n");
}

function buildOverallPrompt(
  documentId: number,
  sections: SectionSummaryResult[]
): string {
  const sectionText = sections
    .map((section, index) => {
      return [
        `[section ${index + 1}]`,
        `chunk_id: ${section.chunkId}`,
        `summary: ${section.summaryText}`,
        `keywords: ${section.keywords.join(", ")}`,
      ].join("\n");
    })
    .join("\n\n");

  return [
    "너는 AI Study Indexer의 전체 문서 요약 엔진이다.",
    "아래 section summaries를 종합해서 document 전체 overall summary를 생성하라.",
    "",
    "반드시 JSON만 반환하라.",
    "마크다운 코드블록은 사용하지 마라.",
    "",
    "반환 형식:",
    '{ "summary_text": "문서 전체 핵심 요약", "keywords": ["키워드1", "키워드2", "키워드3"] }',
    "",
    `document_id: ${documentId}`,
    "",
    "section_summaries:",
    sectionText,
  ].join("\n");
}

function parseAiSummaryResponse(
  raw: AiSummaryResponse | null,
  fallbackText: string,
  fallbackKeywords: string[]
): { summaryText: string; keywords: string[] } {
  if (!raw || typeof raw !== "object") {
    return {
      summaryText: fallbackText,
      keywords: fallbackKeywords,
    };
  }

  const summaryText =
    toSafeText(raw.summaryText) || toSafeText(raw.summary_text) || fallbackText;

  const keywords = normalizeKeywords(raw.keywords);

  return {
    summaryText,
    keywords: keywords.length > 0 ? keywords : fallbackKeywords,
  };
}

async function postJsonWithTimeout<TResponse>(
  url: string,
  body: unknown,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<TResponse | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as TResponse;
  } catch (_error) {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function requestSectionSummaryFromAI(
  documentId: number,
  chunk: ChunkRow
): Promise<SectionSummaryResult> {
  const fallback = buildFallbackSectionSummary(chunk);
  const aiUrl = process.env.AI_SUMMARY_URL?.trim();

  if (!aiUrl) {
    return fallback;
  }

  const raw = await postJsonWithTimeout<AiSummaryResponse>(aiUrl, {
    type: "section",
    documentId,
    document_id: documentId,
    chunkId: chunk.chunk_id,
    chunk_id: chunk.chunk_id,
    chunkOrder: chunk.chunk_order,
    chunk_order: chunk.chunk_order,
    content: chunk.content,
    prompt: buildSectionPrompt(chunk),
  });

  const parsed = parseAiSummaryResponse(
    raw,
    fallback.summaryText,
    fallback.keywords
  );

  return {
    chunkId: chunk.chunk_id,
    summaryText: parsed.summaryText,
    keywords: parsed.keywords,
    startTimeOffset: chunk.start_time_offset,
    endTimeOffset: chunk.end_time_offset,
  };
}

async function requestOverallSummaryFromAI(
  documentId: number,
  sections: SectionSummaryResult[]
): Promise<{ summaryText: string; keywords: string[] }> {
  const fallback = buildFallbackOverallSummary(documentId, sections);
  const aiUrl = process.env.AI_SUMMARY_URL?.trim();

  if (!aiUrl) {
    return fallback;
  }

  const raw = await postJsonWithTimeout<AiSummaryResponse>(aiUrl, {
    type: "overall",
    documentId,
    document_id: documentId,
    sections,
    prompt: buildOverallPrompt(documentId, sections),
  });

  return parseAiSummaryResponse(raw, fallback.summaryText, fallback.keywords);
}

export async function generateSummariesWithAIService(
  userId: number,
  documentId: number
): Promise<GenerateSummariesWithAIResult> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const chunks = await listChunksByDocumentId(documentId);

  if (chunks.length === 0) {
    throw new AppError(
      400,
      "CHUNKS_NOT_FOUND",
      "No chunks found for this document"
    );
  }

  try {
    await updateDocumentStatus(documentId, userId, {
      processingStatus: "processing",
    });

    const sectionResults: SectionSummaryResult[] = [];

    for (const chunk of chunks) {
      const sectionSummary = await requestSectionSummaryFromAI(
        documentId,
        chunk
      );

      sectionResults.push(sectionSummary);
    }

    const overallSummary = await requestOverallSummaryFromAI(
      documentId,
      sectionResults
    );

    await deleteSummariesByDocumentId(documentId);

    const sectionSummaryIds: number[] = [];

    for (const section of sectionResults) {
      const summaryId = await createSummary({
        documentId,
        chunkId: section.chunkId,
        summaryText: section.summaryText,
        keywords: section.keywords,
        summaryType: "section",
        startTimeOffset: section.startTimeOffset,
        endTimeOffset: section.endTimeOffset,
      });

      sectionSummaryIds.push(summaryId);
    }

    const overallSummaryId = await createSummary({
      documentId,
      chunkId: null,
      summaryText: overallSummary.summaryText,
      keywords: overallSummary.keywords,
      summaryType: "overall",
      startTimeOffset: null,
      endTimeOffset: null,
    });

    await updateDocumentStatus(documentId, userId, {
      processingStatus: "completed",
    });

    return {
      documentId,
      overallSummaryId,
      sectionSummaryIds,
      sectionCount: sectionSummaryIds.length,
    };
  } catch (error) {
    await updateDocumentStatus(documentId, userId, {
      processingStatus: "failed",
    });

    throw error;
  }
}
