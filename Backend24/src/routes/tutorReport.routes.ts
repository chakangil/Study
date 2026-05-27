import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createTutorReportController,
  getTutorReportBySessionController,
  getTutorReportInputDataController,
  listTutorReportsController,
} from "../controllers/tutorReport.controller";

const tutorReportRoutes = Router();

tutorReportRoutes.use(authMiddleware);

tutorReportRoutes.post("/", createTutorReportController);

tutorReportRoutes.get(
  "/session/:sessionId/input-data",
  getTutorReportInputDataController
);

tutorReportRoutes.get("/session/:sessionId", getTutorReportBySessionController);

tutorReportRoutes.get("/", listTutorReportsController);

export default tutorReportRoutes;