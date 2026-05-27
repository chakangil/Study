'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login, saveToken, getMe, removeToken } from '@/lib/api';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { token } = await login(email, password);
      saveToken(token);

      try {
        await getMe();
        router.push('/dashboard');
      } catch (meErr) {
        removeToken();
        throw meErr;
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '로그인에 실패했습니다.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="bg-white w-full max-w-[480px] p-10 rounded-3xl shadow-lg flex flex-col items-center border border-gray-100">
          
          <h1 className="text-4xl font-serif font-bold mb-10 text-gray-900">
            Welcome!
          </h1>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700 ml-1">
                이메일 주소
              </label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일 주소를 입력해 주세요."
                disabled={isLoading}
                required
                className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent text-sm placeholder-gray-400 transition-all disabled:opacity-60"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700 ml-1">
                비밀번호
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력해 주세요."
                  disabled={isLoading}
                  required
                  className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-transparent text-sm placeholder-gray-400 transition-all pr-12 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:opacity-60"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500 font-medium text-center -mt-2">
                {error}
              </p>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#2c2c2c] hover:bg-black text-white font-bold py-4 rounded-xl mt-4 transition-colors duration-200 text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? '로그인 중...' : '로그인'}
            </button>
          </form>

          <div className="mt-6 flex gap-2 text-sm text-gray-500">
            <span>계정이 없으신가요?</span>
            <Link href="/signup" className="font-bold text-gray-800 hover:underline">
              회원가입 하기
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
