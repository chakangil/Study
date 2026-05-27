import { Request, Response } from "express";
import { AppError } from "../utils/errors";
import { created, fail, ok } from "../utils/response";
import {
  createChatSessionService,
  deleteChatSessionService,
  listChatMessagesService,
  listChatSessionsService,
  sendChatMessageService,
} from "../services/chat.service";

export async function createChatSessionController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result = await createChatSessionService(req.user.userId, {
      documentId: Number(body.documentId),
    });
    created(res, "채팅방이 생성되었습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }
    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create chat session");
  }
}

export async function sendChatMessageController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const body = req.body ?? {};

  try {
    const result = await sendChatMessageService(req.user.userId, {
      chatId: Number(body.chatId),
      content: body.content,
    });
    ok(res, "메시지가 전송되었습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }
    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to send chat message");
  }
}

export async function listChatMessagesController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const chatId = Number(req.params.chatId);

  try {
    const result = await listChatMessagesService(req.user.userId, chatId);
    ok(res, "대화 내역을 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }
    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch chat messages");
  }
}

export async function listChatSessionsController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const documentIdParam = Array.isArray(req.query.documentId)
    ? req.query.documentId[0]
    : req.query.documentId;
  const documentId =
    typeof documentIdParam === "string" && documentIdParam.length > 0
      ? Number(documentIdParam)
      : undefined;

  try {
    const result = await listChatSessionsService(req.user.userId, documentId);
    ok(res, "채팅방 목록을 조회했습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }
    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to list chat sessions");
  }
}

export async function deleteChatSessionController(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user?.userId) {
    fail(res, 401, "UNAUTHORIZED", "User not authenticated");
    return;
  }

  const chatId = Number(req.params.chatId);

  try {
    const result = await deleteChatSessionService(req.user.userId, chatId);
    ok(res, "채팅방이 삭제되었습니다.", result);
  } catch (err) {
    if (err instanceof AppError) {
      fail(res, err.status, err.code, err.message, err.details);
      return;
    }
    fail(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete chat session");
  }
}
