import { pool } from "../config/db";
import {
  CreateFlashcardRequest,
  UpdateFlashcardRequest,
} from "../types/flashcard.types";

export const createFlashcard = async (
  userId: number,
  data: CreateFlashcardRequest
) => {
  const query = `
    INSERT INTO flashcards (
      user_id,
      subject_id,
      document_id,
      chunk_id,
      front_text,
      back_text,
      priority
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *;
  `;

  const values = [
    userId,
    data.subject_id ?? null,
    data.document_id ?? null,
    data.chunk_id ?? null,
    data.front_text,
    data.back_text,
    data.priority ?? 1,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const findFlashcardsByUser = async (
  userId: number,
  filters: {
    subject_id?: number;
    document_id?: number;
    chunk_id?: number;
    is_memorized?: boolean;
  }
) => {
  const values: any[] = [userId];
  let index = 2;

  let query = `
    SELECT *
    FROM flashcards
    WHERE user_id = $1
  `;

  if (filters.subject_id !== undefined) {
    query += ` AND subject_id = $${index++}`;
    values.push(filters.subject_id);
  }

  if (filters.document_id !== undefined) {
    query += ` AND document_id = $${index++}`;
    values.push(filters.document_id);
  }

  if (filters.chunk_id !== undefined) {
    query += ` AND chunk_id = $${index++}`;
    values.push(filters.chunk_id);
  }

  if (filters.is_memorized !== undefined) {
    query += ` AND is_memorized = $${index++}`;
    values.push(filters.is_memorized);
  }

  query += ` ORDER BY created_at DESC;`;

  const result = await pool.query(query, values);
  return result.rows;
};

export const findFlashcardById = async (cardId: number) => {
  const result = await pool.query(
    `
    SELECT *
    FROM flashcards
    WHERE card_id = $1;
    `,
    [cardId]
  );

  return result.rows[0];
};

export const updateFlashcard = async (
  cardId: number,
  data: UpdateFlashcardRequest
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let index = 1;

  if (data.front_text !== undefined) {
    fields.push(`front_text = $${index++}`);
    values.push(data.front_text);
  }

  if (data.back_text !== undefined) {
    fields.push(`back_text = $${index++}`);
    values.push(data.back_text);
  }

  if (data.is_memorized !== undefined) {
    fields.push(`is_memorized = $${index++}`);
    values.push(data.is_memorized);

    if (data.is_memorized === true) {
      fields.push(`last_reviewed_at = NOW()`);
    }
  }

  if (data.priority !== undefined) {
    fields.push(`priority = $${index++}`);
    values.push(data.priority);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(cardId);

  const query = `
    UPDATE flashcards
    SET ${fields.join(", ")}
    WHERE card_id = $${index}
    RETURNING *;
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const deleteFlashcard = async (cardId: number) => {
  const result = await pool.query(
    `
    DELETE FROM flashcards
    WHERE card_id = $1
    RETURNING *;
    `,
    [cardId]
  );

  return result.rows[0];
};