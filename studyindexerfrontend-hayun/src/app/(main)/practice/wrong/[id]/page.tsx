'use client';

import React, { useState } from 'react';
import { ChevronLeft, Star, FileText, PlayCircle, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WrongNoteDetail({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  const wrongQuestions = [
    {
      id: 1,
      page: 1,
      title: '[무선통신] 자유 공간 전파 손실 응용',
      difficulty: 1,
      question: "1. 송신 안테나와 수신 안테나가 가시거리 내에 있을 때, 송신 주파수가 2GHz이고 송수신점 사이의 거리가 10km인 경우 자유 공간 전파 손실을 계산하시오.",
      options: [
        { text: "① 약 118.4dB", isCorrect: true },
        { text: "② 약 124.5dB", isCorrect: false, isUserSelected: true },
        { text: "③ 약 132.2dB", isCorrect: false },
        { text: "④ 약 140.0dB", isCorrect: false },
      ],
      explanation: "거리 손실: 20 x 1 = 20dB\n주파수 손실: 20 x 0.3 = 6dB\n상수 합산: 20 + 6 + 92.44 = 118.44dB\n따라서 정답은 ① 번이다.",
      userAnswerNo: 2,
      correctAnswerNo: 1,
    },
    {
      id: 2,
      page: 2,
      title: '[무선통신] 자유 공간 전파 손실 응용',
      difficulty: 1,
      question: "3. 대역을 사용하던 무선 통신 시스템을 주파수 효율성을 높이기 위해 2.4GHz 대역으로 전환하려고 한다. 이때 발생하는 추가적인 전파 손실은 약 몇 dB인가?",
      options: [
        { text: "① 약 3.2dB", isCorrect: false },
        { text: "② 약 6.0dB", isCorrect: false },
        { text: "③ 약 9.6dB", isCorrect: true },
        { text: "④ 약 12.4dB", isCorrect: false, isUserSelected: true },
      ],
      explanation: "주파수가 800MHz에서 2.4GHz로 변하면 주파수비는 3배가 된다.\n변화량은 20log10³ = 20 x 0.48 = 9.6dB 이므로,\n정답은 ③번이다.",
      userAnswerNo: 4,
      correctAnswerNo: 3,
    }
  ];

  const currentQ = wrongQuestions[currentPage - 1];
  const isLastPage = currentPage === wrongQuestions.length;
  const isFirstPage = currentPage === 1;

  // ✨ 목록으로 돌아갈 때 '오답 노트' 탭을 열라고 신호(?tab=wrong)를 보냅니다.
  const goBackToList = () => {
    router.push('/practice?tab=wrong');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 pt-8">
      <div className="w-full max-w-[1400px]">
        
        <div className="flex gap-8 mb-6 border-b border-gray-200 ml-4">
          <button onClick={goBackToList} className="pb-3 text-lg font-bold text-gray-400">적중 문제 풀이</button>
          <button onClick={goBackToList} className="pb-3 text-lg font-bold text-black border-b-4 border-gray-800">오답 노트</button>
          <button className="pb-3 text-lg font-bold text-gray-400">시뮬레이션</button>
        </div>

        <div className="flex gap-6">
          
          <aside className="w-80 bg-white rounded-3xl shadow-sm border border-gray-100 p-6 h-fit">
            <div 
              className="flex items-center gap-2 mb-6 cursor-pointer hover:bg-gray-50 p-2 rounded-lg w-fit" 
              onClick={goBackToList}
            >
              <ChevronLeft size={20} />
            </div>
            
            <div className="p-5 bg-gray-50 border-l-4 border-black rounded-r-lg">
              <h4 className="text-sm font-bold mb-2 text-black">{currentQ.title}</h4>
              <div className="flex flex-col gap-1 text-[11px] font-bold text-gray-400">
                <div className="flex items-center gap-1">
                  <span>난이도:</span>
                  <div className="flex">
                    {[1, 2, 3].map((s) => (
                      <Star key={s} size={10} fill={s <= currentQ.difficulty ? 'black' : 'none'} className={s <= currentQ.difficulty ? 'text-black' : 'text-gray-200'} />
                    ))}
                  </div>
                </div>
                <div>생성일: 2026-02-04</div>
                <div>상태: 미완료</div>
              </div>
            </div>
          </aside>

          <main className="flex-1 flex flex-col gap-6">
            
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-10 min-h-[400px] relative pb-20">
              <div className="flex justify-between items-start mb-8">
                <h3 className="text-lg font-bold text-gray-900">{currentQ.title}</h3>
                <div className="flex items-center gap-1 text-xs text-gray-500 font-bold">
                  <span>난이도:</span>
                  <div className="flex">
                    <Star size={14} fill="black" className="text-black" />
                    <Star size={14} className="text-gray-200" />
                    <Star size={14} className="text-gray-200" />
                  </div>
                </div>
              </div>

              <p className="text-lg font-bold text-gray-800 leading-relaxed mb-10 whitespace-pre-wrap">
                {currentQ.question}
              </p>

              <div className="flex gap-8 mb-8 flex-wrap font-bold text-lg">
                {currentQ.options.map((opt, idx) => (
                  <span 
                    key={idx}
                    className={`
                      ${opt.isCorrect ? 'text-green-500' : ''} 
                      ${opt.isUserSelected ? 'text-red-500' : ''}
                      ${!opt.isCorrect && !opt.isUserSelected ? 'text-gray-400' : ''}
                    `}
                  >
                    {opt.text}
                  </span>
                ))}
              </div>

              <div className="bg-red-50 rounded-2xl p-8 relative mb-2">
                <pre className="text-sm font-bold text-gray-800 leading-relaxed whitespace-pre-wrap font-sans mb-0">
                  {currentQ.explanation}
                </pre>

                <div className="absolute bottom-6 right-6 flex flex-col gap-2 items-end">
                  <div className="flex items-center gap-2 bg-white/60 px-3 py-1 rounded-full border border-red-200">
                    <span className="text-xs font-black text-red-500">오답:</span>
                    <div className="w-5 h-5 rounded-full border border-red-500 flex items-center justify-center text-[10px] font-bold text-red-500">
                      {currentQ.userAnswerNo}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-white/60 px-3 py-1 rounded-full border border-green-200">
                    <span className="text-xs font-black text-green-500">정답:</span>
                    <div className="w-5 h-5 rounded-full border border-green-500 flex items-center justify-center text-[10px] font-bold text-green-500">
                      {currentQ.correctAnswerNo}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-6 mr-2">
                <div className="flex items-center gap-3">
                   
                   {isLastPage && (
                     <button 
                       onClick={() => setCurrentPage(prev => prev - 1)}
                       className="p-1 hover:bg-gray-100 rounded-full"
                     >
                       <ChevronLeft size={24} className="text-gray-500 font-bold" />
                     </button>
                   )}

                   <span className="text-lg font-bold text-gray-800 tracking-widest">
                     {currentPage} / {wrongQuestions.length}
                   </span>

                   {isFirstPage && (
                     <button 
                       onClick={() => setCurrentPage(prev => Math.min(prev + 1, wrongQuestions.length))}
                       className="p-1 hover:bg-gray-100 rounded-full"
                     >
                       <ChevronRight size={24} className="text-gray-500 font-bold" />
                     </button>
                   )}

                </div>
              </div>

            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h4 className="text-base font-bold text-gray-900 mb-4">관련 학습 자료 복습</h4>
              <div className="flex flex-col gap-3">
                <button className="flex items-center gap-4 w-full p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-left group">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                    <FileText size={20} className="text-gray-600" />
                  </div>
                  <span className="font-bold text-gray-700 text-sm">PDF 교안 보기 (p.40)</span>
                </button>
                
                <button className="flex items-center gap-4 w-full p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-left group">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                    <PlayCircle size={20} className="text-gray-600" />
                  </div>
                  <span className="font-bold text-gray-700 text-sm">강의 영상 재생 (8:32) - 개념 정리 구간</span>
                </button>
              </div>
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}