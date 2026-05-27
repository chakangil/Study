export type QuizSessionStatus = "IN_PROGRESS" | "COMPLETED";

export interface QuizResultDetailRow {
  detail_id: number;
  result_id: number;
  reasoning: string | null;
  created_at: Date;
}

export interface QuizResultForDetailRow {
  result_id: number;
  session_id: number;
  user_id: number;
  quiz_id: number;
  selected_answer: string | null;
  is_correct: boolean | null;
  solved_at: Date;
  session_status: QuizSessionStatus;
}

export interface QuizResultDetailWithQuizRow {
  detail_id: number;
  result_id: number;
  reasoning: string | null;
  created_at: Date;

  session_id: number;
  quiz_id: number;
  question: string;
  quiz_topic: string | null;
  concept_name: string | null;
  selected_answer: string | null;
  is_correct: boolean | null;
  answer: string;
  explanation: string | null;
}

export interface CreateQuizResultDetailRepoInput {
  result_id: number;
  reasoning: string;
}

export interface CreateQuizResultDetailServiceInput {
  result_id: number;
  reasoning: string;
}

export interface QuizResultDetailResponse {
  detailId: number;
  resultId: number;
  reasoning: string | null;
  createdAt: Date;
}

export interface QuizResultDetailWithQuizResponse {
  detailId: number;
  resultId: number;
  sessionId: number;
  quizId: number;
  question: string;
  quizTopic: string | null;
  conceptName: string | null;
  selectedAnswer: string | null;
  isCorrect: boolean | null;
  correctAnswer: string;
  explanation: string | null;
  reasoning: string | null;
  createdAt: Date;
}