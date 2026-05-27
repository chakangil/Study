'use client';

import React from 'react';
import PracticeTabs from './PracticeTabs';
import PracticeSidebar from './PracticeSidebar';
import type { Subject } from '@/lib/api';

type PracticeShellProps = {
  activeTab: string;
  onTabClick: (tab: string) => void;
  subjects: Subject[];
  selectedSubjectId: number | null;
  onSelectSubject: (subjectId: number) => void;
  subjectsLoading?: boolean;
  subjectsError?: string | null;
  children: React.ReactNode;
};

export default function PracticeShell({
  activeTab,
  onTabClick,
  subjects,
  selectedSubjectId,
  onSelectSubject,
  subjectsLoading,
  subjectsError,
  children,
}: PracticeShellProps) {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-6 pb-10">
      <div className="bg-white rounded-[28px] shadow-sm border border-gray-100 min-h-[720px] flex flex-col overflow-hidden">
        <PracticeTabs activeTab={activeTab} onTabClick={onTabClick} />
        <div className="flex flex-1 min-h-0">
          <PracticeSidebar
            subjects={subjects}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={onSelectSubject}
            isLoading={subjectsLoading}
            error={subjectsError}
          />
          <div className="flex-1 py-8 px-10 min-w-0 flex flex-col">{children}</div>
        </div>
      </div>
    </div>
  );
}
