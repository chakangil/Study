import { pool } from "../config/db";
import {
  QuizResultRow,
  CreateQuizResultRepoInput,
  QuizResultApiResponse,
} from "../types/quizResult.types";

export function rowToApi(row: QuizResultRow): QuizResultApiResponse {
  return {
    result_id: Number(row.result_id),
    user_id: Number(row.user_id),
    session_id: Number(row.session_id),
    quiz_id: Number(row.quiz_id),
    selected_answer: row.selected_answer,
    is_correct: row.is_correct,
    solved_at: row.solved_at,
  };
}

export async function createQuizResult(
  input: CreateQuizResultRepoInput
): Promise<number> {
  const result = await pool.query(
    `
    INSERT INTO quiz_results (
      user_id,
      quiz_id,
      selected_answer,
      is_correct,
      session_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING result_id
    `,
    [
      input.user_id,
      input.quiz_id,
      input.selected_answer,
      input.is_correct,
      input.session_id,
    ]
  );

  return Number(result.rows[0].result_id);
}

export async function updateQuizResult(
  session_id: number,
  quiz_id: number,
  selected_answer: string | null,
  is_correct: boolean | null
): Promise<number | null> {
  const result = await pool.query(
    `
    UPDATE quiz_results
    SET
      selected_answer = $1,
      is_correct = $2,
      solved_at = NOW()
    WHERE session_id = $3
      AND quiz_id = $4
    RETURNING result_id
    `,
    [selected_answer, is_correct, session_id, quiz_id]
  );

  return result.rows[0]?.result_id !== undefined
    ? Number(result.rows[0].result_id)
    : null;
}

export async function findQuizResultBySessionAndQuiz(
  session_id: number,
  quiz_id: number
): Promise<QuizResultRow | null> {
  const result = await pool.query(
    `
    SELECT
      result_id,
      user_id,
      quiz_id,
      selected_answer,
      is_correct,
      solved_at,
      session_id
    FROM quiz_results
    WHERE session_id = $1
      AND quiz_id = $2
    `,
    [session_id, quiz_id]
  );

  return result.rows[0] ?? null;
}

export async function findQuizResultByIdForUser(
  result_id: number,
  user_id: number
): Promise<QuizResultRow | null> {
  const result = await pool.query(
    `
    SELECT
      result_id,
      user_id,
      quiz_id,
      selected_answer,
      is_correct,
      solved_at,
      session_id
    FROM quiz_results
    WHERE result_id = $1
      AND user_id = $2
    `,
    [result_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function listQuizResultsBySessionId(
  session_id: number
): Promise<QuizResultRow[]> {
  const result = await pool.query(
    `
    SELECT
      result_id,
      user_id,
      quiz_id,
      selected_answer,
      is_correct,
      solved_at,
      session_id
    FROM quiz_results
    WHERE session_id = $1
    ORDER BY result_id ASC
    `,
    [session_id]
  );

  return result.rows;
}

export async function countQuizResultsBySessionId(
  session_id: number
): Promise<{ total_answered: number; correct_count: number }> {
  const result = await pool.query(
    `
    SELECT
      COUNT(*)::int AS total_answered,
      COUNT(*) FILTER (WHERE is_correct = true)::int AS correct_count
    FROM quiz_results
    WHERE session_id = $1
    `,
    [session_id]
  );

  return result.rows[0];
}

export async function deleteQuizResultsBySessionId(
  session_id: number
): Promise<number> {
  const result = await pool.query(
    `
    DELETE FROM quiz_results
    WHERE session_id = $1
    `,
    [session_id]
  );

  return result.rowCount ?? 0;
}