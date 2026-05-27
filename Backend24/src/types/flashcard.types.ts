export interface CreateFlashcardRequest {
  subject_id?: number | null;
  document_id?: number | null;
  chunk_id?: number | null;
  front_text: string;
  back_text: string;
  priority?: number;
}

export interface UpdateFlashcardRequest {
  front_text?: string;
  back_text?: string;
  is_memorized?: boolean;
  priority?: number;
}

export interface FlashcardRow {
  card_id: number;
  user_id: number;
  subject_id: number | null;
  document_id: number | null;
  chunk_id: number | null;
  front_text: string;
  back_text: string;
  is_memorized: boolean | null;
  priority: number | null;
  last_reviewed_at: Date | null;
  created_at: Date | null;
}