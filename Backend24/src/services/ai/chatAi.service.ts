export interface ChatAiChunkInput {
  chunkId: number;
  content: string;
}

interface ChatAiPayload {
  question: string;
  documentId: number;
  chunks: ChatAiChunkInput[];
}

function buildFallbackAnswer(payload: ChatAiPayload): string {
  const sourceSummary = payload.chunks
    .map((chunk, index) => {
      const preview = chunk.content.replace(/\s+/g, " ").slice(0, 100);
      return `${index + 1}) ${preview}`;
    })
    .join("\n");

  return [
    "현재 AI 연동 URL이 설정되지 않아 임시 답변입니다.",
    `질문: ${payload.question}`,
    sourceSummary
      ? `참고한 chunk 요약:\n${sourceSummary}`
      : "참고할 chunk가 없어 문서 전체 맥락 기반 답변이 제한됩니다.",
  ].join("\n\n");
}

export async function generateChatAnswerWithAI(payload: ChatAiPayload): Promise<string> {
  const aiUrl = process.env.AI_CHAT_URL?.trim();

  if (!aiUrl) {
    return buildFallbackAnswer(payload);
  }

  try {
    const response = await fetch(aiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return buildFallbackAnswer(payload);
    }

    const data = (await response.json()) as
      | { answer?: string; content?: string; message?: string }
      | null;

    const answer = data?.answer ?? data?.content ?? data?.message;
    if (typeof answer !== "string" || answer.trim().length === 0) {
      return buildFallbackAnswer(payload);
    }

    return answer.trim();
  } catch (_error) {
    return buildFallbackAnswer(payload);
  }
}
