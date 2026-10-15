"use client";

import React from "react";
import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { FileText, X } from "lucide-react";

export interface UploadedDoc {
  type: string;
  fileUrl: string;
  fileName: string;
}

export interface DocumentUploaderProps {
  label: string;
  documentType: string;
  documents: UploadedDoc[];
  onChange: (docs: UploadedDoc[]) => void;
}

export default function DocumentUploader({
  label,
  documentType,
  documents,
  onChange,
}: DocumentUploaderProps) {
  const relevant = documents.filter((d) => d.type === documentType);

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      {relevant.length > 0 && (
        <ul className="mb-3 space-y-2">
          {relevant.map((doc, i) => (
            <li
              key={i}
              className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2 text-gray-700 truncate pr-2">
                <FileText size={14} className="shrink-0 text-red-500" />
                <span className="truncate">{doc.fileName}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange(documents.filter((d) => d !== doc))
                }
                className="text-gray-400 transition hover:text-red-600 shrink-0 p-1"
                aria-label="Remove document"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <UploadButton<OurFileRouter, "documentUploader">
        endpoint="documentUploader"
        onClientUploadComplete={(res) => {
          if (!res) return;
          const newDocs = res.map((file) => ({
            type: documentType,
            fileUrl: file.url,
            fileName: file.name,
          }));
          onChange([...documents, ...newDocs]);
        }}
        onUploadError={(error) => {
          alert(`Upload failed: ${error.message}`);
        }}
        appearance={{
          button:
            "bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm px-4 py-2 rounded-xl font-medium transition hover:brightness-110 ut-uploading:cursor-not-allowed",
          allowedContent: "text-xs text-gray-400",
        }}
      />
    </div>
  );
}
