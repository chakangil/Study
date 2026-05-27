import type { Document } from '@/lib/api';
import type { QuizBatchItem } from '@/lib/api';
import { buildQuizTopic, getDocumentDisplayTitle } from './quizSetHelpers';

/** presentation demo — document-based quiz payloads for createQuizBatch */

export function isTest00Document(doc: Document): boolean {
  const title = (doc.title || '').toLowerCase();
  const filename = (doc.originalFilename || '').toLowerCase();
  return title.includes('test00') || filename.includes('test00');
}

export function buildPresentationQuizTopic(
  doc: Document,
  subjectName: string
): string {
  const filename = (doc.originalFilename || '').trim();
  if (/test00/i.test(filename)) {
    return 'test00.pdf 적중 문제';
  }
  if (/test00/i.test(doc.title || '')) {
    return 'test00.pdf 적중 문제';
  }
  return buildQuizTopic(doc, subjectName);
}

function buildTest00Quizzes(): QuizBatchItem[] {
  return [
    {
      question:
        'test00.pdf에서 문서 API가 정상 토큰을 받아도 401 오류가 발생할 수 있다고 판단한 주된 원인은 무엇인가요?',
      options: [
        'req.user.id와 req.user.userId 필드가 혼용되었기 때문',
        'PostgreSQL 서버가 실행되지 않았기 때문',
        '프론트엔드 라우터가 잘못 설정되었기 때문',
        '파일 업로드 용량 제한이 너무 작기 때문',
      ],
      answer: 'req.user.id와 req.user.userId 필드가 혼용되었기 때문',
      explanation:
        '문서에 따르면 express.d.ts와 auth.middleware.ts는 req.user.userId 구조를 사용하지만, documents.controller.ts 일부에서는 req.user.id를 사용해 인증된 요청도 undefined로 처리될 수 있습니다.',
      difficulty_level: 2,
      concept_name: '인증 필드 통일',
    },
    {
      question:
        'test00.pdf에서 요약 기능이 런타임 또는 빌드 단계에서 위험하다고 본 이유로 가장 적절한 것은 무엇인가요?',
      options: [
        'summary.repo.ts가 TODO 상태라 service에서 import하는 함수들이 실제로 구현되어 있지 않기 때문',
        '요약 테이블에 created_at 컬럼이 없기 때문',
        'JWT 토큰 발급 기능이 없기 때문',
        '문서 업로드 라우트가 아예 존재하지 않기 때문',
      ],
      answer:
        'summary.repo.ts가 TODO 상태라 service에서 import하는 함수들이 실제로 구현되어 있지 않기 때문',
      explanation:
        '문서에서는 summary.controller와 summary.service는 연결되어 있지만, summary.repo.ts가 TODO 상태라 createSummary, listSummariesByDocument 등의 실제 repository 함수가 없어 위험하다고 정리했습니다.',
      difficulty_level: 2,
      concept_name: '요약 Repository 구현',
    },
    {
      question:
        'test00.pdf에서 실행 가능 상태로 만들기 위한 최소 작업 순서로 제시된 흐름에 가장 가까운 것은 무엇인가요?',
      options: [
        'TS 빌드 문제 해결 → req.user 키 통일 → summary.repo 구현 → 라우트 등록 → 빌드 및 dev 테스트',
        '프론트 디자인 수정 → 색상 변경 → 배포 → DB 삭제',
        '퀴즈 UI 구현 → 마인드맵 생성 → 로그인 제거 → 문서 삭제',
        'Supabase 비밀번호 변경 → CSS 수정 → README 작성 → 서버 종료',
      ],
      answer:
        'TS 빌드 문제 해결 → req.user 키 통일 → summary.repo 구현 → 라우트 등록 → 빌드 및 dev 테스트',
      explanation:
        '문서의 최종 결론에서는 TS6059 원인 제거, req.user를 userId로 통일, summary.repo.ts 구현, routes/index.ts 등록, npm run build와 npm run dev 검증 순서를 제시했습니다.',
      difficulty_level: 3,
      concept_name: '백엔드 안정화 우선순위',
    },
  ];
}

function buildGeneralPresentationQuizzes(documentTitle: string): QuizBatchItem[] {
  const label = documentTitle.trim() || '선택한 자료';

  return [
    {
      question: `"${label}" 자료의 핵심 내용을 이해했는지 확인하는 문제입니다.`,
      options: [
        '핵심 개념과 정의를 먼저 정리했다',
        '목차만 훑어보고 넘어갔다',
        '관련 자료를 전혀 확인하지 않았다',
        '시험 범위와 무관한 부분만 읽었다',
      ],
      answer: '핵심 개념과 정의를 먼저 정리했다',
      explanation: `${label} 학습 시 핵심 개념과 정의를 먼저 파악하는 것이 이해의 기초가 됩니다.`,
      difficulty_level: 1,
      concept_name: '핵심 이해',
    },
    {
      question: `이 자료를 학습할 때 가장 먼저 확인해야 할 항목은 무엇인가요?`,
      options: [
        '학습 목표와 전체 구성(목차·단원 흐름)',
        '부록의 참고 문헌만',
        '표지 디자인',
        '작성자 연락처',
      ],
      answer: '학습 목표와 전체 구성(목차·단원 흐름)',
      explanation: `${label}를 효율적으로 학습하려면 목표와 전체 구조를 먼저 확인하는 것이 좋습니다.`,
      difficulty_level: 1,
      concept_name: '학습 순서',
    },
    {
      question: `이 문서의 내용을 복습할 때 적절한 방법은 무엇인가요?`,
      options: [
        '핵심 요약 후 연습 문제로 이해를 점검한다',
        '한 번만 읽고 더 이상 보지 않는다',
        '관련 없는 다른 과목 자료로 대체한다',
        '중요 부분을 건너뛰고 마지막 페이지만 본다',
      ],
      answer: '핵심 요약 후 연습 문제로 이해를 점검한다',
      explanation: `${label} 복습은 요약과 문제 풀이를 병행할 때 기억과 이해가 오래 유지됩니다.`,
      difficulty_level: 2,
      concept_name: '복습 전략',
    },
  ];
}

export function buildPresentationQuizzesForDocument(
  document: Document,
  _subjectName: string
): QuizBatchItem[] {
  if (isTest00Document(document)) {
    return buildTest00Quizzes();
  }
  const title = getDocumentDisplayTitle(document);
  return buildGeneralPresentationQuizzes(title);
}
