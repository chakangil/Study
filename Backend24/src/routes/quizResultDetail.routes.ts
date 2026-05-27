import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createQuizResultDetailController,
  getQuizResultDetailByResultController,
  listQuizResultDetailsBySessionController,
} from "../controllers/quizResultDetail.controller";

const quizResultDetailRoutes = Router();

quizResultDetailRoutes.use(authMiddleware);

quizResultDetailRoutes.post("/", createQuizResultDetailController);
quizResultDetailRoutes.get(
  "/result/:resultId",
  getQuizResultDetailByResultController
);
quizResultDetailRoutes.get(
  "/session/:sessionId",
  listQuizResultDetailsBySessionController
);

export default quizResultDetailRoutes;