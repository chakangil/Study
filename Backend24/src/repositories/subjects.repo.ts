import { pool } from "../config/db";

export interface Subject {
  subject_id: number;
  user_id: number;
  subject_name: string;
  learning_goal: string;
  learning_style: string;
  created_at: Date;
}

export interface CreateSubjectData {
  user_id: number;
  subject_name: string;
  learning_goal: string;
  learning_style: string;
}

export interface UpdateSubjectData {
  subject_name?: string;
  learning_goal?: string;
  learning_style?: string;
}

export async function createSubject(data: CreateSubjectData): Promise<Subject> {
  const result = await pool.query<Subject>(
    `INSERT INTO subjects (user_id, subject_name, learning_goal, learning_style)
     VALUES ($1, $2, $3, $4)
     RETURNING subject_id, user_id, subject_name, learning_goal, learning_style, created_at`,
    [data.user_id, data.subject_name, data.learning_goal, data.learning_style]
  );
  return result.rows[0];
}

export async function findSubjectsByUserId(userId: number): Promise<Subject[]> {
  const result = await pool.query<Subject>(
    `SELECT subject_id, user_id, subject_name, learning_goal, learning_style, created_at
     FROM subjects
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function findSubjectById(
  subjectId: number,
  userId: number
): Promise<Subject | null> {
  const result = await pool.query<Subject>(
    `SELECT subject_id, user_id, subject_name, learning_goal, learning_style, created_at
     FROM subjects
     WHERE subject_id = $1 AND user_id = $2`,
    [subjectId, userId]
  );
  return result.rows[0] || null;
}

export async function updateSubject(
  subjectId: number,
  userId: number,
  data: UpdateSubjectData
): Promise<Subject | null> {
  const updates: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (data.subject_name !== undefined) {
    updates.push(`subject_name = $${paramIndex++}`);
    values.push(data.subject_name);
  }
  if (data.learning_goal !== undefined) {
    updates.push(`learning_goal = $${paramIndex++}`);
    values.push(data.learning_goal);
  }
  if (data.learning_style !== undefined) {
    updates.push(`learning_style = $${paramIndex++}`);
    values.push(data.learning_style);
  }

  if (updates.length === 0) {
    return findSubjectById(subjectId, userId);
  }

  values.push(subjectId, userId);

  const result = await pool.query<Subject>(
    `UPDATE subjects
     SET ${updates.join(", ")}
     WHERE subject_id = $${paramIndex} AND user_id = $${paramIndex + 1}
     RETURNING subject_id, user_id, subject_name, learning_goal, learning_style, created_at`,
    values
  );

  return result.rows[0] || null;
}

export async function deleteSubject(
  subjectId: number,
  userId: number
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM subjects
     WHERE subject_id = $1 AND user_id = $2`,
    [subjectId, userId]
  );
  return result.rowCount !== null && result.rowCount > 0;
}
