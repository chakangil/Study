import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

const ALL_MISSIONS = [
  {
    id: 1,
    title: '강의 5개 분석하기',
    current: 3,
    total: 5,
    percentage: 60,
    badgeName: '분석 마스터',
    iconPath: '/analysis2.png',
  },
  {
    id: 2,
    title: '퀴즈 3회 만점 받기',
    current: 1,
    total: 3,
    percentage: 33,
    badgeName: '퀴즈 왕',
    iconPath: '/quiz.png',
  },
  {
    id: 3,
    title: '한 달 연속 출석하기',
    current: 5,
    total: 28,
    percentage: 18,
    badgeName: '한 달 연속 출석',
    iconPath: '/calendar.png', 
  },
];

export default function MissionsPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 font-sans text-gray-900 flex justify-center">
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #F4F4F4;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333333;
          border-radius: 8px;
        }
      `}</style>

      <div className="w-full max-w-[1000px] bg-white rounded-3xl p-8 shadow-sm border border-gray-200 flex flex-col h-[80vh] min-h-[600px]">
        
        <div className="flex items-center gap-4 mb-8">
          <Link 
            href="/challenges" 
            className="text-2xl font-bold text-gray-800 hover:text-gray-500 transition-colors"
          >
            {'<'}
          </Link>
          <h1 className="text-2xl font-bold">진행 중인 미션</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto pr-4 custom-scrollbar pb-4">
          {ALL_MISSIONS.map((mission) => (
            <div 
              key={mission.id} 
              className="border border-gray-200 rounded-3xl p-6 flex flex-col bg-white"
            >
              <p className="text-sm font-bold mb-4">{mission.title}</p>
              
              <div className="w-full bg-[#E5E5E5] rounded-full h-2 mb-3">
                <div 
                  className="bg-[#111111] h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${mission.percentage}%` }}
                ></div>
              </div>
              
              <p className="text-[13px] text-gray-800 font-medium mb-8">
                {mission.current}/{mission.total} 완료 ({mission.percentage}%)
              </p>
              
              <div className="flex items-center gap-4 mb-6 mt-auto">
                <div className="w-[60px] h-[60px] rounded-full bg-gray-100 border-[5px] border-[#333333] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Image 
                    src={mission.iconPath} 
                    alt={mission.badgeName} 
                    width={32} 
                    height={32} 
                    className="object-contain"
                  />
                </div>
                <span className="text-xl font-bold text-gray-900">{mission.badgeName}</span>
              </div>
              
              <button className="w-full bg-[#333333] text-white text-[15px] py-3.5 rounded-xl hover:bg-black transition-colors font-medium shadow-sm">
                미션 하러 가기
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}