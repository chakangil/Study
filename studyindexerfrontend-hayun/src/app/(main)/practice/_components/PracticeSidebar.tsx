'use client';

import React from 'react';
import { Folder, ChevronRight, Check } from 'lucide-react';
import type { Subject } from '@/lib/api';

type PracticeSidebarProps = {
  subjects: Subject[];
  selectedSubjectId: number | null;
  onSelectSubject: (subjectId: number) => void;
  isLoading?: boolean;
  error?: string | null;
};

export default function PracticeSidebar({
  subjects,
  selectedSubjectId,
  onSelectSubject,
  isLoading,
  error,
}: PracticeSidebarProps) {
  return (
    <aside className="w-[260px] shrink-0 border-r border-gray-100 py-8 px-5">
      <h3 className="text-[17px] font-bold mb-6 text-gray-900 px-2">서재</h3>
      {isLoading ? (
        <p className="text-sm text-gray-400 px-2">과목 불러오는 중...</p>
      ) : error ? (
        <p className="text-sm text-red-500 px-2">{error}</p>
      ) : subjects.length === 0 ? (
        <p className="text-sm text-gray-400 px-2">등록된 과목이 없습니다.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {subjects.map((subject) => {
            const isSelected = selectedSubjectId === subject.subject_id;
            return (
              <button
                key={subject.subject_id}
                type="button"
                onClick={() => onSelectSubject(subject.subject_id)}
                className={`flex items-center justify-between p-3 rounded-xl transition-all w-full ${
                  isSelected ? 'bg-gray-100' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 flex items-center justify-center shrink-0">
                    {!isSelected && (
                      <ChevronRight size={14} className="text-gray-400" />
                    )}
                  </div>
                  <Folder
                    size={18}
                    className={isSelected ? 'text-gray-900' : 'text-gray-400'}
                    fill={isSelected ? 'currentColor' : 'none'}
                  />
                  <span
                    className={`text-[14px] font-bold truncate ${
                      isSelected ? 'text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {subject.subject_name}
                  </span>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 bg-black rounded flex items-center justify-center shrink-0">
                    <Check size={12} className="text-white" strokeWidth={4} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}
