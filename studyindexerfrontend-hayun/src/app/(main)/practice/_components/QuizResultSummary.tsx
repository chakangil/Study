'use client';

import React from 'react';
import { Star } from 'lucide-react';

type QuizResultSummaryProps = {
  title: string;
  difficulty: number;
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  elapsedTime: string;
  onConfirm: () => void;
};

export default function QuizResultSummary({
  title,
  difficulty,
  totalQuestions,
  correctCount,
  accuracyPercent,
  elapsedTime,
  onConfirm,
}: QuizResultSummaryProps) {
  const accuracyDisplay = Number.isInteger(accuracyPercent)
    ? `${accuracyPercent}%`
    : `${accuracyPercent.toFixed(1)}%`;

  return (
    <div className="flex flex-col items-center justify-center py-8 animate-in zoom-in duration-300 w-full">
      <div className="flex items-start justify-between w-full max-w-2xl mb-12 px-4">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        <div className="flex items-center gap-1 text-xs text-gray-500 font-bold shrink-0">
          <span>난이도:</span>
          <div className="flex">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={16}
                fill={s <= difficulty ? 'currentColor' : 'none'}
                className={
                  s <= difficulty ? 'text-gray-800' : 'text-gray-200'
                }
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-12 lg:gap-16 mb-16">
        <div className="flex flex-col items-center gap-5">
          <span className="text-base font-bold text-gray-600">정답 개수</span>
          <div className="w-44 h-44 rounded-full border-[10px] border-gray-100 flex flex-col items-center justify-center bg-white">
            <span className="text-[11px] font-bold text-gray-400 mb-1">
              {totalQuestions}개 문제 중
            </span>
            <span className="text-5xl font-black text-gray-900">
              {correctCount}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5">
          <span className="text-base font-bold text-gray-600">정답률</span>
          <div className="w-44 h-44 rounded-full border-[10px] border-gray-100 flex items-center justify-center bg-white">
            <span className="text-4xl font-black text-gray-800">
              {accuracyDisplay}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5">
          <span className="text-base font-bold text-gray-600">소요 시간</span>
          <div className="w-44 h-44 rounded-full border-[10px] border-gray-100 flex items-center justify-center bg-white">
            <span className="text-4xl font-black text-gray-900">
              {elapsedTime}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="bg-[#1a1a1a] hover:bg-black text-white px-16 py-4 rounded-2xl font-black text-lg transition-transform hover:scale-[1.02]"
      >
        확인
      </button>
    </div>
  );
}
