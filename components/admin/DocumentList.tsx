import React from "react";
import { FileText, ExternalLink, Image as ImageIcon } from "lucide-react";

export interface Doc {
  id: string;
  type: string;
  fileUrl: string;
  fileName: string;
  uploadedAt: Date;
}

export default function DocumentList({ documents }: { documents: Doc[] }) {
  if (documents.length === 0) {
    return (
      <p className="text-sm text-gray-500">No documents uploaded.</p>
    );
  }

  const isImage = (name: string) =>
    /\.(jpg|jpeg|png|webp|gif)$/i.test(name);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {documents.map((doc) => (
        <a
          key={doc.id}
          href={doc.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 transition hover:border-red-200 hover:bg-white"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm">
            {isImage(doc.fileName) ? <ImageIcon size={16} /> : <FileText size={16} />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-gray-800">
              {doc.fileName}
            </div>
            <div className="text-xs text-gray-400">{doc.type}</div>
          </div>
          <ExternalLink
            size={14}
            className="text-gray-300 transition group-hover:text-red-500"
          />
        </a>
      ))}
    </div>
  );
}
