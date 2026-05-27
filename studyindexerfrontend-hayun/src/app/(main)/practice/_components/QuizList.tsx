'use client';

import React from 'react';
import type { PracticeQuizSet } from './types';

type QuizListProps = {
  quizSets: PracticeQuizSet[];
  isLoading?: boolean;
  onSolve: (set: PracticeQuizSet) => void;
  solvingId?: string | number | null;
};

function StatusBadge({ label }: { label: '완료' | '미완료' }) {
  const isDone = label === '완료';
  return (
    <span
      className={`px-2.5 py-0.5 rounded-md text-[12px] font-bold ${
        isDone ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-400'
      }`}
    >
      {label}
    </span>
  );
}

export default function QuizList({
  quizSets,
  isLoading,
  onSolve,
  solvingId,
}: QuizListProps) {
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <p className="text-gray-400 font-bold">퀴즈 목록을 불러오는 중...</p>
      </div>
    );
  }

  if (quizSets.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <p className="text-gray-400 font-medium text-[15px]">
          생성된 퀴즈가 없습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
      {quizSets.map((set) => (
        <div
          key={set.id}
          className="flex items-center justify-between p-6 border border-gray-200 rounded-2xl bg-white hover:border-gray-300 transition-all"
        >
          <div className="flex flex-col gap-2 min-w-0 pr-6">
            <h4 className="text-[16px] font-bold text-gray-900 truncate">
              {set.title}
            </h4>
            <div className="flex items-center gap-4 text-[12px] font-bold flex-wrap">
              <span className="text-gray-400">생성일: {set.createdAt}</span>
              {set.totalQuestions != null && set.totalQuestions > 0 && (
                <span className="text-gray-500">
                  문제 {set.totalQuestions}개
                </span>
              )}
              <StatusBadge label={set.statusLabel} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSolve(set)}
            disabled={solvingId === set.id}
            className="bg-[#1a1a1a] text-white px-10 py-2.5 rounded-lg font-bold text-[15px] hover:bg-black transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {solvingId === set.id ? '시작 중...' : '문제 풀기'}
          </button>
        </div>
      ))}
    </div>
  );
}
