import { Router } from "express";
import * as subjectsController from "../controllers/subjects.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

/**
 * Subjects API Routes
 *
 * Base URL: /api/subjects
 *
 * 과목(서재) 관리 API
 * 모든 요청은 인증(JWT)이 필요함
 */

// 모든 routes는 인증 필요
router.use(authMiddleware);

// GET /api/subjects - 로그인한 사용자의 과목 목록 조회
router.get("/", subjectsController.getSubjects);

// GET /api/subjects/:id - 특정 과목 상세 조회
router.get("/:id", subjectsController.getSubjectById);

// POST /api/subjects - 새 과목 생성
router.post("/", subjectsController.createSubject);

// PATCH /api/subjects/:id - 특정 과목 정보 수정
router.patch("/:id", subjectsController.updateSubject);

// DELETE /api/subjects/:id - 특정 과목 삭제
router.delete("/:id", subjectsController.deleteSubject);

/**
 * 추후 확장 예정
 *
 * // GET /api/subjects/:id/keywords - 과목 키워드 조회
 * // PATCH /api/subjects/:id/keywords - 과목 키워드 업데이트
 */

export default router;