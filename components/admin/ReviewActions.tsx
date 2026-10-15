"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

export interface ReviewActionsProps {
  kind: "HOSPITAL" | "DONOR";
  id: string;
}

export default function ReviewActions({ kind, id }: ReviewActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  async function submit(action: "approve" | "reject", reasonText?: string) {
    setLoading(action);
    setError("");

    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, action, reason: reasonText }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Action failed");
      setLoading(null);
      return;
    }

    router.push("/admin/pending");
    router.refresh();
  }

  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Decision</h2>

      {!rejecting ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => submit("approve")}
            disabled={loading !== null}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
          >
            <CheckCircle2 size={18} />
            {loading === "approve" ? "Approving..." : "Approve"}
          </button>
          <button
            type="button"
            onClick={() => setRejecting(true)}
            disabled={loading !== null}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <XCircle size={18} />
            Reject
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Reason for rejection (visible to the applicant)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            placeholder="e.g., Uploaded license appears expired. Please reapply with a valid document."
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => submit("reject", reason)}
              disabled={loading !== null || reason.trim().length < 3}
              className="flex-1 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
            >
              {loading === "reject" ? "Rejecting..." : "Confirm rejection"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRejecting(false);
                setReason("");
              }}
              disabled={loading !== null}
              className="rounded-xl border border-gray-200 px-6 py-3 font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
