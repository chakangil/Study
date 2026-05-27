import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createChunksBulkController,
  getChunkByIdController,
  listChunksController,
} from "../controllers/chunk.controller";

const chunkRoutes = Router();

chunkRoutes.use(authMiddleware);

// POST /api/chunks
// 문서별 chunk 일괄 생성
chunkRoutes.post("/", createChunksBulkController);

// GET /api/chunks?document_id=1
// 문서별 chunk 목록 조회
chunkRoutes.get("/", listChunksController);

// GET /api/chunks/:chunkId
// chunk 상세 조회
chunkRoutes.get("/:chunkId", getChunkByIdController);

export default chunkRoutes;