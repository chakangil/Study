import { Request, Response } from "express";
import { AppError } from "../utils/errors";
import { created, fail, ok } from "../utils/response";
import {
  createTutorReportService,
  getTutorReportBySessionService,
  getTutorReportInputDataService,
  listTutorReportsService,
} from "../services/tutorReport.service";

function parseOptionalNumber(value: unknown): number | undefined {
  if (Array.isArray(value)) {
    value = value[0];
  }

  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  return Number(value);
}

export async function createTutorReportController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result = await createTutorReportService(req.user.userId, {
      session_id: Number(body.session_id),
      strengths: body.strengths,
      weaknesses: body.weaknesses,
      tutor_feedback: body.tutor_feedback,
      recommended_review: body.recommended_review,
    });

    created(res, "튜터 리포트가 생성되었습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create tutor report");
  }
}

export async function getTutorReportBySessionController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const sessionId = Number(req.params.sessionId);

  try {
    const result = await getTutorReportBySessionService(
      req.user.userId,
      sessionId
    );

    ok(res, "튜터 리포트를 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch tutor report");
  }
}

export async function getTutorReportInputDataController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const sessionId = Number(req.params.sessionId);

  try {
    const result = await getTutorReportInputDataService(
      req.user.userId,
      sessionId
    );

    ok(res, "AI 튜터 리포트 입력 데이터를 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to fetch tutor report input data"
    );
  }
}

export async function listTutorReportsController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  // 프로젝트 정책은 request snake_case이므로 subject_id를 우선 사용한다.
  // 기존 테스트 호환을 위해 subjectId도 fallback으로 허용한다.
  const subjectId =
    parseOptionalNumber(req.query.subject_id) ??
    parseOptionalNumber(req.query.subjectId);

  try {
    const result = await listTutorReportsService(req.user.userId, subjectId);

    ok(res, "내 튜터 리포트 목록을 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to list tutor reports");
  }
}
