import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import * as flashcardController from "../controllers/flashcard.controller";

const router = Router();

router.post("/", authMiddleware, flashcardController.createFlashcard);
router.get("/", authMiddleware, flashcardController.getFlashcards);
router.get("/:cardId", authMiddleware, flashcardController.getFlashcardById);
router.patch("/:cardId", authMiddleware, flashcardController.updateFlashcard);
router.delete("/:cardId", authMiddleware, flashcardController.deleteFlashcard);

export default router;