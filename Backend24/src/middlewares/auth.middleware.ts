import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Authorization header missing or invalid" });
      return;
    }

    const token = authHeader.split(" ")[1]?.trim();
    if (!token) {
      res.status(401).json({ error: "Authorization header missing or invalid" });
      return;
    }

    const payload = verifyToken(token);

    // Set req.user as { userId, email }
    req.user = {
      userId: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    console.error("Auth middleware token verification failed:", error);
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
