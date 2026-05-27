import { pool } from "../config/db";
import {
  QuizRow,
  CreateQuizRepoInput,
  UpdateQuizRepoInput,
  QuizApiResponse,
} from "../types/quiz.types";

export function rowToApi(row: QuizRow): QuizApiResponse {
  return {
    quizId: row.quiz_id,
    documentId: row.document_id,
    chunkId: row.chunk_id,
    quizTopic: row.quiz_topic,
    conceptName: row.concept_name,
    question: row.question,
    options: row.options,
    answer: row.answer,
    explanation: row.explanation,
    difficultyLevel: row.difficulty_level,
    createdAt: row.created_at,
  };
}

export async function findChunkByIdAndDocumentId(
  chunkId: number,
  documentId: number
): Promise<{ chunk_id: number; document_id: number } | null> {
  const result = await pool.query<{ chunk_id: number; document_id: number }>(
    `
    SELECT chunk_id, document_id
    FROM document_chunks
    WHERE chunk_id = $1
      AND document_id = $2
    `,
    [chunkId, documentId]
  );

  return result.rows[0] ?? null;
}

export async function createQuiz(input: CreateQuizRepoInput): Promise<number> {
  const result = await pool.query<{ quiz_id: number }>(
    `
    INSERT INTO quizzes (
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level
    )
    VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)
    RETURNING quiz_id
    `,
    [
      input.documentId,
      input.chunkId ?? null,
      input.quizTopic ?? null,
      input.conceptName ?? null,
      input.question,
      JSON.stringify(input.options),
      input.answer,
      input.explanation ?? null,
      input.difficultyLevel ?? 1,
    ]
  );

  return result.rows[0].quiz_id;
}

export async function createQuizzesBatch(
  quizzes: CreateQuizRepoInput[]
): Promise<number[]> {
  if (quizzes.length === 0) {
    return [];
  }

  const values: unknown[] = [];

  const placeholders = quizzes.map((quiz, index) => {
    const base = index * 9;

    values.push(
      quiz.documentId,
      quiz.chunkId ?? null,
      quiz.quizTopic ?? null,
      quiz.conceptName ?? null,
      quiz.question,
      JSON.stringify(quiz.options),
      quiz.answer,
      quiz.explanation ?? null,
      quiz.difficultyLevel ?? 1
    );

    return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${
      base + 5
    }, $${base + 6}::jsonb, $${base + 7}, $${base + 8}, $${base + 9})`;
  });

  const result = await pool.query<{ quiz_id: number }>(
    `
    INSERT INTO quizzes (
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level
    )
    VALUES ${placeholders.join(", ")}
    RETURNING quiz_id
    `,
    values
  );

  return result.rows.map((row) => row.quiz_id);
}

export async function findQuizById(quizId: number): Promise<QuizRow | null> {
  const result = await pool.query<QuizRow>(
    `
    SELECT
      quiz_id,
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level,
      created_at
    FROM quizzes
    WHERE quiz_id = $1
    `,
    [quizId]
  );

  return result.rows[0] ?? null;
}

export async function listQuizzesByDocument(
  documentId: number
): Promise<QuizRow[]> {
  const result = await pool.query<QuizRow>(
    `
    SELECT
      quiz_id,
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level,
      created_at
    FROM quizzes
    WHERE document_id = $1
    ORDER BY quiz_id DESC
    `,
    [documentId]
  );

  return result.rows;
}

export async function updateQuiz(
  quizId: number,
  input: UpdateQuizRepoInput
): Promise<QuizRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let index = 1;

  if (input.chunkId !== undefined) {
    fields.push(`chunk_id = $${index++}`);
    values.push(input.chunkId);
  }

  if (input.quizTopic !== undefined) {
    fields.push(`quiz_topic = $${index++}`);
    values.push(input.quizTopic);
  }

  if (input.conceptName !== undefined) {
    fields.push(`concept_name = $${index++}`);
    values.push(input.conceptName);
  }

  if (input.question !== undefined) {
    fields.push(`question = $${index++}`);
    values.push(input.question);
  }

  if (input.options !== undefined) {
    fields.push(`options = $${index++}::jsonb`);
    values.push(JSON.stringify(input.options));
  }

  if (input.answer !== undefined) {
    fields.push(`answer = $${index++}`);
    values.push(input.answer);
  }

  if (input.explanation !== undefined) {
    fields.push(`explanation = $${index++}`);
    values.push(input.explanation);
  }

  if (input.difficultyLevel !== undefined) {
    fields.push(`difficulty_level = $${index++}`);
    values.push(input.difficultyLevel);
  }

  if (fields.length === 0) {
    return findQuizById(quizId);
  }

  values.push(quizId);

  const result = await pool.query<QuizRow>(
    `
    UPDATE quizzes
    SET ${fields.join(", ")}
    WHERE quiz_id = $${index}
    RETURNING
      quiz_id,
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level,
      created_at
    `,
    values
  );

  return result.rows[0] ?? null;
}

export async function deleteQuiz(quizId: number): Promise<QuizRow | null> {
  const result = await pool.query<QuizRow>(
    `
    DELETE FROM quizzes
    WHERE quiz_id = $1
    RETURNING
      quiz_id,
      document_id,
      chunk_id,
      quiz_topic,
      concept_name,
      question,
      options,
      answer,
      explanation,
      difficulty_level,
      created_at
    `,
    [quizId]
  );

  return result.rows[0] ?? null;
}