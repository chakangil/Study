'use client';

import React from 'react';
import { ChevronLeft, Star } from 'lucide-react';
import type { Quiz } from '@/lib/api';

function getQuizTitle(quiz: Quiz): string {
  if (quiz.quizTopic?.trim()) return quiz.quizTopic;
  const q = quiz.question.trim();
  return q.length > 36 ? `${q.slice(0, 36)}...` : q;
}

function formatCreatedAt(iso: string): string {
  if (!iso) return '-';
  try {
    return iso.slice(0, 10);
  } catch {
    return iso;
  }
}

type QuizSetListProps = {
  quizzes: Quiz[];
  currentIdx: number;
  answeredCount: number;
  onBack: () => void;
};

export default function QuizSetList({
  quizzes,
  currentIdx,
  answeredCount,
  onBack,
}: QuizSetListProps) {
  return (
    <aside className="w-[300px] shrink-0 border-r border-gray-100 flex flex-col min-h-[640px]">
      <div className="p-4 border-b border-gray-50">
        <button
          type="button"
          onClick={onBack}
          className="hover:bg-gray-100 p-2 rounded-full transition-colors"
          aria-label="뒤로가기"
        >
          <ChevronLeft size={24} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {quizzes.map((quiz, index) => {
          const isActive = index === currentIdx;
          const isDone = index < answeredCount;
          return (
            <div
              key={quiz.quizId}
              className={`flex flex-col gap-2 px-5 py-5 border-l-4 transition-all ${
                isActive
                  ? 'border-black bg-gray-50'
                  : 'border-transparent hover:bg-gray-50'
              }`}
            >
              <h4
                className={`text-[13px] font-bold leading-snug ${
                  isActive ? 'text-black' : 'text-gray-500'
                }`}
              >
                {getQuizTitle(quiz)}
              </h4>
              <div className="flex flex-col gap-1 text-[11px] font-bold text-gray-400">
                <div className="flex items-center gap-1">
                  <span>난이도:</span>
                  <div className="flex">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        size={10}
                        fill={
                          s <= quiz.difficultyLevel
                            ? isActive
                              ? 'black'
                              : '#9CA3AF'
                            : 'none'
                        }
                        className={
                          s <= quiz.difficultyLevel
                            ? isActive
                              ? 'text-black'
                              : 'text-gray-400'
                            : 'text-gray-200'
                        }
                      />
                    ))}
                  </div>
                </div>
                <span>생성일: {formatCreatedAt(quiz.createdAt)}</span>
                <span>
                  상태:{' '}
                  <span
                    className={
                      isDone ? 'text-green-600' : 'text-red-400'
                    }
                  >
                    {isDone ? '완료' : '미완료'}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
