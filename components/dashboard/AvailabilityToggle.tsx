"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface Props {
  role?: "DONOR";
  initialValue: boolean;
}

export default function AvailabilityToggle({ initialValue }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [available, setAvailable] = useState(initialValue);

  async function toggle() {
    const next = !available;
    setAvailable(next); // optimistic

    const res = await fetch("/api/me/availability", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });

    if (!res.ok) {
      setAvailable(!next); // revert
      alert("Could not update availability. Please try again.");
      return;
    }

    startTransition(() => router.refresh());
  }

  const label = available ? "Available to donate" : "Unavailable";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className={`group flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
        available
          ? "border-green-200 bg-gradient-to-br from-green-50 to-white"
          : "border-gray-200 bg-white"
      } ${isPending ? "opacity-60" : ""}`}
    >
      <div
        className={`relative flex h-6 w-11 items-center rounded-full transition-colors ${
          available ? "bg-green-500" : "bg-gray-300"
        }`}
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={`absolute h-5 w-5 rounded-full bg-white shadow-sm ${
            available ? "translate-x-[22px]" : "translate-x-[2px]"
          }`}
        />
      </div>
      <div>
        <div className="text-sm font-semibold text-gray-900">{label}</div>
        <div className="text-xs text-gray-500">
          {available ? "You may receive alerts" : "You won't be notified"}
        </div>
      </div>
    </button>
  );
}
