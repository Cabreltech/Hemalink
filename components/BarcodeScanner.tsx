"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface Props {
  onScan: (barcode: string) => Promise<{ success: boolean; message: string }>;
  label?: string;
}

export default function BarcodeScanner({ onScan, label = "Scan blood bag barcode" }: Props) {
  const [value, setValue] = useState("");
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = value.trim();
    if (!code) return;

    setProcessing(true);
    setFeedback(null);

    const result = await onScan(code);
    setFeedback({ ok: result.success, msg: result.message });
    setValue("");
    setProcessing(false);
    inputRef.current?.focus();

    setTimeout(() => setFeedback(null), 3500);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <ScanLine size={18} className="text-red-500" />
        <span className="text-sm font-semibold text-gray-800">{label}</span>
      </div>

      <div className="flex gap-3">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Scan or type barcode..."
          autoFocus
          className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-lg outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
        />
        <button
          type="submit"
          disabled={processing || !value.trim()}
          className="rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-6 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
        >
          {processing ? <Loader2 size={18} className="animate-spin" /> : "Submit"}
        </button>
      </div>

      {feedback && (
        <div className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
          feedback.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
        }`}>
          {feedback.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {feedback.msg}
        </div>
      )}
    </form>
  );
}
