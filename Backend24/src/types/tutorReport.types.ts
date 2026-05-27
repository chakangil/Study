export type QuizSessionStatus = "IN_PROGRESS" | "COMPLETED";

export interface TutorReportRow {
  report_id: number;
  session_id: number;
  strengths: string | null;
  weaknesses: string | null;
  tutor_feedback: string | null;
  recommended_review: string | null;
  created_at: Date;

  subject_id?: number | null;
  accuracy_rate?: number | string | null;
  correct_count?: number | null;
  total_questions?: number | null;
}

export interface CreateTutorReportRepoInput {
  session_id: number;
  strengths: string | null;
  weaknesses: string | null;
  tutor_feedback: string | null;
  recommended_review: string | null;
}

// 기존 코드에서 CreateTutorReportInput 이름을 import하는 경우 대비용 alias
export type CreateTutorReportInput = CreateTutorReportRepoInput;

export interface CreateTutorReportServiceInput {
  session_id: number;
  strengths?: string | null;
  weaknesses?: string | null;
  tutor_feedback?: string | null;
  recommended_review?: string | null;
}

export interface TutorReportListFilters {
  user_id: number;
  subject_id?: number;
}

export interface TutorReportResponse {
  reportId: number;
  sessionId: number;
  subjectId?: number | null;
  strengths: string | null;
  weaknesses: string | null;
  tutorFeedback: string | null;
  recommendedReview: string | null;
  content: string;
  score?: number;
  correctCount?: number | null;
  totalQuestions?: number | null;
  createdAt: Date;
}

/**
 * GET /api/tutor-reports/session/:sessionId/input-data
 * AI 튜터 리포트 입력 DTO 구성을 위한 session row 타입
 */
export interface TutorReportInputSessionRow {
  session_id: number;
  user_id: number;
  subject_id: number;
  subject_name: string;
  status: QuizSessionStatus;
  total_questions: number;
  correct_count: number | null;
  accuracy_rate: number | string | null;
}

/**
 * AI 튜터 리포트 입력 DTO 구성을 위한 question row 타입
 * quiz_results + quizzes JOIN 결과
 */
export interface TutorReportInputQuestionRow {
  result_id: number;
  quiz_id: number;
  question: string;
  quiz_topic: string | null;
  concept_name: string | null;
  options: unknown;
  answer: string;
  selected_answer: string | null;
  is_correct: boolean | null;
  difficulty_level: number | null;
  explanation: string | null;
}

/**
 * Response는 프로젝트 정책에 따라 camelCase 사용
 */
export interface TutorReportInputQuestionResponse {
  quizId: number;
  question: string;
  conceptName: string | null;
  options: string[];
  answer: string;
  selectedAnswer: string | null;
  isCorrect: boolean | null;
  difficultyLevel: number | null;
  explanation: string | null;
}

export interface TutorReportInputDataResponse {
  subjectName: string;
  quizTopic: string | null;
  totalQuestions: number;
  correctCount: number;
  accuracyRate: number;
  questions: TutorReportInputQuestionResponse[];
}