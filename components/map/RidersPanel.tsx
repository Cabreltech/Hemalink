"use client";

import { useEffect, useState } from "react";
import { Bike, Wifi, WifiOff, MapPin } from "lucide-react";
import { REFRESH_INTERVAL_MS } from "@/lib/map";

interface Rider {
  id: string;
  fullName: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
  lastSeenAt: string | null;
  bike: { code: string; coldBoxId: string } | null;
}

export default function RidersPanel() {
  const [riders, setRiders] = useState<Rider[]>([]);

  useEffect(() => {
    async function fetchRiders() {
      try {
        const res = await fetch("/api/map/live");
        const data = await res.json();
        setRiders(data.riders || []);
      } catch {}
    }
    fetchRiders();
    const id = setInterval(fetchRiders, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Fleet ({riders.length})
      </h2>
      {riders.length === 0 ? (
        <p className="text-sm text-gray-500">No riders yet.</p>
      ) : (
        <ul className="space-y-2">
          {riders.map((r) => {
            const isStale =
              r.lastSeenAt && Date.now() - new Date(r.lastSeenAt).getTime() > 60000;
            return (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 text-sm"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    r.status === "AVAILABLE"
                      ? "bg-green-100 text-green-700"
                      : r.status === "ON_RIDE"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <Bike size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900">{r.fullName}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {r.bike?.code ?? "no bike"}
                    {isStale ? (
                      <span className="flex items-center gap-1 text-amber-600">
                        <WifiOff size={10} /> stale
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-green-600">
                        <Wifi size={10} /> live
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
