import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createQuizResultController,
  createQuizResultsBatchController,
  listQuizResultsController,
  getQuizResultStatsController,
  deleteQuizResultsController,
} from "../controllers/quizResult.controller";

const quizResultRoutes = Router();

quizResultRoutes.use(authMiddleware);

quizResultRoutes.get("/stats", getQuizResultStatsController);
quizResultRoutes.post("/batch", createQuizResultsBatchController);

quizResultRoutes.post("/", createQuizResultController);
quizResultRoutes.get("/", listQuizResultsController);
quizResultRoutes.delete("/", deleteQuizResultsController);

export default quizResultRoutes;