import React from "react";
import { Heart, MapPin, Calendar, Droplet, History } from "lucide-react";
import AvailabilityToggle from "@/components/dashboard/AvailabilityToggle";
import { bloodTypeLabels } from "@/lib/profile";

interface Props {
  data: any;
}

export default function DonorOverview({ data }: Props) {
  const profile = data.profile;

  const stats = [
    {
      icon: Droplet,
      label: "Blood Type",
      value: bloodTypeLabels[profile.bloodType] || profile.bloodType,
      color: "from-red-500 to-rose-600",
    },
    {
      icon: Heart,
      label: "Donations",
      value: "0",
      color: "from-rose-500 to-pink-600",
    },
    {
      icon: Calendar,
      label: "Last Donation",
      value: "—",
      color: "from-gray-500 to-gray-600",
    },
  ];

  const fullName = profile?.fullName || "Donor";
  const firstName = fullName.split(" ")[0] || "Donor";
  const bloodType = profile?.bloodType || "O_NEGATIVE";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Hi, {firstName} 👋
          </h1>
          <p className="mt-2 text-gray-500">
            Thank you for being part of the community. You're a hero.
          </p>
        </div>
        <AvailabilityToggle
          role="DONOR"
          initialValue={profile?.available ?? true}
        />
      </div>

      {/* Status card */}
      <div className="mb-8 rounded-3xl border border-green-100 bg-gradient-to-br from-green-50 to-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
            ✓
          </div>
          <div>
            <div className="font-semibold text-gray-900">Verified donor</div>
            <div className="text-sm text-gray-500">
              Your blood type: {bloodTypeLabels[bloodType] || bloodType}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-5 sm:grid-cols-3">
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

      {/* Location */}
      <div className="mb-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-gray-700">
          <MapPin size={18} className="text-red-500" />
          <div>
            <div className="text-sm font-medium">{profile.address}</div>
            <div className="text-xs text-gray-500">{profile.city}</div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <History size={28} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">
          No donation history yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-gray-500">
          When someone nearby needs your blood type, we'll notify you right
          away. Your donations will appear here.
        </p>
      </div>
    </div>
  );
}
