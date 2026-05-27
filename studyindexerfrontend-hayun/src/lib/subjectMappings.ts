import type { LearningGoal, LearningStyle } from '@/lib/api';

export type GoalUiKey = 'a+' | 'cram' | 'basic';
export type StyleUiKey = 'PDF 위주' | '영상 위주' | '오디오 위주';

export const GOAL_UI_TO_API: Record<GoalUiKey, LearningGoal> = {
  'a+': 'A_PLUS',
  cram: 'EXAM',
  basic: 'BASIC',
};

export const STYLE_UI_TO_API: Record<StyleUiKey, LearningStyle> = {
  'PDF 위주': 'PDF',
  '영상 위주': 'VIDEO',
  '오디오 위주': 'AUDIO',
};

export const GOAL_API_TO_UI: Record<LearningGoal, GoalUiKey> = {
  A_PLUS: 'a+',
  EXAM: 'cram',
  BASIC: 'basic',
};

export const STYLE_API_TO_UI: Record<LearningStyle, StyleUiKey> = {
  PDF: 'PDF 위주',
  VIDEO: '영상 위주',
  AUDIO: '오디오 위주',
};

export const GOAL_API_TO_LABEL: Record<LearningGoal, string> = {
  A_PLUS: 'A+ 목표',
  EXAM: '시험 대비',
  BASIC: '개념 위주',
};

export const STYLE_API_TO_LABEL: Record<LearningStyle, string> = {
  PDF: 'PDF 위주',
  VIDEO: '영상 위주',
  AUDIO: '오디오 위주',
};

const LEGACY_GOAL_TO_API: Record<string, LearningGoal> = {
  'a+': 'A_PLUS',
  cram: 'EXAM',
  basic: 'BASIC',
};

const LEGACY_STYLE_TO_API: Record<string, LearningStyle> = {
  'PDF 위주': 'PDF',
  '영상 위주': 'VIDEO',
  '오디오 위주': 'AUDIO',
};

export function toApiGoal(uiKey: string): LearningGoal | null {
  if (uiKey in GOAL_UI_TO_API) {
    return GOAL_UI_TO_API[uiKey as GoalUiKey];
  }
  if (uiKey in LEGACY_GOAL_TO_API) {
    return LEGACY_GOAL_TO_API[uiKey];
  }
  if (uiKey in GOAL_API_TO_LABEL) {
    return uiKey as LearningGoal;
  }
  return null;
}

export function toApiStyle(uiKey: string): LearningStyle | null {
  if (uiKey in STYLE_UI_TO_API) {
    return STYLE_UI_TO_API[uiKey as StyleUiKey];
  }
  if (uiKey in LEGACY_STYLE_TO_API) {
    return LEGACY_STYLE_TO_API[uiKey];
  }
  if (uiKey in STYLE_API_TO_LABEL) {
    return uiKey as LearningStyle;
  }
  return null;
}

export function goalApiToUiKey(value: string): GoalUiKey | null {
  if (value in GOAL_API_TO_UI) {
    return GOAL_API_TO_UI[value as LearningGoal];
  }
  if (value in GOAL_UI_TO_API) {
    return value as GoalUiKey;
  }
  return null;
}

export function styleApiToUiKey(value: string): StyleUiKey | null {
  if (value in STYLE_API_TO_UI) {
    return STYLE_API_TO_UI[value as LearningStyle];
  }
  if (value in STYLE_UI_TO_API) {
    return value as StyleUiKey;
  }
  return null;
}

export function formatGoalLabel(value: string): string {
  if (value in GOAL_API_TO_LABEL) {
    return GOAL_API_TO_LABEL[value as LearningGoal];
  }
  const api = LEGACY_GOAL_TO_API[value];
  if (api) {
    return GOAL_API_TO_LABEL[api];
  }
  return value;
}

export function formatStyleLabel(value: string): string {
  if (value in STYLE_API_TO_LABEL) {
    return STYLE_API_TO_LABEL[value as LearningStyle];
  }
  const api = LEGACY_STYLE_TO_API[value];
  if (api) {
    return STYLE_API_TO_LABEL[api];
  }
  return value;
}

export const STYLE_UI_OPTIONS: StyleUiKey[] = [
  'PDF 위주',
  '영상 위주',
  '오디오 위주',
];
