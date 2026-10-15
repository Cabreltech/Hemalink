"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Droplet,
  LayoutDashboard,
  User,
  History,
  Heart,
  Building2,
  LogOut,
  Bike,
  Package,
  MapPin,
  Clock,
  ClipboardList,
  CreditCard,
} from "lucide-react";

interface Props {
  role: "HOSPITAL" | "DONOR" | "RIDER" | "STAFF";
  displayName: string;
  email: string;
}

const navByRole = {
  HOSPITAL: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/requests", label: "Blood Requests", icon: Droplet },
    { href: "/dashboard/inventory", label: "Inventory", icon: Package },
    { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
    { href: "/dashboard/history", label: "History", icon: History },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  DONOR: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/requests", label: "Requests", icon: Heart },
    { href: "/dashboard/history", label: "Donation History", icon: History },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  RIDER: [
    { href: "/dashboard", label: "Today", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/rides", label: "My Rides", icon: Bike },
    { href: "/dashboard/route", label: "Active Route", icon: MapPin },
    { href: "/dashboard/shifts", label: "Shifts", icon: Clock },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  STAFF: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/riders", label: "Riders", icon: Bike },
    { href: "/dashboard/hospitals", label: "Hospitals", icon: Building2 },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
} as const;

const roleMeta = {
  HOSPITAL: { icon: Building2, label: "Hospital" },
  DONOR: { icon: Heart, label: "Donor" },
  RIDER: { icon: Bike, label: "Rider" },
  STAFF: { icon: ClipboardList, label: "Staff" },
} as const;

export default function DashboardSidebar({ role, displayName, email }: Props) {
  const pathname = usePathname();
  const items = navByRole[role] || navByRole.HOSPITAL;
  const meta = roleMeta[role] || roleMeta.HOSPITAL;
  const RoleIcon = meta.icon;

  return (
    <aside className="fixed left-0 top-0 z-30 h-screen w-64 border-r border-gray-200 bg-white p-6">
      <Link href="/dashboard" className="mb-8 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md">
          <Droplet size={18} fill="currentColor" />
        </div>
        <span className="text-lg font-bold text-gray-900">Hemalink</span>
      </Link>

      <div className="mb-6 rounded-2xl border border-gray-100 bg-gradient-to-br from-rose-50 to-white p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-sm">
            <RoleIcon size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-gray-900">
              {displayName}
            </div>
            <div className="text-xs text-gray-500">{meta.label}</div>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {items.map((item) => {
          const isExact = "exact" in item && (item as any).exact;
          const active = isExact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-red-600"
        >
          <LogOut size={16} />
          Sign out
        </button>
        <div className="mt-2 truncate text-center text-xs text-gray-400">
          {email}
        </div>
      </div>
    </aside>
  );
}
