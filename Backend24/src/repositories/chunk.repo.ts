import { PoolClient } from "pg";
import { pool } from "../config/db";

export interface ChunkRow {
  chunk_id: number;
  document_id: number;
  content: string;
  chunk_order: number;
  start_time_offset: number | null;
  end_time_offset: number | null;
  page_number: number | null;
  char_count: number | null;
  created_at: Date;
  start_char_offset: number | null;
  end_char_offset: number | null;
}

export interface ChunkApi {
  chunkId: number;
  documentId: number;
  content: string;
  chunkOrder: number;
  startTimeOffset: number | null;
  endTimeOffset: number | null;
  pageNumber: number | null;
  charCount: number | null;
  createdAt: Date;
  startCharOffset: number | null;
  endCharOffset: number | null;
}

export interface CreateChunkInput {
  content: string;
  chunkOrder: number;
  pageNumber?: number | null;
  startTimeOffset?: number | null;
  endTimeOffset?: number | null;
  startCharOffset?: number | null;
  endCharOffset?: number | null;
}

function getRunner(client?: PoolClient): PoolClient | typeof pool {
  return client ?? pool;
}

export function rowToApi(row: ChunkRow): ChunkApi {
  return {
    chunkId: row.chunk_id,
    documentId: row.document_id,
    content: row.content,
    chunkOrder: row.chunk_order,
    startTimeOffset: row.start_time_offset,
    endTimeOffset: row.end_time_offset,
    pageNumber: row.page_number,
    charCount: row.char_count,
    createdAt: row.created_at,
    startCharOffset: row.start_char_offset,
    endCharOffset: row.end_char_offset,
  };
}

export async function deleteChunksByDocumentId(
  documentId: number,
  client?: PoolClient
): Promise<void> {
  const runner = getRunner(client);

  await runner.query(
    `DELETE FROM document_chunks
     WHERE document_id = $1`,
    [documentId]
  );
}

export async function bulkInsertChunks(
  documentId: number,
  chunks: CreateChunkInput[],
  client?: PoolClient
): Promise<ChunkRow[]> {
  if (chunks.length === 0) {
    return [];
  }

  const runner = getRunner(client);
  const values: unknown[] = [];

  const valueClauses = chunks.map((chunk, index) => {
    const base = index * 9;

    values.push(
      documentId,
      chunk.content,
      chunk.chunkOrder,
      chunk.startTimeOffset ?? null,
      chunk.endTimeOffset ?? null,
      chunk.pageNumber ?? null,
      chunk.content.length,
      chunk.startCharOffset ?? null,
      chunk.endCharOffset ?? null
    );

    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9})`;
  });

  const result = await runner.query<ChunkRow>(
    `INSERT INTO document_chunks (
      document_id,
      content,
      chunk_order,
      start_time_offset,
      end_time_offset,
      page_number,
      char_count,
      start_char_offset,
      end_char_offset
    ) VALUES ${valueClauses.join(", ")}
    RETURNING *`,
    values
  );

  return result.rows;
}

export async function listChunksByDocumentId(
  documentId: number
): Promise<ChunkRow[]> {
  const result = await pool.query<ChunkRow>(
    `SELECT *
     FROM document_chunks
     WHERE document_id = $1
     ORDER BY chunk_order ASC`,
    [documentId]
  );

  return result.rows;
}

export async function findChunkById(chunkId: number): Promise<ChunkRow | null> {
  const result = await pool.query<ChunkRow>(
    `SELECT *
     FROM document_chunks
     WHERE chunk_id = $1`,
    [chunkId]
  );

  return result.rows[0] ?? null;
}