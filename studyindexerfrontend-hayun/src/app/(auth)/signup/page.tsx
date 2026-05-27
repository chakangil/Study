'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/signup-complete');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="bg-white w-full max-w-[500px] p-10 rounded-3xl shadow-lg flex flex-col items-center border border-gray-100">
          
          <h1 className="text-3xl font-black mb-10 text-gray-900 tracking-tight">
            SIGN UP
          </h1>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800 ml-1">이름</label>
              <input 
                type="text" 
                placeholder="이름을 입력해 주세요."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 text-sm placeholder-gray-400 transition-all"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800 ml-1">이메일 주소</label>
              <div className="relative">
                <input 
                  type="email" 
                  placeholder="이메일 주소를 입력해 주세요."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 text-sm placeholder-gray-400 transition-all pr-24"
                />
                <button 
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-[#333] text-white text-[11px] px-3 py-1.5 rounded-lg hover:bg-black transition-colors"
                >
                  중복 확인
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800 ml-1">비밀번호</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="비밀번호를 입력해 주세요."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 text-sm placeholder-gray-400 transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800 ml-1">비밀번호 재확인</label>
              <div className="relative">
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  placeholder="비밀번호를 입력해 주세요."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 text-sm placeholder-gray-400 transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-[#333] hover:bg-black text-white font-bold py-4 rounded-xl mt-6 transition-colors duration-200 text-base"
            >
              완료
            </button>
          </form>

          <div className="mt-6 text-sm text-gray-500">
            이미 계정이 있으신가요?{' '}
            <Link href="/login" className="font-bold text-gray-800 hover:underline">
              로그인 하기
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}