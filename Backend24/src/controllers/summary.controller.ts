import { Request, Response } from "express";
import { created, ok, fail } from "../utils/response";
import { AppError } from "../utils/errors";
import {
  createSummaryService,
  listSummariesByDocumentService,
  getSummaryService,
  updateSummaryService,
  deleteSummaryService,
} from "../services/summary.service";
import { generateSummariesWithAIService } from "../services/ai/summaryAi.service";

export async function createSummaryController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  const documentId = Number(body.document_id ?? body.documentId);
  const chunkIdRaw = body.chunk_id ?? body.chunkId;

  const chunkId =
    chunkIdRaw !== undefined && chunkIdRaw !== null
      ? Number(chunkIdRaw)
      : undefined;

  const summaryText = body.summary_text ?? body.summaryText;
  const summaryType = body.summary_type ?? body.summaryType;

  const startTimeOffset =
    body.start_time_offset !== undefined
      ? Number(body.start_time_offset)
      : body.startTimeOffset !== undefined
        ? Number(body.startTimeOffset)
        : undefined;

  const endTimeOffset =
    body.end_time_offset !== undefined
      ? Number(body.end_time_offset)
      : body.endTimeOffset !== undefined
        ? Number(body.endTimeOffset)
        : undefined;

  try {
    const summaryId = await createSummaryService(req.user.userId, {
      documentId,
      chunkId,
      summaryText,
      keywords: body.keywords,
      summaryType,
      startTimeOffset,
      endTimeOffset,
    });

    created(res, "Summary created successfully", { summaryId });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create summary");
    }
  }
}

export async function generateSummariesWithAIController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};
  const documentId = Number(body.document_id ?? body.documentId);

  try {
    const result = await generateSummariesWithAIService(
      req.user.userId,
      documentId
    );

    created(res, "AI summaries generated successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(
        res,
        500,
        "INTERNAL_SERVER_ERROR",
        "Failed to generate summaries with AI"
      );
    }
  }
}

export async function listSummariesForDocument(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentIdParam = Array.isArray(req.query.document_id)
    ? req.query.document_id[0]
    : req.query.document_id ?? req.query.documentId;

  const typeParam = Array.isArray(req.query.type)
    ? req.query.type[0]
    : req.query.type;

  const documentId = Number(documentIdParam);

  const type =
    typeParam === "overall" || typeParam === "section"
      ? typeParam
      : undefined;

  try {
    const result = await listSummariesByDocumentService(
      documentId,
      req.user.userId,
      type
    );

    ok(res, "Summaries retrieved successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve summaries");
    }
  }
}

export async function getSummaryController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const summaryIdParam = Array.isArray(req.params.summaryId)
    ? req.params.summaryId[0]
    : req.params.summaryId;

  const summaryId = Number(summaryIdParam);

  try {
    const result = await getSummaryService(summaryId, req.user.userId);

    ok(res, "Summary retrieved successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve summary");
    }
  }
}

export async function updateSummaryController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const summaryIdParam = Array.isArray(req.params.summaryId)
    ? req.params.summaryId[0]
    : req.params.summaryId;

  const summaryId = Number(summaryIdParam);
  const body = req.body ?? {};

  const summaryText = body.summary_text ?? body.summaryText;

  try {
    const result = await updateSummaryService(summaryId, req.user.userId, {
      summaryText,
      keywords: body.keywords,
    });

    ok(res, "Summary updated successfully", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update summary");
    }
  }
}

export async function deleteSummaryController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const summaryIdParam = Array.isArray(req.params.summaryId)
    ? req.params.summaryId[0]
    : req.params.summaryId;

  const summaryId = Number(summaryIdParam);

  try {
    const deletedId = await deleteSummaryService(summaryId, req.user.userId);

    ok(res, "Summary deleted successfully", { deletedSummaryId: deletedId });
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message);
    } else {
      fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete summary");
    }
  }
}
