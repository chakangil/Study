import { AppError } from "../utils/errors";
import { findDocumentById } from "../repositories/documents.repo";
import {
  createQuiz,
  createQuizzesBatch,
  findChunkByIdAndDocumentId,
  findQuizById,
  listQuizzesByDocument,
  updateQuiz,
  deleteQuiz,
  rowToApi,
} from "../repositories/quizzes.repo";
import { QuizApiResponse } from "../types/quiz.types";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function validateDifficultyLevel(value: number): void {
  if (!Number.isInteger(value) || value < 1 || value > 3) {
    throw new AppError(
      400,
      "INVALID_DIFFICULTY_LEVEL",
      "difficulty_level must be an integer between 1 and 3"
    );
  }
}

function validateOptions(options: unknown): asserts options is string[] {
  if (
    !Array.isArray(options) ||
    options.length < 2 ||
    !options.every((opt) => typeof opt === "string" && opt.trim().length > 0)
  ) {
    throw new AppError(
      400,
      "INVALID_OPTIONS",
      "options must be an array of at least 2 non-empty strings"
    );
  }
}

function normalizeOptions(options: string[]): string[] {
  return options.map((opt) => opt.trim());
}

function normalizeOptionalText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function validateAnswer(answer: unknown, options: string[]): string {
  if (typeof answer !== "string" || answer.trim().length === 0) {
    throw new AppError(400, "INVALID_ANSWER", "answer is required");
  }

  const normalizedAnswer = answer.trim();

  if (!options.includes(normalizedAnswer)) {
    throw new AppError(
      400,
      "ANSWER_NOT_IN_OPTIONS",
      "answer must be one of the options"
    );
  }

  return normalizedAnswer;
}

function getOptionalNumberFromQuiz(
  quiz: Record<string, unknown>,
  key: string
): number | undefined {
  const value = quiz[key];

  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return Number(value);
}

function getNullableNumberFromQuiz(
  quiz: Record<string, unknown>,
  key: string
): number | null | undefined {
  const value = quiz[key];

  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  return Number(value);
}

async function validateDocumentOwnership(
  documentId: number,
  userId: number
): Promise<void> {
  if (!isPositiveInteger(documentId)) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid document ID");
  }

  const document = await findDocumentById(documentId, userId);

  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }
}

async function validateChunkForDocument(
  chunkId: number | null | undefined,
  documentId: number
): Promise<void> {
  if (chunkId === undefined || chunkId === null) {
    return;
  }

  if (!isPositiveInteger(chunkId)) {
    throw new AppError(400, "INVALID_CHUNK_ID", "Invalid chunk ID");
  }

  const chunk = await findChunkByIdAndDocumentId(chunkId, documentId);

  if (!chunk) {
    throw new AppError(
      400,
      "INVALID_CHUNK_FOR_DOCUMENT",
      "chunk does not belong to the document"
    );
  }
}

export async function createQuizService(
  userId: number,
  input: {
    documentId: number;
    chunkId?: number | null;
    quizTopic?: unknown;
    conceptName?: unknown;
    question: unknown;
    options: unknown;
    answer: unknown;
    explanation?: unknown;
    difficultyLevel?: number;
  }
): Promise<number> {
  await validateDocumentOwnership(input.documentId, userId);
  await validateChunkForDocument(input.chunkId, input.documentId);

  if (typeof input.question !== "string" || input.question.trim().length === 0) {
    throw new AppError(400, "INVALID_QUESTION", "question is required");
  }

  validateOptions(input.options);

  const normalizedOptions = normalizeOptions(input.options);
  const normalizedAnswer = validateAnswer(input.answer, normalizedOptions);

  const difficultyLevel = input.difficultyLevel ?? 1;
  validateDifficultyLevel(difficultyLevel);

  return createQuiz({
    documentId: input.documentId,
    chunkId: input.chunkId ?? null,
    quizTopic: normalizeOptionalText(input.quizTopic),
    conceptName: normalizeOptionalText(input.conceptName),
    question: input.question.trim(),
    options: normalizedOptions,
    answer: normalizedAnswer,
    explanation: normalizeOptionalText(input.explanation),
    difficultyLevel,
  });
}

export async function createQuizBatchService(
  userId: number,
  input: {
    documentId: number;
    chunkId?: number | null;
    quizTopic?: unknown;
    quizzes: unknown;
  }
): Promise<{ documentId: number; createdCount: number; quizIds: number[] }> {
  await validateDocumentOwnership(input.documentId, userId);
  await validateChunkForDocument(input.chunkId, input.documentId);

  if (!Array.isArray(input.quizzes) || input.quizzes.length === 0) {
    throw new AppError(
      400,
      "INVALID_QUIZZES",
      "quizzes must be a non-empty array"
    );
  }

  const batchQuizTopic = normalizeOptionalText(input.quizTopic);

  const normalizedQuizzes = input.quizzes.map((rawQuiz, index) => {
    if (
      typeof rawQuiz !== "object" ||
      rawQuiz === null ||
      Array.isArray(rawQuiz)
    ) {
      throw new AppError(
        400,
        "INVALID_QUIZ_ITEM",
        `quizzes[${index}] must be an object`
      );
    }

    const quiz = rawQuiz as Record<string, unknown>;

    const itemChunkId =
      getNullableNumberFromQuiz(quiz, "chunk_id") ?? input.chunkId;

    const question = quiz.question;

    if (typeof question !== "string" || question.trim().length === 0) {
      throw new AppError(
        400,
        "INVALID_QUESTION",
        `quizzes[${index}].question is required`
      );
    }

    validateOptions(quiz.options);

    const normalizedOptions = normalizeOptions(quiz.options);
    const normalizedAnswer = validateAnswer(quiz.answer, normalizedOptions);

    const difficultyLevel =
      getOptionalNumberFromQuiz(quiz, "difficulty_level") ?? 1;

    validateDifficultyLevel(difficultyLevel);

    return {
      documentId: input.documentId,
      chunkId: itemChunkId ?? null,
      quizTopic: batchQuizTopic,
      conceptName: normalizeOptionalText(quiz.concept_name),
      question: question.trim(),
      options: normalizedOptions,
      answer: normalizedAnswer,
      explanation: normalizeOptionalText(quiz.explanation),
      difficultyLevel,
    };
  });

  const uniqueChunkIds = Array.from(
    new Set(
      normalizedQuizzes
        .map((quiz) => quiz.chunkId)
        .filter((chunkId): chunkId is number => chunkId !== null)
    )
  );

  for (const chunkId of uniqueChunkIds) {
    await validateChunkForDocument(chunkId, input.documentId);
  }

  const quizIds = await createQuizzesBatch(normalizedQuizzes);

  return {
    documentId: input.documentId,
    createdCount: quizIds.length,
    quizIds,
  };
}

export async function listQuizzesByDocumentService(
  documentId: number,
  userId: number
): Promise<{ documentId: number; quizzes: QuizApiResponse[] }> {
  await validateDocumentOwnership(documentId, userId);

  const rows = await listQuizzesByDocument(documentId);

  return {
    documentId,
    quizzes: rows.map(rowToApi),
  };
}

export async function getQuizByIdService(
  quizId: number,
  userId: number
): Promise<QuizApiResponse> {
  if (!isPositiveInteger(quizId)) {
    throw new AppError(400, "INVALID_QUIZ_ID", "Invalid quiz ID");
  }

  const quiz = await findQuizById(quizId);

  if (!quiz) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const document = await findDocumentById(quiz.document_id, userId);

  if (!document) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  return rowToApi(quiz);
}

export async function updateQuizService(
  quizId: number,
  userId: number,
  input: {
    chunkId?: number | null;
    quizTopic?: unknown;
    conceptName?: unknown;
    question?: unknown;
    options?: unknown;
    answer?: unknown;
    explanation?: unknown;
    difficultyLevel?: number;
  }
): Promise<QuizApiResponse> {
  if (!isPositiveInteger(quizId)) {
    throw new AppError(400, "INVALID_QUIZ_ID", "Invalid quiz ID");
  }

  const quiz = await findQuizById(quizId);

  if (!quiz) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const document = await findDocumentById(quiz.document_id, userId);

  if (!document) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const hasAnyField =
    input.chunkId !== undefined ||
    input.quizTopic !== undefined ||
    input.conceptName !== undefined ||
    input.question !== undefined ||
    input.options !== undefined ||
    input.answer !== undefined ||
    input.explanation !== undefined ||
    input.difficultyLevel !== undefined;

  if (!hasAnyField) {
    throw new AppError(400, "NO_UPDATE_FIELDS", "No fields provided to update");
  }

  await validateChunkForDocument(input.chunkId, quiz.document_id);

  const nextQuestion =
    input.question !== undefined ? input.question : quiz.question;

  if (typeof nextQuestion !== "string" || nextQuestion.trim().length === 0) {
    throw new AppError(400, "INVALID_QUESTION", "question is required");
  }

  let nextOptions: string[];

  if (input.options !== undefined) {
    validateOptions(input.options);
    nextOptions = normalizeOptions(input.options);
  } else {
    nextOptions = quiz.options;
  }

  const nextAnswer = input.answer !== undefined ? input.answer : quiz.answer;
  const normalizedAnswer = validateAnswer(nextAnswer, nextOptions);

  const nextDifficultyLevel =
    input.difficultyLevel !== undefined
      ? input.difficultyLevel
      : quiz.difficulty_level;

  validateDifficultyLevel(nextDifficultyLevel);

  const updated = await updateQuiz(quizId, {
    chunkId: input.chunkId,
    quizTopic:
      input.quizTopic !== undefined
        ? normalizeOptionalText(input.quizTopic)
        : undefined,
    conceptName:
      input.conceptName !== undefined
        ? normalizeOptionalText(input.conceptName)
        : undefined,
    question: input.question !== undefined ? nextQuestion.trim() : undefined,
    options: input.options !== undefined ? nextOptions : undefined,
    answer: input.answer !== undefined ? normalizedAnswer : undefined,
    explanation:
      input.explanation !== undefined
        ? normalizeOptionalText(input.explanation)
        : undefined,
    difficultyLevel:
      input.difficultyLevel !== undefined ? nextDifficultyLevel : undefined,
  });

  if (!updated) {
    throw new AppError(500, "UPDATE_FAILED", "Failed to update quiz");
  }

  return rowToApi(updated);
}

export async function deleteQuizService(
  quizId: number,
  userId: number
): Promise<number> {
  if (!isPositiveInteger(quizId)) {
    throw new AppError(400, "INVALID_QUIZ_ID", "Invalid quiz ID");
  }

  const quiz = await findQuizById(quizId);

  if (!quiz) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const document = await findDocumentById(quiz.document_id, userId);

  if (!document) {
    throw new AppError(404, "QUIZ_NOT_FOUND", "Quiz not found");
  }

  const deleted = await deleteQuiz(quizId);

  if (!deleted) {
    throw new AppError(500, "DELETE_FAILED", "Failed to delete quiz");
  }

  return quizId;
}