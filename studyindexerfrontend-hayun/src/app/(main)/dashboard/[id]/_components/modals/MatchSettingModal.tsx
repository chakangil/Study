'use client';

import React, { useState } from 'react';
import { FileText, ChevronRight, X } from 'lucide-react';

interface MatchSettingModalProps {
  onClose: () => void;
  onSelectSource: () => void;
  onStartAnalysis: () => void; 
  selectedCount: number;
  selectedFeature: { name: string; color: string; bg: string };
}

export default function MatchSettingModal({ 
  onClose, 
  onSelectSource, 
  onStartAnalysis, 
  selectedCount, 
  selectedFeature 
}: MatchSettingModalProps) {
  
  const [prompt, setPrompt] = useState('');

  return (
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="bg-white rounded-[40px] w-full max-w-[700px] p-12 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        <button onClick={onClose} className="absolute top-8 right-8 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={28} />
        </button>

        <h2 style={{ color: selectedFeature.color }} className="text-[26px] font-black mb-10">
          {selectedFeature.name} - 맞춤 설정
        </h2>
        
        <div className="space-y-10 mb-12">
          <div className="flex flex-col gap-4">
            <span className="text-[18px] font-black text-gray-900">분석할 소스 파일</span>
            <button 
              onClick={onSelectSource}
              className="flex items-center justify-between w-full bg-gray-50 hover:bg-gray-100 border border-gray-100 px-6 py-4 rounded-[20px] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <FileText size={20} style={{ color: selectedFeature.color }} />
                </div>
                <span className="font-bold text-gray-700">
                  {selectedCount > 0 ? `${selectedCount}개의 파일이 선택됨` : '분석할 파일을 선택해주세요'}
                </span>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <p className="text-[18px] font-black text-gray-900">AI에게 무엇을 요청할까요?</p>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`예시) 선택한 파일들을 바탕으로 ${selectedFeature.name} 결과를 생성해줘.`}
              className="w-full h-44 bg-white border border-gray-100 rounded-[28px] p-8 outline-none text-gray-700 font-medium placeholder-gray-300 resize-none transition-all focus:border-gray-900 shadow-sm"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={onStartAnalysis} 
            className="flex-1 py-5 bg-black text-white font-black rounded-[24px] transition-all shadow-lg text-[17px] active:scale-95 hover:bg-gray-800"
          >
            분석 시작하기
          </button>
          <button onClick={onClose} className="flex-1 py-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 font-black rounded-[24px] transition-all text-[17px]">
            취소
          </button>
        </div>
      </div>
    </div>
  );
}