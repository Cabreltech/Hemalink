"use client";

import React from "react";
import { Bell, Search } from "lucide-react";

export interface DashboardTopBarProps {
  role?: string;
  displayName: string;
  email?: string;
}

export default function DashboardTopBar({ displayName }: DashboardTopBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-8 py-4">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            placeholder="Search..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none transition focus:border-red-300 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>
          <div className="hidden text-right md:block">
            <div className="text-sm font-medium text-gray-900">
              {displayName}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
