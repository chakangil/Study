import { AppError } from "../utils/errors";
import { findDocumentById } from "../repositories/documents.repo";
import { findQuizById } from "../repositories/quizzes.repo";
import { findQuizSessionByIdForUser } from "../repositories/quizSession.repo";
import {
  createQuizResult,
  updateQuizResult,
  findQuizResultBySessionAndQuiz,
  listQuizResultsBySessionId,
  deleteQuizResultsBySessionId,
  rowToApi,
} from "../repositories/quizResult.repo";
import { QuizResultApiResponse } from "../types/quizResult.types";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export async function createQuizResultService(
  user_id: number,
  input: {
    session_id: number;
    quiz_id: number;
    selected_answer: string | null;
  }
): Promise<number> {
  if (!isPositiveInteger(input.session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  if (!isPositiveInteger(input.quiz_id)) {
    throw new AppError(400, "INVALID_QUIZ_ID", "Invalid quiz ID");
  }

  const session = await findQuizSessionByIdForUser(input.session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  if (session.status !== "IN_PROGRESS") {
    throw new AppError(
      409,
      "SESSION_NOT_ACTIVE",
      "Quiz session is not in progress"
    );
  }

  const quiz = await findQuizById(input.quiz_id);

  if (!quiz) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const document = await findDocumentById(Number(quiz.document_id), user_id);

  if (!document) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  if (Number(document.subject_id) !== Number(session.subject_id)) {
    throw new AppError(
      400,
      "QUIZ_NOT_IN_SESSION_SCOPE",
      "This quiz does not belong to the session subject"
    );
  }

  const normalized_selected_answer =
    input.selected_answer !== null && input.selected_answer !== undefined
      ? input.selected_answer.trim()
      : null;

  if (
    normalized_selected_answer !== null &&
    normalized_selected_answer.length === 0
  ) {
    throw new AppError(
      400,
      "INVALID_SELECTED_ANSWER",
      "selected_answer cannot be an empty string"
    );
  }

  const is_correct =
    normalized_selected_answer === null
      ? null
      : normalized_selected_answer === quiz.answer;

  const existing = await findQuizResultBySessionAndQuiz(
    input.session_id,
    input.quiz_id
  );

  if (existing) {
    const updated_result_id = await updateQuizResult(
      input.session_id,
      input.quiz_id,
      normalized_selected_answer,
      is_correct
    );

    if (!updated_result_id) {
      throw new AppError(
        500,
        "RESULT_UPDATE_FAILED",
        "Failed to update quiz result"
      );
    }

    return updated_result_id;
  }

  return createQuizResult({
    user_id,
    session_id: input.session_id,
    quiz_id: input.quiz_id,
    selected_answer: normalized_selected_answer,
    is_correct,
  });
}

export async function listQuizResultsService(
  user_id: number,
  session_id: number
): Promise<{ session_id: number; results: QuizResultApiResponse[] }> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findQuizSessionByIdForUser(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  const rows = await listQuizResultsBySessionId(session_id);

  return {
    session_id,
    results: rows.map(rowToApi),
  };
}

export async function deleteQuizResultsService(
  user_id: number,
  session_id: number
): Promise<number> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  const session = await findQuizSessionByIdForUser(session_id, user_id);

  if (!session) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  return deleteQuizResultsBySessionId(session_id);
}