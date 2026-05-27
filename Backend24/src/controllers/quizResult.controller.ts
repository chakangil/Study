import { Request, Response } from "express";
import { created, ok, fail } from "../utils/response";
import { AppError } from "../utils/errors";
import {
  createQuizResultService,
  listQuizResultsService,
  deleteQuizResultsService,
} from "../services/quizResult.service";

export async function createQuizResultController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result_id = await createQuizResultService(req.user.userId, {
      session_id: Number(body.session_id),
      quiz_id: Number(body.quiz_id),
      selected_answer:
        body.selected_answer === null || body.selected_answer === undefined
          ? null
          : String(body.selected_answer),
    });

    created(res, "Quiz result created successfully", { result_id });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create quiz result");
  }
}

export async function listQuizResultsController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const session_id = Number(req.query.session_id);

  try {
    const result = await listQuizResultsService(req.user.userId, session_id);
    ok(res, "Quiz results retrieved successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve quiz results");
  }
}

export async function deleteQuizResultsController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const session_id = Number(req.query.session_id);

  try {
    const deleted_count = await deleteQuizResultsService(
      req.user.userId,
      session_id
    );

    ok(res, "Quiz results deleted successfully", { deleted_count });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete quiz results");
  }
}

export async function createQuizResultsBatchController(
  _req: Request,
  res: Response
): Promise<void> {
  fail(
    res,
    501,
    "NOT_IMPLEMENTED",
    "Batch quiz result creation is not implemented yet"
  );
}

export async function getQuizResultStatsController(
  _req: Request,
  res: Response
): Promise<void> {
  fail(
    res,
    501,
    "NOT_IMPLEMENTED",
    "Quiz result stats API is not implemented yet"
  );
}