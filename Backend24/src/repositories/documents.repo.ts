import { pool } from "../config/db";

export interface DocumentRow {
  document_id: number;
  user_id: number;
  subject_id: number | null;
  title: string;
  original_filename: string;
  stored_filename: string;
  file_path: string;
  file_type: string;
  mime_type: string | null;
  file_size: number | null;
  processing_status: string;
  created_at: Date;
  processed_at: Date | null;
  duration: number | null;
  thumbnail_path: string | null;
  document_type: string | null;
}

export interface CreateDocumentParams {
  userId: number;
  subjectId: number | null;
  title: string;
  originalFilename: string;
  storedFilename: string;
  filePath: string;
  fileType: string;
  mimeType: string | null;
  fileSize: number | null;
}

export interface UpdateDocumentParams {
  title?: string;
  subjectId?: number | null;
}

export interface UpdateStatusParams {
  processingStatus: string;
  duration?: number | null;
  thumbnailPath?: string | null;
}

export interface ListDocumentsFilters {
  userId: number;
  subjectId?: number | null;
}

export async function createDocument(
  params: CreateDocumentParams
): Promise<number> {
  const result = await pool.query<{ document_id: number }>(
    `
    INSERT INTO documents (
      user_id,
      subject_id,
      title,
      original_filename,
      stored_filename,
      file_path,
      file_type,
      mime_type,
      file_size,
      processing_status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'uploaded')
    RETURNING document_id
    `,
    [
      params.userId,
      params.subjectId,
      params.title,
      params.originalFilename,
      params.storedFilename,
      params.filePath,
      params.fileType,
      params.mimeType,
      params.fileSize,
    ]
  );

  return result.rows[0].document_id;
}

export async function findDocumentById(
  documentId: number,
  userId: number
): Promise<DocumentRow | null> {
  const result = await pool.query<DocumentRow>(
    `
    SELECT *
    FROM documents
    WHERE document_id = $1
      AND user_id = $2
    `,
    [documentId, userId]
  );

  return result.rows[0] || null;
}

export async function listDocuments(
  filters: ListDocumentsFilters
): Promise<{
  totalCount: number;
  documents: DocumentRow[];
}> {
  const values: unknown[] = [filters.userId];
  const where: string[] = ["user_id = $1"];

  if (filters.subjectId !== undefined) {
    if (filters.subjectId === null) {
      where.push("subject_id IS NULL");
    } else {
      values.push(filters.subjectId);
      where.push(`subject_id = $${values.length}`);
    }
  }

  const whereSql = where.join(" AND ");

  const countResult = await pool.query<{ count: string }>(
    `
    SELECT COUNT(*)::text AS count
    FROM documents
    WHERE ${whereSql}
    `,
    values
  );

  const result = await pool.query<DocumentRow>(
    `
    SELECT *
    FROM documents
    WHERE ${whereSql}
    ORDER BY created_at DESC
    `,
    values
  );

  return {
    totalCount: Number(countResult.rows[0]?.count ?? 0),
    documents: result.rows,
  };
}

export async function updateDocument(
  documentId: number,
  userId: number,
  params: UpdateDocumentParams
): Promise<DocumentRow | null> {
  const updates: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (params.title !== undefined) {
    updates.push(`title = $${paramIndex++}`);
    values.push(params.title);
  }

  if (params.subjectId !== undefined) {
    updates.push(`subject_id = $${paramIndex++}`);
    values.push(params.subjectId);
  }

  if (updates.length === 0) {
    return findDocumentById(documentId, userId);
  }

  values.push(documentId, userId);

  const result = await pool.query<DocumentRow>(
    `
    UPDATE documents
    SET ${updates.join(", ")}
    WHERE document_id = $${paramIndex}
      AND user_id = $${paramIndex + 1}
    RETURNING *
    `,
    values
  );

  return result.rows[0] || null;
}

export async function updateDocumentStatus(
  documentId: number,
  userId: number,
  params: UpdateStatusParams
): Promise<DocumentRow | null> {
  const updates: string[] = ["processing_status = $1"];
  const values: unknown[] = [params.processingStatus];
  let paramIndex = 2;

  if (params.processingStatus === "completed") {
    updates.push("processed_at = NOW()");
  } else {
    updates.push("processed_at = NULL");
  }

  if (params.duration !== undefined) {
    updates.push(`duration = $${paramIndex++}`);
    values.push(params.duration);
  }

  if (params.thumbnailPath !== undefined) {
    updates.push(`thumbnail_path = $${paramIndex++}`);
    values.push(params.thumbnailPath);
  }

  values.push(documentId, userId);

  const result = await pool.query<DocumentRow>(
    `
    UPDATE documents
    SET ${updates.join(", ")}
    WHERE document_id = $${paramIndex}
      AND user_id = $${paramIndex + 1}
    RETURNING *
    `,
    values
  );

  return result.rows[0] || null;
}

export async function deleteDocument(
  documentId: number,
  userId: number
): Promise<DocumentRow | null> {
  const result = await pool.query<DocumentRow>(
    `
    DELETE FROM documents
    WHERE document_id = $1
      AND user_id = $2
    RETURNING *
    `,
    [documentId, userId]
  );

  return result.rows[0] || null;
}