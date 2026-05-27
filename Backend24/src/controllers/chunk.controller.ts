import { Request, Response } from "express";
import { created, fail, ok } from "../utils/response";
import { AppError } from "../utils/errors";
import {
  createChunksBulkService,
  getChunkByIdService,
  listChunksByDocumentService,
} from "../services/chunk.service";

export async function createChunksBulkController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};
  const rawDocumentId = body.documentId ?? body.document_id;

  const documentId =
    typeof rawDocumentId === "number"
      ? rawDocumentId
      : parseInt(String(rawDocumentId), 10);

  try {
    const result = await createChunksBulkService(req.user.userId, {
      documentId,
      chunks: body.chunks,
    });

    created(res, "Chunks created", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create chunks");
  }
}

export async function listChunksController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentIdParam =
    typeof req.query.documentId === "string"
      ? req.query.documentId
      : typeof req.query.document_id === "string"
        ? req.query.document_id
        : undefined;

  const documentId = documentIdParam ? parseInt(documentIdParam, 10) : NaN;

  if (!Number.isInteger(documentId) || documentId <= 0) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "document_id query is required");
    return;
  }

  try {
    const result = await listChunksByDocumentService(req.user.userId, documentId);
    ok(res, "Chunks fetched", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch chunks");
  }
}

export async function getChunkByIdController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const chunkId = parseInt(req.params.chunkId, 10);

  if (!Number.isInteger(chunkId) || chunkId <= 0) {
    fail(res, 400, "INVALID_CHUNK_ID", "Invalid chunk ID");
    return;
  }

  try {
    const chunk = await getChunkByIdService(req.user.userId, chunkId);
    ok(res, "Chunk fetched", chunk);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }

    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch chunk");
  }
}