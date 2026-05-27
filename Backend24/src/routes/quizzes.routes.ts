import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createQuizController,
  getQuizByIdController,
  updateQuizController,
  deleteQuizController,
  createQuizBatchController,
  listQuizzesController,
  getWeakQuizzesController,
} from "../controllers/quizzes.controller";

const quizRouter = Router();

quizRouter.use(authMiddleware);

// 정적 경로 먼저
quizRouter.post("/batch", createQuizBatchController);
quizRouter.get("/weak", getWeakQuizzesController);
quizRouter.get("/", listQuizzesController);

// 동적 경로 나중
quizRouter.post("/", createQuizController);
quizRouter.get("/:quizId", getQuizByIdController);
quizRouter.patch("/:quizId", updateQuizController);
quizRouter.delete("/:quizId", deleteQuizController);

export default quizRouter;