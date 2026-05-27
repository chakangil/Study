import { AppError } from "../utils/errors";
import { pool } from "../config/db";
import { findDocumentById } from "../repositories/documents.repo";
import { listChunksByDocumentId } from "../repositories/chunk.repo";
import {
  createChatMessage,
  createChatSession,
  createMessageSources,
  deleteChatMessagesByChatId,
  deleteChatSessionById,
  deleteMessageSourcesByChatId,
  findChatSessionByIdAndUser,
  listChatMessagesByChatId,
  listChatSessionsByUser,
  listMessageSourcesByChatId,
  messageRowToApi,
  sessionRowToApi,
} from "../repositories/chat.repo";
import { generateChatAnswerWithAI } from "./ai/chatAi.service";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function tokenizeQuestion(question: string): string[] {
  return question
    .toLowerCase()
    .split(/[^a-z0-9가-힣]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2)
    .slice(0, 10);
}

function pickTopChunksForQuestion(
  question: string,
  chunks: Array<{
    chunk_id: number;
    content: string;
    chunk_order: number;
    created_at: Date;
  }>
) {
  const tokens = tokenizeQuestion(question);
  const scored = chunks.map((chunk) => {
    const lower = chunk.content.toLowerCase();
    const overlapCount = tokens.reduce((count, token) => {
      return lower.includes(token) ? count + 1 : count;
    }, 0);
    return {
      ...chunk,
      overlapCount,
    };
  });

  return scored
    .sort((a, b) => {
      if (b.overlapCount !== a.overlapCount) {
        return b.overlapCount - a.overlapCount;
      }
      return a.chunk_order - b.chunk_order;
    })
    .slice(0, 5);
}

async function validateChatOwnership(chatId: number, userId: number) {
  const normalizedChatId = Number(chatId);
  const normalizedUserId = Number(userId);

  const chat = await findChatSessionByIdAndUser(normalizedChatId, normalizedUserId);
  console.log("[chat] validate ownership", {
    chatId: normalizedChatId,
    userId: normalizedUserId,
    found: Boolean(chat),
  });

  if (!chat) {
    throw new AppError(404, "CHAT_SESSION_NOT_FOUND", "Chat session not found");
  }
  return chat;
}

export async function createChatSessionService(
  userId: number,
  input: { documentId: number }
): Promise<ReturnType<typeof sessionRowToApi>> {
  if (!isPositiveInteger(input.documentId)) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "documentId is required");
  }

  const document = await findDocumentById(input.documentId, userId);
  if (!document) {
    throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
  }

  const row = await createChatSession({
    userId,
    documentId: input.documentId,
  });

  return sessionRowToApi(row);
}

export async function sendChatMessageService(
  userId: number,
  input: { chatId: number; content: string }
): Promise<{
  userMessage: ReturnType<typeof messageRowToApi>;
  assistantMessage: ReturnType<typeof messageRowToApi>;
  sources: Array<{
    chunkId: number;
    documentId: number;
    chunkOrder: number;
    contentPreview: string;
  }>;
}> {
  if (!isPositiveInteger(input.chatId)) {
    throw new AppError(400, "INVALID_CHAT_ID", "chatId is required");
  }

  if (typeof input.content !== "string" || input.content.trim().length === 0) {
    throw new AppError(400, "INVALID_CONTENT", "content is required");
  }

  const chat = await validateChatOwnership(input.chatId, userId);
  if (!chat.document_id) {
    throw new AppError(400, "INVALID_CHAT_DOCUMENT", "Chat session document is missing");
  }

  const allChunks = await listChunksByDocumentId(chat.document_id);
  const selectedChunks = pickTopChunksForQuestion(
    input.content,
    allChunks.map((chunk) => ({
      chunk_id: chunk.chunk_id,
      content: chunk.content,
      chunk_order: chunk.chunk_order,
      created_at: chunk.created_at,
    }))
  );

  const userMessageRow = await createChatMessage({
    chatId: input.chatId,
    role: "user",
    content: input.content.trim(),
  });

  const assistantAnswer = await generateChatAnswerWithAI({
    question: input.content.trim(),
    documentId: chat.document_id,
    chunks: selectedChunks.map((chunk) => ({
      chunkId: chunk.chunk_id,
      content: chunk.content,
    })),
  });

  const assistantMessageRow = await createChatMessage({
    chatId: input.chatId,
    role: "assistant",
    content: assistantAnswer,
  });

  await createMessageSources(
    assistantMessageRow.message_id,
    selectedChunks.map((chunk) => chunk.chunk_id)
  );

  return {
    userMessage: messageRowToApi(userMessageRow),
    assistantMessage: messageRowToApi(assistantMessageRow),
    sources: selectedChunks.map((chunk) => ({
      chunkId: chunk.chunk_id,
      documentId: chat.document_id as number,
      chunkOrder: chunk.chunk_order,
      contentPreview: chunk.content.slice(0, 160),
    })),
  };
}

export async function listChatMessagesService(
  userId: number,
  chatId: number
): Promise<{
  chatId: number;
  messages: Array<
    ReturnType<typeof messageRowToApi> & {
      sources?: Array<{
        chunkId: number;
        documentId: number;
        chunkOrder: number;
        contentPreview: string;
      }>;
    }
  >;
}> {
  if (!isPositiveInteger(chatId)) {
    throw new AppError(400, "INVALID_CHAT_ID", "Invalid chatId");
  }

  await validateChatOwnership(chatId, userId);

  const messages = await listChatMessagesByChatId(chatId);
  const sourceRows = await listMessageSourcesByChatId(chatId);

  const sourceByMessageId = new Map<
    number,
    Array<{
      chunkId: number;
      documentId: number;
      chunkOrder: number;
      contentPreview: string;
    }>
  >();

  for (const source of sourceRows) {
    const mapped = {
      chunkId: source.chunk_id,
      documentId: source.document_id ?? 0,
      chunkOrder: source.chunk_order ?? 0,
      contentPreview: source.content?.slice(0, 160) ?? "",
    };

    const existing = sourceByMessageId.get(source.message_id) ?? [];
    existing.push(mapped);
    sourceByMessageId.set(source.message_id, existing);
  }

  return {
    chatId,
    messages: messages.map((message) => {
      const api = messageRowToApi(message);
      const sources = sourceByMessageId.get(message.message_id);
      if (message.role === "assistant") {
        return {
          ...api,
          sources: sources ?? [],
        };
      }
      return api;
    }),
  };
}

export async function listChatSessionsService(
  userId: number,
  documentId?: number
): Promise<{ sessions: ReturnType<typeof sessionRowToApi>[] }> {
  if (documentId !== undefined && !isPositiveInteger(documentId)) {
    throw new AppError(400, "INVALID_DOCUMENT_ID", "Invalid documentId");
  }

  if (documentId !== undefined) {
    const document = await findDocumentById(documentId, userId);
    if (!document) {
      throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
    }
  }

  const rows = await listChatSessionsByUser({ userId, documentId });
  return {
    sessions: rows.map(sessionRowToApi),
  };
}

export async function deleteChatSessionService(
  userId: number,
  chatId: number
): Promise<{ deletedChatId: number }> {
  if (!isPositiveInteger(chatId)) {
    throw new AppError(400, "INVALID_CHAT_ID", "Invalid chatId");
  }

  await validateChatOwnership(chatId, userId);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await deleteMessageSourcesByChatId(chatId, client);
    await deleteChatMessagesByChatId(chatId, client);
    await deleteChatSessionById(chatId, client);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return { deletedChatId: chatId };
}
