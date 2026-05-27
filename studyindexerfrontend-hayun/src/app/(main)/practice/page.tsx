'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getSubjects,
  getDocumentsBySubject,
  createQuizBatch,
  getQuizzesByDocument,
  createQuizSession,
  type Subject,
  type Document,
} from '@/lib/api';
import PracticeShell from './_components/PracticeShell';
import QuizList from './_components/QuizList';
import QuizCreateModal from './_components/QuizCreateModal';
import { isQuizSetCompleted } from './_components/completedQuizSetsStorage';
import { buildCardTitle } from './_components/quizSetHelpers';
import {
  buildPresentationQuizTopic,
  buildPresentationQuizzesForDocument,
} from './_components/quizSimulationHelpers';
import type { PracticeQuizSet } from './_components/types';

const DUMMY_QUIZ_SETS: PracticeQuizSet[] = [
  {
    id: 'demo-1',
    title: '[무선통신] 다중경로 페이딩 문제',
    subjectName: '무선통신',
    createdAt: '2026-02-04',
    status: 'completed',
    statusLabel: '완료',
    difficulty: 2,
  },
  {
    id: 'demo-2',
    title: '[무선통신] 자유 공간 전파 손실 응용',
    subjectName: '무선통신',
    createdAt: '2026-02-04',
    status: 'incomplete',
    statusLabel: '미완료',
    difficulty: 1,
  },
  {
    id: 'demo-3',
    title: '[디지털] 4비트 가산기 설계',
    subjectName: '디지털시스템실습',
    createdAt: '2026-02-10',
    status: 'incomplete',
    statusLabel: '미완료',
    difficulty: 3,
  },
  {
    id: 'demo-4',
    title: '[블록체인] 작업 증명(PoW) 메커니즘',
    subjectName: '블록체인',
    createdAt: '2026-03-01',
    status: 'incomplete',
    statusLabel: '미완료',
    difficulty: 3,
  },
];

function formatDate(iso: string): string {
  if (!iso) return '-';
  return iso.slice(0, 10);
}

export default function PracticePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('적중 문제 풀이');
  const [statusFilter, setStatusFilter] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isSubjectsLoading, setIsSubjectsLoading] = useState(true);
  const [subjectsError, setSubjectsError] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    null
  );

  const [documents, setDocuments] = useState<Document[]>([]);
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(false);

  const [apiQuizSets, setApiQuizSets] = useState<PracticeQuizSet[]>([]);
  const [isLoadingQuizSets, setIsLoadingQuizSets] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizGenerateError, setQuizGenerateError] = useState<string | null>(
    null
  );

  const [solvingSetId, setSolvingSetId] = useState<string | number | null>(null);
  const [quizStartError, setQuizStartError] = useState<string | null>(null);
  const [completedRefreshTick, setCompletedRefreshTick] = useState(0);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'wrong') setActiveTab('오답 노트');
    else if (tabParam === 'tutor') setActiveTab('AI 튜터');
    else setActiveTab('적중 문제 풀이');
  }, [searchParams]);

  useEffect(() => {
    setCompletedRefreshTick((t) => t + 1);
    const onFocus = () => setCompletedRefreshTick((t) => t + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchSubjects() {
      setIsSubjectsLoading(true);
      setSubjectsError(null);
      try {
        const data = await getSubjects();
        if (!cancelled) {
          setSubjects(data);
          if (data.length > 0) {
            setSelectedSubjectId((prev) => prev ?? data[0].subject_id);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setSubjectsError(
            err instanceof Error
              ? err.message
              : '과목 목록을 불러오지 못했습니다.'
          );
          setSubjects([]);
        }
      } finally {
        if (!cancelled) setIsSubjectsLoading(false);
      }
    }

    fetchSubjects();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedSubjectId == null) {
      setDocuments([]);
      setApiQuizSets([]);
      return;
    }

    let cancelled = false;

    async function fetchDocuments() {
      setIsDocumentsLoading(true);
      try {
        const docs = await getDocumentsBySubject(selectedSubjectId!);
        if (!cancelled) setDocuments(docs);
      } catch {
        if (!cancelled) setDocuments([]);
      } finally {
        if (!cancelled) setIsDocumentsLoading(false);
      }
    }

    fetchDocuments();
    return () => {
      cancelled = true;
    };
  }, [selectedSubjectId]);

  const loadQuizSetsForSubject = useCallback(
    async (subjectId: number, subjectName: string) => {
      setIsLoadingQuizSets(true);
      setQuizStartError(null);

      try {
        const docs = await getDocumentsBySubject(subjectId);
        const sets: PracticeQuizSet[] = [];

        await Promise.all(
          docs.map(async (doc) => {
            try {
              const { quizzes } = await getQuizzesByDocument(doc.documentId);
              if (quizzes.length === 0) return;

              const first = quizzes[0];
              const title = buildCardTitle(
                first.quizTopic,
                doc,
                subjectName
              );
              const completed = isQuizSetCompleted(
                doc.documentId,
                subjectId
              );

              sets.push({
                id: `doc-${doc.documentId}`,
                documentId: doc.documentId,
                subjectId,
                title,
                subjectName,
                createdAt: formatDate(first.createdAt || doc.createdAt),
                status: completed ? 'completed' : 'incomplete',
                statusLabel: completed ? '완료' : '미완료',
                difficulty: first.difficultyLevel || 1,
                isFromApi: true,
                totalQuestions: quizzes.length,
              });
            } catch {
              /* 문서별 퀴즈 조회 실패 시 해당 문서만 스킵 */
            }
          })
        );

        sets.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setApiQuizSets(sets);
      } catch {
        setApiQuizSets([]);
      } finally {
        setIsLoadingQuizSets(false);
      }
    },
    []
  );

  useEffect(() => {
    if (selectedSubjectId == null) {
      setApiQuizSets([]);
      return;
    }
    const subject = subjects.find((s) => s.subject_id === selectedSubjectId);
    if (!subject) return;
    loadQuizSetsForSubject(selectedSubjectId, subject.subject_name);
  }, [selectedSubjectId, subjects, loadQuizSetsForSubject]);

  const selectedSubjectName =
    subjects.find((s) => s.subject_id === selectedSubjectId)?.subject_name ??
    '과목을 선택하세요';

  const apiQuizSetsWithCompletion = useMemo(() => {
    if (selectedSubjectId == null) return apiQuizSets;
    return apiQuizSets.map((set) => {
      if (!set.isFromApi || set.documentId == null) return set;
      const completed = isQuizSetCompleted(
        set.documentId,
        selectedSubjectId
      );
      return {
        ...set,
        subjectId: selectedSubjectId,
        status: completed ? ('completed' as const) : ('incomplete' as const),
        statusLabel: completed ? ('완료' as const) : ('미완료' as const),
      };
    });
  }, [apiQuizSets, selectedSubjectId, completedRefreshTick]);

  const allQuizSets = useMemo(() => {
    const demoForSubject = DUMMY_QUIZ_SETS.filter(
      (d) => d.subjectName === selectedSubjectName
    );
    return [...apiQuizSetsWithCompletion, ...demoForSubject];
  }, [apiQuizSetsWithCompletion, selectedSubjectName]);

  const filteredQuizSets = useMemo(() => {
    return allQuizSets.filter((set) => {
      const matchStatus =
        statusFilter === '전체' || set.statusLabel === statusFilter;
      const matchSearch = set.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [allQuizSets, statusFilter, searchQuery]);

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    if (tab === '오답 노트') router.push('/practice?tab=wrong');
    else if (tab === 'AI 튜터') router.push('/practice?tab=tutor');
    else router.push('/practice');
  };

  const handleModalSubmit = async (selectedDocumentIds: number[]) => {
    setQuizGenerateError(null);
    setIsGeneratingQuiz(true);

    const subject = subjects.find((s) => s.subject_id === selectedSubjectId);
    const subjectName = subject?.subject_name ?? '선택한 서재';

    try {
      for (const docId of selectedDocumentIds) {
        const doc = documents.find((d) => d.documentId === docId);
        if (!doc) continue;

        try {
          const { quizzes } = await getQuizzesByDocument(docId);
          if (quizzes.length > 0) {
            const confirmed = window.confirm(
              '이 문서에는 이미 저장된 퀴즈가 있습니다. 퀴즈를 추가로 생성하시겠습니까?'
            );
            if (!confirmed) continue;
          }
        } catch {
          /* 조회 실패 시 생성은 진행 */
        }

        const generatedQuizzes = buildPresentationQuizzesForDocument(
          doc,
          subjectName
        );
        await createQuizBatch(docId, generatedQuizzes, {
          quiz_topic: buildPresentationQuizTopic(doc, subjectName),
        });
      }
      if (selectedSubjectId != null && subject) {
        await loadQuizSetsForSubject(selectedSubjectId, subject.subject_name);
        setCompletedRefreshTick((t) => t + 1);
      }
      setIsModalOpen(false);
    } catch (err) {
      setQuizGenerateError(
        err instanceof Error ? err.message : '퀴즈 생성에 실패했습니다.'
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSolve = async (set: PracticeQuizSet) => {
    setQuizStartError(null);

    if (set.isFromApi && set.documentId != null) {
      if (selectedSubjectId == null) {
        setQuizStartError('과목을 선택해 주세요.');
        return;
      }

      setSolvingSetId(set.id);
      try {
        const { quizzes } = await getQuizzesByDocument(set.documentId);
        if (quizzes.length === 0) {
          setQuizStartError('풀 수 있는 퀴즈가 없습니다.');
          return;
        }
        const { session_id } = await createQuizSession(
          selectedSubjectId,
          quizzes.length
        );
        router.push(
          `/practice/solve/${session_id}?mode=db&documentId=${set.documentId}&subjectId=${selectedSubjectId}`
        );
      } catch (err) {
        setQuizStartError(
          err instanceof Error ? err.message : '퀴즈 시작에 실패했습니다.'
        );
      } finally {
        setSolvingSetId(null);
      }
      return;
    }

    const demoId =
      typeof set.id === 'string' ? set.id.replace('demo-', '') : set.id;
    router.push(`/practice/solve/${demoId}`);
  };

  return (
    <>
      <PracticeShell
        activeTab={activeTab}
        onTabClick={handleTabClick}
        subjects={subjects}
        selectedSubjectId={selectedSubjectId}
        onSelectSubject={setSelectedSubjectId}
        subjectsLoading={isSubjectsLoading}
        subjectsError={subjectsError}
      >
        {activeTab === '적중 문제 풀이' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4 flex-wrap">
                <h2 className="text-[18px] font-bold text-gray-900 whitespace-nowrap">
                  {selectedSubjectName} 적중 문제 리스트
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setQuizGenerateError(null);
                    setIsModalOpen(true);
                  }}
                  className="bg-[#1a1a1a] text-white px-5 py-2 rounded-lg font-bold text-[14px] hover:bg-black transition-colors"
                >
                  퀴즈 생성
                </button>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex bg-gray-100 p-1 rounded-lg gap-1">
                  {['전체', '미완료', '완료'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStatusFilter(f)}
                      className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                        statusFilter === f
                          ? 'bg-white shadow-sm text-black'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300"
                    size={16}
                  />
                  <input
                    type="text"
                    placeholder="검색"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm w-56 focus:outline-none focus:ring-2 focus:ring-gray-800"
                  />
                </div>
              </div>
            </div>

            {quizStartError && (
              <p className="text-sm text-red-500 font-medium mb-4">
                {quizStartError}
              </p>
            )}

            <QuizList
              quizSets={filteredQuizSets}
              isLoading={isLoadingQuizSets}
              onSolve={handleSolve}
              solvingId={solvingSetId}
            />
          </>
        )}

        {activeTab === '오답 노트' && (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              {selectedSubjectName} 오답 노트
            </h2>
            <p className="text-gray-500 font-medium">
              오답 노트는 준비 중입니다.
            </p>
            <p className="text-sm text-gray-400 mt-2">
              기존 오답 풀이 화면은 추후 이 탭과 연결됩니다.
            </p>
          </div>
        )}

        {activeTab === 'AI 튜터' && (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">AI 튜터</h2>
            <p className="text-gray-500 font-medium">
              AI 튜터 리포트는 퀴즈 풀이 완료 후 제공됩니다.
            </p>
            <p className="text-sm text-gray-400 mt-2">
              tutor_reports API는 아직 연결하지 않았습니다.
            </p>
          </div>
        )}
      </PracticeShell>

      <QuizCreateModal
        open={isModalOpen}
        documents={documents}
        isLoadingDocuments={isDocumentsLoading}
        isSubmitting={isGeneratingQuiz}
        error={quizGenerateError}
        onClose={() => {
          if (!isGeneratingQuiz) {
            setIsModalOpen(false);
            setQuizGenerateError(null);
          }
        }}
        onSubmit={handleModalSubmit}
      />
    </>
  );
}
