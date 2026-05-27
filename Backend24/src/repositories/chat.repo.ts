import { PoolClient } from "pg";
import { pool } from "../config/db";

export interface ChatSessionRow {
  chat_id: number;
  user_id: number;
  document_id: number | null;
  created_at: Date;
  last_message_content?: string | null;
  last_message_created_at?: Date | null;
  message_count?: number;
}

export interface ChatMessageRow {
  message_id: number;
  chat_id: number;
  role: "user" | "assistant";
  content: string;
  created_at: Date;
}

export interface MessageSourceRow {
  source_id: number;
  message_id: number;
  chunk_id: number;
  document_id?: number;
  chunk_order?: number;
  content?: string;
}

export function sessionRowToApi(row: ChatSessionRow) {
  return {
    chatId: row.chat_id,
    userId: row.user_id,
    documentId: row.document_id,
    createdAt: row.created_at,
    lastMessage: row.last_message_content ?? undefined,
    lastMessageAt: row.last_message_created_at ?? undefined,
    messageCount: row.message_count ?? undefined,
  };
}

export function messageRowToApi(row: ChatMessageRow) {
  return {
    messageId: row.message_id,
    chatId: row.chat_id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
  };
}

export async function createChatSession(input: {
  userId: number;
  documentId: number;
}): Promise<ChatSessionRow> {
  const result = await pool.query<ChatSessionRow>(
    `
    INSERT INTO chat_sessions (user_id, document_id)
    VALUES ($1, $2)
    RETURNING chat_id, user_id, document_id, created_at
    `,
    [input.userId, input.documentId]
  );

  return result.rows[0];
}

export async function findChatSessionById(chatId: number): Promise<ChatSessionRow | null> {
  const result = await pool.query<ChatSessionRow>(
    `
    SELECT chat_id, user_id, document_id, created_at
    FROM chat_sessions
    WHERE chat_id = $1
    `,
    [chatId]
  );

  return result.rows[0] ?? null;
}

export async function findChatSessionByIdAndUser(
  chatId: number,
  userId: number
): Promise<ChatSessionRow | null> {
  const result = await pool.query<ChatSessionRow>(
    `
    SELECT chat_id, user_id, document_id, created_at
    FROM chat_sessions
    WHERE chat_id = $1
      AND user_id = $2
    LIMIT 1
    `,
    [chatId, userId]
  );

  return result.rows[0] ?? null;
}

export async function listChatSessionsByUser(input: {
  userId: number;
  documentId?: number;
}): Promise<ChatSessionRow[]> {
  const values: Array<number> = [input.userId];
  let whereClause = "cs.user_id = $1";
  if (input.documentId !== undefined) {
    values.push(input.documentId);
    whereClause += ` AND cs.document_id = $${values.length}`;
  }

  const result = await pool.query<ChatSessionRow>(
    `
    SELECT
      cs.chat_id,
      cs.user_id,
      cs.document_id,
      cs.created_at,
      last_msg.content AS last_message_content,
      last_msg.created_at AS last_message_created_at,
      (
        SELECT COUNT(*)::int
        FROM chat_messages cm_count
        WHERE cm_count.chat_id = cs.chat_id
      ) AS message_count
    FROM chat_sessions cs
    LEFT JOIN LATERAL (
      SELECT cm.content, cm.created_at
      FROM chat_messages cm
      WHERE cm.chat_id = cs.chat_id
      ORDER BY cm.created_at DESC, cm.message_id DESC
      LIMIT 1
    ) last_msg ON true
    WHERE ${whereClause}
    ORDER BY COALESCE(last_msg.created_at, cs.created_at) DESC, cs.chat_id DESC
    `,
    values
  );

  return result.rows;
}

export async function createChatMessage(input: {
  chatId: number;
  role: "user" | "assistant";
  content: string;
  client?: PoolClient;
}): Promise<ChatMessageRow> {
  const runner = input.client ?? pool;
  const result = await runner.query<ChatMessageRow>(
    `
    INSERT INTO chat_messages (chat_id, role, content)
    VALUES ($1, $2, $3)
    RETURNING message_id, chat_id, role, content, created_at
    `,
    [input.chatId, input.role, input.content]
  );

  return result.rows[0];
}

export async function listChatMessagesByChatId(chatId: number): Promise<ChatMessageRow[]> {
  const result = await pool.query<ChatMessageRow>(
    `
    SELECT message_id, chat_id, role, content, created_at
    FROM chat_messages
    WHERE chat_id = $1
    ORDER BY created_at ASC, message_id ASC
    `,
    [chatId]
  );
  return result.rows;
}

export async function createMessageSources(
  messageId: number,
  chunkIds: number[],
  client?: PoolClient
): Promise<void> {
  if (chunkIds.length === 0) {
    return;
  }

  const runner = client ?? pool;
  const values: Array<number> = [];
  const tuples = chunkIds.map((chunkId, index) => {
    const base = index * 2;
    values.push(messageId, chunkId);
    return `($${base + 1}, $${base + 2})`;
  });

  await runner.query(
    `
    INSERT INTO message_sources (message_id, chunk_id)
    VALUES ${tuples.join(", ")}
    ON CONFLICT (message_id, chunk_id) DO NOTHING
    `,
    values
  );
}

export async function listMessageSourcesByChatId(chatId: number): Promise<MessageSourceRow[]> {
  const result = await pool.query<MessageSourceRow>(
    `
    SELECT
      ms.source_id,
      ms.message_id,
      ms.chunk_id,
      dc.document_id,
      dc.chunk_order,
      dc.content
    FROM message_sources ms
    INNER JOIN chat_messages cm ON cm.message_id = ms.message_id
    INNER JOIN document_chunks dc ON dc.chunk_id = ms.chunk_id
    WHERE cm.chat_id = $1
    ORDER BY ms.source_id ASC
    `,
    [chatId]
  );
  return result.rows;
}

export async function deleteMessageSourcesByChatId(chatId: number, client: PoolClient): Promise<void> {
  await client.query(
    `
    DELETE FROM message_sources
    WHERE message_id IN (
      SELECT message_id FROM chat_messages WHERE chat_id = $1
    )
    `,
    [chatId]
  );
}

export async function deleteChatMessagesByChatId(chatId: number, client: PoolClient): Promise<void> {
  await client.query(`DELETE FROM chat_messages WHERE chat_id = $1`, [chatId]);
}

export async function deleteChatSessionById(chatId: number, client: PoolClient): Promise<void> {
  await client.query(`DELETE FROM chat_sessions WHERE chat_id = $1`, [chatId]);
}
