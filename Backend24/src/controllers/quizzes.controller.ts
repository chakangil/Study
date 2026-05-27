import { Request, Response } from "express";
import { created, ok, fail } from "../utils/response";
import { AppError } from "../utils/errors";
import {
  createQuizService,
  createQuizBatchService,
  listQuizzesByDocumentService,
  getQuizByIdService,
  updateQuizService,
  deleteQuizService,
} from "../services/quizzes.service";

function toOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return Number(value);
}

function toNullableNumber(value: unknown): number | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  return Number(value);
}

export async function createQuizController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const quizId = await createQuizService(req.user.userId, {
      documentId: Number(body.document_id),
      chunkId: toNullableNumber(body.chunk_id),
      quizTopic: body.quiz_topic,
      conceptName: body.concept_name,
      question: body.question,
      options: body.options,
      answer: body.answer,
      explanation: body.explanation,
      difficultyLevel: toOptionalNumber(body.difficulty_level),
    });

    created(res, "Quiz created successfully", { quizId });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create quiz");
  }
}

export async function createQuizBatchController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result = await createQuizBatchService(req.user.userId, {
      documentId: Number(body.document_id),
      chunkId: toNullableNumber(body.chunk_id),
      quizTopic: body.quiz_topic,
      quizzes: body.quizzes,
    });

    created(res, "Quizzes created successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create quizzes");
  }
}

export async function listQuizzesController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = Number(req.query.document_id);

  try {
    const result = await listQuizzesByDocumentService(
      documentId,
      req.user.userId
    );

    ok(res, "Quizzes retrieved successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve quizzes");
  }
}

export async function getQuizByIdController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const quizId = Number(req.params.quizId);

  try {
    const result = await getQuizByIdService(quizId, req.user.userId);
    ok(res, "Quiz retrieved successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve quiz");
  }
}

export async function updateQuizController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const quizId = Number(req.params.quizId);
  const body = req.body ?? {};

  try {
    const result = await updateQuizService(quizId, req.user.userId, {
      chunkId: toNullableNumber(body.chunk_id),
      quizTopic: body.quiz_topic,
      conceptName: body.concept_name,
      question: body.question,
      options: body.options,
      answer: body.answer,
      explanation: body.explanation,
      difficultyLevel: toOptionalNumber(body.difficulty_level),
    });

    ok(res, "Quiz updated successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update quiz");
  }
}

export async function deleteQuizController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const quizId = Number(req.params.quizId);

  try {
    const deletedId = await deleteQuizService(quizId, req.user.userId);
    ok(res, "Quiz deleted successfully", { deletedQuizId: deletedId });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete quiz");
  }
}

export async function getWeakQuizzesController(
  _req: Request,
  res: Response
): Promise<void> {
  fail(
    res,
    501,
    "NOT_IMPLEMENTED",
    "Weak quizzes API is not implemented in quizzes MVP"
  );
}