import React from "react";
import {
  Droplet,
  Truck,
  Users,
  Clock,
  ArrowRight,
  PlusCircle,
} from "lucide-react";
import Link from "next/link";

interface Props {
  data: any;
}

export default function HospitalOverview({ data }: Props) {
  const profile = data.profile;

  const stats = [
    {
      icon: Droplet,
      label: "Open Requests",
      value: "0",
      color: "from-red-500 to-rose-600",
    },
    {
      icon: Truck,
      label: "In Transit",
      value: "0",
      color: "from-orange-500 to-amber-600",
    },
    {
      icon: Users,
      label: "Donations Received",
      value: "0",
      color: "from-rose-500 to-pink-600",
    },
    {
      icon: Clock,
      label: "Avg. Response",
      value: "—",
      color: "from-gray-500 to-gray-600",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {profile.name}
          </h1>
          <p className="mt-2 text-gray-500">
            Request blood, track deliveries, and connect with donors near you.
          </p>
        </div>
        <button
          disabled
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 font-semibold text-white shadow-md opacity-60"
          title="Available in Phase 6"
        >
          <PlusCircle size={18} />
          New Blood Request
        </button>
      </div>

      {/* Status card */}
      <div className="mb-8 rounded-3xl border border-green-100 bg-gradient-to-br from-green-50 to-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
            ✓
          </div>
          <div>
            <div className="font-semibold text-gray-900">Account verified</div>
            <div className="text-sm text-gray-500">
              You're approved to request blood on Hemalink.
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${s.color} text-white shadow-md`}
            >
              <s.icon size={20} />
            </div>
            <div className="text-3xl font-bold text-gray-900">{s.value}</div>
            <div className="mt-1 text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <Droplet size={28} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">
          No active requests
        </h2>
        <p className="mx-auto mt-2 max-w-md text-gray-500">
          When you need blood, submit a request and we'll match you with the
          closest verified donor or dispatcher in seconds.
        </p>
        <p className="mt-4 text-xs text-gray-400">
          Blood request flow arrives in Phase 6.
        </p>
      </div>
    </div>
  );
}
