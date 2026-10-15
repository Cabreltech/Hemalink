"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { bloodTypes } from "@/lib/validators";
import { bloodTypeLabels } from "@/lib/profile";
import { Loader2, Zap } from "lucide-react";

const urgencies = [
  { value: "EMERGENCY", label: "Emergency — life-threatening", color: "bg-red-500" },
  { value: "URGENT", label: "Urgent — needed within hours", color: "bg-amber-500" },
  { value: "ROUTINE", label: "Routine — scheduled", color: "bg-gray-400" },
];

export default function NewRequestPage() {
  const router = useRouter();
  const [bloodType, setBloodType] = useState("O_POSITIVE");
  const [units, setUnits] = useState(1);
  const [urgency, setUrgency] = useState("EMERGENCY");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bloodType, unitsNeeded: units, urgency, notes }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Request failed");
      setLoading(false);
      return;
    }
    router.push(`/dashboard/requests/${data.requestId}`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">New blood request</h1>
        <p className="mt-2 text-gray-500">We'll find the closest compatible source.</p>
      </div>

      <form onSubmit={submit} className="space-y-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Blood type needed</label>
          <div className="grid grid-cols-4 gap-2">
            {bloodTypes.map((bt) => (
              <button
                key={bt}
                type="button"
                onClick={() => setBloodType(bt)}
                className={`rounded-xl border py-3 text-lg font-bold transition ${
                  bloodType === bt
                    ? "border-red-500 bg-red-50 text-red-600"
                    : "border-gray-200 text-gray-700 hover:border-gray-300"
                }`}
              >
                {bloodTypeLabels[bt]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Units needed</label>
          <input
            type="number"
            min={1}
            max={10}
            value={units}
            onChange={(e) => setUnits(Number(e.target.value))}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-lg"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Urgency</label>
          <div className="space-y-2">
            {urgencies.map((u) => (
              <button
                key={u.value}
                type="button"
                onClick={() => setUrgency(u.value)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                  urgency === u.value
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${u.color}`} />
                <span className="text-sm font-medium text-gray-800">{u.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Patient context, surgical schedule, etc."
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
          />
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
          {loading ? "Finding blood..." : "Submit Request"}
        </button>
      </form>
    </div>
  );
}
