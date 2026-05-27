import { Request, Response, NextFunction } from "express";
import * as studyLogService from "../services/studyLog.service";

export const createStudyLog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const studyLog = await studyLogService.createStudyLog(userId, req.body);

    res.status(201).json({
      success: true,
      data: studyLog,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudyLogs = async (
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
      activity_type: req.query.activity_type
        ? String(req.query.activity_type)
        : undefined,
    };

    const studyLogs = await studyLogService.getStudyLogs(userId, filters);

    res.status(200).json({
      success: true,
      data: studyLogs,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudyLogById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const logId = Number(req.params.logId);

    const studyLog = await studyLogService.getStudyLogById(userId, logId);

    res.status(200).json({
      success: true,
      data: studyLog,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStudyLog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const logId = Number(req.params.logId);

    const studyLog = await studyLogService.updateStudyLog(
      userId,
      logId,
      req.body
    );

    res.status(200).json({
      success: true,
      data: studyLog,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStudyLog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user!.userId;
    const logId = Number(req.params.logId);

    await studyLogService.deleteStudyLog(userId, logId);

    res.status(200).json({
      success: true,
      message: "Study log deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};