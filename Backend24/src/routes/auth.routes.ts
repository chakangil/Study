import { Router } from "express";
import * as authController from "../controllers/auth.controller";

const router = Router();

/**
 * Auth API Routes
 *
 * Base URL: /api/auth
 *
 * 1. POST /api/auth/register
 *    - 회원가입
 *    - Request Body:
 *      {
 *        "email": "test@example.com",
 *        "password": "1234",
 *        "name": "홍길동"
 *      }
 *
 * 2. POST /api/auth/login
 *    - 로그인
 *    - Request Body:
 *      {
 *        "email": "test@example.com",
 *        "password": "1234"
 *      }
 *
 * 3. GET /api/auth/check-email?email=test@example.com
 *    - 이메일 중복 확인
 */

// POST /api/auth/register - 회원가입
router.post("/register", authController.register);

// POST /api/auth/login - 로그인
router.post("/login", authController.login);

// GET /api/auth/check-email - 이메일 중복 확인
router.get("/check-email", authController.checkEmail);

/**
 * 추후 확장 예정
 *
 * // POST /api/auth/logout - 로그아웃
 * // POST /api/auth/refresh - access token 재발급
 * // POST /api/auth/forgot-password - 비밀번호 재설정 요청
 */

export default router;