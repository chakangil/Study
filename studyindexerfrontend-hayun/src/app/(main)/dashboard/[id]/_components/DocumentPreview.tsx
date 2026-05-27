'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

export type DocumentPreviewFile = {
  type: string;
  name: string;
  content?: string;
  contentBlobUrl?: string;
  contentType?: string;
};

type DocumentPreviewProps = {
  file: DocumentPreviewFile;
  isLoading?: boolean;
  error?: string | null;
  compact?: boolean;
};

export default function DocumentPreview({
  file,
  isLoading = false,
  error = null,
  compact = false,
}: DocumentPreviewProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center py-8 gap-3">
        <Loader2 className="animate-spin text-gray-900" size={24} />
        <p className="text-[13px] text-gray-400 font-bold">
          문서 내용을 불러오는 중...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-[14px] text-red-500 font-medium">{error}</p>
    );
  }

  const minH = compact ? 'min-h-[200px]' : 'min-h-[280px]';

  if (file.contentBlobUrl && (file.type === 'pdf' || file.contentType?.includes('pdf'))) {
    return (
      <iframe
        src={file.contentBlobUrl}
        title={file.name}
        className={`w-full ${minH} rounded-xl border border-gray-100 bg-white`}
      />
    );
  }

  if (
    file.contentBlobUrl &&
    (file.type === 'video' || file.contentType?.startsWith('video/'))
  ) {
    return (
      <video
        src={file.contentBlobUrl}
        controls
        className="w-full rounded-xl border border-gray-100 bg-black"
      />
    );
  }

  if (
    file.contentBlobUrl &&
    (file.type === 'audio' || file.contentType?.startsWith('audio/'))
  ) {
    return <audio src={file.contentBlobUrl} controls className="w-full" />;
  }

  if (file.contentBlobUrl && file.contentType?.startsWith('image/')) {
    return (
      <img
        src={file.contentBlobUrl}
        alt={file.name}
        className="max-w-full rounded-xl border border-gray-100"
      />
    );
  }

  if (file.contentBlobUrl) {
    return (
      <div className="space-y-3">
        <p className="text-[14px] text-gray-500 font-medium">{file.content}</p>
        <a
          href={file.contentBlobUrl}
          download={file.name}
          className="inline-flex text-[13px] font-bold text-gray-700 underline"
        >
          파일 다운로드
        </a>
      </div>
    );
  }

  return (
    <p className="whitespace-pre-wrap text-[14px] text-gray-700 font-medium leading-relaxed">
      {file.content || '문서를 클릭하면 원문이 표시됩니다.'}
    </p>
  );
}
