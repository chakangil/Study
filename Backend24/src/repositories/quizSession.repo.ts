import { pool } from "../config/db";
import {
  QuizSessionRow,
  CreateQuizSessionRepoInput,
  FinishQuizSessionRepoInput,
  QuizSessionApiResponse,
} from "../types/quizSession.types";

export function rowToApi(row: QuizSessionRow): QuizSessionApiResponse {
  return {
    session_id: Number(row.session_id),
    user_id: Number(row.user_id),
    subject_id: Number(row.subject_id),
    status: row.status,
    total_questions: Number(row.total_questions),
    correct_count: Number(row.correct_count),
    accuracy_rate: Number(row.accuracy_rate),
    total_time_seconds: Number(row.total_time_seconds),
    started_at: row.started_at,
    finished_at: row.finished_at,
  };
}

export async function createQuizSession(
  input: CreateQuizSessionRepoInput
): Promise<number> {
  const result = await pool.query(
    `
    INSERT INTO quiz_sessions (
      user_id,
      subject_id,
      total_questions
    )
    VALUES ($1, $2, $3)
    RETURNING session_id
    `,
    [input.user_id, input.subject_id, input.total_questions]
  );

  return Number(result.rows[0].session_id);
}

export async function findQuizSessionById(
  session_id: number
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    SELECT
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    FROM quiz_sessions
    WHERE session_id = $1
    `,
    [session_id]
  );

  return result.rows[0] ?? null;
}

export async function findQuizSessionByIdForUser(
  session_id: number,
  user_id: number
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    SELECT
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    FROM quiz_sessions
    WHERE session_id = $1
      AND user_id = $2
    `,
    [session_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function findCompletedQuizSessionByIdForUser(
  session_id: number,
  user_id: number
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    SELECT
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    FROM quiz_sessions
    WHERE session_id = $1
      AND user_id = $2
      AND status = 'COMPLETED'
    `,
    [session_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function findActiveQuizSessionByUserAndSubject(
  user_id: number,
  subject_id: number
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    SELECT
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    FROM quiz_sessions
    WHERE user_id = $1
      AND subject_id = $2
      AND status = 'IN_PROGRESS'
    ORDER BY started_at DESC
    LIMIT 1
    `,
    [user_id, subject_id]
  );

  return result.rows[0] ?? null;
}

export async function finishQuizSession(
  session_id: number,
  input: FinishQuizSessionRepoInput
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    UPDATE quiz_sessions
    SET
      status = 'COMPLETED',
      correct_count = $1,
      accuracy_rate = $2,
      total_time_seconds = $3,
      finished_at = NOW()
    WHERE session_id = $4
    RETURNING
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    `,
    [
      input.correct_count,
      input.accuracy_rate,
      input.total_time_seconds,
      session_id,
    ]
  );

  return result.rows[0] ?? null;
}

export async function deleteQuizSession(
  session_id: number
): Promise<QuizSessionRow | null> {
  const result = await pool.query(
    `
    DELETE FROM quiz_sessions
    WHERE session_id = $1
    RETURNING
      session_id,
      user_id,
      subject_id,
      status,
      total_questions,
      correct_count,
      accuracy_rate,
      total_time_seconds,
      started_at,
      finished_at
    `,
    [session_id]
  );

  return result.rows[0] ?? null;
}