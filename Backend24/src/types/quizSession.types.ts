export type QuizSessionStatus = "IN_PROGRESS" | "COMPLETED";

export interface QuizSessionRow {
  session_id: number;
  user_id: number;
  subject_id: number;
  status: QuizSessionStatus;
  total_questions: number;
  correct_count: number;
  accuracy_rate: number;
  total_time_seconds: number;
  started_at: Date;
  finished_at: Date | null;
}

export interface CreateQuizSessionRepoInput {
  user_id: number;
  subject_id: number;
  total_questions: number;
}

export interface FinishQuizSessionRepoInput {
  correct_count: number;
  accuracy_rate: number;
  total_time_seconds: number;
}

export interface QuizSessionApiResponse {
  session_id: number;
  user_id: number;
  subject_id: number;
  status: QuizSessionStatus;
  total_questions: number;
  correct_count: number;
  accuracy_rate: number;
  total_time_seconds: number;
  started_at: Date;
  finished_at: Date | null;
}