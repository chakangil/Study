import {
  createDocument,
  findDocumentById,
  listDocuments,
  updateDocument,
  updateDocumentStatus,
  deleteDocument,
  DocumentRow,
  CreateDocumentParams,
  UpdateDocumentParams,
  UpdateStatusParams,
  ListDocumentsFilters,
} from "../repositories/documents.repo";
import { findSubjectById } from "../repositories/subjects.repo";
import { AppError } from "../utils/errors";
import { deleteFile } from "../utils/fileUtils";
import path from "path";

async function validateSubjectOwnership(
  subjectId: number | null | undefined,
  userId: number
): Promise<void> {
  if (subjectId === null || subjectId === undefined) {
    return;
  }

  const subject = await findSubjectById(subjectId, userId);

  if (!subject) {
    throw new AppError(
      404,
      "SUBJECT_NOT_FOUND",
      "Subject not found or not owned by user"
    );
  }
}

export async function uploadDocumentService(
  params: CreateDocumentParams
): Promise<{
  documentId: number;
  subjectId: number | null;
  title: string;
  processingStatus: string;
  originalFilename: string;
  fileSize: number | null;
}> {
  await validateSubjectOwnership(params.subjectId, params.userId);

  const documentId = await createDocument(params);

  return {
    documentId,
    subjectId: params.subjectId,
    title: params.title,
    processingStatus: "uploaded",
    originalFilename: params.originalFilename,
    fileSize: params.fileSize,
  };
}

export async function getDocumentService(
  documentId: number,
  userId: number
): Promise<{
  documentId: number;
  subjectId: number | null;
  title: string;
  originalFilename: string;
  storedFilename: string;
  fileType: string;
  mimeType: string | null;
  fileSize: number | null;
  processingStatus: string;
  duration: number | null;
  thumbnailPath: string | null;
  createdAt: Date;
  processedAt: Date | null;
}> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  return {
    documentId: document.document_id,
    subjectId: document.subject_id,
    title: document.title,
    originalFilename: document.original_filename,
    storedFilename: document.stored_filename,
    fileType: document.file_type,
    mimeType: document.mime_type,
    fileSize: document.file_size,
    processingStatus: document.processing_status,
    duration: document.duration,
    thumbnailPath: document.thumbnail_path,
    createdAt: document.created_at,
    processedAt: document.processed_at,
  };
}

export async function listDocumentsService(
  filters: ListDocumentsFilters
): Promise<{
  totalCount: number;
  documents: Array<{
    documentId: number;
    subjectId: number | null;
    title: string;
    originalFilename: string;
    fileType: string;
    fileSize: number | null;
    processingStatus: string;
    createdAt: Date;
    processedAt: Date | null;
    duration: number | null;
    thumbnailPath: string | null;
  }>;
}> {
  const result = await listDocuments(filters);

  return {
    totalCount: result.totalCount,
    documents: result.documents.map((doc) => ({
      documentId: doc.document_id,
      subjectId: doc.subject_id,
      title: doc.title,
      originalFilename: doc.original_filename,
      fileType: doc.file_type,
      fileSize: doc.file_size,
      processingStatus: doc.processing_status,
      createdAt: doc.created_at,
      processedAt: doc.processed_at,
      duration: doc.duration,
      thumbnailPath: doc.thumbnail_path,
    })),
  };
}

export async function updateDocumentService(
  documentId: number,
  userId: number,
  params: UpdateDocumentParams
): Promise<number> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  if (params.title === undefined && params.subjectId === undefined) {
    throw new AppError(
      400,
      "INVALID_BODY",
      "At least one field (title or subjectId) is required"
    );
  }

  if (params.title !== undefined && params.title.trim().length === 0) {
    throw new AppError(400, "INVALID_TITLE", "Title must not be empty");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  await validateSubjectOwnership(params.subjectId, userId);

  const updated = await updateDocument(documentId, userId, {
    title: params.title?.trim(),
    subjectId: params.subjectId,
  });

  if (!updated) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  return updated.document_id;
}

export async function updateDocumentStatusService(
  documentId: number,
  userId: number,
  params: UpdateStatusParams
): Promise<DocumentRow> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const validStatuses = ["uploaded", "processing", "completed", "failed"];

  if (!validStatuses.includes(params.processingStatus)) {
    throw new AppError(
      400,
      "INVALID_STATUS",
      `Status must be one of: ${validStatuses.join(", ")}`
    );
  }

  const updatedDocument = await updateDocumentStatus(documentId, userId, params);

  if (!updatedDocument) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  return updatedDocument;
}

export async function deleteDocumentService(
  documentId: number,
  userId: number
): Promise<number> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await deleteDocument(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  if (document.file_path) {
    const fullPath = path.isAbsolute(document.file_path)
      ? document.file_path
      : path.join(process.cwd(), document.file_path);

    await deleteFile(fullPath);
  }

  if (document.thumbnail_path) {
    const thumbPath = path.isAbsolute(document.thumbnail_path)
      ? document.thumbnail_path
      : path.join(process.cwd(), document.thumbnail_path);

    await deleteFile(thumbPath);
  }

  return document.document_id;
}

export async function getDocumentRowService(
  documentId: number,
  userId: number
): Promise<DocumentRow> {
  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  return document;
}