import { Router } from "express";
import * as usersController from "../controllers/users.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

/**
 * Users API Routes
 *
 * Base URL: /api/users
 *
 * 현재 로그인한 사용자 기준으로 동작하는 API
 * 모든 요청은 인증(JWT)이 필요함
 */

// 모든 routes는 인증 필요
router.use(authMiddleware);

// GET /api/users/me - 내 정보 조회
router.get("/me", usersController.getMe);

/**
 * 추후 확장 예정
 *
 * // PATCH /api/users/password - 비밀번호 변경
 * // DELETE /api/users/me - 회원 탈퇴
 * // PATCH /api/users/me - 사용자 프로필 수정
 */

export default router;