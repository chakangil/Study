import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createSummaryController,
  generateSummariesWithAIController,
  listSummariesForDocument,
  getSummaryController,
  updateSummaryController,
  deleteSummaryController,
} from "../controllers/summary.controller";

const summaryRouter = Router();

summaryRouter.use(authMiddleware);

summaryRouter.post("/generate", generateSummariesWithAIController);

summaryRouter.post("/", createSummaryController);

summaryRouter.get("/", listSummariesForDocument);

summaryRouter.get("/:summaryId", getSummaryController);

summaryRouter.patch("/:summaryId", updateSummaryController);

summaryRouter.delete("/:summaryId", deleteSummaryController);

export default summaryRouter;
