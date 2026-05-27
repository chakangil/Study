export interface TutorReportAiResult {
  strengths: string;
  weaknesses: string;
  tutorFeedback: string;
  recommendedReview: string;
}

export interface TutorReportAiPayload {
  sessionId: number;
  subjectId?: number | null;
  subjectName?: string | null;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  accuracyRate?: number;
  totalTimeSeconds?: number;
  results: Array<{
    quizId: number;
    question?: string | null;
    quizTopic?: string | null;
    conceptName?: string | null;
    options?: string[];
    isCorrect: boolean | null;
    selectedAnswer: string | null;
    answer?: string | null;
    explanation?: string | null;
    difficultyLevel?: number | null;
}>;
}

interface RawTutorReportAiResponse {
  strengths?: unknown;
  weaknesses?: unknown;
  tutorFeedback?: unknown;
  recommendedReview?: unknown;
}

const DEFAULT_TIMEOUT_MS = 10_000;

function toSafeNumber(value: unknown, fallback = 0): number {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function toSafeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function clampRate(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return Number(value.toFixed(2));
}

function formatTime(totalSeconds?: number): string {
  const seconds = Math.max(0, Math.floor(toSafeNumber(totalSeconds, 0)));
  const minutes = Math.floor(seconds / 60);
  const remainSeconds = seconds % 60;

  if (minutes <= 0) {
    return `${remainSeconds}초`;
  }

  return `${minutes}분 ${remainSeconds}초`;
}

function summarizeWrongConcepts(payload: TutorReportAiPayload): string {
  const wrongConcepts = payload.results
    .filter((result) => result.isCorrect === false)
    .map((result) => result.conceptName || result.quizTopic)
    .filter((value): value is string => Boolean(value && value.trim().length > 0));

  const uniqueConcepts = Array.from(new Set(wrongConcepts));

  if (uniqueConcepts.length === 0) {
    return "특정 약점 개념은 충분히 식별되지 않았습니다.";
  }

  return uniqueConcepts.slice(0, 3).join(", ");
}

function buildFallbackTutorReport(
  payload: TutorReportAiPayload
): TutorReportAiResult {
  const totalQuestions = Math.max(0, toSafeNumber(payload.totalQuestions, 0));
  const correctCount = Math.max(0, toSafeNumber(payload.correctCount, 0));
  const wrongCount = Math.max(0, toSafeNumber(payload.wrongCount, 0));

  const rate = clampRate(
    payload.accuracyRate !== undefined
      ? toSafeNumber(payload.accuracyRate, 0)
      : toSafeNumber(payload.score, 0)
  );

  const weakConceptSummary = summarizeWrongConcepts(payload);
  const timeSummary = formatTime(payload.totalTimeSeconds);

  if (totalQuestions === 0) {
    return {
      strengths: "아직 분석할 퀴즈 결과가 충분하지 않습니다.",
      weaknesses: "풀이 결과가 없어 약점 개념을 판단할 수 없습니다.",
      tutorFeedback: "먼저 퀴즈를 완료한 뒤 리포트를 생성하는 것이 좋습니다.",
      recommendedReview: "문제 풀이 세션을 완료한 뒤 다시 분석을 요청하세요.",
    };
  }

  if (rate >= 80) {
    return {
      strengths: `정답률 ${rate}%로 핵심 개념 이해가 안정적입니다. 총 ${totalQuestions}문항 중 ${correctCount}문항을 맞췄고, 풀이 흐름도 전반적으로 좋습니다.`,
      weaknesses:
        wrongCount > 0
          ? `오답이 발생한 개념은 ${weakConceptSummary}입니다. 고득점 상태이므로 큰 개념 부족보다는 조건 해석 또는 세부 개념 실수 가능성이 큽니다.`
          : "현재 세션에서는 뚜렷한 약점이 확인되지 않았습니다.",
      tutorFeedback: `전체 풀이 시간은 ${timeSummary}입니다. 현재 수준에서는 기본 개념 반복보다 오답 원인을 짧게 정리하고 더 높은 난이도로 확장하는 것이 효율적입니다.`,
      recommendedReview:
        wrongCount > 0
          ? "틀린 문제의 보기와 해설을 다시 확인한 뒤 같은 개념의 문제를 2~3개만 추가로 풀어보세요."
          : "현재 단원은 다음 학습으로 넘어가도 좋습니다. 다만 하루 뒤 짧은 복습으로 기억 유지 여부를 확인하세요.",
    };
  }

  if (rate >= 50) {
    return {
      strengths: `정답률 ${rate}%로 기본 개념은 어느 정도 이해하고 있습니다. 총 ${totalQuestions}문항 중 ${correctCount}문항을 맞췄습니다.`,
      weaknesses: `오답 개념은 ${weakConceptSummary} 쪽에 집중되어 있을 가능성이 있습니다. 개념을 알고는 있지만 문제 조건에 적용하는 과정이 아직 불안정합니다.`,
      tutorFeedback: `전체 풀이 시간은 ${timeSummary}입니다. 지금 단계에서는 문제를 많이 푸는 것보다 오답을 유형별로 묶어 다시 푸는 방식이 더 효과적입니다.`,
      recommendedReview:
        "오답 문제를 먼저 다시 풀고, 틀린 개념을 한 문장으로 정리한 뒤 동일 주제 문제를 5문항 정도 재풀이하세요.",
    };
  }

  return {
    strengths: `퀴즈 세션을 끝까지 완료했다는 점은 긍정적입니다. 총 ${totalQuestions}문항 중 ${correctCount}문항을 맞췄습니다.`,
    weaknesses: `정답률 ${rate}%로 개념 이해 또는 문제 적용 과정에 보완이 필요합니다. 우선적으로 확인할 약점 개념은 ${weakConceptSummary}입니다.`,
    tutorFeedback: `전체 풀이 시간은 ${timeSummary}입니다. 현재는 빠르게 다음 단원으로 넘어가기보다, 틀린 문제의 개념 설명과 해설을 먼저 다시 보는 것이 필요합니다.`,
    recommendedReview:
      "오답 개념 1~2개를 선택해 요약 노트를 다시 읽고, 쉬운 문제부터 같은 유형을 반복해서 풀어보세요.",
  };
}

function normalizeAiResult(data: RawTutorReportAiResponse | null): TutorReportAiResult | null {
  if (!data || typeof data !== "object") {
    return null;
  }

  const strengths = toSafeText(data.strengths);
  const weaknesses = toSafeText(data.weaknesses);
  const tutorFeedback = toSafeText(data.tutorFeedback);
  const recommendedReview = toSafeText(data.recommendedReview);

  if (!strengths && !weaknesses && !tutorFeedback && !recommendedReview) {
    return null;
  }

  return {
    strengths: strengths || "강점 분석 결과가 비어 있어 기본 피드백으로 대체합니다.",
    weaknesses: weaknesses || "약점 분석 결과가 비어 있어 기본 피드백으로 대체합니다.",
    tutorFeedback: tutorFeedback || "튜터 피드백이 비어 있어 기본 피드백으로 대체합니다.",
    recommendedReview:
      recommendedReview || "복습 추천이 비어 있어 기본 피드백으로 대체합니다.",
  };
}

async function postJsonWithTimeout<TResponse>(
  url: string,
  body: unknown,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<TResponse | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as TResponse;
  } catch (_error) {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateTutorReportWithAI(
  payload: TutorReportAiPayload
): Promise<TutorReportAiResult> {
  const aiUrl = process.env.AI_TUTOR_REPORT_URL?.trim();

  if (!aiUrl) {
    return buildFallbackTutorReport(payload);
  }

  const rawResult = await postJsonWithTimeout<RawTutorReportAiResponse>(
    aiUrl,
    payload
  );

  const normalizedResult = normalizeAiResult(rawResult);

  if (!normalizedResult) {
    return buildFallbackTutorReport(payload);
  }

  return normalizedResult;
}
