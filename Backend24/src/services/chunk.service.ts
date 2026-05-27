import { AppError } from "../utils/errors";
import { findDocumentById } from "../repositories/documents.repo";
import {
  bulkInsertChunks,
  deleteChunksByDocumentId,
  findChunkById,
  listChunksByDocumentId,
  rowToApi,
  type ChunkApi,
  type CreateChunkInput,
} from "../repositories/chunk.repo";
import { pool } from "../config/db";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isNullableInteger(value: unknown): value is number | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "number" && Number.isInteger(value))
  );
}

function normalizeNullableInteger(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === "") {
    return value === "" ? null : value;
  }

  if (typeof value === "number" && Number.isInteger(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

function normalizeChunkInput(chunk: any): CreateChunkInput {
  const rawContent = chunk.content;

  if (typeof rawContent !== "string" || rawContent.trim().length === 0) {
    throw new AppError(400, "INVALID_CHUNK_CONTENT", "Each chunk.content is required");
  }

  const rawChunkOrder = chunk.chunkOrder ?? chunk.chunk_order;
  const chunkOrder =
    typeof rawChunkOrder === "number"
      ? rawChunkOrder
      : parseInt(String(rawChunkOrder), 10);

  if (!isPositiveInteger(chunkOrder)) {
    throw new AppError(
      400,
      "INVALID_CHUNK_ORDER",
      "Each chunk_order must be a positive integer"
    );
  }

  const pageNumber = normalizeNullableInteger(chunk.pageNumber ?? chunk.page_number);
  const startTimeOffset = normalizeNullableInteger(
    chunk.startTimeOffset ?? chunk.start_time_offset
  );
  const endTimeOffset = normalizeNullableInteger(
    chunk.endTimeOffset ?? chunk.end_time_offset
  );
  const startCharOffset = normalizeNullableInteger(
    chunk.startCharOffset ?? chunk.start_char_offset
  );
  const endCharOffset = normalizeNullableInteger(
    chunk.endCharOffset ?? chunk.end_char_offset
  );

  if (!isNullableInteger(pageNumber)) {
    throw new AppError(400, "INVALID_PAGE_NUMBER", "page_number must be an integer or null");
  }

  if (!isNullableInteger(startTimeOffset)) {
    throw new AppError(
      400,
      "INVALID_START_TIME_OFFSET",
      "start_time_offset must be an integer or null"
    );
  }

  if (!isNullableInteger(endTimeOffset)) {
    throw new AppError(
      400,
      "INVALID_END_TIME_OFFSET",
      "end_time_offset must be an integer or null"
    );
  }

  if (!isNullableInteger(startCharOffset)) {
    throw new AppError(
      400,
      "INVALID_START_CHAR_OFFSET",
      "start_char_offset must be an integer or null"
    );
  }

  if (!isNullableInteger(endCharOffset)) {
    throw new AppError(
      400,
      "INVALID_END_CHAR_OFFSET",
      "end_char_offset must be an integer or null"
    );
  }

  return {
    content: rawContent.trim(),
    chunkOrder,
    pageNumber,
    startTimeOffset,
    endTimeOffset,
    startCharOffset,
    endCharOffset,
  };
}

function assertUniqueChunkOrder(chunks: CreateChunkInput[]): void {
  const seen = new Set<number>();

  for (const chunk of chunks) {
    if (seen.has(chunk.chunkOrder)) {
      throw new AppError(
        400,
        "DUPLICATE_CHUNK_ORDER_IN_REQUEST",
        "Duplicate chunk_order values are not allowed in chunks"
      );
    }

    seen.add(chunk.chunkOrder);
  }
}

function mapUniqueConstraintError(err: unknown): never {
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "23505" &&
    "constraint" in err &&
    (err as { constraint?: unknown }).constraint === "unique_chunk_order_per_doc"
  ) {
    throw new AppError(
      409,
      "DUPLICATE_CHUNK_ORDER",
      "chunk_order already exists for this document"
    );
  }

  throw err;
}

export async function createChunksBulkService(
  userId: number,
  input: {
    documentId: number;
    chunks: Array<{
      content: unknown;
      chunkOrder?: unknown;
      chunk_order?: unknown;
      pageNumber?: unknown;
      page_number?: unknown;
      startTimeOffset?: unknown;
      start_time_offset?: unknown;
      endTimeOffset?: unknown;
      end_time_offset?: unknown;
      startCharOffset?: unknown;
      start_char_offset?: unknown;
      endCharOffset?: unknown;
      end_char_offset?: unknown;
    }>;
  }
): Promise<{ documentId: number; count: number; chunks: ChunkApi[] }> {
  if (!isPositiveInteger(input.documentId)) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "document_id is required");
  }

  if (!Array.isArray(input.chunks) || input.chunks.length === 0) {
    throw new AppError(400, "INVALID_CHUNKS", "chunks must be a non-empty array");
  }

  const document = await findDocumentById(input.documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const normalizedChunks = input.chunks.map(normalizeChunkInput);
  assertUniqueChunkOrder(normalizedChunks);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await deleteChunksByDocumentId(input.documentId, client);

    const inserted = await bulkInsertChunks(input.documentId, normalizedChunks, client);

    await client.query("COMMIT");

    return {
      documentId: input.documentId,
      count: inserted.length,
      chunks: inserted.map(rowToApi),
    };
  } catch (err) {
    await client.query("ROLLBACK");
    mapUniqueConstraintError(err);
  } finally {
    client.release();
  }
}

export async function listChunksByDocumentService(
  userId: number,
  documentId: number
): Promise<{ documentId: number; count: number; chunks: ChunkApi[] }> {
  if (!isPositiveInteger(documentId)) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const rows = await listChunksByDocumentId(documentId);

  return {
    documentId,
    count: rows.length,
    chunks: rows.map(rowToApi),
  };
}

export async function getChunkByIdService(
  userId: number,
  chunkId: number
): Promise<ChunkApi> {
  if (!isPositiveInteger(chunkId)) {
    throw new AppError(400, "INVALID_CHUNK_ID", "Invalid chunk ID");
  }

  const row = await findChunkById(chunkId);

  if (!row) {
    throw new AppError(404, "CHUNK_NOT_FOUND", "Chunk not found");
  }

  const document = await findDocumentById(row.document_id, userId);

  if (!document) {
    throw new AppError(404, "CHUNK_NOT_FOUND", "Chunk not found");
  }

  return rowToApi(row);
}