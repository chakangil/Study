"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const BADGES = [
  { 
    id: 1, 
    name: '비디오 마스터', 
    iconPath: '/video.png', 
    unlocked: true, 
    desc: '하나의 서재에 비디오 5개 첨부하기', 
    date: '2026-02-12 (목)' 
  },
  { 
    id: 2, 
    name: '노트 필기왕', 
    iconPath: '/note.png', 
    unlocked: true, 
    desc: '요약 노트 10회 생성하기', 
    date: '2026-02-15 (일)' 
  },
  { 
    id: 3, 
    name: '7일 연속 출석', 
    iconPath: '/fire2.png', 
    unlocked: true, 
    desc: '7일 연속으로 학습 앱 접속하기', 
    date: '2026-02-18 (수)' 
  },
  { 
    id: 4, 
    name: '첫 분석 완료', 
    iconPath: '/analysis.png', 
    unlocked: true, 
    desc: '처음으로 AI 문서 분석 완료하기', 
    date: '2026-02-10 (화)' 
  },
  { 
    id: 5, 
    name: '퀴즈 왕', 
    iconPath: '/quiz.png', 
    unlocked: false, 
    desc: '퀴즈 3회 만점 받기', 
    date: null 
  },
  { 
    id: 6, 
    name: '한 달 연속 출석', 
    iconPath: '/fire.png', 
    unlocked: false, 
    desc: '30일 연속으로 학습 앱 접속하기', 
    date: null 
  },
  { 
    id: 7, 
    name: '분석 마스터', 
    iconPath: '/analysis2.png', 
    unlocked: false, 
    desc: '강의 5개 분석 완료하기', 
    date: null 
  },
];

export default function BadgesPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedBadge, setSelectedBadge] = useState<typeof BADGES[0] | null>(null);

  const acquiredCount = BADGES.filter(b => b.unlocked).length;
  const totalCount = BADGES.length;
  const progressPercentage = Math.round((acquiredCount / totalCount) * 100);

  const filteredBadges = BADGES.filter(badge => {
    if (activeTab === 'acquired') return badge.unlocked;
    if (activeTab === 'unacquired') return !badge.unlocked;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 font-sans text-gray-900 flex justify-center relative overflow-hidden">
      
      <div className={`w-full max-w-[1000px] bg-white rounded-3xl p-10 shadow-sm border border-gray-200 flex flex-col min-h-[600px] transition-all duration-300 ${selectedBadge ? 'blur-md pointer-events-none opacity-60' : ''}`}>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-6">
            <Link href="/challenges" className="text-2xl font-bold text-gray-800 hover:text-gray-500 transition-colors">
              {'<'}
            </Link>
            <h1 className="text-2xl font-bold">배지 컬렉션</h1>
            
            <div className="flex gap-2 ml-4">
              <button 
                onClick={() => setActiveTab('all')}
                className={`px-5 py-1.5 rounded-full text-sm font-bold transition-colors ${activeTab === 'all' ? 'bg-[#E5E5E5] text-[#333333]' : 'bg-white border border-gray-200 text-gray-400 hover:bg-gray-50'}`}
              >
                전체
              </button>
              <button 
                onClick={() => setActiveTab('acquired')}
                className={`px-5 py-1.5 rounded-full text-sm font-bold transition-colors ${activeTab === 'acquired' ? 'bg-[#E5E5E5] text-[#333333]' : 'bg-white border border-gray-200 text-gray-400 hover:bg-gray-50'}`}
              >
                보유
              </button>
              <button 
                onClick={() => setActiveTab('unacquired')}
                className={`px-5 py-1.5 rounded-full text-sm font-bold transition-colors ${activeTab === 'unacquired' ? 'bg-[#E5E5E5] text-[#333333]' : 'bg-white border border-gray-200 text-gray-400 hover:bg-gray-50'}`}
              >
                미보유
              </button>
            </div>
          </div>

          <div className="flex flex-col w-52">
            <span className="text-[13px] font-bold mb-2 text-[#333333]">전체 배지 수집률</span>
            <div className="w-full bg-[#E5E5E5] rounded-full h-1.5 mb-2">
              <div className="bg-[#111111] h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
            </div>
            <span className="text-[11px] font-bold text-gray-500">{acquiredCount}/{totalCount}개 획득 ({progressPercentage}%)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {filteredBadges.map((badge) => (
            <div 
              key={badge.id} 
              onClick={() => setSelectedBadge(badge)}
              className="border border-gray-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-6 bg-white transition-transform duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer"
            >
              <div className={`w-[100px] h-[100px] rounded-full flex items-center justify-center ${badge.unlocked ? 'bg-gray-100 border-[6px] border-[#333333]' : 'bg-gray-50 border-[6px] border-[#E5E5E5]'}`}>
                {badge.unlocked ? (
                  <Image src={badge.iconPath} alt={badge.name} width={54} height={54} className="object-contain" />
                ) : (
                  <Image src="/lock.png" alt="Locked" width={36} height={36} className="object-contain opacity-30 grayscale" />
                )}
              </div>
              <span className={`text-[15px] font-bold ${badge.unlocked ? 'text-[#333333]' : 'text-gray-400'}`}>{badge.name}</span>
            </div>
          ))}
        </div>
      </div>

      {selectedBadge && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10 transition-opacity duration-300"
          onClick={() => setSelectedBadge(null)}
        >
          <div 
            className="bg-white rounded-[40px] w-full max-w-[420px] py-14 px-8 flex flex-col items-center shadow-2xl relative animate-in fade-in zoom-in duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedBadge(null)} 
              className="absolute top-8 left-8 text-2xl font-bold text-[#333333] hover:text-black transition-colors"
            >
              {'<'}
            </button>

            <div className={`w-[140px] h-[140px] rounded-full flex items-center justify-center mb-8
              ${selectedBadge.unlocked ? 'bg-[#D1D5DB] border-[8px] border-[#333333]' : 'bg-gray-50 border-[8px] border-[#E5E5E5]'}`}
            >
              <Image 
                src={selectedBadge.iconPath} 
                alt={selectedBadge.name} 
                width={70} 
                height={70} 
                className={`object-contain ${!selectedBadge.unlocked && 'opacity-30 grayscale'}`} 
              />
            </div>

            <h2 className={`text-[28px] font-bold mb-4 ${selectedBadge.unlocked ? 'text-[#333333]' : 'text-[#D1D5DB]'}`}>
              {selectedBadge.name}
            </h2>
            
            <p className={`text-[16px] mb-12 font-medium text-center ${selectedBadge.unlocked ? 'text-[#555555]' : 'text-[#D1D5DB]'}`}>
              {selectedBadge.desc}
            </p>

            <div className="flex flex-col items-center">
              <span className="text-[12px] font-bold text-[#888888] mb-2">획득일</span>
              <div className="bg-[#E5E5E5] px-8 py-2 rounded-sm text-[14px] font-bold text-[#555555]">
                {selectedBadge.unlocked ? selectedBadge.date : '미획득'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}