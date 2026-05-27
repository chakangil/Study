import { Request, Response, NextFunction } from "express";
import * as flashcardService from "../services/flashcard.service";

export const createFlashcard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const flashcard = await flashcardService.createFlashcard(userId, req.body);

    res.status(201).json({
      success: true,
      data: flashcard,
    });
  } catch (error) {
    next(error);
  }
};

export const getFlashcards = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;

    const filters = {
      subject_id: req.query.subject_id
        ? Number(req.query.subject_id)
        : undefined,
      document_id: req.query.document_id
        ? Number(req.query.document_id)
        : undefined,
      chunk_id: req.query.chunk_id ? Number(req.query.chunk_id) : undefined,
      is_memorized:
        req.query.is_memorized !== undefined
          ? req.query.is_memorized === "true"
          : undefined,
    };

    const flashcards = await flashcardService.getFlashcards(userId, filters);

    res.status(200).json({
      success: true,
      data: flashcards,
    });
  } catch (error) {
    next(error);
  }
};

export const getFlashcardById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const cardId = Number(req.params.cardId);

    const flashcard = await flashcardService.getFlashcardById(userId, cardId);

    res.status(200).json({
      success: true,
      data: flashcard,
    });
  } catch (error) {
    next(error);
  }
};

export const updateFlashcard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const cardId = Number(req.params.cardId);

    const flashcard = await flashcardService.updateFlashcard(
      userId,
      cardId,
      req.body
    );

    res.status(200).json({
      success: true,
      data: flashcard,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteFlashcard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const cardId = Number(req.params.cardId);

    await flashcardService.deleteFlashcard(userId, cardId);

    res.status(200).json({
      success: true,
      message: "Flashcard deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};