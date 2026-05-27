import { AppError } from "../utils/errors";
import * as studyLogRepo from "../repositories/studyLog.repo";
import {
  CreateStudyLogRequest,
  UpdateStudyLogRequest,
  StudyActivityType,
} from "../types/studyLog.types";

const allowedActivityTypes: StudyActivityType[] = [
  "reading",
  "watching",
  "quiz",
  "flashcard",
];

export const createStudyLog = async (
  userId: number,
  data: CreateStudyLogRequest
) => {
  if (!data.activity_type) {
    throw new AppError(
      400,
      "ACTIVITY_TYPE_REQUIRED",
      "activity_type is required"
    );
  }

  if (!allowedActivityTypes.includes(data.activity_type)) {
    throw new AppError(
      400,
      "INVALID_ACTIVITY_TYPE",
      "activity_type must be one of reading, watching, quiz, flashcard"
    );
  }

  if (data.duration_seconds !== undefined && data.duration_seconds < 0) {
    throw new AppError(
      400,
      "INVALID_DURATION_SECONDS",
      "duration_seconds must be greater than or equal to 0"
    );
  }

  return studyLogRepo.createStudyLog(userId, data);
};

export const getStudyLogs = async (
  userId: number,
  filters: {
    subject_id?: number;
    document_id?: number;
    activity_type?: string;
  }
) => {
  if (
    filters.activity_type !== undefined &&
    !allowedActivityTypes.includes(filters.activity_type as StudyActivityType)
  ) {
    throw new AppError(
      400,
      "INVALID_ACTIVITY_TYPE",
      "activity_type must be one of reading, watching, quiz, flashcard"
    );
  }

  return studyLogRepo.findStudyLogsByUser(userId, filters);
};

export const getStudyLogById = async (userId: number, logId: number) => {
  const studyLog = await studyLogRepo.findStudyLogById(logId);

  if (!studyLog || Number(studyLog.user_id) !== userId) {
    throw new AppError(404, "STUDY_LOG_NOT_FOUND", "Study log not found");
  }

  return studyLog;
};

export const updateStudyLog = async (
  userId: number,
  logId: number,
  data: UpdateStudyLogRequest
) => {
  await getStudyLogById(userId, logId);

  if (
    data.activity_type !== undefined &&
    !allowedActivityTypes.includes(data.activity_type)
  ) {
    throw new AppError(
      400,
      "INVALID_ACTIVITY_TYPE",
      "activity_type must be one of reading, watching, quiz, flashcard"
    );
  }

  if (data.duration_seconds !== undefined && data.duration_seconds < 0) {
    throw new AppError(
      400,
      "INVALID_DURATION_SECONDS",
      "duration_seconds must be greater than or equal to 0"
    );
  }

  const updated = await studyLogRepo.updateStudyLog(logId, data);

  if (!updated) {
    throw new AppError(400, "NO_UPDATE_FIELDS", "No fields to update");
  }

  return updated;
};

export const deleteStudyLog = async (userId: number, logId: number) => {
  await getStudyLogById(userId, logId);
  return studyLogRepo.deleteStudyLog(logId);
};