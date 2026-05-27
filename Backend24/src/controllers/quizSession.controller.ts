import { Request, Response } from "express";
import { created, ok, fail } from "../utils/response";
import { AppError } from "../utils/errors";
import {
  createQuizSessionService,
  getQuizSessionByIdService,
  getActiveQuizSessionService,
  finishQuizSessionService,
  deleteQuizSessionService,
} from "../services/quizSession.service";

export async function createQuizSessionController(
  req: Request,
  res: Response
): Promise<void> {
  console.log("[createQuizSessionController] req.user:", req.user);
  console.log("[createQuizSessionController] req.body:", req.body);

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const session_id = await createQuizSessionService(req.user.userId, {
      subject_id: Number(body.subject_id),
      total_questions: Number(body.total_questions),
    });

    created(res, "Quiz session created successfully", { session_id });
  } catch (err) {
    console.error("[createQuizSessionController] error:", err);

    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create quiz session");
  }
}

export async function getQuizSessionByIdController(
  req: Request,
  res: Response
): Promise<void> {
  console.log("[getQuizSessionByIdController] req.user:", req.user);
  console.log("[getQuizSessionByIdController] params:", req.params);

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const session_id = Number(req.params.sessionId);

  try {
    const result = await getQuizSessionByIdService(session_id, req.user.userId);
    ok(res, "Quiz session retrieved successfully", result);
  } catch (err) {
    console.error("[getQuizSessionByIdController] error:", err);

    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve quiz session");
  }
}

export async function getActiveQuizSessionController(
  req: Request,
  res: Response
): Promise<void> {
  console.log("[getActiveQuizSessionController] req.user:", req.user);
  console.log("[getActiveQuizSessionController] query:", req.query);

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const subject_id = Number(req.query.subject_id);

  try {
    const result = await getActiveQuizSessionService(
      req.user.userId,
      subject_id
    );

    ok(res, "Active quiz session retrieved successfully", result);
  } catch (err) {
    console.error("[getActiveQuizSessionController] error:", err);

    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(
      res,
      500,
      "INTERNAL_SERVER_ERROR",
      "Failed to retrieve active quiz session"
    );
  }
}

export async function finishQuizSessionController(
  req: Request,
  res: Response
): Promise<void> {
  console.log("[finishQuizSessionController] req.user:", req.user);
  console.log("[finishQuizSessionController] params:", req.params);

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const session_id = Number(req.params.sessionId);

  try {
    const result = await finishQuizSessionService(session_id, req.user.userId);
    ok(res, "Quiz session finished successfully", result);
  } catch (err) {
    console.error("[finishQuizSessionController] error:", err);

    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to finish quiz session");
  }
}

export async function deleteQuizSessionController(
  req: Request,
  res: Response
): Promise<void> {
  console.log("[deleteQuizSessionController] req.user:", req.user);
  console.log("[deleteQuizSessionController] params:", req.params);

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const session_id = Number(req.params.sessionId);

  try {
    const deleted_session_id = await deleteQuizSessionService(
      session_id,
      req.user.userId
    );

    ok(res, "Quiz session deleted successfully", { deleted_session_id });
  } catch (err) {
    console.error("[deleteQuizSessionController] error:", err);

    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete quiz session");
  }
}