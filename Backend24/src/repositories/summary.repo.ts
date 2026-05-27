import { pool } from "../config/db";

export interface SummaryRow {
  summary_id: number;
  document_id: number;
  chunk_id: number | null;
  summary_text: string;
  keywords: string[] | null;
  summary_type: string;
  start_time_offset: number | null;
  end_time_offset: number | null;
  created_at: Date;
}

export interface CreateSummaryInput {
  documentId: number;
  chunkId?: number | null;
  summaryText: string;
  keywords?: string[] | null;
  summaryType: "overall" | "section";
  startTimeOffset?: number | null;
  endTimeOffset?: number | null;
}

export interface UpdateSummaryPatch {
  summaryText?: string;
  keywords?: string[] | null;
}

function normalizeKeywords(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return [];
}

function rowToApi(row: SummaryRow) {
  return {
    summaryId: row.summary_id,
    documentId: row.document_id,
    chunkId: row.chunk_id,
    summaryText: row.summary_text,
    summaryType: row.summary_type,
    keywords: normalizeKeywords(row.keywords),
    createdAt: row.created_at,
    startTimeOffset: row.start_time_offset ?? undefined,
    endTimeOffset: row.end_time_offset ?? undefined,
  };
}

export async function createSummary(input: CreateSummaryInput): Promise<number> {
  const client = await pool.connect();

  try {
    const result = await client.query(
      `INSERT INTO summaries (
        document_id,
        chunk_id,
        summary_text,
        keywords,
        summary_type,
        start_time_offset,
        end_time_offset
      )
      VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7)
      RETURNING summary_id`,
      [
        input.documentId,
        input.chunkId ?? null,
        input.summaryText,
        JSON.stringify(input.keywords ?? []),
        input.summaryType,
        input.startTimeOffset ?? null,
        input.endTimeOffset ?? null,
      ]
    );

    return result.rows[0].summary_id;
  } finally {
    client.release();
  }
}

export async function listSummariesByDocument(
  documentId: number,
  type?: "overall" | "section"
): Promise<SummaryRow[]> {
  const client = await pool.connect();

  try {
    if (type) {
      const result = await client.query(
        `SELECT
          summary_id,
          document_id,
          chunk_id,
          summary_text,
          keywords,
          summary_type,
          start_time_offset,
          end_time_offset,
          created_at
        FROM summaries
        WHERE document_id = $1
          AND summary_type = $2
        ORDER BY
          CASE WHEN chunk_id IS NULL THEN 0 ELSE 1 END,
          chunk_id ASC,
          created_at ASC`,
        [documentId, type]
      );

      return result.rows;
    }

    const result = await client.query(
      `SELECT
        summary_id,
        document_id,
        chunk_id,
        summary_text,
        keywords,
        summary_type,
        start_time_offset,
        end_time_offset,
        created_at
      FROM summaries
      WHERE document_id = $1
      ORDER BY
        CASE WHEN summary_type = 'overall' THEN 0 ELSE 1 END,
        chunk_id ASC,
        created_at ASC`,
      [documentId]
    );

    return result.rows;
  } finally {
    client.release();
  }
}

export async function updateSummary(
  summaryId: number,
  patch: UpdateSummaryPatch
): Promise<SummaryRow | null> {
  const client = await pool.connect();

  try {
    const updates: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (patch.summaryText !== undefined) {
      updates.push(`summary_text = $${i}`);
      values.push(patch.summaryText);
      i++;
    }

    if (patch.keywords !== undefined) {
      updates.push(`keywords = $${i}::jsonb`);
      values.push(JSON.stringify(patch.keywords));
      i++;
    }

    if (updates.length === 0) {
      return null;
    }

    values.push(summaryId);

    const result = await client.query(
      `UPDATE summaries
       SET ${updates.join(", ")}
       WHERE summary_id = $${i}
       RETURNING
         summary_id,
         document_id,
         chunk_id,
         summary_text,
         keywords,
         summary_type,
         start_time_offset,
         end_time_offset,
         created_at`,
      values
    );

    return result.rows[0] || null;
  } finally {
    client.release();
  }
}

export async function deleteSummary(summaryId: number): Promise<boolean> {
  const client = await pool.connect();

  try {
    const result = await client.query(
      `DELETE FROM summaries
       WHERE summary_id = $1`,
      [summaryId]
    );

    return (result.rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

export async function deleteSummariesByDocumentId(
  documentId: number
): Promise<void> {
  await pool.query(
    `DELETE FROM summaries
     WHERE document_id = $1`,
    [documentId]
  );
}

export async function findSummaryByIdWithOwnership(
  summaryId: number,
  userId: number
): Promise<SummaryRow | null> {
  const client = await pool.connect();

  try {
    const result = await client.query(
      `SELECT
        s.summary_id,
        s.document_id,
        s.chunk_id,
        s.summary_text,
        s.keywords,
        s.summary_type,
        s.start_time_offset,
        s.end_time_offset,
        s.created_at
      FROM summaries s
      INNER JOIN documents d
        ON d.document_id = s.document_id
      WHERE s.summary_id = $1
        AND d.user_id = $2`,
      [summaryId, userId]
    );

    return result.rows[0] || null;
  } finally {
    client.release();
  }
}

export async function findChunkByIdAndDocumentId(
  chunkId: number,
  documentId: number
): Promise<{ chunk_id: number; document_id: number } | null> {
  const result = await pool.query<{ chunk_id: number; document_id: number }>(
    `SELECT
      chunk_id,
      document_id
    FROM document_chunks
    WHERE chunk_id = $1
      AND document_id = $2
    LIMIT 1`,
    [chunkId, documentId]
  );

  return result.rows[0] || null;
}

export { rowToApi };
