/** presentation simulation — demo-only helpers (not shown in UI) */

export const SIMULATED_SUMMARIES_KEY = 'simulated_summaries';

export interface StoredSimulatedSummary {
  summaryText: string;
  keywords: string[];
  createdAt: string;
}

export type AnalysisFeatureId =
  | 'element-matching'
  | 'material-diff'
  | 'chart'
  | 'mindmap'
  | 'flashcard'
  | 'infographic';

const FEATURE_NAME_TO_ID: Record<string, AnalysisFeatureId> = {
  '요소 구간 매칭': 'element-matching',
  '자료 차이 분석': 'material-diff',
  도표: 'chart',
  마인드맵: 'mindmap',
  '플래시 카드': 'flashcard',
  인포그래픽: 'infographic',
};

const FORBIDDEN_USER_TERMS =
  /CHUNKS_NOT_FOUND|No chunks found|chunk|청크|개발용|임시 테스트용|fallback|mock|시뮬레이션/i;

export function featureNameToId(name: string): AnalysisFeatureId | null {
  return FEATURE_NAME_TO_ID[name] ?? null;
}

export function loadAllSimulatedSummaries(): Record<string, StoredSimulatedSummary> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(SIMULATED_SUMMARIES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoredSimulatedSummary>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getSimulatedSummary(
  documentId: number
): StoredSimulatedSummary | null {
  const all = loadAllSimulatedSummaries();
  return all[String(documentId)] ?? null;
}

export function saveSimulatedSummary(
  documentId: number,
  summary: StoredSimulatedSummary
): void {
  if (typeof window === 'undefined') return;
  const all = loadAllSimulatedSummaries();
  all[String(documentId)] = summary;
  localStorage.setItem(SIMULATED_SUMMARIES_KEY, JSON.stringify(all));
}

export function buildSimulatedSummary(documentTitle: string): StoredSimulatedSummary {
  const title = documentTitle.trim() || '선택한 문서';
  return {
    summaryText: `이 문서는 ${title} 자료의 핵심 내용을 중심으로 구성되어 있습니다. 주요 개념의 정의와 흐름을 먼저 파악하고, 이후 세부 내용을 단계적으로 복습할 수 있도록 정리한 학습 자료입니다.`,
    keywords: ['핵심정리', '개념요약', '복습'],
    createdAt: new Date().toISOString(),
  };
}

export function isRecoverableSummaryFailure(err: unknown): boolean {
  if (!(err instanceof Error)) return true;
  const msg = err.message;
  return (
    msg.includes('CHUNKS_NOT_FOUND') ||
    msg.includes('No chunks found') ||
    msg.includes('청크') ||
    msg.includes('AI 분석 준비') ||
    msg.includes('먼저 청크') ||
    msg.includes('분석 준비') ||
    msg.includes('준비가 완료되지 않')
  );
}

export function sanitizeUserMessage(message: string): string {
  if (FORBIDDEN_USER_TERMS.test(message)) {
    return '분석을 준비하는 중입니다. 잠시 후 다시 시도해 주세요.';
  }
  return message;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface ElementMatchItem {
  concept: string;
  section: string;
  description: string;
}

export function buildElementMatchingItems(
  documentTitle: string
): ElementMatchItem[] {
  const base = documentTitle.trim() || '핵심 개념';
  return [
    {
      concept: `${base} — 기본 정의`,
      section: '서론 · 1장',
      description: '문서 앞부분에서 핵심 용어와 학습 목표를 정리한 구간입니다.',
    },
    {
      concept: `${base} — 구조와 흐름`,
      section: '중반 · 2–3장',
      description: '개념 간 관계와 논리 흐름을 연결해 이해를 돕는 구간입니다.',
    },
    {
      concept: `${base} — 적용과 정리`,
      section: '후반 · 요약',
      description: '핵심 내용을 복습하고 실습·정리로 마무리하는 구간입니다.',
    },
  ];
}

export interface ChartRow {
  concept: string;
  description: string;
  importance: string;
}

export function buildChartRows(documentTitle: string): ChartRow[] {
  const topic = documentTitle.trim() || '핵심 주제';
  return [
    { concept: '기본 개념', description: `${topic}의 정의와 배경`, importance: '높음' },
    { concept: '핵심 원리', description: '이해에 필요한 구조와 관계', importance: '높음' },
    { concept: '응용 포인트', description: '실습·사례 중심 정리', importance: '중간' },
    { concept: '복습 체크', description: '시험·과제 대비 핵심', importance: '중간' },
  ];
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export function buildFlashcards(documentTitle: string): FlashcardItem[] {
  const topic = documentTitle.trim() || '이 자료';
  return [
    { front: `${topic}의 학습 목표는?`, back: '핵심 개념을 정의하고 흐름에 따라 단계적으로 이해하는 것' },
    { front: '가장 먼저 확인할 내용은?', back: '용어 정의와 전체 목차·구성' },
    { front: '복습 시 우선순위는?', back: '핵심 정리 → 연습 문제 → 오답·보충 정리' },
  ];
}

export function buildMindmapNodes(documentTitle: string): {
  center: string;
  branches: { label: string; children: string[] }[];
} {
  const center = documentTitle.trim() || '핵심 주제';
  return {
    center,
    branches: [
      { label: '개념', children: ['정의', '핵심 용어'] },
      { label: '구조', children: ['흐름', '단계'] },
      { label: '복습', children: ['요약', '체크리스트'] },
    ],
  };
}

export function buildInfographicSteps(documentTitle: string): string[] {
  const topic = documentTitle.trim() || '학습 자료';
  return [
    `${topic} 전체 구조 파악`,
    '핵심 개념과 용어 정리',
    '예시·연습으로 이해 확인',
    '요약과 복습으로 마무리',
  ];
}
