"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, Navigation, CheckCircle2, Loader2 } from "lucide-react";
import LiveMap from "@/components/map/LiveMap";

interface Req {
  id: string;
  requestCode: string;
  bloodType: string;
  unitsNeeded: number;
  status: string;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  dropoffLatitude: number | null;
  dropoffLongitude: number | null;
  distanceKm: number | null;
  pickupConfirmedAt: string | null;
  dropoffConfirmedAt: string | null;
}

function ActiveRouteContent() {
  const params = useSearchParams();
  const requestId = params.get("requestId");

  const [request, setRequest] = useState<Req | null>(null);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Load request + poll status
  useEffect(() => {
    if (!requestId) return;
    let mounted = true;

    async function load() {
      try {
        const res = await fetch(`/api/requests/${requestId}`);
        const data = await res.json();
        if (mounted && data.request) setRequest(data.request);
      } catch {
        // ignore fetch errors on poll
      }
    }

    load();
    const id = setInterval(load, 5000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [requestId]);

  // Stream GPS every 15 seconds
  useEffect(() => {
    if (!navigator.geolocation) return;

    function push() {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            await fetch("/api/rider/location", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              }),
            });
          } catch {
            // ignore network errors on location stream
          }
        },
        () => {},
        { enableHighAccuracy: true }
      );
    }

    push();
    const id = setInterval(push, 15000);
    return () => clearInterval(id);
  }, []);

  async function confirmPickup() {
    if (!barcodeInput.trim() || !requestId) return;
    setBusy(true);
    setError("");

    try {
      const res = await fetch(`/api/requests/${requestId}/pickup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: barcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed");
        setBusy(false);
        return;
      }
      setBarcodeInput("");
      if (data.request) setRequest(data.request);
    } catch {
      setError("Network error confirming pickup");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDropoff() {
    if (!barcodeInput.trim() || !requestId) return;
    setBusy(true);
    setError("");

    try {
      const res = await fetch(`/api/requests/${requestId}/dropoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: barcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed");
        setBusy(false);
        return;
      }
      setBarcodeInput("");
      if (data.request) setRequest(data.request);
    } catch {
      setError("Network error confirming dropoff");
    } finally {
      setBusy(false);
    }
  }

  if (!requestId) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center text-gray-500">
        No active delivery route specified. Please select a ride from{" "}
        <a href="/dashboard/rides" className="font-semibold text-red-600 underline">
          My Rides
        </a>
        .
      </div>
    );
  }

  if (!request) return <p className="text-gray-500">Loading…</p>;

  const stage = request.dropoffConfirmedAt
    ? "DELIVERED"
    : request.pickupConfirmedAt
    ? "AT_DROPOFF"
    : "AT_PICKUP";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Active route</h1>
      <p className="mb-6 font-mono text-sm text-gray-500">{request.requestCode}</p>

      <LiveMap mode="RIDER" focusOnMe highlightRequestId={requestId ?? undefined} />
      <div className="h-6" />

      {/* Pickup card */}
      <div
        className={`mb-4 rounded-3xl border p-6 shadow-sm transition ${
          stage === "AT_PICKUP"
            ? "border-red-300 bg-red-50"
            : "border-gray-100 bg-white opacity-60"
        }`}
      >
        <div className="mb-3 flex items-center gap-2">
          <MapPin size={18} className="text-red-500" />
          <span className="font-semibold text-gray-900">Pickup</span>
          {request.pickupConfirmedAt && (
            <CheckCircle2 size={16} className="ml-auto text-green-600" />
          )}
        </div>
        {stage === "AT_PICKUP" && (
          <input
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            placeholder="Scan or type blood bag barcode"
            className="mb-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-lg"
          />
        )}
        {stage === "AT_PICKUP" && (
          <button
            onClick={confirmPickup}
            disabled={busy || !barcodeInput.trim()}
            className="w-full rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-3 font-semibold text-white shadow-md disabled:opacity-50"
          >
            {busy ? <Loader2 size={16} className="inline animate-spin" /> : "Confirm pickup"}
          </button>
        )}
      </div>

      {/* Dropoff card */}
      <div
        className={`rounded-3xl border p-6 shadow-sm transition ${
          stage === "AT_DROPOFF"
            ? "border-red-300 bg-red-50"
            : "border-gray-100 bg-white opacity-60"
        }`}
      >
        <div className="mb-3 flex items-center gap-2">
          <Navigation size={18} className="text-red-500" />
          <span className="font-semibold text-gray-900">Dropoff</span>
          {request.dropoffConfirmedAt && (
            <CheckCircle2 size={16} className="ml-auto text-green-600" />
          )}
        </div>
        {stage === "AT_DROPOFF" && (
          <input
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            placeholder="Scan or type blood bag barcode"
            className="mb-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-lg"
          />
        )}
        {stage === "AT_DROPOFF" && (
          <button
            onClick={confirmDropoff}
            disabled={busy || !barcodeInput.trim()}
            className="w-full rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-3 font-semibold text-white shadow-md disabled:opacity-50"
          >
            {busy ? <Loader2 size={16} className="inline animate-spin" /> : "Confirm delivery"}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {request.dropoffConfirmedAt && (
        <div className="mt-6 rounded-3xl bg-green-50 p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto mb-3 text-green-600" />
          <p className="font-semibold text-green-800">Delivered. Thank you.</p>
        </div>
      )}
    </div>
  );
}

export default function ActiveRoutePage() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading route…</p>}>
      <ActiveRouteContent />
    </Suspense>
  );
}
