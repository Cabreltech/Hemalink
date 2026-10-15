"use client";

import { useState } from "react";
import { MapPin, Loader2, Check } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";

interface Props {
  /** Called when the user confirms a location */
  onConfirm?: (lat: number, lng: number) => void;
  /** Optional label */
  label?: string;
}

export default function LocationPicker({ onConfirm, label = "Your location" }: Props) {
  const { loading, error, getCurrentLocation } = useGeolocation();
  const [saved, setSaved] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  async function handleClick() {
    try {
      const c = await getCurrentLocation();
      setCoords(c);
      setSaved(true);
      onConfirm?.(c.latitude, c.longitude);
    } catch {
      // error handled by hook
    }
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <MapPin size={16} className="text-red-500" />
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>

      {coords && saved ? (
        <div className="flex items-center gap-2 text-sm text-green-700">
          <Check size={14} />
          <span>
            {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
          </span>
          <button
            onClick={handleClick}
            className="ml-auto text-xs text-gray-500 underline hover:text-red-600"
          >
            Update
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Getting location...
            </>
          ) : (
            <>
              <MapPin size={14} />
              Use my current location
            </>
          )}
        </button>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
