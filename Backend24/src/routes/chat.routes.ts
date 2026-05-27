import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createChatSessionController,
  deleteChatSessionController,
  listChatMessagesController,
  listChatSessionsController,
  sendChatMessageController,
} from "../controllers/chat.controller";

const chatRoutes = Router();

chatRoutes.use(authMiddleware);

chatRoutes.post("/sessions", createChatSessionController);
chatRoutes.post("/messages", sendChatMessageController);
chatRoutes.get("/sessions/:chatId/messages", listChatMessagesController);
chatRoutes.get("/sessions", listChatSessionsController);
chatRoutes.delete("/sessions/:chatId", deleteChatSessionController);

export default chatRoutes;
