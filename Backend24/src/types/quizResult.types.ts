export interface QuizResultRow {
  result_id: number;
  user_id: number;
  quiz_id: number;
  selected_answer: string | null;
  is_correct: boolean | null;
  solved_at: Date;
  session_id: number;
}

export interface CreateQuizResultRepoInput {
  user_id: number;
  session_id: number;
  quiz_id: number;
  selected_answer: string | null;
  is_correct: boolean | null;
}

export interface QuizResultApiResponse {
  result_id: number;
  user_id: number;
  session_id: number;
  quiz_id: number;
  selected_answer: string | null;
  is_correct: boolean | null;
  solved_at: Date;
}