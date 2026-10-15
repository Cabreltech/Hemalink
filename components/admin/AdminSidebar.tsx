"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Droplet,
  LayoutDashboard,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Bike,
  Users,
  LogOut,
  Wallet,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/revenue", label: "Revenue", icon: Wallet },
  { href: "/admin/map", label: "Live Map", icon: MapPin },
  { href: "/admin/pending", label: "Pending", icon: Clock },
  { href: "/admin/approved", label: "Approved", icon: CheckCircle2 },
  { href: "/admin/rejected", label: "Rejected", icon: XCircle },
  { href: "/admin/riders", label: "Riders & Fleet", icon: Bike },
  { href: "/admin/staff", label: "Staff", icon: Users },
  { href: "/admin/test-match", label: "Test Match", icon: MapPin },
];

export default function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-gray-200 bg-white p-6">
      <Link href="/admin" className="mb-10 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md">
          <Droplet size={18} fill="currentColor" />
        </div>
        <div>
          <div className="font-bold text-gray-900">Hemalink</div>
          <div className="text-xs text-gray-400">Admin Panel</div>
        </div>
      </Link>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const active = item.exact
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
        <div className="mb-3 rounded-xl bg-gray-50 p-3">
          <div className="text-xs text-gray-400">Signed in as</div>
          <div className="truncate text-sm font-medium text-gray-700">{email}</div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-red-600"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
