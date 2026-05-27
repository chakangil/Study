import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_AI_API_KEY;

if (!API_KEY) {
  throw new Error("API Key가 없습니다. .env.local을 확인하세요.");
}

export const genAI = new GoogleGenerativeAI(API_KEY);

