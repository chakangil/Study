import { AppError } from "../utils/errors";
import * as flashcardRepo from "../repositories/flashcard.repo";
import {
  CreateFlashcardRequest,
  UpdateFlashcardRequest,
} from "../types/flashcard.types";

export const createFlashcard = async (
  userId: number,
  data: CreateFlashcardRequest
) => {
  if (!data.front_text || !data.front_text.trim()) {
    throw new AppError(400, "FRONT_TEXT_REQUIRED", "front_text is required");
  }

  if (!data.back_text || !data.back_text.trim()) {
    throw new AppError(400, "BACK_TEXT_REQUIRED", "back_text is required");
  }

  if (data.priority !== undefined && (data.priority < 1 || data.priority > 3)) {
    throw new AppError(
      400,
      "INVALID_PRIORITY",
      "priority must be between 1 and 3"
    );
  }

  return flashcardRepo.createFlashcard(userId, data);
};

export const getFlashcards = async (
  userId: number,
  filters: {
    subject_id?: number;
    document_id?: number;
    chunk_id?: number;
    is_memorized?: boolean;
  }
) => {
  return flashcardRepo.findFlashcardsByUser(userId, filters);
};

export const getFlashcardById = async (userId: number, cardId: number) => {
  const flashcard = await flashcardRepo.findFlashcardById(cardId);

  if (!flashcard || Number(flashcard.user_id) !== userId) {
    throw new AppError(404, "FLASHCARD_NOT_FOUND", "Flashcard not found");
  }

  return flashcard;
};

export const updateFlashcard = async (
  userId: number,
  cardId: number,
  data: UpdateFlashcardRequest
) => {
  await getFlashcardById(userId, cardId);

  if (
    data.front_text !== undefined &&
    (!data.front_text || !data.front_text.trim())
  ) {
    throw new AppError(400, "FRONT_TEXT_REQUIRED", "front_text cannot be empty");
  }

  if (
    data.back_text !== undefined &&
    (!data.back_text || !data.back_text.trim())
  ) {
    throw new AppError(400, "BACK_TEXT_REQUIRED", "back_text cannot be empty");
  }

  if (data.priority !== undefined && (data.priority < 1 || data.priority > 3)) {
    throw new AppError(
      400,
      "INVALID_PRIORITY",
      "priority must be between 1 and 3"
    );
  }

  const updated = await flashcardRepo.updateFlashcard(cardId, data);

  if (!updated) {
    throw new AppError(400, "NO_UPDATE_FIELDS", "No fields to update");
  }

  return updated;
};

export const deleteFlashcard = async (userId: number, cardId: number) => {
  await getFlashcardById(userId, cardId);
  return flashcardRepo.deleteFlashcard(cardId);
};