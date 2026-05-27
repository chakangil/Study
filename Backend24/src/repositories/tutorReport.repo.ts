import { pool } from "../config/db";
import {
  CreateTutorReportRepoInput,
  TutorReportInputQuestionRow,
  TutorReportInputSessionRow,
  TutorReportListFilters,
  TutorReportResponse,
  TutorReportRow,
} from "../types/tutorReport.types";

export function buildTutorReportContent(row: {
  strengths: string | null;
  weaknesses: string | null;
  tutor_feedback: string | null;
  recommended_review: string | null;
}): string {
  const sections = [
    row.strengths ? `강점: ${row.strengths}` : null,
    row.weaknesses ? `약점: ${row.weaknesses}` : null,
    row.tutor_feedback ? `튜터 피드백: ${row.tutor_feedback}` : null,
    row.recommended_review ? `복습 추천: ${row.recommended_review}` : null,
  ].filter((value): value is string => Boolean(value));

  return sections.join("\n\n");
}

export function rowToApi(row: TutorReportRow): TutorReportResponse {
  return {
    reportId: row.report_id,
    sessionId: row.session_id,
    subjectId: row.subject_id ?? undefined,
    strengths: row.strengths,
    weaknesses: row.weaknesses,
    tutorFeedback: row.tutor_feedback,
    recommendedReview: row.recommended_review,
    content: buildTutorReportContent(row),
    score:
      row.accuracy_rate !== undefined && row.accuracy_rate !== null
        ? Number(row.accuracy_rate)
        : undefined,
    correctCount: row.correct_count ?? undefined,
    totalQuestions: row.total_questions ?? undefined,
    createdAt: row.created_at,
  };
}

export async function findTutorReportBySessionId(
  session_id: number
): Promise<TutorReportRow | null> {
  const result = await pool.query<TutorReportRow>(
    `
    SELECT
      tr.report_id,
      tr.session_id,
      tr.strengths,
      tr.weaknesses,
      tr.tutor_feedback,
      tr.recommended_review,
      tr.created_at
    FROM tutor_reports tr
    WHERE tr.session_id = $1
    LIMIT 1
    `,
    [session_id]
  );

  return result.rows[0] ?? null;
}

export async function createTutorReport(
  input: CreateTutorReportRepoInput
): Promise<TutorReportRow> {
  const result = await pool.query<TutorReportRow>(
    `
    INSERT INTO tutor_reports (
      session_id,
      strengths,
      weaknesses,
      tutor_feedback,
      recommended_review
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      report_id,
      session_id,
      strengths,
      weaknesses,
      tutor_feedback,
      recommended_review,
      created_at
    `,
    [
      input.session_id,
      input.strengths,
      input.weaknesses,
      input.tutor_feedback,
      input.recommended_review,
    ]
  );

  return result.rows[0];
}

export async function findTutorReportBySessionIdWithOwnership(
  session_id: number,
  user_id: number
): Promise<TutorReportRow | null> {
  const result = await pool.query<TutorReportRow>(
    `
    SELECT
      tr.report_id,
      tr.session_id,
      tr.strengths,
      tr.weaknesses,
      tr.tutor_feedback,
      tr.recommended_review,
      tr.created_at,
      qs.subject_id,
      qs.accuracy_rate,
      qs.correct_count,
      qs.total_questions
    FROM tutor_reports tr
    INNER JOIN quiz_sessions qs
      ON qs.session_id = tr.session_id
    WHERE tr.session_id = $1
      AND qs.user_id = $2
    LIMIT 1
    `,
    [session_id, user_id]
  );

  return result.rows[0] ?? null;
}

export async function listTutorReportsByUser(
  filters: TutorReportListFilters
): Promise<TutorReportRow[]> {
  const values: number[] = [filters.user_id];
  let whereClause = "qs.user_id = $1";

  if (filters.subject_id !== undefined) {
    values.push(filters.subject_id);
    whereClause += ` AND qs.subject_id = $${values.length}`;
  }

  const result = await pool.query<TutorReportRow>(
    `
    SELECT
      tr.report_id,
      tr.session_id,
      tr.strengths,
      tr.weaknesses,
      tr.tutor_feedback,
      tr.recommended_review,
      tr.created_at,
      qs.subject_id,
      qs.accuracy_rate,
      qs.correct_count,
      qs.total_questions
    FROM tutor_reports tr
    INNER JOIN quiz_sessions qs
      ON qs.session_id = tr.session_id
    WHERE ${whereClause}
    ORDER BY tr.created_at DESC
    `,
    values
  );

  return result.rows;
}

/**
 * AI 튜터 리포트 입력 DTO용 세션 기본 정보 조회
 * quiz_sessions + subjects
 */
export async function findTutorReportInputSessionById(
  session_id: number,
  user_id: number
): Promise<TutorReportInputSessionRow | null> {
  const result = await pool.query<TutorReportInputSessionRow>(
    `
    SELECT
      qs.session_id,
      qs.user_id,
      qs.subject_id,
      s.subject_name,
      qs.status,
      qs.total_questions,
      qs.correct_count,
      qs.accuracy_rate
    FROM quiz_sessions qs
    INNER JOIN subjects s
      ON s.subject_id = qs.subject_id
    WHERE qs.session_id = $1
      AND qs.user_id = $2
    LIMIT 1
    `,
    [session_id, user_id]
  );

  return result.rows[0] ?? null;
}

/**
 * AI 튜터 리포트 입력 DTO용 문항/풀이 결과 조회
 * quiz_results + quizzes
 */
export async function listTutorReportInputQuestionsBySessionId(
  session_id: number,
  user_id: number
): Promise<TutorReportInputQuestionRow[]> {
  const result = await pool.query<TutorReportInputQuestionRow>(
    `
    SELECT
      qr.result_id,
      q.quiz_id,
      q.question,
      q.quiz_topic,
      q.concept_name,
      q.options,
      q.answer,
      qr.selected_answer,
      qr.is_correct,
      q.difficulty_level,
      q.explanation
    FROM quiz_results qr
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