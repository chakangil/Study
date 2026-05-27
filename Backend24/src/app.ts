import errorMiddleware from "./middlewares/error.middleware";
import express from "express";
import cors from "cors";
import apiRouter from "./routes";

   //저장 Git 테스트 20260403 04:50
const app = express();

app.use(cors());
app.use(express.json());

// 기본 확인용 라우트
app.get("/", (req, res) => {
  res.status(200).send("Study Indexer API is running");
});

// 헬스 체크 (Postman/브라우저로 확인하기 좋음)
app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

// routes
app.use("/api", apiRouter);

app.use(errorMiddleware);

export default app;
