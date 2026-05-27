import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return secret;
}

const JWT_SECRET: string = getJwtSecret();
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export interface JWTPayload {
  userId: number;
  email: string;
}

export function generateToken(payload: JWTPayload): string {
  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (
      typeof decoded === "object" &&
      decoded !== null &&
      "userId" in decoded &&
      "email" in decoded
    ) {
      const payload = decoded as JwtPayload & {
        userId: unknown;
        email: unknown;
      };
      const normalizedUserId =
        typeof payload.userId === "number"
          ? payload.userId
          : typeof payload.userId === "string"
          ? Number(payload.userId)
          : NaN;

      if (
        Number.isInteger(normalizedUserId) &&
        normalizedUserId > 0 &&
        typeof payload.email === "string" &&
        payload.email.length > 0
      ) {
        return {
          userId: normalizedUserId,
          email: payload.email,
        };
      }
    }

    throw new Error("Invalid or expired token");
  } catch (error) {
    console.error("JWT verify failed:", error);
    throw new Error("Invalid or expired token");
  }
}
