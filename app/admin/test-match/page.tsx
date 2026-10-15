"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { bloodTypes } from "@/lib/validators";
import { bloodTypeLabels } from "@/lib/profile";

interface Donor {
  id: string;
  fullName: string;
  bloodType: string;
  city: string;
  distanceKm: number;
}

interface Rider {
  id: string;
  fullName: string;
  employeeId?: string;
  bikeCode?: string | null;
  distanceKm: number;
}

export default function TestMatchPage() {
  const [bloodType, setBloodType] = useState("O_POSITIVE");
  const [lat, setLat] = useState("3.848");
  const [lng, setLng] = useState("11.502");
  const [radius, setRadius] = useState(20);

  const [loading, setLoading] = useState(false);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);

  async function run() {
    setLoading(true);
    const res = await fetch(
      `/api/admin/test-match?bloodType=${bloodType}&lat=${lat}&lng=${lng}&radius=${radius}`
    );
    const data = await res.json();
    setDonors(data.donors || []);
    setRiders(data.riders || []);
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Test Match Engine</h1>
        <p className="mt-2 text-gray-500">
          Sanity-check the donor and rider matching engine against real data.
        </p>
      </div>

      <div className="mb-8 grid gap-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:grid-cols-5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-700">
            Recipient blood type
          </label>
          <select
            value={bloodType}
            onChange={(e) => setBloodType(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
          >
            {bloodTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bloodTypeLabels[bt]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-700">Latitude</label>
          <input
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-700">Longitude</label>
          <input
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-700">Radius (km)</label>
          <input
            type="number"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={run}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-2 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            Run
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Donors ({donors.length})
          </h2>
          {donors.length === 0 ? (
            <p className="text-sm text-gray-500">No compatible donors found.</p>
          ) : (
            <ul className="space-y-2">
              {donors.map((d) => (
                <li key={d.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium text-gray-900">{d.fullName}</div>
                    <div className="text-xs text-gray-500">
                      {bloodTypeLabels[d.bloodType]} · {d.city}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-red-600">
                    {d.distanceKm.toFixed(1)} km
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Riders ({riders.length})
          </h2>
          {riders.length === 0 ? (
            <p className="text-sm text-gray-500">No available riders found.</p>
          ) : (
            <ul className="space-y-2">
              {riders.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium text-gray-900">
                      {r.fullName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {r.bikeCode ? `Bike: ${r.bikeCode}` : r.employeeId ? `ID: ${r.employeeId}` : "Staff Rider"}
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-orange-600">
                    {r.distanceKm.toFixed(1)} km
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
