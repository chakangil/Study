'use client';

import React, { useState } from 'react';
import { BookOpen, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { removeToken } from '@/lib/api';

export default function MainNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: '대시보드', href: '/dashboard' },
    { name: '실전 연습', href: '/practice' },
    { name: '도전과제', href: '/challenges' },
  ];

  const handleLogout = () => {
    removeToken();
    router.push('/login');
  };

  return (
    <header className="w-full h-16 bg-black flex items-center justify-between px-6 shadow-md fixed top-0 z-50">
      <Link href="/dashboard" className="flex items-center gap-2 text-white">
        <BookOpen className="w-6 h-6" />
        <span className="font-bold text-lg tracking-wide uppercase">Study Indexer</span>
      </Link>

      <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-20">
        {navItems.map((item) => {
          const isActive = 
            pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-200 
                ${isActive 
                  ? 'bg-white/20 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-white/10' 
                }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* 프로필 영역 */}
      <div className="relative">
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center text-white focus:outline-none"
        >
          <UserCircle className="w-8 h-8 cursor-pointer hover:opacity-80 transition-opacity" />
        </button>

        {isMenuOpen && (
          <div className="absolute right-0 mt-3 w-40 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-200">
            <Link
              href="/profile" 
              className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 text-left font-bold"
              onClick={() => setIsMenuOpen(false)}
            >
              내 프로필
            </Link>
            <button
              onClick={handleLogout}
              className="block w-full px-4 py-3 text-sm text-red-500 hover:bg-red-50 text-left font-bold"
            >
              로그아웃
            </button>
          </div>
        )}
      </div>
    </header>
  );
}