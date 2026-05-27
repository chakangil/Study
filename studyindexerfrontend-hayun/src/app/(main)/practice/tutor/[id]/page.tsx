"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronDown, Folder, ChevronRight, Check, Send } from 'lucide-react';

export default function TutorReportPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [expandedIds, setExpandedIds] = useState<number[]>([1]);

  const questions = [
    {
      id: 1,
      title: 'Q1. 페이딩의 종류와 특징',
      status: '오답',
      difficulty: '난이도 상',
      desc: '이 문제는 페이딩의 선택성 개념을 혼동하여 틀린 것으로 분석됩니다.',
      isCorrect: false,
    },
    {
      id: 2,
      title: 'Q2. 다이버시티 기법',
      status: '정답',
      difficulty: '난이도 중',
      desc: '다이버시티 기법의 핵심 원리를 정확히 이해하고 있습니다.',
      isCorrect: true,
    },
    {
      id: 3,
      title: 'Q3. 전리층 반사파',
      status: '오답',
      difficulty: '난이도 상',
      desc: '전리층 반사파의 주파수 대역 특성에 대한 복습이 필요합니다.',
      isCorrect: false,
    },
  ];

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <header className="w-full bg-black h-16 flex items-center justify-between px-8 z-10">
        <div className="flex items-center gap-2 text-white">
          <div className="w-8 h-8 relative">
            <Image src="/logo.png" alt="Logo" fill className="invert" />
          </div>
          <span className="font-bold text-lg">Study Indexer</span>
        </div>
        <nav className="flex items-center gap-12 text-white/90 font-bold text-[15px]">
          <span className="cursor-pointer hover:text-white" onClick={() => router.push('/dashboard')}>대시보드</span>
          <span className="cursor-pointer hover:text-white" onClick={() => router.push('/practice')}>실전 연습</span>
          <span className="cursor-pointer hover:text-white" onClick={() => router.push('/challenges')}>도전과제</span>
          <div className="bg-[#333333] px-6 py-2 rounded-full cursor-pointer shadow-sm" onClick={() => router.push('/chat')}>채팅</div>
        </nav>
        <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center overflow-hidden">
             <div className="w-full h-full bg-gray-200" />
          </div>
        </div>
      </header>

      <div className="flex-1 flex p-8 gap-8 blur-md opacity-40 pointer-events-none">
        <aside className="w-72 bg-white rounded-3xl border border-gray-100 p-8 h-fit">
          <h3 className="text-xl font-bold mb-8">서재</h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-gray-400">
              <ChevronRight size={18} />
              <Folder size={20} />
              <span className="font-bold">무선통신</span>
            </div>
            <div className="flex items-center justify-between text-gray-900">
              <div className="flex items-center gap-3">
                <ChevronRight size={18} />
                <Folder size={20} fill="black" />
                <span className="font-bold">디지털시스템실습</span>
              </div>
              <div className="w-5 h-5 bg-black rounded flex items-center justify-center">
                <Check size={14} className="text-white" strokeWidth={4} />
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <ChevronRight size={18} />
              <Folder size={20} />
              <span className="font-bold">블록체인</span>
            </div>
          </div>
        </aside>

        <main className="flex-1 bg-[#F9FAFB] rounded-[40px] border border-gray-100 flex flex-col p-12">
          <div className="flex justify-center mb-12">
            <div className="flex gap-4 bg-gray-100 p-2 rounded-2xl">
              <div className="px-10 py-2.5 rounded-xl font-bold text-gray-400">AI 튜터</div>
              <div className="px-10 py-2.5 bg-white shadow-sm rounded-xl font-bold text-black">AI 교수</div>
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-8 justify-end">
            <div className="flex justify-end pr-8">
              <div className="bg-white border border-gray-200 rounded-[30px] rounded-br-none p-8 max-w-[600px] shadow-sm">
                <p className="font-medium text-gray-800 leading-relaxed">
                  4비트 가산기를 Verilog로 짰는데 결과값이 이상하게 나옵니다. always 블록 안에서 블로킹이랑 논블로킹 배정문 중 뭘 써야 하죠?
                </p>
              </div>
            </div>
            <div className="flex gap-4 pl-8">
              <div className="w-14 h-14 bg-gray-100 rounded-full shrink-0" />
              <div className="bg-white border border-gray-200 rounded-[30px] rounded-bl-none p-8 max-w-[600px] shadow-sm">
                <p className="font-medium text-gray-800 leading-relaxed">
                  순차 회로 설계에서 매우 중요한 포인트에요. 지난주에 업로드한 [디지털시스템실습_04강.mp4] 영상의 15분 20초 지점을 다시 확인해보면, 조합 회로는 블로킹 배정문을, 순차 회로는 논블로킹 배정문을 사용하는 것이 원칙입니다.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-12 bg-gray-100 rounded-3xl h-16 flex items-center px-8 text-gray-400">
            메시지를 입력해주세요.
          </div>
        </main>
      </div>

      <div className="fixed inset-0 z-50 flex items-center justify-center p-12 bg-black/10">
        <div className="w-full max-w-[900px] max-h-[90vh] bg-white rounded-[48px] shadow-2xl relative flex flex-col overflow-hidden">
          
          <button 
            onClick={() => router.push('/practice?tab=tutor')} 
            className="absolute top-12 left-12 w-12 h-12 bg-white border border-gray-100 rounded-2xl flex items-center justify-center hover:bg-gray-50 transition-colors z-30 shadow-sm"
          >
            <ChevronLeft size={28} />
          </button>

          <div className="flex-1 overflow-y-auto pt-24 px-16 pb-16">
            <div className="flex justify-between items-end mb-10">
              <h1 className="text-[32px] font-black tracking-tight">[무선통신] 다중경로 페이딩 문제 풀이</h1>
              <div className="flex flex-col items-end gap-1.5">
                <span className="text-[13px] font-bold text-gray-400">성적표 발행일</span>
                <div className="bg-[#EAEAEA] px-5 py-2 rounded-lg text-sm font-black text-gray-700">2026-02-12 (목)</div>
              </div>
            </div>

            <div className="bg-[#EAEAEA] rounded-[24px] px-12 py-6 flex items-center justify-between mb-16">
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">정답 개수:</span>
                <span className="text-[22px] font-black">1/3</span>
              </div>
              <div className="flex items-center gap-4 border-l border-gray-300 pl-16">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">최종 정답률:</span>
                <span className="text-[22px] font-black">33%</span>
              </div>
              <div className="flex items-center gap-4 border-l border-gray-300 pl-16">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">총 소요 시간:</span>
                <span className="text-[22px] font-black">5:21</span>
              </div>
            </div>

            <div className="mb-20">
              <h2 className="text-2xl font-black mb-8">문항 별 상세 분석</h2>
              <div className="flex flex-col gap-3">
                {questions.map((q) => {
                  const isExpanded = expandedIds.includes(q.id);
                  return (
                    <div 
                      key={q.id}
                      className={`rounded-[20px] transition-all overflow-hidden ${isExpanded ? 'bg-[#F4F4F4]' : 'bg-white border border-gray-100 hover:bg-gray-50'}`}
                    >
                      <button 
                        onClick={() => toggleExpand(q.id)}
                        className="w-full px-8 py-5 flex justify-between items-center text-left"
                      >
                        <div className="flex items-center gap-2 text-[17px] font-black">
                          <span>{q.title}</span>
                          <span className={q.isCorrect ? 'text-[#38A169]' : 'text-[#E53E3E]'}>
                            ({q.status} - {q.difficulty})
                          </span>
                        </div>
                        <ChevronDown className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} size={24} />
                      </button>
                      {isExpanded && (
                        <div className="px-8 pb-6 text-[15px] text-gray-600 font-bold leading-relaxed">
                          {q.desc}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="h-[1px] bg-gray-100 w-full mb-16" />

            <div className="mb-20">
              <h2 className="text-2xl font-black mb-12">취약점 레이더 차트</h2>
              <div className="flex justify-center relative h-[360px] items-center">
                <span className="absolute top-0 text-[14px] font-bold text-gray-400">자유 공간 전파 모델</span>
                <span className="absolute bottom-0 text-[14px] font-bold text-gray-400">안테나 공식</span>
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[14px] font-bold text-gray-400">다중경로 페이딩</span>
                <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[14px] font-bold text-gray-400">변조 방식</span>
                
                <svg width="300" height="300" viewBox="0 0 300 300" className="z-10">
                  <polygon points="150,40 260,150 150,260 40,150" fill="none" stroke="#E5E7EB" strokeWidth="1.5" />
                  <polygon points="150,95 205,150 150,205 95,150" fill="none" stroke="#E5E7EB" strokeWidth="1.5" />
                  <line x1="150" y1="40" x2="150" y2="260" stroke="#E5E7EB" strokeWidth="1.5" />
                  <line x1="40" y1="150" x2="260" y2="150" stroke="#E5E7EB" strokeWidth="1.5" />
                  
                  <polygon points="150,40 205,150 150,205 110,150" fill="rgba(229, 62, 62, 0.08)" stroke="#E53E3E" strokeWidth="2.5" />
                  <circle cx="110" cy="150" r="4" fill="white" stroke="#E53E3E" strokeWidth="2.5" />
                </svg>
              </div>
            </div>

            <div className="h-[1px] bg-gray-100 w-full mb-16" />

            <div>
              <h2 className="text-2xl font-black mb-10">맞춤형 복습 경로</h2>
              <div className="flex justify-center gap-5">
                <button className="flex-1 bg-[#333333] text-white py-5 rounded-[20px] font-black text-[17px] hover:bg-black transition-colors shadow-lg">
                  추천 PDF 교안 보기 (p.40)
                </button>
                <button 
                  onClick={() => router.push('/practice?tab=wrong')}
                  className="flex-1 bg-[#333333] text-white py-5 rounded-[20px] font-black text-[17px] hover:bg-black transition-colors shadow-lg"
                >
                  오답 노트 바로가기
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}