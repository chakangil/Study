import { AppError } from "../utils/errors";
import { findSubjectById } from "../repositories/subjects.repo";
import {
  createQuizSession,
  findQuizSessionById,
  findQuizSessionByIdForUser,
  findActiveQuizSessionByUserAndSubject,
  finishQuizSession,
  deleteQuizSession,
  rowToApi,
} from "../repositories/quizSession.repo";
import { countQuizResultsBySessionId } from "../repositories/quizResult.repo";
import { QuizSessionApiResponse } from "../types/quizSession.types";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export async function createQuizSessionService(
  user_id: number,
  input: {
    subject_id: number;
    total_questions: number;
  }
): Promise<number> {
  if (!isPositiveInteger(input.subject_id)) {
    throw new AppError(400, "INVALID_SUBJECT_ID", "Invalid subject ID");
  }

  if (!isPositiveInteger(input.total_questions)) {
    throw new AppError(
      400,
      "INVALID_TOTAL_QUESTIONS",
      "total_questions must be a positive integer"
    );
  }

  const subject = await findSubjectById(input.subject_id, user_id);

  if (!subject) {
    throw new AppError(404, "SUBJECT_NOT_FOUND", "Subject not found");
  }

  return createQuizSession({
    user_id,
    subject_id: input.subject_id,
    total_questions: input.total_questions,
  });
}

export async function getQuizSessionByIdService(
  session_id: number,
  user_id: number
): Promise<QuizSessionApiResponse> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findQuizSessionByIdForUser(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  return rowToApi(session);
}

export async function getActiveQuizSessionService(
  user_id: number,
  subject_id: number
): Promise<QuizSessionApiResponse> {
  if (!isPositiveInteger(subject_id)) {
    throw new AppError(400, "INVALID_SUBJECT_ID", "Invalid subject ID");
  }

  const subject = await findSubjectById(subject_id, user_id);

  if (!subject) {
    throw new AppError(404, "SUBJECT_NOT_FOUND", "Subject not found");
  }

  const session = await findActiveQuizSessionByUserAndSubject(
    user_id,
    subject_id
  );

  if (!session || Number(session.user_id) !== user_id) {
    throw new AppError(
      404,
      "ACTIVE_SESSION_NOT_FOUND",
      "Active quiz session not found"
    );
  }

  return rowToApi(session);
}

export async function finishQuizSessionService(
  session_id: number,
  user_id: number
): Promise<QuizSessionApiResponse> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findQuizSessionByIdForUser(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  if (session.status === "COMPLETED") {
    throw new AppError(
      409,
      "SESSION_ALREADY_COMPLETED",
      "Quiz session is already completed"
    );
  }

  const counts = await countQuizResultsBySessionId(session_id);
  const correct_count = Number(counts.correct_count ?? 0);
  const total_answered = Number(counts.total_answered ?? 0);
  const total_questions = Number(session.total_questions);

  if (total_answered !== total_questions) {
    throw new AppError(
      400,
      "SESSION_NOT_COMPLETE",
      "All questions must be answered before finishing session",
      {
        total_questions,
        total_answered,
      }
    );
  }

  const accuracy_rate =
    total_questions > 0
      ? Number(((correct_count / total_questions) * 100).toFixed(2))
      : 0;

  const started_at = new Date(session.started_at);
  const finished_at = new Date();

  const total_time_seconds = Math.max(
    0,
    Math.floor((finished_at.getTime() - started_at.getTime()) / 1000)
  );

  const updated = await finishQuizSession(session_id, {
    correct_count,
    accuracy_rate,
    total_time_seconds,
  });

  if (!updated) {
    throw new AppError(500, "FINISH_FAILED", "Failed to finish quiz session");
  }

  return rowToApi(updated);
}

export async function deleteQuizSessionService(
  session_id: number,
  user_id: number
): Promise<number> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findQuizSessionByIdForUser(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  const deleted = await deleteQuizSession(session_id);

  if (!deleted) {
    throw new AppError(500, "DELETE_FAILED", "Failed to delete quiz session");
  }

  return session_id;
}