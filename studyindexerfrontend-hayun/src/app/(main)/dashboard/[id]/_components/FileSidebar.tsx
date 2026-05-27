'use client';

import React, { useRef } from 'react';
import {
  Youtube,
  Link as LinkIcon,
  Clapperboard,
  Mic,
  CheckSquare,
  Square,
  ChevronLeft,
  FileText,
  ExternalLink,
  Loader2,
  File as FileIcon,
  Trash2,
} from 'lucide-react';
import type { Summary } from '@/lib/api';
import DocumentPreview from './DocumentPreview';
import type { StoredSimulatedSummary } from './simulationHelpers';

interface FileSidebarProps {
  files: Array<{
    id: number;
    type: string;
    name: string;
    content?: string;
    contentBlobUrl?: string;
    contentType?: string;
    originalFilename?: string;
    processingStatus?: string;
    createdAt?: string;
  }>;
  contentLoadingId?: number | null;
  contentErrors?: Record<number, string>;
  isLoading?: boolean;
  loadError?: string | null;
  isUploading?: boolean;
  uploadError?: string | null;
  selectionPurpose: 'direct' | 'modal' | null;
  onConfirm: () => void;
  onCancel: () => void;
  onFileSelected: (file: File) => void;
  onFileClick: (id: number) => void;
  activeFileId: number | null;
  onFileDoubleClick: (id: number) => void;
  onFileDelete: (id: number) => void;
  deletingDocumentId?: number | null;
  documentDeleteError?: string | null;
  isLoadingSummaries?: boolean;
  summaryLoadError?: string | null;
  isGeneratingSummaries?: boolean;
  presentationSummary?: StoredSimulatedSummary | null;
  summaryNotice?: string | null;
  dbSummaries?: Summary[] | null;
  onBackToList: () => void;
  selectedFiles: number[];
  setSelectedFiles: React.Dispatch<React.SetStateAction<number[]>>;
  analysisResults: Record<number, { summary_text?: string; keywords?: string[] }>;
  isAnalyzing: boolean;
}

export default function FileSidebar({
  files,
  isLoading = false,
  loadError = null,
  isUploading = false,
  uploadError = null,
  selectionPurpose,
  onConfirm,
  onCancel,
  onFileSelected,
  onFileClick,
  activeFileId,
  contentLoadingId = null,
  contentErrors = {},
  onFileDoubleClick,
  onFileDelete,
  deletingDocumentId = null,
  documentDeleteError = null,
  isLoadingSummaries = false,
  summaryLoadError = null,
  isGeneratingSummaries = false,
  presentationSummary = null,
  summaryNotice = null,
  dbSummaries = null,
  onBackToList,
  selectedFiles,
  setSelectedFiles,
  analysisResults,
  isAnalyzing,
}: FileSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSelectionMode = selectionPurpose !== null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = '';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'youtube':
        return Youtube;
      case 'link':
        return LinkIcon;
      case 'video':
        return Clapperboard;
      case 'audio':
        return Mic;
      case 'pdf':
        return FileIcon;
      default:
        return FileIcon;
    }
  };

  const toggleFile = (id: number) => {
    setSelectedFiles((prev) =>
      prev.includes(id) ? prev.filter((fId) => fId !== id) : [...prev, id]
    );
  };

  const renderSummaryKeywords = (keywords: string[]) => (
    <div className="flex flex-wrap gap-2 mt-4">
      {keywords.map((tag, i) => (
        <span
          key={i}
          className="text-[12px] bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md font-bold"
        >
          #{tag}
        </span>
      ))}
    </div>
  );

  if (activeFileId) {
    const activeFile = files.find((f) => f.id === activeFileId);
    const geminiResult = analysisResults[activeFileId];
    const overallSummary = dbSummaries?.find((s) => s.summaryType === 'overall');
    const summariesLoaded = dbSummaries !== null;
    const Icon = activeFile ? getFileIcon(activeFile.type) : FileIcon;
    const fileExtension =
      activeFile?.originalFilename?.split('.').pop()?.toUpperCase() ??
      activeFile?.type?.toUpperCase() ??
      '';

    return (
      <div className="w-full h-full flex flex-col rounded-[32px] p-2 bg-white shrink-0 animate-in fade-in slide-in-from-left-4 duration-500 min-h-0">
        <div className="flex items-center gap-2 mb-4 mt-4 px-2 shrink-0">
          <button
            type="button"
            onClick={onBackToList}
            className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <h3 className="text-[20px] font-black text-gray-900">첨부 파일</h3>
        </div>

        <div className="border border-gray-100 rounded-[32px] p-6 flex-1 flex flex-col bg-white shadow-[0_2px_20px_rgba(0,0,0,0.03)] overflow-hidden min-h-0">
          {documentDeleteError && (
            <p className="text-sm text-red-500 font-medium mb-4 shrink-0">
              {documentDeleteError}
            </p>
          )}

          <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar min-h-0 space-y-6">
            <section className="shrink-0 pb-5 border-b border-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold text-gray-900 truncate">
                    {activeFile?.name}
                  </p>
                  <p className="text-[11px] text-gray-400 font-medium truncate">
                    {activeFile?.originalFilename ?? activeFile?.name}
                    {fileExtension ? ` · ${fileExtension}` : ''}
                  </p>
                </div>
                <ExternalLink
                  size={18}
                  className="text-gray-300 shrink-0"
                  aria-hidden
                />
                <button
                  type="button"
                  onClick={() => activeFileId && onFileDelete(activeFileId)}
                  disabled={deletingDocumentId === activeFileId}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-60 shrink-0"
                  aria-label="문서 삭제"
                >
                  {deletingDocumentId === activeFileId ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </section>

            <section className="bg-[#F8F8F8] p-6 rounded-[24px] border border-gray-100 shrink-0">
              <h4 className="font-black text-gray-900 mb-4 text-[16px]">요약</h4>

              {isGeneratingSummaries ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <Loader2 className="animate-spin text-gray-900" size={24} />
                  <p className="text-[13px] text-gray-400 font-bold text-center">
                    요약 생성 중...
                  </p>
                </div>
              ) : isLoadingSummaries ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <Loader2 className="animate-spin text-gray-900" size={24} />
                  <p className="text-[13px] text-gray-400 font-bold">
                    요약을 불러오는 중...
                  </p>
                </div>
              ) : summaryLoadError ? (
                <p className="text-[14px] text-gray-500 font-medium">
                  요약을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
                </p>
              ) : overallSummary ? (
                <div className="animate-in fade-in duration-500">
                  <p className="text-[14px] text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                    {overallSummary.summaryText}
                  </p>
                  {overallSummary.keywords?.length > 0 &&
                    renderSummaryKeywords(overallSummary.keywords)}
                </div>
              ) : presentationSummary ? (
                <div className="animate-in fade-in duration-500">
                  <p className="text-[14px] text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                    {presentationSummary.summaryText}
                  </p>
                  {presentationSummary.keywords?.length > 0 &&
                    renderSummaryKeywords(presentationSummary.keywords)}
                </div>
              ) : geminiResult?.summary_text ? (
                <div className="animate-in fade-in duration-500">
                  <p className="text-[14px] text-gray-700 font-medium leading-relaxed">
                    {geminiResult.summary_text}
                  </p>
                  {geminiResult.keywords &&
                    renderSummaryKeywords(geminiResult.keywords)}
                </div>
              ) : isAnalyzing ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <Loader2 className="animate-spin text-gray-900" size={24} />
                  <p className="text-[13px] text-gray-400 font-bold">
                    요약을 준비하는 중...
                  </p>
                </div>
              ) : summariesLoaded ? (
                <p className="text-[14px] text-gray-400 font-medium">
                  아직 생성된 요약이 없습니다.
                </p>
              ) : (
                <p className="text-[14px] text-gray-400 font-medium">
                  요약을 불러오는 중...
                </p>
              )}

              {summaryNotice && !isGeneratingSummaries && (
                <p
                  className={`text-sm font-bold mt-4 ${
                    summaryNotice.includes('생성했습니다')
                      ? 'text-emerald-600'
                      : 'text-gray-600'
                  }`}
                >
                  {summaryNotice}
                </p>
              )}
            </section>

            <section className="shrink-0">
              <h4 className="font-black text-gray-900 mb-4 text-[16px]">
                문서 미리보기
              </h4>
              {activeFile && (
                <DocumentPreview
                  file={activeFile}
                  isLoading={contentLoadingId === activeFileId}
                  error={
                    activeFileId ? contentErrors[activeFileId] ?? null : null
                  }
                  compact
                />
              )}
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col rounded-[32px] p-2 bg-white shrink-0 z-10">
      <h3 className="text-[20px] font-black text-center mb-6 text-gray-900 mt-4">
        첨부 파일
      </h3>
      <div
        className={`border rounded-[32px] p-6 flex-1 flex flex-col bg-white shadow-[0_2px_20px_rgba(0,0,0,0.02)] transition-all duration-300 min-h-0 ${
          isSelectionMode ? 'border-gray-900 ring-4 ring-gray-50' : 'border-gray-100'
        }`}
      >
        {!isSelectionMode && (
          <>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-3 bg-gray-50 border border-gray-200 rounded-[20px] font-bold text-gray-400 hover:text-gray-600 transition-colors mb-2 disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
            >
              {isUploading ? '업로드 중...' : '추가하기'}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            {uploadError && (
              <p className="text-sm text-red-500 font-medium text-center mb-4 px-2 shrink-0">
                {uploadError}
              </p>
            )}
            {!uploadError && <div className="mb-4 shrink-0" />}
          </>
        )}

        <div className="flex justify-between items-center mb-4 px-2 shrink-0">
          <span className="font-bold text-gray-500 text-sm">
            {isSelectionMode ? '분석할 소스 선택' : '추가된 소스 파일'}
          </span>
        </div>

        {documentDeleteError && (
          <p className="text-sm text-red-500 font-medium text-center mb-4 px-2 shrink-0">
            {documentDeleteError}
          </p>
        )}

        <div className="flex flex-col gap-2 flex-1 overflow-y-auto custom-scrollbar min-h-0">
          {isLoading && (
            <p className="text-sm text-gray-400 font-medium text-center py-8">
              문서 목록을 불러오는 중...
            </p>
          )}

          {!isLoading && loadError && (
            <p className="text-sm text-red-500 font-medium text-center py-8 px-2">
              {loadError}
            </p>
          )}

          {!isLoading && !loadError && files.length === 0 && (
            <p className="text-sm text-gray-400 font-medium text-center py-8">
              등록된 문서가 없습니다.
            </p>
          )}

          {!isLoading &&
            !loadError &&
            files.map((file) => {
              const Icon = getFileIcon(file.type);
              const createdLabel = file.createdAt
                ? new Date(file.createdAt).toLocaleDateString('ko-KR')
                : null;

              return (
                <div
                  key={file.id}
                  onClick={() => {
                    if (isSelectionMode) toggleFile(file.id);
                    else onFileClick(file.id);
                  }}
                  onDoubleClick={() => onFileDoubleClick(file.id)}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer hover:bg-gray-50 select-none group ${
                    activeFileId === file.id
                      ? 'bg-gray-50 ring-2 ring-gray-900'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3 text-gray-700 min-w-0">
                    <Icon size={20} strokeWidth={2.5} className="shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[14px] font-bold truncate block">
                        {file.name}
                      </span>
                      <span className="text-[11px] text-gray-400 font-medium truncate block">
                        {createdLabel ?? ''}
                      </span>
                    </div>
                    {analysisResults[file.id] && (
                      <div className="w-2 h-2 bg-green-500 rounded-full shrink-0" />
                    )}
                  </div>
                  {isSelectionMode ? (
                    <div className="text-gray-800 shrink-0">
                      {selectedFiles.includes(file.id) ? (
                        <CheckSquare size={20} />
                      ) : (
                        <Square size={20} className="text-gray-300" />
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onFileDelete(file.id);
                      }}
                      disabled={deletingDocumentId === file.id}
                      className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-60 shrink-0"
                      aria-label="문서 삭제"
                    >
                      {deletingDocumentId === file.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
        </div>

        {isSelectionMode && (
          <div className="flex gap-2 mt-4 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-600"
            >
              취소
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-3 bg-gray-900 text-white rounded-xl font-bold"
            >
              확인
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
