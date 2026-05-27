import { AppError } from "../utils/errors";
import { findQuizSessionById } from "../repositories/quizSession.repo";
import {
  createTutorReport,
  findTutorReportBySessionId,
  findTutorReportBySessionIdWithOwnership,
  findTutorReportInputSessionById,
  listTutorReportInputQuestionsBySessionId,
  listTutorReportsByUser,
  rowToApi,
} from "../repositories/tutorReport.repo";
import {
  CreateTutorReportServiceInput,
  TutorReportInputDataResponse,
  TutorReportInputQuestionRow,
  TutorReportResponse,
} from "../types/tutorReport.types";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function normalizeNullableText(
  value: unknown,
  fieldName: string
): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== "string") {
    throw new AppError(
      400,
      "INVALID_TEXT_FIELD",
      `${fieldName} must be a string`
    );
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}

function normalizeOptions(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item));
      }

      return [value];
    } catch {
      return [value];
    }
  }

  if (value && typeof value === "object") {
    const maybeOptions = (value as { options?: unknown }).options;

    if (Array.isArray(maybeOptions)) {
      return maybeOptions.map((item) => String(item));
    }

    return Object.values(value).map((item) => String(item));
  }

  if (value === null || value === undefined) {
    return [];
  }

  return [String(value)];
}

function pickQuizTopic(rows: TutorReportInputQuestionRow[]): string | null {
  const firstTopic = rows.find(
    (row) => typeof row.quiz_topic === "string" && row.quiz_topic.trim() !== ""
  )?.quiz_topic;

  return firstTopic ?? null;
}

async function validateOwnedCompletedSession(
  session_id: number,
  user_id: number
) {
  const session = await findQuizSessionById(session_id);

  if (!session || Number(session.user_id) !== user_id) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  if (session.status !== "COMPLETED") {
    throw new AppError(
      409,
      "SESSION_NOT_COMPLETED",
      "완료된 퀴즈 세션에 대해서만 튜터 리포트를 생성할 수 있습니다."
    );
  }

  return session;
}

async function validateOwnedSession(session_id: number, user_id: number) {
  const session = await findQuizSessionById(session_id);

  if (!session || Number(session.user_id) !== user_id) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  return session;
}

export async function createTutorReportService(
  user_id: number,
  input: CreateTutorReportServiceInput
): Promise<TutorReportResponse> {
  if (!isPositiveInteger(input.session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "session_id is required");
  }

  await validateOwnedCompletedSession(input.session_id, user_id);

  const strengths = normalizeNullableText(input.strengths, "strengths");
  const weaknesses = normalizeNullableText(input.weaknesses, "weaknesses");
  const tutor_feedback = normalizeNullableText(
    input.tutor_feedback,
    "tutor_feedback"
  );
  const recommended_review = normalizeNullableText(
    input.recommended_review,
    "recommended_review"
  );

  const hasAnyContent =
    strengths !== null ||
    weaknesses !== null ||
    tutor_feedback !== null ||
    recommended_review !== null;

  if (!hasAnyContent) {
    throw new AppError(
      400,
      "REPORT_CONTENT_REQUIRED",
      "리포트 내용 중 하나 이상은 입력해야 합니다."
    );
  }

  const existing = await findTutorReportBySessionId(input.session_id);

  if (existing) {
    throw new AppError(
      409,
      "REPORT_ALREADY_EXISTS",
      "이미 해당 세션의 튜터 리포트가 존재합니다."
    );
  }

  try {
    const createdReport = await createTutorReport({
      session_id: input.session_id,
      strengths,
      weaknesses,
      tutor_feedback,
      recommended_review,
    });

    const report = await findTutorReportBySessionIdWithOwnership(
      createdReport.session_id,
      user_id
    );

    if (!report) {
      throw new AppError(
        500,
        "REPORT_CREATE_FAILED",
        "Failed to create tutor report"
      );
    }

    return rowToApi(report);
  } catch (err) {
    const dbError = err as { code?: string };

    if (dbError.code === "23505") {
      throw new AppError(
        409,
        "REPORT_ALREADY_EXISTS",
        "이미 해당 세션의 튜터 리포트가 존재합니다."
      );
    }

    throw err;
  }
}

export async function getTutorReportBySessionService(
  user_id: number,
  session_id: number
): Promise<TutorReportResponse> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  await validateOwnedSession(session_id, user_id);

  const report = await findTutorReportBySessionIdWithOwnership(
    session_id,
    user_id
  );

  if (!report) {
    throw new AppError(404, "REPORT_NOT_FOUND", "Tutor report not found");
  }

  return rowToApi(report);
}

export async function listTutorReportsService(
  user_id: number,
  subject_id?: number
): Promise<{ reports: Array<TutorReportResponse & { preview: string }> }> {
  if (subject_id !== undefined && !isPositiveInteger(subject_id)) {
    throw new AppError(400, "INVALID_SUBJECT_ID", "Invalid subject ID");
  }

  const rows = await listTutorReportsByUser({ user_id, subject_id });

  const reports = rows.map((row) => {
    const api = rowToApi(row);
    const previewSource =
      row.tutor_feedback || row.recommended_review || api.content;
    const preview = previewSource ? previewSource.slice(0, 120) : "";

    return {
      ...api,
      preview,
    };
  });

  return { reports };
}

export async function getTutorReportInputDataService(
  user_id: number,
  session_id: number
): Promise<TutorReportInputDataResponse> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findTutorReportInputSessionById(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  if (session.status !== "COMPLETED") {
    throw new AppError(
      409,
      "SESSION_NOT_COMPLETED",
      "완료된 퀴즈 세션에 대해서만 AI 튜터 리포트 입력 데이터를 구성할 수 있습니다."
    );
  }

  const questionRows = await listTutorReportInputQuestionsBySessionId(
    session_id,
    user_id
  );

  if (questionRows.length === 0) {
    throw new AppError(
      400,
      "QUIZ_RESULTS_EMPTY",
      "AI 튜터 리포트 입력 데이터를 구성할 quiz_results가 없습니다."
    );
  }

  return {
    subjectName: session.subject_name,
    quizTopic: pickQuizTopic(questionRows),
    totalQuestions: Number(session.total_questions),
    correctCount: Number(session.correct_count ?? 0),
    accuracyRate: Number(session.accuracy_rate ?? 0),
    questions: questionRows.map((row) => ({
      quizId: row.quiz_id,
      question: row.question,
      conceptName: row.concept_name,
      options: normalizeOptions(row.options),
      answer: row.answer,
      selectedAnswer: row.selected_answer,
      isCorrect: row.is_correct,
      difficultyLevel: row.difficulty_level,
      explanation: row.explanation,
    })),
  };
}