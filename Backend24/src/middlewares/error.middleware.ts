import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";

const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("Unhandled error:", err);
  console.error("stack:", err?.stack);

  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
      details: err.details ?? null,
    });
  }

  if (
    typeof err?.status === "number" &&
    err.status >= 400 &&
    err.status < 600
  ) {
    return res.status(err.status).json({
      error: err.message ?? "Request failed",
      code: err.code ?? "ERROR",
      details: err.details ?? null,
    });
  }

  return res.status(500).json({
    error: err?.message ?? "Internal Server Error",
  });
};

export default errorMiddleware;