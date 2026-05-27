'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import FileSidebar from './_components/FileSidebar';
import AnalysisViewer from './_components/AnalysisViewer';
import FeatureMenu from './_components/FeatureMenu';
import MatchSettingModal from './_components/modals/MatchSettingModal';

import { summarizeMaterial } from '@/ai/summaryService';
import { getSubject, deleteSubject, getDocumentsBySubject, uploadDocument, getDocumentContent, deleteDocument, generateSummaries, getSummariesByDocument, type Subject, type Document, type DocumentContentResult, type Summary } from '@/lib/api';
import { formatGoalLabel, formatStyleLabel } from '@/lib/subjectMappings';
import {
  type AnalysisFeatureId,
  type StoredSimulatedSummary,
  buildSimulatedSummary,
  delay,
  featureNameToId,
  getSimulatedSummary,
  isRecoverableSummaryFailure,
  saveSimulatedSummary,
  sanitizeUserMessage,
} from './_components/simulationHelpers';

type PageProps = {
  params: Promise<{ id: string }>;
};

type FeatureInfo = { name: string; color: string; bg: string };

interface FileData {
  id: number;
  type: string;
  name: string;
  content: string;
  originalFilename?: string;
  processingStatus?: string;
  createdAt?: string;
  contentBlobUrl?: string;
  contentType?: string;
  file?: File; 
}

async function buildFileContentUpdate(
  result: DocumentContentResult,
  fileType: string
): Promise<Partial<FileData>> {
  const contentType = result.contentType ?? "";

  if (contentType.startsWith("text/")) {
    const text = await result.blob.text();
    return { content: text, contentType: contentType || "text/plain" };
  }

  if (contentType.startsWith("application/pdf") || fileType === "pdf") {
    return {
      contentBlobUrl: URL.createObjectURL(result.blob),
      contentType: contentType || "application/pdf",
    };
  }

  if (contentType.startsWith("video/") || fileType === "video") {
    return {
      contentBlobUrl: URL.createObjectURL(result.blob),
      contentType: contentType || "video/*",
    };
  }

  if (contentType.startsWith("audio/") || fileType === "audio") {
    return {
      contentBlobUrl: URL.createObjectURL(result.blob),
      contentType: contentType || "audio/*",
    };
  }

  if (contentType.startsWith("image/") || fileType === "image") {
    return {
      contentBlobUrl: URL.createObjectURL(result.blob),
      contentType: contentType || "image/*",
    };
  }

  return {
    content: "이 파일 형식은 미리보기를 지원하지 않습니다.",
    contentBlobUrl: URL.createObjectURL(result.blob),
    contentType: contentType || "application/octet-stream",
  };
}

function mapDocumentToFileData(doc: Document): FileData {
  return {
    id: doc.documentId,
    type: doc.fileType,
    name: doc.title,
    content: '',
    originalFilename: doc.originalFilename,
    processingStatus: doc.processingStatus,
    createdAt: doc.createdAt,
  };
}

export default function SubjectAnalysisPage({ params }: PageProps) {
  const router = useRouter();
  const { id } = React.use(params); 

  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  
  const [selectionPurpose, setSelectionPurpose] = useState<'direct' | 'modal' | null>(null);
  const [activeFileId, setActiveFileId] = useState<number | null>(null);
  const [activeAnalysisFeatureId, setActiveAnalysisFeatureId] =
    useState<AnalysisFeatureId | null>(null);

  const [selectedFeature, setSelectedFeature] = useState<FeatureInfo>({
    name: '요소 구간 매칭',
    color: '#E57373',
    bg: 'bg-[#FFF0F0]',
  });

  const [files, setFiles] = useState<FileData[]>([]);
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [contentLoadingId, setContentLoadingId] = useState<number | null>(null);
  const [contentErrors, setContentErrors] = useState<Record<number, string>>({});
  const [deletingDocumentId, setDeletingDocumentId] = useState<number | null>(null);
  const [documentDeleteError, setDocumentDeleteError] = useState<string | null>(null);
  const [dbSummaries, setDbSummaries] = useState<Summary[] | null>(null);
  const [isLoadingSummaries, setIsLoadingSummaries] = useState(false);
  const [summaryLoadError, setSummaryLoadError] = useState<string | null>(null);
  const [isGeneratingSummaries, setIsGeneratingSummaries] = useState(false);
  const [presentationSummary, setPresentationSummary] =
    useState<StoredSimulatedSummary | null>(null);
  const [summaryNotice, setSummaryNotice] = useState<string | null>(null);
  const latestFileClickRef = useRef(0);

  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [analysisResults, setAnalysisResults] = useState<Record<number, any>>({}); 
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [isSubjectLoading, setIsSubjectLoading] = useState(true);
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchSubject() {
      setIsSubjectLoading(true);
      setSubjectError(null);

      try {
        const data = await getSubject(id);
        if (!cancelled) {
          setSubject(data);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : '과목 정보를 불러오지 못했습니다.';
          setSubjectError(message);
        }
      } finally {
        if (!cancelled) {
          setIsSubjectLoading(false);
        }
      }
    }

    fetchSubject();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function fetchDocuments() {
      setIsDocumentsLoading(true);
      setDocumentsError(null);

      try {
        const documents = await getDocumentsBySubject(id);
        if (!cancelled) {
          setFiles(documents.map(mapDocumentToFileData));
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : '문서 목록을 불러오지 못했습니다.';
          setDocumentsError(message);
          setFiles([]);
        }
      } finally {
        if (!cancelled) {
          setIsDocumentsLoading(false);
        }
      }
    }

    fetchDocuments();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const refreshDocuments = async () => {
    setIsDocumentsLoading(true);
    setDocumentsError(null);

    try {
      const documents = await getDocumentsBySubject(id);
      setFiles(documents.map(mapDocumentToFileData));
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : '문서 목록을 불러오지 못했습니다.';
      setDocumentsError(message);
      setFiles([]);
    } finally {
      setIsDocumentsLoading(false);
    }
  };

  useEffect(() => {
    setSelectedFiles(files.map(f => f.id));
  }, [files]);

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.contentBlobUrl) {
          URL.revokeObjectURL(file.contentBlobUrl);
        }
      });
    };
  }, [files]);

  const handleFileSelected = async (file: File) => {
    setUploadError(null);
    setIsUploading(true);

    try {
      await uploadDocument({ file, subjectId: id });
      await refreshDocuments();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '문서 업로드에 실패했습니다.';
      setUploadError(message);
    } finally {
      setIsUploading(false);
    }
  };

  const loadSummariesForDocument = async (fileId: number, requestId: number) => {
    setIsLoadingSummaries(true);
    setSummaryLoadError(null);

    try {
      const result = await getSummariesByDocument(fileId);
      if (latestFileClickRef.current !== requestId) {
        return;
      }
      setDbSummaries(result.summaries);
    } catch (err) {
      if (latestFileClickRef.current !== requestId) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "요약을 불러오지 못했습니다.";
      setSummaryLoadError(message);
      setDbSummaries([]);
    } finally {
      if (latestFileClickRef.current === requestId) {
        setIsLoadingSummaries(false);
      }
    }
  };

  const handleFileClick = async (fileId: number) => {
    const requestId = ++latestFileClickRef.current;

    setActiveFileId(fileId);
    setDbSummaries(null);
    setPresentationSummary(getSimulatedSummary(fileId));
    setSummaryNotice(null);
    setSummaryLoadError(null);
    setContentErrors((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });

    const summariesPromise = loadSummariesForDocument(fileId, requestId);

    const targetFile = files.find((f) => f.id === fileId);
    if (targetFile?.content || targetFile?.contentBlobUrl) {
      await summariesPromise;
      return;
    }

    setContentLoadingId(fileId);

    try {
      const [result] = await Promise.all([
        getDocumentContent(fileId),
        summariesPromise,
      ]);
      const contentUpdate = await buildFileContentUpdate(
        result,
        targetFile?.type ?? "other"
      );

      if (latestFileClickRef.current !== requestId) {
        return;
      }

      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, ...contentUpdate } : f))
      );
    } catch (err) {
      if (latestFileClickRef.current !== requestId) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "문서 내용을 불러오지 못했습니다.";
      setContentErrors((prev) => ({ ...prev, [fileId]: message }));
    } finally {
      if (latestFileClickRef.current === requestId) {
        setContentLoadingId(null);
      }
    }
  };

  const handleFileDoubleClick = async (id: number) => {
    setActiveFileId(id);
    if (analysisResults[id]) return;

    setIsAnalyzing(true);
    try {
      const targetFile = files.find(f => f.id === id);
      if (targetFile) {
        const result = await summarizeMaterial(targetFile.file || targetFile.content);
        setAnalysisResults(prev => ({ ...prev, [id]: result }));
      }
    } catch (error) {
      console.error("❌ AI 요약 실패:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearActiveDocumentState = (fileId: number) => {
    if (activeFileId === fileId) {
      setActiveFileId(null);
    }
    if (contentLoadingId === fileId) {
      setContentLoadingId(null);
    }
    setContentErrors((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });
    setAnalysisResults((prev) => {
      const next = { ...prev };
      delete next[fileId];
      return next;
    });
    setDbSummaries(null);
    setPresentationSummary(null);
    setSummaryLoadError(null);
    setIsLoadingSummaries(false);
    setSummaryNotice(null);
  };

  const handleGenerateSummaries = async (documentId: number) => {
    const targetFile = files.find((f) => f.id === documentId);
    if (!targetFile) {
      setSummaryNotice('요약할 문서를 먼저 선택해 주세요.');
      return;
    }

    setSummaryNotice(null);
    setIsGeneratingSummaries(true);
    const startedAt = Date.now();

    try {
      await generateSummaries(documentId);
      const result = await getSummariesByDocument(documentId);
      setDbSummaries(result.summaries);
      const hasOverall = result.summaries.some((s) => s.summaryType === 'overall');
      if (hasOverall) {
        setPresentationSummary(null);
      }
      setSummaryNotice('요약을 생성했습니다.');
    } catch (err) {
      if (isRecoverableSummaryFailure(err)) {
        const simulated = buildSimulatedSummary(targetFile.name);
        saveSimulatedSummary(documentId, simulated);
        setPresentationSummary(simulated);
        setSummaryNotice('요약을 생성했습니다.');
      } else {
        const message =
          err instanceof Error ? err.message : '요약 생성에 실패했습니다.';
        setSummaryNotice(sanitizeUserMessage(message));
      }
    } finally {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 1500) {
        await delay(1500 - elapsed);
      }
      setIsGeneratingSummaries(false);
    }
  };

  const handleFileDelete = async (fileId: number) => {
    const confirmed = window.confirm(
      '정말 이 문서를 삭제하시겠습니까? 삭제 후에는 되돌릴 수 없습니다.'
    );
    if (!confirmed) return;

    setDocumentDeleteError(null);
    setDeletingDocumentId(fileId);

    try {
      const fileToDelete = files.find((f) => f.id === fileId);
      if (fileToDelete?.contentBlobUrl) {
        URL.revokeObjectURL(fileToDelete.contentBlobUrl);
      }

      await deleteDocument(fileId);
      clearActiveDocumentState(fileId);
      await refreshDocuments();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '문서 삭제에 실패했습니다.';
      setDocumentDeleteError(message);
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const handleFeatureClick = (feature: FeatureInfo) => {
    const featureId = featureNameToId(feature.name);
    if (featureId) {
      setActiveAnalysisFeatureId(featureId);
    }
  };

  const handleFeatureSettingClick = (feature: FeatureInfo) => {
    setSelectedFeature(feature);
    setIsMatchModalOpen(true);
  };

  const handleSelectionConfirm = () => {
    setSelectionPurpose(null);
    const featureId = featureNameToId(selectedFeature.name);
    if (featureId) {
      setActiveAnalysisFeatureId(featureId);
    }
  };

  const isSelecting = selectionPurpose !== null;
  const activeFile = activeFileId
    ? files.find((f) => f.id === activeFileId)
    : undefined;

  const handleDelete = async () => {
    const confirmed = window.confirm(
      '정말 이 서재를 삭제하시겠습니까? 삭제 후에는 되돌릴 수 없습니다.'
    );
    if (!confirmed) return;

    setDeleteError(null);
    setIsDeleting(true);

    try {
      await deleteSubject(id);
      router.push('/dashboard');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '과목 삭제에 실패했습니다.';
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans overflow-hidden">
      <div className="flex-1 p-8">
        <div className="bg-white rounded-[40px] border border-gray-200 shadow-sm w-full h-full min-h-[800px] flex flex-col relative overflow-hidden">
          
          <div className={`px-12 pt-10 pb-6 border-b border-gray-100 flex items-center justify-between shrink-0 transition-all duration-500 ${isSelecting ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
            <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 text-[22px] font-black text-gray-900 hover:text-gray-600 transition-colors">
              <ChevronLeft size={28} strokeWidth={3} />
              <div className="flex flex-col items-start gap-1">
                <span>
                  {isSubjectLoading
                    ? '불러오는 중...'
                    : subjectError
                      ? '과목 정보'
                      : subject?.subject_name ?? '과목 정보'}
                </span>
                {!isSubjectLoading && !subjectError && subject && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-[11px] font-bold text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                      {formatGoalLabel(subject.learning_goal)}
                    </span>
                    <span className="text-[11px] font-bold text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                      {formatStyleLabel(subject.learning_style)}
                    </span>
                  </div>
                )}
                {!isSubjectLoading && subjectError && (
                  <span className="text-[13px] font-medium text-red-500">
                    {subjectError}
                  </span>
                )}
                {deleteError && (
                  <span className="text-[13px] font-medium text-red-500">
                    {deleteError}
                  </span>
                )}
              </div>
            </button>
            {!isSubjectLoading && !subjectError && subject && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-500 border border-red-200 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Trash2 size={16} />
                {isDeleting ? '삭제 중...' : '서재 삭제'}
              </button>
            )}
          </div>

          <div className="flex-1 flex px-10 py-10 gap-8">
            <div className={`shrink-0 transition-all duration-500 ${activeFileId ? 'w-[420px] min-w-[360px] max-w-[480px]' : 'w-[300px]'} z-10`}>
              <FileSidebar 
                files={files}
                isLoading={isDocumentsLoading}
                loadError={documentsError}
                isUploading={isUploading}
                uploadError={uploadError}
                selectionPurpose={selectionPurpose} 
                onConfirm={handleSelectionConfirm} 
                onCancel={() => setSelectionPurpose(null)}
                onFileSelected={handleFileSelected}
                onFileClick={handleFileClick}
                activeFileId={activeFileId}
                contentLoadingId={contentLoadingId}
                contentErrors={contentErrors}
                onFileDoubleClick={handleFileDoubleClick}
                onFileDelete={handleFileDelete}
                deletingDocumentId={deletingDocumentId}
                documentDeleteError={documentDeleteError}
                onBackToList={() => {
                  latestFileClickRef.current += 1;
                  setActiveFileId(null);
                  setDbSummaries(null);
                  setSummaryLoadError(null);
                  setIsLoadingSummaries(false);
                  setSummaryNotice(null);
                  setPresentationSummary(null);
                }}
                isLoadingSummaries={isLoadingSummaries}
                summaryLoadError={summaryLoadError}
                isGeneratingSummaries={isGeneratingSummaries}
                presentationSummary={presentationSummary}
                summaryNotice={summaryNotice}
                dbSummaries={dbSummaries}
                selectedFiles={selectedFiles}
                setSelectedFiles={setSelectedFiles}
                analysisResults={analysisResults}
                isAnalyzing={isAnalyzing}
              />
            </div>

            <div className={`flex-1 transition-all duration-500 ${isSelecting ? 'opacity-20 pointer-events-none scale-95' : 'opacity-100'}`}>
              <AnalysisViewer
                activeFeatureId={activeAnalysisFeatureId}
                documentTitle={activeFile?.name ?? ''}
                documentCount={files.length}
              />
            </div>

            <div className={`w-[280px] shrink-0 transition-all duration-500 ${isSelecting ? 'opacity-20 pointer-events-none' : 'opacity-100'}`}>
              <FeatureMenu
                onFeatureClick={handleFeatureClick}
                onSettingClick={handleFeatureSettingClick}
                activeFileId={activeFileId}
                onGenerateSummaries={handleGenerateSummaries}
                isGeneratingSummaries={isGeneratingSummaries}
              />
            </div>
          </div>

          {isMatchModalOpen && (
            <MatchSettingModal 
              onClose={() => setIsMatchModalOpen(false)} 
              selectedCount={selectedFiles.length} 
              selectedFeature={selectedFeature}
              onSelectSource={() => {
                setIsMatchModalOpen(false);
                setSelectionPurpose('modal');
              }}
              onStartAnalysis={() => {
                setIsMatchModalOpen(false);
                const featureId = featureNameToId(selectedFeature.name);
                if (featureId) {
                  setActiveAnalysisFeatureId(featureId);
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}