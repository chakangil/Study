import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createQuizSessionController,
  getQuizSessionByIdController,
  getActiveQuizSessionController,
  finishQuizSessionController,
  deleteQuizSessionController,
} from "../controllers/quizSession.controller";

const quizSessionRoutes = Router();

quizSessionRoutes.use(authMiddleware);

quizSessionRoutes.get("/active", getActiveQuizSessionController);
quizSessionRoutes.post("/", createQuizSessionController);
quizSessionRoutes.get("/:sessionId", getQuizSessionByIdController);
quizSessionRoutes.post("/:sessionId/finish", finishQuizSessionController);
quizSessionRoutes.delete("/:sessionId", deleteQuizSessionController);

export default quizSessionRoutes;