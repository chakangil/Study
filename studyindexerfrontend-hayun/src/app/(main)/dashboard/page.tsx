'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Folder, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getSubjects, type Subject } from '@/lib/api';
import { formatGoalLabel, formatStyleLabel } from '@/lib/subjectMappings';

function getSubjectTags(subject: Subject): string[] {
  const tags: string[] = [];
  if (subject.learning_goal) {
    tags.push(formatGoalLabel(subject.learning_goal));
  }
  if (subject.learning_style) {
    tags.push(formatStyleLabel(subject.learning_style));
  }
  return tags;
}

export default function DashboardPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchSubjects() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getSubjects();
        if (!cancelled) {
          setSubjects(data);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : '과목 목록을 불러오지 못했습니다.';
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchSubjects();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8 pt-24">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-xl font-bold mb-6 ml-2 text-gray-900">서재</h2>
        
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-10 min-h-[600px] relative">
          <Link 
            href="/dashboard/plus"
            className="absolute top-8 right-8 bg-[#333] hover:bg-black text-white p-2 rounded-lg transition-colors z-10"
          >
            <Plus size={24} />
          </Link>

          {isLoading && (
            <div className="flex items-center justify-center min-h-[400px] mt-12">
              <p className="text-sm text-gray-500 font-medium">
                과목 목록을 불러오는 중...
              </p>
            </div>
          )}

          {!isLoading && error && (
            <div className="flex items-center justify-center min-h-[400px] mt-12">
              <p className="text-sm text-red-500 font-medium text-center px-4">
                {error}
              </p>
            </div>
          )}

          {!isLoading && !error && subjects.length === 0 && (
            <div className="flex items-center justify-center min-h-[400px] mt-12">
              <p className="text-sm text-gray-400 font-medium">
                등록된 서재가 없습니다.
              </p>
            </div>
          )}

          {!isLoading && !error && subjects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
              {subjects.map((subject) => {
                const tags = getSubjectTags(subject);

                return (
                  <div 
                    key={subject.subject_id} 
                    onClick={() => router.push(`/dashboard/${subject.subject_id}`)}
                    className="aspect-[3/4] border-2 border-dashed border-gray-100 rounded-2xl p-6 flex flex-col items-center relative group cursor-pointer hover:border-gray-300 transition-all hover:bg-gray-50"
                  >
                    <div className="mt-8 mb-6">
                      <Folder size={64} fill="#333" className="text-[#333]" />
                    </div>
                    
                    <h3 className="text-sm font-bold text-gray-900 mb-4 text-center">
                      {subject.subject_name}
                    </h3>

                    <div className="flex flex-wrap justify-center gap-1">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] text-gray-400 bg-white border border-gray-100 px-1.5 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <Link 
                      href={`/dashboard/${subject.subject_id}/edit`}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-4 right-4 text-gray-300 hover:text-black transition-colors p-2"
                    >
                      <Menu size={20} />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
