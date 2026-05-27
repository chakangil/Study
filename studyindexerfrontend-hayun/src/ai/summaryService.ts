import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_AI_API_KEY;

const genAI = new GoogleGenerativeAI(API_KEY || "");

export const summarizeMaterial = async (input: string | File) => {
  if (!API_KEY) {
    console.error("❌ API 키가 없습니다.");
    return { summary_text: "API 키 설정 오류", keywords: ["키에러"] };
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
    });

    const prompt = `
      당신은 전공 서적 요약 전문가입니다. 
      제공된 내용을 분석하여 다음 규칙에 따라 JSON 형식으로만 응답하세요.
      1. summary_text: 전체 내용을 3~4문장으로 핵심 요약할 것.
      2. keywords: 핵심 키워드 3개를 배열 형태로 추출할 것.
      결과물 예시: {"summary_text": "...", "keywords": ["...", "...", "..."]}
    `;

    let result;

    if (typeof input === "string") {
      // 텍스트(유튜브 자막 등) 처리
      result = await model.generateContent([prompt, input]);
    } else {
      // PDF 파일 처리
      const filePart = await fileToGenerativePart(input);
      // 프롬프트와 파일을 리스트로 묶어 전송!
      result = await model.generateContent([prompt, filePart]);
    }

    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e) {
        console.error("JSON 파싱 에러:", e);
      }
    }
    
    return {
      summary_text: text,
      keywords: ["분석완료"]
    };

  } catch (error) {
    console.error("❌ AI 분석 중 에러 발생:", error);
    throw error;
  }
};


async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(",")[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}