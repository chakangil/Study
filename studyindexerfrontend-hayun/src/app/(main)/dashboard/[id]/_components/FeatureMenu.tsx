'use client';

import React from 'react';
import { Edit, Loader2 } from 'lucide-react';

interface FeatureMenuProps {
  onFeatureClick: (feature: { name: string; color: string; bg: string }) => void;
  onSettingClick: (feature: { name: string; color: string; bg: string }) => void;
  activeFileId?: number | null;
  onGenerateSummaries?: (documentId: number) => void;
  isGeneratingSummaries?: boolean;
}

export default function FeatureMenu({
  onFeatureClick,
  onSettingClick,
  activeFileId = null,
  onGenerateSummaries,
  isGeneratingSummaries = false,
}: FeatureMenuProps) {
  const features = [
    { name: '요소 구간 매칭', color: '#E57373', bg: 'bg-[#FFF0F0]' },
    { name: '자료 차이 분석', color: '#FFB74D', bg: 'bg-[#FFF4E6]' },
    { name: '도표', color: '#D4E157', bg: 'bg-[#FFFFF0]' },
    { name: '마인드맵', color: '#81C784', bg: 'bg-[#F0FFF0]' },
    { name: '플래시 카드', color: '#64B5F6', bg: 'bg-[#F0F8FF]' },
    { name: '인포그래픽', color: '#BA68C8', bg: 'bg-[#F5F0FF]' },
  ];

  return (
    <div className="w-full h-full flex flex-col rounded-[32px] p-2 bg-white shrink-0">
      <h3 className="text-[20px] font-black text-center mb-6 text-gray-900 mt-4">
        기능
      </h3>
      <div className="border border-gray-100 rounded-[32px] p-6 flex flex-col gap-4 bg-white shadow-[0_2px_20px_rgba(0,0,0,0.02)] h-full overflow-y-auto custom-scrollbar">
        {activeFileId != null && onGenerateSummaries && (
          <button
            type="button"
            onClick={() => onGenerateSummaries(activeFileId)}
            disabled={isGeneratingSummaries}
            className="w-full h-[68px] shrink-0 rounded-[20px] flex items-center justify-center px-6 bg-gray-900 text-white font-black text-[15px] hover:bg-black transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {isGeneratingSummaries ? (
              <span className="flex items-center gap-2">
                <Loader2 size={18} className="animate-spin" />
                요약 생성 중...
              </span>
            ) : (
              'AI 요약 생성'
            )}
          </button>
        )}

        {features.map((feature, index) => (
          <div
            key={index}
            onClick={() => onFeatureClick(feature)}
            className={`w-full h-[68px] shrink-0 rounded-[20px] flex items-center justify-between px-6 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] ${feature.bg}`}
          >
            <span
              style={{ color: feature.color }}
              className="font-black text-[16px] select-none"
            >
              {feature.name}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSettingClick(feature);
              }}
              style={{ color: feature.color }}
              className="group/btn p-2 rounded-xl transition-all duration-300"
              title="맞춤 설정"
            >
              <Edit
                size={22}
                strokeWidth={3}
                className="transition-transform duration-300 group-hover/btn:scale-135 group-hover/btn:rotate-[-15deg]"
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
