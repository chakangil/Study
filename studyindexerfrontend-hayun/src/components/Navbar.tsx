'use client';

import React from 'react';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="w-full h-16 bg-black flex items-center px-6 shadow-md fixed top-0 z-50">
      <Link href="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
        <BookOpen className="w-6 h-6" />
        <span className="font-bold text-lg tracking-wide uppercase">Study Indexer</span>
      </Link>
    </header>
  );
}