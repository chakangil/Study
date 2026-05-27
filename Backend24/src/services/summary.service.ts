import { AppError } from "../utils/errors";
import { findDocumentById } from "../repositories/documents.repo";
import {
  createSummary,
  listSummariesByDocument,
  updateSummary,
  deleteSummary,
  findSummaryByIdWithOwnership,
  findChunkByIdAndDocumentId,
  CreateSummaryInput,
  UpdateSummaryPatch,
  rowToApi,
} from "../repositories/summary.repo";

const SUMMARY_TYPES = ["overall", "section"] as const;

type SummaryType = (typeof SUMMARY_TYPES)[number];

export async function createSummaryService(
  userId: number,
  input: {
    documentId: number;
    chunkId?: number;
    summaryText: string;
    keywords?: string[];
    summaryType?: SummaryType;
    startTimeOffset?: number;
    endTimeOffset?: number;
  }
): Promise<number> {
  if (!Number.isInteger(input.documentId) || input.documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  if (
    typeof input.summaryText !== "string" ||
    input.summaryText.trim().length === 0
  ) {
    throw new AppError(400, "SUMMARY_TEXT_REQUIRED", "summaryText is required");
  }

  const summaryType = input.summaryType ?? "overall";

  if (!SUMMARY_TYPES.includes(summaryType)) {
    throw new AppError(
      400,
      "INVALID_SUMMARY_TYPE",
      "summaryType must be 'overall' or 'section'"
    );
  }

  if (
    input.keywords !== undefined &&
    (!Array.isArray(input.keywords) ||
      !input.keywords.every((keyword) => typeof keyword === "string"))
  ) {
    throw new AppError(
      400,
      "INVALID_KEYWORDS",
      "keywords must be an array of strings"
    );
  }

  const document = await findDocumentById(input.documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  let chunkId: number | null = null;

  if (summaryType === "section") {
    if (!Number.isInteger(input.chunkId) || Number(input.chunkId) <= 0) {
      throw new AppError(
        400,
        "CHUNK_ID_REQUIRED",
        "chunk_id is required when summaryType is 'section'"
      );
    }

    const chunk = await findChunkByIdAndDocumentId(
      Number(input.chunkId),
      input.documentId
    );

    if (!chunk) {
      throw new AppError(
        404,
        "CHUNK_NOT_FOUND",
        "Chunk not found in this document"
      );
    }

    chunkId = Number(input.chunkId);
  }

  if (summaryType === "overall" && input.chunkId !== undefined) {
    throw new AppError(
      400,
      "OVERALL_SUMMARY_CANNOT_HAVE_CHUNK",
      "overall summary cannot have chunk_id"
    );
  }

  if (input.startTimeOffset !== undefined) {
    if (!Number.isInteger(input.startTimeOffset) || input.startTimeOffset < 0) {
      throw new AppError(
        400,
        "INVALID_START_TIME_OFFSET",
        "startTimeOffset must be a non-negative integer"
      );
    }
  }

  if (input.endTimeOffset !== undefined) {
    if (!Number.isInteger(input.endTimeOffset) || input.endTimeOffset < 0) {
      throw new AppError(
        400,
        "INVALID_END_TIME_OFFSET",
        "endTimeOffset must be a non-negative integer"
      );
    }
  }

  if (
    input.startTimeOffset !== undefined &&
    input.endTimeOffset !== undefined &&
    input.endTimeOffset < input.startTimeOffset
  ) {
    throw new AppError(
      400,
      "INVALID_OFFSET_RANGE",
      "endTimeOffset must be greater than or equal to startTimeOffset"
    );
  }

  const createInput: CreateSummaryInput = {
    documentId: input.documentId,
    chunkId,
    summaryText: input.summaryText.trim(),
    keywords: Array.isArray(input.keywords) ? input.keywords : null,
    summaryType,
    startTimeOffset: input.startTimeOffset ?? null,
    endTimeOffset: input.endTimeOffset ?? null,
  };

  return createSummary(createInput);
}

export async function listSummariesByDocumentService(
  documentId: number,
  userId: number,
  type?: SummaryType
): Promise<{ documentId: number; summaries: ReturnType<typeof rowToApi>[] }> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  if (type !== undefined && !SUMMARY_TYPES.includes(type)) {
    throw new AppError(
      400,
      "INVALID_SUMMARY_TYPE",
      "type must be 'overall' or 'section'"
    );
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const rows = await listSummariesByDocument(documentId, type);

  return {
    documentId,
    summaries: rows.map(rowToApi),
  };
}

export async function getSummaryService(
  summaryId: number,
  userId: number
): Promise<ReturnType<typeof rowToApi>> {
  if (!Number.isInteger(summaryId) || summaryId <= 0) {
    throw new AppError(400, "INVALID_SUMMARY_ID", "Invalid summary ID");
  }

  const summary = await findSummaryByIdWithOwnership(summaryId, userId);

  if (!summary) {
    throw new AppError(404, "SUMMARY_NOT_FOUND", "Summary not found");
  }

  return rowToApi(summary);
}

export async function updateSummaryService(
  summaryId: number,
  userId: number,
  patch: UpdateSummaryPatch
): Promise<{ summaryId: number }> {
  if (!Number.isInteger(summaryId) || summaryId <= 0) {
    throw new AppError(400, "INVALID_SUMMARY_ID", "Invalid summary ID");
  }

  const existing = await findSummaryByIdWithOwnership(summaryId, userId);

  if (!existing) {
    throw new AppError(404, "SUMMARY_NOT_FOUND", "Summary not found");
  }

  if (patch.summaryText !== undefined) {
    if (
      typeof patch.summaryText !== "string" ||
      patch.summaryText.trim().length === 0
    ) {
      throw new AppError(
        400,
        "INVALID_SUMMARY_TEXT",
        "summaryText must be non-empty"
      );
    }
  }

  if (
    patch.keywords !== undefined &&
    (!Array.isArray(patch.keywords) ||
      !patch.keywords.every((keyword) => typeof keyword === "string"))
  ) {
    throw new AppError(
      400,
      "INVALID_KEYWORDS",
      "keywords must be an array of strings"
    );
  }

  const updated = await updateSummary(summaryId, {
    ...(patch.summaryText !== undefined && {
      summaryText: patch.summaryText.trim(),
    }),
    ...(patch.keywords !== undefined && {
      keywords: patch.keywords,
    }),
  });

  if (!updated) {
    throw new AppError(400, "NO_UPDATES", "No valid fields to update");
  }

  return { summaryId };
}

export async function deleteSummaryService(
  summaryId: number,
  userId: number
): Promise<number> {
  if (!Number.isInteger(summaryId) || summaryId <= 0) {
    throw new AppError(400, "INVALID_SUMMARY_ID", "Invalid summary ID");
  }

  const existing = await findSummaryByIdWithOwnership(summaryId, userId);

  if (!existing) {
    throw new AppError(404, "SUMMARY_NOT_FOUND", "Summary not found");
  }

  const deleted = await deleteSummary(summaryId);

  if (!deleted) {
    throw new AppError(500, "DELETE_FAILED", "Failed to delete summary");
  }

  return summaryId;
}
