import type { Document } from '@/lib/api';

const LEGACY_QUIZ_TOPIC = '자동 생성 퀴즈';

export function getDocumentDisplayTitle(doc: Document): string {
  return (doc.title || doc.originalFilename || '').trim();
}

export function buildQuizTopic(doc: Document, subjectName: string): string {
  const docTitle = getDocumentDisplayTitle(doc);
  if (docTitle) return `${docTitle} 적중 문제`;
  return `${subjectName} 적중 문제`;
}

export function buildCardTitle(
  quizTopic: string | null | undefined,
  doc: Document,
  subjectName: string
): string {
  const topic = quizTopic?.trim();
  if (topic && topic !== LEGACY_QUIZ_TOPIC) return topic;

  const docTitle = getDocumentDisplayTitle(doc);
  if (docTitle) return `${docTitle} 적중 문제`;
  return `${subjectName} 적중 문제`;
}

export function buildSampleQuizBatch(documentTitle: string) {
  const label = documentTitle.trim() || '선택한 문서';
  return [
    {
      question: `"${label}" 자료의 핵심 내용을 확인하는 문제입니다.`,
      options: ['정답', '오답1', '오답2', '오답3'],
      answer: '정답',
      explanation: '현재는 AI 자동 생성 연결 전 테스트용 문제입니다.',
      difficulty_level: 1,
      concept_name: '핵심 개념',
    },
  ];
}
