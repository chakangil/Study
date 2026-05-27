'use client';

import React from 'react';
import { Send } from 'lucide-react';
import {
  type AnalysisFeatureId,
  buildChartRows,
  buildElementMatchingItems,
  buildFlashcards,
  buildInfographicSteps,
  buildMindmapNodes,
} from './simulationHelpers';

interface AnalysisViewerProps {
  activeFeatureId: AnalysisFeatureId | null;
  documentTitle?: string;
  documentCount?: number;
}

export default function AnalysisViewer({
  activeFeatureId,
  documentTitle = '',
  documentCount = 0,
}: AnalysisViewerProps) {
  const title = documentTitle.trim() || '선택한 자료';

  const renderContent = () => {
    if (!activeFeatureId) {
      return (
        <div className="text-gray-400 font-bold text-base text-center flex flex-col items-center justify-center gap-3 min-h-[400px] w-full">
          <span>우측 기능을 선택하면 분석 결과가 표시됩니다.</span>
        </div>
      );
    }

    switch (activeFeatureId) {
      case 'element-matching': {
        const items = buildElementMatchingItems(title);
        return (
          <div className="animate-in fade-in duration-300 space-y-6">
            <div>
              <h4 className="text-[22px] font-black text-gray-900 mb-2">요소 구간 매칭</h4>
              <p className="text-[14px] text-gray-600 font-medium leading-relaxed">
                문서의 핵심 개념과 관련 구간을 자동으로 연결했습니다.
              </p>
            </div>
            <ul className="space-y-4">
              {items.map((item, i) => (
                <li
                  key={i}
                  className="bg-[#FAFAFA] border border-gray-100 rounded-[20px] p-5"
                >
                  <p className="text-[13px] font-black text-gray-500 mb-1">핵심 개념</p>
                  <p className="text-[15px] font-bold text-gray-900 mb-3">{item.concept}</p>
                  <p className="text-[12px] font-black text-gray-400 mb-1">관련 페이지/구간</p>
                  <p className="text-[14px] font-medium text-gray-700 mb-3">{item.section}</p>
                  <p className="text-[12px] font-black text-gray-400 mb-1">요약 설명</p>
                  <p className="text-[14px] text-gray-600 font-medium leading-relaxed">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      }

      case 'material-diff':
        return (
          <div className="animate-in fade-in duration-300 space-y-4">
            <h4 className="text-[22px] font-black text-gray-900">자료 차이 분석</h4>
            <p className="text-[14px] text-gray-600 font-medium leading-relaxed">
              선택한 자료 간 핵심 개념의 차이를 비교합니다.
            </p>
            {documentCount < 2 ? (
              <div className="bg-[#FAFAFA] border border-gray-100 rounded-[20px] p-8 text-center">
                <p className="text-[15px] font-bold text-gray-600">
                  비교할 추가 자료가 필요합니다.
                </p>
              </div>
            ) : (
              <div className="bg-[#FAFAFA] border border-gray-100 rounded-[20px] p-6">
                <p className="text-[14px] text-gray-700 font-medium leading-relaxed">
                  &quot;{title}&quot;와 다른 자료를 비교한 결과, 공통 개념과 차별 포인트를
                  정리했습니다. 세부 비교표는 추가 자료 선택 후 확장됩니다.
                </p>
              </div>
            )}
          </div>
        );

      case 'chart': {
        const rows = buildChartRows(title);
        return (
          <div className="animate-in fade-in duration-300 space-y-4">
            <h4 className="text-[22px] font-black text-gray-900">도표</h4>
            <div className="overflow-x-auto rounded-[20px] border border-gray-100">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-4 py-3 font-black text-gray-800">개념</th>
                    <th className="px-4 py-3 font-black text-gray-800">설명</th>
                    <th className="px-4 py-3 font-black text-gray-800">중요도</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 font-bold text-gray-900">{row.concept}</td>
                      <td className="px-4 py-3 font-medium text-gray-600">{row.description}</td>
                      <td className="px-4 py-3 font-bold text-gray-700">{row.importance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'mindmap': {
        const map = buildMindmapNodes(title);
        return (
          <div className="animate-in fade-in duration-300 space-y-6">
            <h4 className="text-[22px] font-black text-gray-900">마인드맵</h4>
            <div className="flex flex-col items-center gap-8 py-4">
              <div className="px-8 py-4 rounded-[24px] bg-gray-900 text-white font-black text-[18px] shadow-lg">
                {map.center}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
                {map.branches.map((branch, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center gap-3"
                  >
                    <div
                      className="px-5 py-3 rounded-[16px] font-black text-[15px] w-full text-center"
                      style={{
                        backgroundColor: '#E8F5E9',
                        color: '#2E7D32',
                      }}
                    >
                      {branch.label}
                    </div>
                    <div className="flex flex-col gap-2 w-full">
                      {branch.children.map((child, j) => (
                        <div
                          key={j}
                          className="px-4 py-2 rounded-xl bg-white border border-gray-100 text-[13px] font-bold text-gray-700 text-center shadow-sm"
                        >
                          {child}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'flashcard': {
        const cards = buildFlashcards(title);
        return (
          <div className="animate-in fade-in duration-300 space-y-4">
            <h4 className="text-[22px] font-black text-gray-900">플래시카드</h4>
            <div className="grid gap-4 sm:grid-cols-1">
              {cards.map((card, i) => (
                <div
                  key={i}
                  className="rounded-[20px] border border-gray-100 overflow-hidden shadow-sm"
                >
                  <div className="bg-gray-900 text-white px-5 py-4">
                    <p className="text-[11px] font-bold opacity-70 mb-1">앞면</p>
                    <p className="text-[15px] font-bold">{card.front}</p>
                  </div>
                  <div className="bg-[#FAFAFA] px-5 py-4">
                    <p className="text-[11px] font-bold text-gray-400 mb-1">뒷면</p>
                    <p className="text-[14px] font-medium text-gray-700 leading-relaxed">
                      {card.back}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'infographic': {
        const steps = buildInfographicSteps(title);
        return (
          <div className="animate-in fade-in duration-300 space-y-4">
            <h4 className="text-[22px] font-black text-gray-900">인포그래픽</h4>
            <div className="flex flex-col gap-3">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="flex items-stretch gap-4 rounded-[20px] border border-gray-100 bg-gradient-to-r from-[#F5F0FF] to-white p-5"
                >
                  <div className="w-10 h-10 rounded-full bg-[#BA68C8] text-white flex items-center justify-center font-black shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-[15px] font-bold text-gray-800 flex items-center">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <h3 className="text-[20px] font-black text-center mb-6 text-gray-900 mt-4 shrink-0">
        분석
      </h3>

      <div className="flex-1 border border-gray-100 rounded-[32px] bg-white shadow-[0_2px_20px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden relative min-h-0">
        <div className="flex-1 p-8 bg-white flex flex-col overflow-y-auto custom-scrollbar min-h-0">
          {renderContent()}
        </div>

        <div className="p-6 bg-white border-t border-gray-50 shrink-0">
          <p className="text-[11px] font-bold text-gray-400 mb-2 px-1">채팅형 분석</p>
          <div className="bg-[#F4F4F4] rounded-[20px] flex items-center px-6 h-14 w-full">
            <input
              type="text"
              placeholder="메세지를 입력해주세요."
              className="flex-1 bg-transparent border-none outline-none text-[15px] font-medium text-gray-800"
              readOnly
              title="준비 중"
            />
            <button
              type="button"
              className="w-10 h-10 flex items-center justify-center text-gray-400 cursor-not-allowed"
              disabled
              aria-label="메시지 전송 (준비 중)"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
