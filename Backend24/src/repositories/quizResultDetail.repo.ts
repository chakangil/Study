import { pool } from "../config/db";
import {
  CreateQuizResultDetailRepoInput,
  QuizResultDetailResponse,
  QuizResultDetailRow,
  QuizResultDetailWithQuizResponse,
  QuizResultDetailWithQuizRow,
  QuizResultForDetailRow,
} from "../types/quizResultDetail.types";

export function rowToApi(row: QuizResultDetailRow): QuizResultDetailResponse {
  return {
    detailId: row.detail_id,
    resultId: row.result_id,
    reasoning: row.reasoning,
    createdAt: row.created_at,
  };
}

export function rowWithQuizToApi(
  row: QuizResultDetailWithQuizRow
): QuizResultDetailWithQuizResponse {
  return {
    detailId: row.detail_id,
    resultId: row.result_id,
    sessionId: row.session_id,
    quizId: row.quiz_id,
    question: row.question,
    quizTopic: row.quiz_topic,
    conceptName: row.concept_name,
    selectedAnswer: row.selected_answer,
    isCorrect: row.is_correct,
    correctAnswer: row.answer,
    explanation: row.explanation,
    reasoning: row.reasoning,
    createdAt: row.created_at,
  };
}

export async function findQuizResultForDetail(
  result_id: number,
  user_id: number
): Promise<QuizResultForDetailRow | null> {
  const result = await pool.query<QuizResultForDetailRow>(
    `
    SELECT
      qr.result_id,
      qr.session_id,
      qr.user_id,
      qr.quiz_id,
      qr.selected_answer,
      qr.is_correct,
      qr.solved_at,
      qs.status AS session_status
    FROM quiz_results qr
    INNER JOIN quiz_sessions qs
      ON qs.session_id = qr.session_id
    WHERE qr.result_id = $1
      AND qs.user_id = $2
    LIMIT 1
    `,
    [result_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function findQuizResultDetailByResultId(
  result_id: number
): Promise<QuizResultDetailRow | null> {
  const result = await pool.query<QuizResultDetailRow>(
    `
    SELECT
      detail_id,
      result_id,
      reasoning,
      created_at
    FROM quiz_result_details
    WHERE result_id = $1
    LIMIT 1
    `,
    [result_id]
  );

  return result.rows[0] ?? null;
}

export async function findQuizResultDetailByResultIdWithOwnership(
  result_id: number,
  user_id: number
): Promise<QuizResultDetailRow | null> {
  const result = await pool.query<QuizResultDetailRow>(
    `
    SELECT
      qrd.detail_id,
      qrd.result_id,
      qrd.reasoning,
      qrd.created_at
    FROM quiz_result_details qrd
    INNER JOIN quiz_results qr
      ON qr.result_id = qrd.result_id
    INNER JOIN quiz_sessions qs
      ON qs.session_id = qr.session_id
    WHERE qrd.result_id = $1
      AND qs.user_id = $2
    LIMIT 1
    `,
    [result_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function createQuizResultDetail(
  input: CreateQuizResultDetailRepoInput
): Promise<QuizResultDetailRow> {
  const result = await pool.query<QuizResultDetailRow>(
    `
    INSERT INTO quiz_result_details (
      result_id,
      reasoning
    )
    VALUES ($1, $2)
    RETURNING
      detail_id,
      result_id,
      reasoning,
      created_at
    `,
    [input.result_id, input.reasoning]
  );

  return result.rows[0];
}

export async function listQuizResultDetailsBySessionId(
  session_id: number,
  user_id: number
): Promise<QuizResultDetailWithQuizRow[]> {
  const result = await pool.query<QuizResultDetailWithQuizRow>(
    `
    SELECT
      qrd.detail_id,
      qrd.result_id,
      qrd.reasoning,
      qrd.created_at,
      qr.session_id,
      qr.quiz_id,
      q.question,
      q.quiz_topic,
      q.concept_name,
      qr.selected_answer,
      qr.is_correct,
      q.answer,
      q.explanation
    FROM quiz_result_details qrd
    INNER JOIN quiz_results qr
      ON qr.result_id = qrd.result_id
    INNER JOIN quiz_sessions qs
      ON qs.session_id = qr.session_id
    INNER JOIN quizzes q
      ON q.quiz_id = qr.quiz_id
    WHERE qr.session_id = $1
      AND qs.user_id = $2
    ORDER BY qr.result_id ASC
    `,
    [session_id, user_id]
  );

  return result.rows;
}