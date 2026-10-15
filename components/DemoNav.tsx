"use client";

import Link from "next/link";
import { DEMO_MODE } from "@/lib/constants";
import { Building2, Heart, Bike, ShieldCheck, Home } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard/hospital", label: "Hospital", icon: Building2 },
  { href: "/dashboard/donor", label: "Donor", icon: Heart },
  { href: "/dashboard/rider", label: "Rider", icon: Bike },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

export default function DemoNav() {
  if (!DEMO_MODE) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-white/95 p-1.5 shadow-2xl backdrop-blur-md">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100 hover:text-red-600"
          >
            <l.icon size={14} />
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
