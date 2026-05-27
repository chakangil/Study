'use client';

import React, { useRef, useState } from 'react'; 
import { Upload, X, FileText } from 'lucide-react';

interface UploadModalProps {
  onClose: () => void;
  onUpload: (file: File) => void;
}

export default function UploadModal({ onClose, onUpload }: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf") {
        setSelectedFile(file); 
        console.log("파일 선택 완료:", file.name);
      } else {
        alert("현재는 PDF 파일만 지원합니다!");
      }
    }
  };

  const handleConfirmUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile); // 부모(page.tsx)의 handleFileUpload 실행!
      console.log("부모 페이지로 파일 전송 중...");
    } else {
      alert("먼저 파일을 선택해 주세요!");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/20 flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="bg-white rounded-[40px] w-full max-w-[700px] p-12 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        <button onClick={onClose} className="absolute top-8 right-8 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={28} />
        </button>

        <h2 className="text-[24px] font-black text-gray-900 mb-8">첨부 파일 추가하기</h2>
        
        <div className="mb-6">
          <div className="bg-white border border-gray-200 rounded-full px-8 h-16 flex items-center shadow-sm">
            <input 
              type="text" 
              placeholder="URL 링크를 붙여넣어 보세요!" 
              className="flex-1 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 font-medium"
            />
          </div>
        </div>

        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-[32px] p-12 flex flex-col items-center justify-center mb-10 transition-all cursor-pointer group
            ${selectedFile ? 'border-gray-900 bg-gray-50' : 'border-gray-200 bg-gray-50/50 hover:bg-gray-100'}`}
        >
          <div className="bg-white p-4 rounded-2xl shadow-sm mb-4 group-hover:-translate-y-1 transition-transform">
            {selectedFile ? <FileText className="text-gray-900" size={32} /> : <Upload className="text-gray-600" size={32} />}
          </div>
          
          <p className="text-[18px] font-black text-gray-800 mb-2">
            {selectedFile ? selectedFile.name : "파일 업로드"}
          </p>
          <p className="text-gray-400 font-bold text-[14px] text-center">
            {selectedFile ? "파일이 선택되었습니다. '추가'를 눌러주세요!" : "PDF, 영상, 녹음본과 같은 파일 클릭 또는 드롭"}
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden" 
          />
        </div>

        <div className="flex gap-4">
          <button 
            onClick={handleConfirmUpload}
            className={`flex-1 py-4 font-black rounded-2xl transition-all shadow-md text-[16px]
              ${selectedFile ? 'bg-black text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
          >
            추가
          </button>
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-black rounded-2xl transition-colors text-[16px]"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}