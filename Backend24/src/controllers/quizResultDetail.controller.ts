import { Request, Response } from "express";
import { AppError } from "../utils/errors";
import { created, fail, ok } from "../utils/response";
import {
  createQuizResultDetailService,
  getQuizResultDetailByResultService,
  listQuizResultDetailsBySessionService,
} from "../services/quizResultDetail.service";

export async function createQuizResultDetailController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result = await createQuizResultDetailService(req.user.userId, {
      result_id: Number(body.result_id),
      reasoning: body.reasoning,
    });

    created(res, "문항별 상세 분석이 생성되었습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to create quiz result detail"
    );
  }
}

export async function getQuizResultDetailByResultController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const resultId = Number(req.params.resultId);

  try {
    const result = await getQuizResultDetailByResultService(
      req.user.userId,
      resultId
    );

    ok(res, "문항별 상세 분석을 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to fetch quiz result detail"
    );
  }
}

export async function listQuizResultDetailsBySessionController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const sessionId = Number(req.params.sessionId);

  try {
    const result = await listQuizResultDetailsBySessionService(
      req.user.userId,
      sessionId
    );

    ok(res, "세션의 문항별 상세 분석 목록을 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to list quiz result details"
    );
  }
}