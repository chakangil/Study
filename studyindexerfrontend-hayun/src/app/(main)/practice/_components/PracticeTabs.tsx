'use client';

import React from 'react';

const TABS = ['적중 문제 풀이', '오답 노트', 'AI 튜터'] as const;

type PracticeTabsProps = {
  activeTab: string;
  onTabClick: (tab: string) => void;
};

export default function PracticeTabs({ activeTab, onTabClick }: PracticeTabsProps) {
  return (
    <div className="flex gap-10 px-8 pt-6 border-b border-gray-100">
      {TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onTabClick(tab)}
          className={`pb-4 text-[17px] font-bold transition-all relative ${
            activeTab === tab
              ? 'text-black'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {tab}
          {activeTab === tab && (
            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-gray-900 rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}
