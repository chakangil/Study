import { Request, Response } from "express";
import fs from "fs";
import { created, ok, fail } from "../utils/response";
import { AppError } from "../utils/errors";
import { getFileTypeFromMime } from "../utils/fileUtils";
import {
  uploadDocumentService,
  listDocumentsService,
  getDocumentService,
  getDocumentRowService,
  updateDocumentService,
  updateDocumentStatusService,
  deleteDocumentService,
} from "../services/documents.service";

function parsePositiveInteger(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return null;
}

function getDocumentIdFromParams(req: Request): number | null {
  const documentIdParam = req.params["documentId"];

  if (!documentIdParam) {
    return null;
  }

  const documentId = Number(documentIdParam);

  if (!Number.isInteger(documentId) || documentId <= 0) {
    return null;
  }

  return documentId;
}

function handleControllerError(
  res: Response,
  err: unknown,
  fallbackMessage: string
): void {
  if (err instanceof AppError) {
    fail(res, err.status, err.code, err.message, err.details);
    return;
  }

  fail(res, 500, "INTERNAL_SERVER_ERROR", fallbackMessage);
}

export async function uploadDocument(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.file) {
    fail(res, 400, "FILE_REQUIRED", "File is required");
    return;
  }

  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const title = req.body.title;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    fail(res, 400, "TITLE_REQUIRED", "Title is required");
    return;
  }

  const rawSubjectId = req.body.subjectId ?? req.body.subject_id;

  let subjectId: number | null = null;

  if (rawSubjectId !== undefined && rawSubjectId !== null && rawSubjectId !== "") {
    const parsedSubjectId = parsePositiveInteger(rawSubjectId);

    if (parsedSubjectId === null) {
      fail(res, 400, "INVALID_SUBJECT_ID", "Invalid subject ID");
      return;
    }

    subjectId = parsedSubjectId;
  }

  try {
    const fileType = getFileTypeFromMime(req.file.mimetype);

    const result = await uploadDocumentService({
      userId: req.user.userId,
      subjectId,
      title: title.trim(),
      originalFilename: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileType,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
    });

    created(res, "Document uploaded successfully", result);
  } catch (err) {
    handleControllerError(res, err, "Failed to upload document");
  }
}

export async function listDocuments(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const rawSubjectId = req.query.subjectId ?? req.query.subject_id;

  let subjectId: number | null | undefined = undefined;

  if (rawSubjectId !== undefined) {
    if (rawSubjectId === "null" || rawSubjectId === null || rawSubjectId === "") {
      subjectId = null;
    } else {
      const value = Array.isArray(rawSubjectId) ? rawSubjectId[0] : rawSubjectId;
      const parsedSubjectId = parsePositiveInteger(value);

      if (parsedSubjectId === null) {
        fail(res, 400, "INVALID_SUBJECT_ID", "Invalid subject ID");
        return;
      }

      subjectId = parsedSubjectId;
    }
  }

  try {
    const result = await listDocumentsService({
      userId: req.user.userId,
      subjectId,
    });

    ok(res, "Documents retrieved successfully", result);
  } catch (err) {
    handleControllerError(res, err, "Failed to retrieve documents");
  }
}

export async function getDocument(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = getDocumentIdFromParams(req);

  if (documentId === null) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "Invalid document ID");
    return;
  }

  try {
    const document = await getDocumentService(documentId, req.user.userId);

    ok(res, "Document retrieved successfully", document);
  } catch (err) {
    handleControllerError(res, err, "Failed to retrieve document");
  }
}

export async function updateDocument(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = getDocumentIdFromParams(req);

  if (documentId === null) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "Invalid document ID");
    return;
  }

  const body = req.body ?? {};
  const rawSubjectId = body.subjectId ?? body.subject_id;

  let subjectId: number | null | undefined = undefined;

  if (rawSubjectId !== undefined) {
    if (rawSubjectId === null || rawSubjectId === "") {
      subjectId = null;
    } else {
      const parsedSubjectId = parsePositiveInteger(rawSubjectId);

      if (parsedSubjectId === null) {
        fail(res, 400, "INVALID_SUBJECT_ID", "Invalid subject ID");
        return;
      }

      subjectId = parsedSubjectId;
    }
  }

  const title = body.title;

  try {
    const updatedDocumentId = await updateDocumentService(
      documentId,
      req.user.userId,
      {
        title,
        subjectId,
      }
    );

    ok(res, "Document updated successfully", {
      documentId: updatedDocumentId,
    });
  } catch (err) {
    handleControllerError(res, err, "Failed to update document");
  }
}

export async function updateDocumentStatus(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = getDocumentIdFromParams(req);

  if (documentId === null) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "Invalid document ID");
    return;
  }

  const body = req.body ?? {};
  const processingStatus = body.processingStatus ?? body.processing_status;

  if (!processingStatus || typeof processingStatus !== "string") {
    fail(res, 400, "INVALID_STATUS", "processing_status is required");
    return;
  }

  let duration: number | null | undefined = undefined;

  if (body.duration !== undefined && body.duration !== null && body.duration !== "") {
    const parsedDuration = Number(body.duration);

    if (!Number.isFinite(parsedDuration) || parsedDuration < 0) {
      fail(res, 400, "INVALID_DURATION", "duration must be a positive number");
      return;
    }

    duration = parsedDuration;
  }

  const thumbnailPath = body.thumbnailPath ?? body.thumbnail_path;

  try {
    const updatedDocument = await updateDocumentStatusService(
      documentId,
      req.user.userId,
      {
        processingStatus,
        duration,
        thumbnailPath,
      }
    );

    ok(res, "Document status updated successfully", {
      documentId: updatedDocument.document_id,
      processingStatus: updatedDocument.processing_status,
      processedAt: updatedDocument.processed_at,
    });
  } catch (err) {
    handleControllerError(res, err, "Failed to update document status");
  }
}

export async function deleteDocumentController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = getDocumentIdFromParams(req);

  if (documentId === null) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "Invalid document ID");
    return;
  }

  try {
    const deletedDocumentId = await deleteDocumentService(
      documentId,
      req.user.userId
    );

    ok(res, "Document deleted successfully", {
      deletedDocumentId,
    });
  } catch (err) {
    handleControllerError(res, err, "Failed to delete document");
  }
}

export async function getDocumentContent(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentId = getDocumentIdFromParams(req);

  if (documentId === null) {
    fail(res, 400, "INVALID_DOCUMENT_ID", "Invalid document ID");
    return;
  }

  try {
    const document = await getDocumentRowService(documentId, req.user.userId);

    if (!fs.existsSync(document.file_path)) {
      fail(res, 404, "FILE_NOT_FOUND", "File not found");
      return;
    }

    res.download(document.file_path, document.original_filename);
  } catch (err) {
    handleControllerError(res, err, "Failed to retrieve document content");
  }
}