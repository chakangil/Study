import { pool } from "../config/db";
import {
  CreateStudyLogRequest,
  UpdateStudyLogRequest,
} from "../types/studyLog.types";

export const createStudyLog = async (
  userId: number,
  data: CreateStudyLogRequest
) => {
  const query = `
    INSERT INTO study_logs (
      user_id,
      subject_id,
      document_id,
      activity_type,
      start_time,
      end_time,
      duration_seconds
    )
    VALUES ($1, $2, $3, $4, COALESCE($5, NOW()), $6, $7)
    RETURNING *;
  `;

  const values = [
    userId,
    data.subject_id ?? null,
    data.document_id ?? null,
    data.activity_type,
    data.start_time ?? null,
    data.end_time ?? null,
    data.duration_seconds ?? 0,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const findStudyLogsByUser = async (
  userId: number,
  filters: {
    subject_id?: number;
    document_id?: number;
    activity_type?: string;
  }
) => {
  const values: any[] = [userId];
  let index = 2;

  let query = `
    SELECT *
    FROM study_logs
    WHERE user_id = $1
  `;

  if (filters.subject_id !== undefined) {
    query += ` AND subject_id = $${index++}`;
    values.push(filters.subject_id);
  }

  if (filters.document_id !== undefined) {
    query += ` AND document_id = $${index++}`;
    values.push(filters.document_id);
  }

  if (filters.activity_type !== undefined) {
    query += ` AND activity_type = $${index++}`;
    values.push(filters.activity_type);
  }

  query += ` ORDER BY start_time DESC;`;

  const result = await pool.query(query, values);
  return result.rows;
};

export const findStudyLogById = async (logId: number) => {
  const result = await pool.query(
    `
    SELECT *
    FROM study_logs
    WHERE log_id = $1;
    `,
    [logId]
  );

  return result.rows[0];
};

export const updateStudyLog = async (
  logId: number,
  data: UpdateStudyLogRequest
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let index = 1;

  if (data.subject_id !== undefined) {
    fields.push(`subject_id = $${index++}`);
    values.push(data.subject_id);
  }

  if (data.document_id !== undefined) {
    fields.push(`document_id = $${index++}`);
    values.push(data.document_id);
  }

  if (data.activity_type !== undefined) {
    fields.push(`activity_type = $${index++}`);
    values.push(data.activity_type);
  }

  if (data.start_time !== undefined) {
    fields.push(`start_time = $${index++}`);
    values.push(data.start_time);
  }

  if (data.end_time !== undefined) {
    fields.push(`end_time = $${index++}`);
    values.push(data.end_time);
  }

  if (data.duration_seconds !== undefined) {
    fields.push(`duration_seconds = $${index++}`);
    values.push(data.duration_seconds);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(logId);

  const query = `
    UPDATE study_logs
    SET ${fields.join(", ")}
    WHERE log_id = $${index}
    RETURNING *;
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const deleteStudyLog = async (logId: number) => {
  const result = await pool.query(
    `
    DELETE FROM study_logs
    WHERE log_id = $1
    RETURNING *;
    `,
    [logId]
  );

  return result.rows[0];
};