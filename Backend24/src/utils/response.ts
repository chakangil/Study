import { Response } from "express";

export function ok(res: Response, message: string, data?: unknown): void {
  res.status(200).json({
    success: true,
    message,
    data: data ?? undefined,
  });
}

export function created(res: Response, message: string, data?: unknown): void {
  res.status(201).json({
    success: true,
    message,
    data: data ?? undefined,
  });
}

export function fail(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown
): void {
  res.status(status).json({
    success: false,
    message,
    error: {
      code,
      ...(details !== undefined && details !== null ? { details } : {}),
    },
  });
}
