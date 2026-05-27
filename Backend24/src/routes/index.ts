import { Router } from "express";
import authRoutes from "./auth.routes";
import usersRoutes from "./users.routes";
import subjectsRoutes from "./subjects.routes";
import documentsRouter from "./documents.routes";
import chunkRoutes from "./chunk.routes";
import summaryRouter from "./summary.routes";
import quizRouter from "./quizzes.routes";
import quizSessionRoutes from "./quizSession.routes";
import quizResultRoutes from "./quizResult.routes";
import quizResultDetailRoutes from "./quizResultDetail.routes";
import tutorReportRoutes from "./tutorReport.routes";
import chatRoutes from "./chat.routes";
import flashcardRoutes from "./flashcard.routes";
import studyLogRoutes from "./studyLog.routes";

const router = Router();

/**
 * API Root Router
 *
 * Base URL: /api
 *
 * 각 도메인별 라우트를 한 곳에서 관리하는 메인 라우터
 * 새로운 기능이 추가될 때마다 여기에서 연결할거야
 */

// GET /api/health - API 서버 상태 확인
router.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

/**
 * 현재 연결된 라우트
 */

// /api/auth - 인증 관련
router.use("/auth", authRoutes);

// /api/users - 사용자 관련
router.use("/users", usersRoutes);

// /api/subjects - 과목(서재) 관련
router.use("/subjects", subjectsRoutes);

// /api/documents - 문서 업로드/조회/수정/삭제
router.use("/documents", documentsRouter);

// /api/chunks - 문서 청크 일괄 생성/조회
router.use("/chunks", chunkRoutes);

// /api/summaries - 요약 생성/조회/삭제
router.use("/summaries", summaryRouter);

// /api/quizzes - 퀴즈 생성/조회/수정/삭제
router.use("/quizzes", quizRouter);

// /api/quiz-sessions - 퀴즈 세션 생성/조회/종료/삭제
router.use("/quiz-sessions", quizSessionRoutes);

// /api/quiz-results - 퀴즈 풀이 결과 저장/조회/삭제
router.use("/quiz-results", quizResultRoutes);

// /api/quiz-result-details - 문항별 상세 분석 생성/조회
router.use("/quiz-result-details", quizResultDetailRoutes);

// /api/tutor-reports - 세션 전체 튜터 리포트 생성/조회
router.use("/tutor-reports", tutorReportRoutes);

// /api/chat - 채팅 세션/메시지
router.use("/chat", chatRoutes);

// /api/flashcards - 플래시카드 생성/조회/수정/삭제
router.use("/flashcards", flashcardRoutes);

// /api/study-logs - 학습 기록 생성/조회/삭제
router.use("/study-logs", studyLogRoutes);

/**
 * 추후 연결 예정 라우트
 *
 * 아래 도메인들은 기능 구현 후 연결 예정
 * 하나씩 제작할 때마다 위로 올리고 지우기.
 */

// /api/admin - 관리자 기능
// import adminRoutes from "./admin.routes";
// router.use("/admin", adminRoutes);

export default router;