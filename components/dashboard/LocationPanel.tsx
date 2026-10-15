"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Check } from "lucide-react";
import LocationPicker from "@/components/LocationPicker";

interface Props {
  currentLat: number | null;
  currentLng: number | null;
}

export default function LocationPanel({ currentLat, currentLng }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm(lat: number, lng: number) {
    setError("");
    const res = await fetch("/api/me/location", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: lat, longitude: lng }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to save location.");
      return;
    }

    setSaved(true);
    setTimeout(() => {
      router.refresh();
      setSaved(false);
    }, 800);
  }

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">Location</h2>
        <p className="mt-1 text-sm text-gray-500">
          We use this to find the closest donors or riders to you.
        </p>
      </div>

      {currentLat != null && currentLng != null && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">
          <Check size={14} />
          <span>
            Currently saved: {currentLat.toFixed(5)}, {currentLng.toFixed(5)}
          </span>
        </div>
      )}

      <LocationPicker onConfirm={handleConfirm} label="Set your coordinates" />

      {saved && (
        <p className="mt-3 text-xs font-medium text-green-600">
          Location saved.
        </p>
      )}
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

      <p className="mt-4 flex items-start gap-2 text-xs text-gray-400">
        <MapPin size={12} className="mt-0.5" />
        Your exact coordinates are never shown publicly. Only used for
        distance calculations.
      </p>
    </div>
  );
}
