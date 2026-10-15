import React from "react";
import Link from "next/link";
import { Building2, Heart, ArrowRight, MapPin, Phone } from "lucide-react";

export interface ApplicantCardProps {
  applicant: any;
}

const kindMeta = {
  HOSPITAL: { icon: Building2, label: "Hospital", color: "bg-red-50 text-red-600" },
  DONOR: { icon: Heart, label: "Donor", color: "bg-rose-50 text-rose-600" },
} as const;

export default function ApplicantCard({ applicant }: ApplicantCardProps) {
  const kind = applicant._kind as keyof typeof kindMeta;
  const meta = kindMeta[kind] || kindMeta.HOSPITAL;
  const Icon = meta.icon;

  const displayName =
    kind === "HOSPITAL" ? applicant.name : applicant.fullName;

  return (
    <Link
      href={`/admin/review/${kind.toLowerCase()}/${applicant.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md"
    >
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${meta.color}`}>
        <Icon size={20} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold text-gray-900">{displayName}</h3>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${meta.color}`}>
            {meta.label}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {applicant.city}
          </span>
          <span className="flex items-center gap-1">
            <Phone size={12} /> {applicant.phone}
          </span>
          <span>
            {applicant.user?.documents?.length || 0} doc
            {(applicant.user?.documents?.length || 0) !== 1 && "s"}
          </span>
        </div>
      </div>

      <ArrowRight
        size={18}
        className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-red-500"
      />
    </Link>
  );
}
