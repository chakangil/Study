export type StudyActivityType = "reading" | "watching" | "quiz" | "flashcard";

export interface CreateStudyLogRequest {
  subject_id?: number | null;
  document_id?: number | null;
  activity_type: StudyActivityType;
  start_time?: string | null;
  end_time?: string | null;
  duration_seconds?: number;
}

export interface UpdateStudyLogRequest {
  subject_id?: number | null;
  document_id?: number | null;
  activity_type?: StudyActivityType;
  start_time?: string | null;
  end_time?: string | null;
  duration_seconds?: number;
}

export interface StudyLogRow {
  log_id: number;
  user_id: number;
  subject_id: number | null;
  document_id: number | null;
  activity_type: StudyActivityType;
  start_time: Date | null;
  end_time: Date | null;
  duration_seconds: number | null;
}