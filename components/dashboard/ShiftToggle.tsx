"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Power, PowerOff } from "lucide-react";

export default function ShiftToggle({ initialStatus }: { initialStatus: "OFFLINE" | "AVAILABLE" | "ON_RIDE" }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const action = status === "OFFLINE" ? "start" : "end";
    const res = await fetch("/api/rider/shift", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (res.ok) setStatus(data.status);
    setBusy(false);
    router.refresh();
  }

  const on = status !== "OFFLINE";

  return (
    <button
      onClick={toggle}
      disabled={busy || status === "ON_RIDE"}
      className={`flex items-center gap-3 rounded-2xl border px-5 py-4 transition ${
        on
          ? "border-green-200 bg-gradient-to-br from-green-50 to-white"
          : "border-gray-200 bg-white"
      } disabled:opacity-60`}
    >
      {on ? <Power size={20} className="text-green-600" /> : <PowerOff size={20} className="text-gray-400" />}
      <div className="text-left">
        <div className="text-sm font-semibold text-gray-900">
          {status === "OFFLINE" && "Start shift"}
          {status === "AVAILABLE" && "On shift — available"}
          {status === "ON_RIDE" && "On a ride"}
        </div>
        <div className="text-xs text-gray-500">
          {status === "OFFLINE" ? "You won't receive requests" : "Location is being tracked"}
        </div>
      </div>
    </button>
  );
}
