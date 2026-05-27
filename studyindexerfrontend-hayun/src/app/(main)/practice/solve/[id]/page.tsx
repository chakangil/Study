'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Star, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getQuizzesByDocument,
  createQuizResult,
  finishQuizSession,
  type Quiz,
  type QuizSession,
} from '@/lib/api';
import PracticeTabs from '../../_components/PracticeTabs';
import QuizSetList from '../../_components/QuizSetList';
import QuizResultSummary from '../../_components/QuizResultSummary';
import { markQuizSetCompleted } from '../../_components/completedQuizSetsStorage';

type PageProps = {
  params: Promise<{ id: string }>;
};

function getQuizTitle(quiz: Quiz): string {
  if (quiz.quizTopic?.trim()) return quiz.quizTopic;
  const q = quiz.question.trim();
  return q.length > 40 ? `${q.slice(0, 40)}...` : q;
}

const DUMMY_SOLVE_SETS: Record<number, Quiz[]> = {
  1: [
    {
      quizId: 1,
      documentId: 0,
      chunkId: null,
      quizTopic: '[무선통신] 다중경로 페이딩 문제',
      conceptName: null,
      question: '다중경로 페이딩이 발생하기 쉬운 환경은?',
      options: ['도심 지역', '개활지', '우주 공간', '해저'],
      answer: '도심 지역',
      explanation:
        '건물·장애물이 많은 환경에서 반사파가 겹치며 페이딩이 발생합니다.',
      difficultyLevel: 2,
      createdAt: '2026-02-04',
    },
  ],
  2: [
    {
      quizId: 2,
      documentId: 0,
      chunkId: null,
      quizTopic: '[무선통신] 자유 공간 전파 손실 응용',
      conceptName: null,
      question: '자유 공간 전파 손실(FSPL)에 영향을 주는 요인이 아닌 것은?',
      options: ['거리', '주파수', '안테나 이득', '습도'],
      answer: '습도',
      explanation: 'FSPL은 거리·주파수·안테나 이득 등으로 계산합니다.',
      difficultyLevel: 1,
      createdAt: '2026-02-04',
    },
  ],
  3: [
    {
      quizId: 3,
      documentId: 0,
      chunkId: null,
      quizTopic: '[디지털] 4비트 가산기 설계',
      conceptName: null,
      question: '4비트 리플 캐리 가산기에서 캐리가 전파되는 방향은?',
      options: ['LSB에서 MSB', 'MSB에서 LSB', '병렬', '없음'],
      answer: 'LSB에서 MSB',
      explanation: '리플 캐리 가산기는 최하위 비트부터 캐리가 연쇄 전파됩니다.',
      difficultyLevel: 3,
      createdAt: '2026-02-10',
    },
  ],
  4: [
    {
      quizId: 4,
      documentId: 0,
      chunkId: null,
      quizTopic: '[블록체인] 작업 증명(PoW) 메커니즘',
      conceptName: null,
      question: 'PoW(작업 증명)의 핵심 목적은?',
      options: [
        '합의 및 보안 강화',
        '거래 수수료 제거',
        '익명성 완전 보장',
        '스마트 컨트랙트 실행',
      ],
      answer: '합의 및 보안 강화',
      explanation: 'PoW는 채굴 난이도를 통해 네트워크 합의와 보안을 확보합니다.',
      difficultyLevel: 3,
      createdAt: '2026-03-01',
    },
  ],
};

export default function QuizSolvePage({ params }: PageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = React.use(params);

  const sessionId = Number(id);
  const mode = searchParams.get('mode');
  const documentIdParam = searchParams.get('documentId');
  const subjectIdParam = searchParams.get('subjectId');
  const documentId = documentIdParam ? Number(documentIdParam) : NaN;
  const subjectId = subjectIdParam ? Number(subjectIdParam) : NaN;
  const isDbMode =
    mode === 'db' &&
    !!documentIdParam &&
    Number.isFinite(documentId) &&
    documentId > 0 &&
    Number.isFinite(sessionId) &&
    sessionId > 0;

  const [activeTab] = useState('적중 문제 풀이');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [step, setStep] = useState<'solving' | 'feedback' | 'result'>('solving');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [userAnswers, setUserAnswers] = useState<boolean[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [finishedSession, setFinishedSession] = useState<QuizSession | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setLoadError(null);

      if (!isDbMode) {
        const dummySet = DUMMY_SOLVE_SETS[sessionId];
        if (!dummySet) {
          setLoadError(
            'DB 퀴즈는 /practice에서 문제 풀기로 시작해 주세요. (mode=db 필요)'
          );
          setQuizzes([]);
        } else {
          setQuizzes(dummySet);
        }
        setIsLoading(false);
        return;
      }

      try {
        const result = await getQuizzesByDocument(documentId);
        if (cancelled) return;

        const ordered = [...result.quizzes].sort((a, b) => a.quizId - b.quizId);
        if (ordered.length === 0) {
          setLoadError('이 문서에 풀 수 있는 퀴즈가 없습니다.');
          setQuizzes([]);
        } else {
          setQuizzes(ordered);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : '퀴즈를 불러오지 못했습니다.'
          );
          setQuizzes([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [documentId, isDbMode, sessionId]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (step === 'solving' || step === 'feedback') {
      timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [step]);

  const currentQuiz = quizzes[currentIdx];

  const correctAnswerIndex = useMemo(() => {
    if (!currentQuiz) return -1;
    return currentQuiz.options.indexOf(currentQuiz.answer);
  }, [currentQuiz]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (selectedOption === null || !currentQuiz) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const selectedAnswer = currentQuiz.options[selectedOption];
    const isCorrect = selectedAnswer === currentQuiz.answer;

    try {
      if (isDbMode) {
        await createQuizResult(sessionId, currentQuiz.quizId, selectedAnswer);
      }
      setUserAnswers((prev) => [...prev, isCorrect]);
      setStep('feedback');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : '답안 저장에 실패했습니다.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (!currentQuiz) return;

    const isLast = currentIdx >= quizzes.length - 1;

    if (!isLast) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setStep('solving');
      setSubmitError(null);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      if (isDbMode) {
        const session = await finishQuizSession(sessionId);
        setFinishedSession(session);

        if (
          Number.isFinite(documentId) &&
          documentId > 0 &&
          Number.isFinite(subjectId) &&
          subjectId > 0
        ) {
          markQuizSetCompleted({
            documentId,
            subjectId,
            sessionId,
          });
        } else {
          console.warn(
            '[practice/solve] 완료 상태 저장 생략: documentId 또는 subjectId 없음'
          );
        }
      } else {
        const correct = userAnswers.filter((ans) => ans === true).length;
        const total = quizzes.length;
        setFinishedSession({
          session_id: sessionId,
          user_id: 0,
          subject_id: 0,
          status: 'finished',
          total_questions: total,
          correct_count: correct,
          accuracy_rate: total > 0 ? (correct / total) * 100 : 0,
          total_time_seconds: elapsedTime,
          started_at: '',
          finished_at: null,
        });
      }
      setStep('result');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : '세션 완료 처리에 실패했습니다.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const correctCount =
    finishedSession?.correct_count ??
    userAnswers.filter((ans) => ans === true).length;

  const accuracyPercent = finishedSession
    ? Number(finishedSession.accuracy_rate)
    : quizzes.length > 0
      ? (correctCount / quizzes.length) * 100
      : 0;

  const displayTime = finishedSession
    ? formatTime(finishedSession.total_time_seconds)
    : formatTime(elapsedTime);

  const isCurrentCorrect =
    selectedOption !== null &&
    currentQuiz !== undefined &&
    currentQuiz.options[selectedOption] === currentQuiz.answer;

  const resultTitle = quizzes[0] ? getQuizTitle(quizzes[0]) : '';
  const resultDifficulty = quizzes[0]?.difficultyLevel ?? 1;

  if (isLoading) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-6 pb-10 flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500 font-bold">퀴즈를 불러오는 중...</p>
      </div>
    );
  }

  if (loadError || quizzes.length === 0) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-6 pb-10 flex flex-col items-center justify-center gap-4 min-h-[400px]">
        <p className="text-red-500 font-medium text-center">{loadError}</p>
        <button
          type="button"
          onClick={() => router.push('/practice')}
          className="bg-[#1a1a1a] text-white px-8 py-3 rounded-xl font-bold"
        >
          돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 pb-10">
      <div className="bg-white rounded-[28px] shadow-sm border border-gray-100 min-h-[720px] flex flex-col overflow-hidden">
        <PracticeTabs
          activeTab={activeTab}
          onTabClick={(tab) => {
            if (tab === '오답 노트') router.push('/practice?tab=wrong');
            else if (tab === 'AI 튜터') router.push('/practice?tab=tutor');
            else router.push('/practice');
          }}
        />

        <div className="flex flex-1 min-h-0">
          <QuizSetList
            quizzes={quizzes}
            currentIdx={currentIdx}
            answeredCount={userAnswers.length}
            onBack={() => router.push('/practice')}
          />

          <div className="flex-1 py-8 px-10 min-w-0 flex flex-col">
            {submitError && (
              <p className="text-sm text-red-500 font-medium mb-4">
                {submitError}
              </p>
            )}

            {step === 'result' ? (
              <QuizResultSummary
                title={resultTitle}
                difficulty={resultDifficulty}
                totalQuestions={quizzes.length}
                correctCount={correctCount}
                accuracyPercent={accuracyPercent}
                elapsedTime={displayTime}
                onConfirm={() => router.push('/practice')}
              />
            ) : (
              <>
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-4 flex-1 max-w-md">
                    <span className="text-sm font-bold text-gray-500">
                      {currentIdx + 1}/{quizzes.length}
                    </span>
                    <div className="h-2 flex-1 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-black transition-all duration-500"
                        style={{
                          width: `${((currentIdx + 1) / quizzes.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-bold text-gray-700">
                    <Clock size={20} />
                    <span>{formatTime(elapsedTime)}</span>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-3xl p-10 min-h-[480px] flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="text-lg font-bold text-gray-900">
                      {getQuizTitle(currentQuiz)}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500 font-bold">
                      <span>난이도:</span>
                      <div className="flex">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            size={16}
                            fill={
                              s <= currentQuiz.difficultyLevel
                                ? 'currentColor'
                                : 'none'
                            }
                            className={
                              s <= currentQuiz.difficultyLevel
                                ? 'text-gray-800'
                                : 'text-gray-200'
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-gray-800 leading-relaxed whitespace-pre-wrap mb-10">
                    {currentQuiz.question}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {currentQuiz.options.map((opt, i) => {
                      const isCorrect = i === correctAnswerIndex;
                      const isSelected = i === selectedOption;

                      let btnClass =
                        'border-gray-200 text-gray-700 hover:border-gray-400';
                      if (step === 'solving' && isSelected) {
                        btnClass = 'border-gray-800 bg-gray-50 text-gray-900';
                      }
                      if (step === 'feedback') {
                        if (isCorrect) {
                          btnClass =
                            'border-green-500 text-green-600 bg-green-50';
                        } else if (isSelected) {
                          btnClass = 'border-red-400 text-red-500 bg-red-50';
                        }
                      }

                      return (
                        <button
                          key={i}
                          type="button"
                          disabled={step === 'feedback' || isSubmitting}
                          onClick={() => setSelectedOption(i)}
                          className={`p-5 border-2 rounded-2xl text-left font-bold transition-all flex items-center gap-4 ${btnClass}`}
                        >
                          <span className="w-8 h-8 rounded-full border border-current flex items-center justify-center text-sm shrink-0">
                            {i + 1}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {step === 'feedback' && (
                    <div
                      className={`p-8 rounded-2xl mb-8 border ${
                        isCurrentCorrect
                          ? 'bg-green-50 border-green-100'
                          : 'bg-red-50 border-red-100'
                      }`}
                    >
                      <div className="font-bold mb-4 text-xl flex items-center gap-2 border-b pb-4 border-black/5">
                        {isCurrentCorrect ? (
                          <span className="flex items-center gap-2 text-green-600">
                            <CheckCircle2 size={24} /> 정답입니다
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-red-500">
                            <XCircle size={24} /> 오답입니다
                          </span>
                        )}
                      </div>
                      {currentQuiz.explanation && (
                        <p
                          className={`text-sm font-bold leading-relaxed whitespace-pre-wrap ${
                            isCurrentCorrect ? 'text-green-800' : 'text-red-800'
                          }`}
                        >
                          {currentQuiz.explanation}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex justify-end">
                    <button
                      type="button"
                      onClick={step === 'solving' ? handleSubmit : handleNext}
                      disabled={selectedOption === null || isSubmitting}
                      className="bg-[#1a1a1a] text-white px-16 py-4 rounded-2xl font-bold text-lg hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting
                        ? '저장 중...'
                        : step === 'solving'
                          ? '정답 제출'
                          : currentIdx < quizzes.length - 1
                            ? '다음'
                            : '결과 보기'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
