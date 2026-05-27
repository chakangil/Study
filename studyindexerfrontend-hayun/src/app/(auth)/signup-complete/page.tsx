'use client';

import React from 'react';
import { UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function SignUpCompletePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="bg-white w-full max-w-[450px] p-12 rounded-3xl shadow-lg flex flex-col items-center">
          
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-8">
            <UserCheck className="w-10 h-10 text-gray-600" />
          </div>

          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              회원가입이<br />완료되었습니다!
            </h2>
          </div>

          <Link href="/login" className="w-full">
            <button 
              className="w-full bg-[#333] hover:bg-black text-white font-bold py-4 rounded-xl transition-colors duration-200 text-base"
            >
              확인
            </button>
          </Link>

        </div>
      </main>
    </div>
  );
}