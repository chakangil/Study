'use client';

import React, { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import type { Document } from '@/lib/api';

type QuizCreateModalProps = {
  open: boolean;
  documents: Document[];
  isLoadingDocuments?: boolean;
  isSubmitting?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: (selectedDocumentIds: number[]) => void;
};

export default function QuizCreateModal({
  open,
  documents,
  isLoadingDocuments,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: QuizCreateModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (open) {
      setSelectedIds(new Set());
    }
  }, [open]);

  if (!open) return null;

  const allSelected =
    documents.length > 0 && selectedIds.size === documents.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(documents.map((d) => d.documentId)));
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = () => {
    if (selectedIds.size === 0) return;
    onSubmit(Array.from(selectedIds));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[520px] p-8 relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="quiz-create-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 p-1 rounded-full hover:bg-gray-100 text-gray-400"
          aria-label="닫기"
        >
          <X size={20} />
        </button>

        <h2
          id="quiz-create-title"
          className="text-xl font-bold text-gray-900 mb-6"
        >
          퀴즈 생성
        </h2>

        <div className="flex items-center gap-2 mb-3">
          <FileText size={18} className="text-gray-500" />
          <span className="text-sm font-bold text-gray-700">
            분석할 소스 파일
          </span>
        </div>

        <div className="border border-gray-200 rounded-2xl overflow-hidden mb-6">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <span className="text-[12px] font-bold text-gray-500">
              파일 목록
            </span>
            <label className="flex items-center gap-2 cursor-pointer text-[12px] font-bold text-gray-700">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                disabled={documents.length === 0 || isLoadingDocuments}
                className="w-4 h-4 rounded border-gray-300"
              />
              전체 선택
            </label>
          </div>

          <div className="max-h-[240px] overflow-y-auto">
            {isLoadingDocuments ? (
              <p className="p-6 text-sm text-gray-400 text-center">
                문서 불러오는 중...
              </p>
            ) : documents.length === 0 ? (
              <p className="p-6 text-sm text-gray-400 text-center">
                선택한 서재에 문서가 없습니다.
              </p>
            ) : (
              documents.map((doc) => (
                <label
                  key={doc.documentId}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer"
                >
                  <span className="text-[13px] font-medium text-gray-800 truncate flex-1">
                    {doc.title || doc.originalFilename}
                  </span>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(doc.documentId)}
                    onChange={() => toggleOne(doc.documentId)}
                    className="w-4 h-4 shrink-0 rounded border-gray-300"
                  />
                </label>
              ))
            )}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-500 font-medium mb-4">{error}</p>
        )}

        <p className="text-[11px] text-gray-500 mb-5 leading-relaxed">
          선택한 소스 파일을 기반으로 문제를 생성합니다.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              isSubmitting || selectedIds.size === 0 || isLoadingDocuments
            }
            className="flex-1 bg-[#1a1a1a] text-white py-3.5 rounded-xl font-bold text-[15px] hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '생성 중...' : '추가'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 bg-white text-gray-900 py-3.5 rounded-xl font-bold text-[15px] border-2 border-gray-900 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
