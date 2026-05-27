import { AppError } from "../utils/errors";
import { findQuizSessionById } from "../repositories/quizSession.repo";
import {
  createQuizResultDetail,
  findQuizResultDetailByResultId,
  findQuizResultDetailByResultIdWithOwnership,
  findQuizResultForDetail,
  listQuizResultDetailsBySessionId,
  rowToApi,
  rowWithQuizToApi,
} from "../repositories/quizResultDetail.repo";
import {
  CreateQuizResultDetailServiceInput,
  QuizResultDetailResponse,
  QuizResultDetailWithQuizResponse,
} from "../types/quizResultDetail.types";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function normalizeReasoning(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(
      400,
      "INVALID_REASONING",
      "reasoning must be a string"
    );
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    throw new AppError(
      400,
      "REASONING_REQUIRED",
      "reasoning is required"
    );
  }

  return trimmed;
}

async function validateOwnedSession(session_id: number, user_id: number) {
  const session = await findQuizSessionById(session_id);

  if (!session || Number(session.user_id) !== user_id) {
    throw new AppError(404, "SESSION_NOT_FOUND", "Quiz session not found");
  }

  return session;
}

export async function createQuizResultDetailService(
  user_id: number,
  input: CreateQuizResultDetailServiceInput
): Promise<QuizResultDetailResponse> {
  if (!isPositiveInteger(input.result_id)) {
    throw new AppError(400, "INVALID_RESULT_ID", "Invalid result ID");
  }

  const reasoning = normalizeReasoning(input.reasoning);

  const result = await findQuizResultForDetail(input.result_id, user_id);

  if (!result) {
    throw new AppError(404, "QUIZ_RESULT_NOT_FOUND", "Quiz result not found");
  }

  if (result.session_status !== "COMPLETED") {
    throw new AppError(
      409,
      "SESSION_NOT_COMPLETED",
      "완료된 퀴즈 세션의 결과에 대해서만 문항별 상세 분석을 생성할 수 있습니다."
    );
  }

  const existing = await findQuizResultDetailByResultId(input.result_id);

  if (existing) {
    throw new AppError(
      409,
      "RESULT_DETAIL_ALREADY_EXISTS",
      "이미 해당 풀이 결과의 상세 분석이 존재합니다."
    );
  }

  try {
    const created = await createQuizResultDetail({
      result_id: input.result_id,
      reasoning,
    });

    return rowToApi(created);
  } catch (err) {
    const dbError = err as { code?: string };

    if (dbError.code === "23505") {
      throw new AppError(
        409,
        "RESULT_DETAIL_ALREADY_EXISTS",
        "이미 해당 풀이 결과의 상세 분석이 존재합니다."
      );
    }

    throw err;
  }
}

export async function getQuizResultDetailByResultService(
  user_id: number,
  result_id: number
): Promise<QuizResultDetailResponse> {
  if (!isPositiveInteger(result_id)) {
    throw new AppError(400, "INVALID_RESULT_ID", "Invalid result ID");
  }

  const result = await findQuizResultForDetail(result_id, user_id);

  if (!result) {
    throw new AppError(404, "QUIZ_RESULT_NOT_FOUND", "Quiz result not found");
  }

  const detail = await findQuizResultDetailByResultIdWithOwnership(
    result_id,
    user_id
  );

  if (!detail) {
    throw new AppError(
      404,
      "RESULT_DETAIL_NOT_FOUND",
      "Quiz result detail not found"
    );
  }

  return rowToApi(detail);
}

export async function listQuizResultDetailsBySessionService(
  user_id: number,
  session_id: number
): Promise<{
  sessionId: number;
  details: QuizResultDetailWithQuizResponse[];
}> {
  if (!isPositiveInteger(session_id)) {
    throw new AppError(400, "INVALID_SESSION_ID", "Invalid session ID");
  }

  await validateOwnedSession(session_id, user_id);

  const rows = await listQuizResultDetailsBySessionId(session_id, user_id);

  return {
    sessionId: session_id,
    details: rows.map(rowWithQuizToApi),
  };
}