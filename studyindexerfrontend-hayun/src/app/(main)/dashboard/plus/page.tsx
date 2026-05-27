'use client';

import React, { useState } from 'react';
import { Target, Zap, Book } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createSubject } from '@/lib/api';
import { toApiGoal, toApiStyle } from '@/lib/subjectMappings';

export default function DashboardPlusPage() {
  const [subjectName, setSubjectName] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const goals = [
    { 
      id: 'a+', 
      title: <>A+ 목표<br/>정밀 학습</>, 
      icon: <Target className="w-8 h-8" /> 
    },
    { 
      id: 'cram', 
      title: <>시험 직전<br/>벼락치기 요약</>, 
      icon: <Zap className="w-8 h-8" /> 
    },
    { 
      id: 'basic', 
      title: <>개념 위주<br/>기초 학습</>, 
      icon: <Book className="w-8 h-8" /> 
    },
  ];

  const styles = ['PDF 위주', '영상 위주', '오디오 위주'];

  const handleSubmit = async () => {
    const trimmedName = subjectName.trim();

    if (!trimmedName) {
      setError('서재 이름을 입력해 주세요.');
      return;
    }
    if (!selectedGoal) {
      setError('주요 학습 목표를 선택해 주세요.');
      return;
    }
    if (!selectedStyle) {
      setError('선호하는 학습 스타일을 선택해 주세요.');
      return;
    }

    const learningGoal = toApiGoal(selectedGoal);
    const learningStyle = toApiStyle(selectedStyle);

    if (!learningGoal || !learningStyle) {
      setError('선택한 학습 목표 또는 스타일을 변환할 수 없습니다.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await createSubject({
        subject_name: trimmedName,
        learning_goal: learningGoal,
        learning_style: learningStyle,
      });
      router.push('/dashboard');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '과목 생성에 실패했습니다.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-start p-4 pt-8">
      <div className="bg-white w-full max-w-[700px] p-10 rounded-3xl shadow-lg flex flex-col items-center border border-gray-100">
        
        <h1 className="text-2xl font-bold mb-10 text-gray-900">서재 추가</h1>

        <div className="w-full flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <label className="text-sm font-bold text-gray-800 ml-1">서재명</label>
            <input 
              type="text"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="서재 이름을 입력해 주세요."
              disabled={isLoading}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 text-sm placeholder-gray-400 transition-all disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-sm font-bold text-gray-800 ml-1">주요 학습 목표 (택1)</label>
            <div className="grid grid-cols-3 gap-4">
              {goals.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setSelectedGoal(goal.id)}
                  className={`min-h-[180px] border rounded-2xl flex flex-col items-center justify-center p-4 transition-all disabled:opacity-60
                    ${selectedGoal === goal.id 
                      ? 'border-black bg-gray-50 ring-1 ring-black shadow-sm' 
                      : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <div className={`mb-4 ${selectedGoal === goal.id ? 'text-black' : 'text-gray-500'}`}>
                    {goal.icon}
                  </div>
                  
                  <span className="text-[13px] font-bold text-gray-900 text-center leading-relaxed break-keep">
                    {goal.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-sm font-bold text-gray-800 ml-1">선호하는 학습 스타일</label>
            <div className="flex justify-center gap-3">
              {styles.map((style) => (
                <button
                  key={style}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setSelectedStyle(style)}
                  className={`px-6 py-3 rounded-xl text-sm font-bold border transition-all disabled:opacity-60
                    ${selectedStyle === style 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'}`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 font-medium text-center">
              {error}
            </p>
          )}

          <div className="flex gap-4 mt-8">
            <button 
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex-1 bg-[#2c2c2c] hover:bg-black text-white font-bold py-4 rounded-xl transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? '생성 중...' : '완료'}
            </button>
            <button 
              type="button"
              onClick={() => router.push('/dashboard')}
              disabled={isLoading}
              className="flex-1 bg-white border border-gray-300 text-gray-800 font-bold py-4 rounded-xl hover:bg-gray-50 transition-colors text-sm disabled:opacity-60"
            >
              취소
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
