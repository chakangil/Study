import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import * as studyLogController from "../controllers/studyLog.controller";

const router = Router();

router.post("/", authMiddleware, studyLogController.createStudyLog);
router.get("/", authMiddleware, studyLogController.getStudyLogs);
router.get("/:logId", authMiddleware, studyLogController.getStudyLogById);
router.patch("/:logId", authMiddleware, studyLogController.updateStudyLog);
router.delete("/:logId", authMiddleware, studyLogController.deleteStudyLog);

export default router;