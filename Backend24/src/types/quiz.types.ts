export interface QuizRow {
  quiz_id: number;
  document_id: number;
  chunk_id: number | null;
  quiz_topic: string | null;
  concept_name: string | null;
  question: string;
  options: string[];
  answer: string;
  explanation: string | null;
  difficulty_level: number;
  created_at: Date;
}

export interface CreateQuizRepoInput {
  documentId: number;
  chunkId?: number | null;
  quizTopic?: string | null;
  conceptName?: string | null;
  question: string;
  options: string[];
  answer: string;
  explanation?: string | null;
  difficultyLevel?: number;
}

export interface UpdateQuizRepoInput {
  chunkId?: number | null;
  quizTopic?: string | null;
  conceptName?: string | null;
  question?: string;
  options?: string[];
  answer?: string;
  explanation?: string | null;
  difficultyLevel?: number;
}

export interface QuizApiResponse {
  quizId: number;
  documentId: number;
  chunkId: number | null;
  quizTopic: string | null;
  conceptName: string | null;
  question: string;
  options: string[];
  answer: string;
  explanation: string | null;
  difficultyLevel: number;
  createdAt: Date;
}