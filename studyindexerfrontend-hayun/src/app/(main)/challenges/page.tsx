"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const STREAK_DATA = {
  current: 5,
  max: 14,
  days: [true, true, true, true, true, false, false], 
};

const MISSIONS = [
  {
    id: 1,
    title: '강의 5개 분석하기',
    current: 3,
    total: 5,
    badgeName: '분석 마스터',
    iconPath: '/analysis2.png',
  },
  {
    id: 2,
    title: '퀴즈 3회 만점 받기',
    current: 1,
    total: 3,
    badgeName: '퀴즈 왕',
    iconPath: '/quiz.png',
  },
];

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

const DAYS_OF_WEEK = ['월', '화', '수', '목', '금', '토', '일'];

export default function ChallengesPage() {
  const [selectedBadge, setSelectedBadge] = useState<typeof BADGES[0] | null>(null);

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 font-sans text-gray-900 flex justify-center relative overflow-hidden">
      
      <div className={`w-full max-w-[1000px] flex flex-col gap-6 transition-all duration-300 ${selectedBadge ? 'blur-md pointer-events-none opacity-60' : ''}`}>
        
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-[1.2] bg-white rounded-3xl p-8 shadow-sm border border-gray-200 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-xl font-bold">연속 학습 기록</h2>
              <button className="bg-[#333333] text-white text-sm px-4 py-2 rounded-lg hover:bg-black transition-colors font-medium">
                기록 공유하기
              </button>
            </div>
            
            <div className="flex items-center gap-8 mb-8">
              <div className="flex-shrink-0 relative">
                <div className="w-32 h-32 rounded-full flex items-center justify-center bg-gray-100 border-[6px] border-[#333333] shadow-md z-10 relative">
                   <Image 
                     src="/fire.png" 
                     alt="Streak Fire" 
                     width={80} 
                     height={80} 
                     className="object-contain"
                   />
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="text-3xl font-extrabold mb-4">{STREAK_DATA.current}일 연속 달성!</h3>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                  <div 
                    className="bg-black h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${(STREAK_DATA.current / STREAK_DATA.max) * 100}%` }}
                  ></div>
                </div>
                <p className="text-[13px] text-gray-500 font-medium">
                  현재 연속 기록: {STREAK_DATA.current}일(최고 기록: {STREAK_DATA.max}일)
                </p>
              </div>
            </div>

            <div className="bg-[#F4F4F4] rounded-2xl py-4 px-8 flex justify-between items-center h-20">
              {DAYS_OF_WEEK.map((day, idx) => (
                <div key={day} className="flex flex-col items-center justify-center gap-2 w-8">
                  <span className="text-sm font-semibold text-gray-800">{day}</span>
                  <div className="h-6 flex items-center justify-center">
                    {STREAK_DATA.days[idx] ? (
                      <span className="text-gray-800 text-lg font-bold">✓</span>
                    ) : (
                      <span className="text-transparent">✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-[0.8] bg-white rounded-3xl p-8 shadow-sm border border-gray-200 flex flex-col">
            <h2 className="text-xl font-bold mb-6">진행 중인 미션</h2>
            
            <div className="flex gap-3 flex-1">
              {MISSIONS.map((mission) => {
                const progress = (mission.current / mission.total) * 100;
                return (
                  <div key={mission.id} className="flex-1 border border-gray-200 rounded-2xl p-4 flex flex-col bg-white">
                    <p className="text-sm font-bold mb-3">{mission.title}</p>
                    
                    <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
                      <div className="bg-black h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-[11px] text-gray-600 mb-6 font-medium">
                      {mission.current}/{mission.total} 완료 ({Math.round(progress)}%)
                    </p>
                    
                    <div className="flex items-center gap-2 mb-4 mt-auto">
                      <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center flex-shrink-0 bg-gray-50">
                        <Image 
                          src={mission.iconPath} 
                          alt={mission.badgeName} 
                          width={20} 
                          height={20} 
                          className="object-contain"
                        />
                      </div>
                      <span className="text-[13px] font-bold text-gray-800 truncate">{mission.badgeName}</span>
                    </div>
                    
                    <button className="w-full bg-[#333333] text-white text-[13px] py-2.5 rounded-lg hover:bg-black transition-colors font-medium">
                      미션 하러 가기
                    </button>
                  </div>
                );
              })}
            </div>
            
            <div className="text-right mt-5">
              <Link href="/challenges/missions" className="text-sm font-medium text-gray-400 hover:text-gray-600 inline-block">
                모든 미션 보기 {'>'}
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200 flex flex-col">
          <h2 className="text-xl font-bold mb-8">배지 컬렉션</h2>
          
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
            {BADGES.map((badge) => (
              <div 
                key={badge.id} 
                onClick={() => setSelectedBadge(badge)}
                className="flex flex-col items-center gap-3 w-28 flex-shrink-0 cursor-pointer group"
              >
                <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105
                  ${badge.unlocked 
                    ? 'bg-gray-100 border-[5px] border-[#333333]' 
                    : 'bg-[#F4F4F4] border-[5px] border-[#E5E5E5]'}`}>
                  
                  {badge.unlocked ? (
                    <Image 
                      src={badge.iconPath} 
                      alt={badge.name} 
                      width={50} 
                      height={50} 
                      className="object-contain"
                    />
                  ) : (
                    <Image 
                      src="/lock.png" 
                      alt="Locked Badge" 
                      width={32} 
                      height={32} 
                      className="object-contain opacity-40 grayscale"
                    />
                  )}
                </div>
                
                <span className={`text-[13px] font-bold text-center ${badge.unlocked ? 'text-[#333333]' : 'text-gray-400'}`}>
                  {badge.name}
                </span>
              </div>
            ))}
          </div>

          <div className="text-right mt-4">
            <Link href="/challenges/badges" className="text-sm font-medium text-gray-400 hover:text-gray-600 inline-block">
              모든 배지 보기 {'>'}
            </Link>
          </div>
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
              <span className="text-[12px] font-bold text-[#888888] mb-2 font-sans">획득일</span>
              <div className="bg-[#E5E5E5] px-8 py-2 rounded-sm text-[14px] font-bold text-[#555555] font-sans">
                {selectedBadge.unlocked ? selectedBadge.date : '미획득'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}