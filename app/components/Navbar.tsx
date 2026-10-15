"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Droplet } from "lucide-react";
import RoleModal from "./RoleModal";

export default function Navbar() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <nav className="fixed top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md">
              <Droplet size={18} fill="currentColor" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Hemalink</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#problem" className="text-sm font-medium text-gray-600 transition hover:text-red-600">
              The Problem
            </a>
            <a href="#solution" className="text-sm font-medium text-gray-600 transition hover:text-red-600">
              Our Solution
            </a>
            <a href="#impact" className="text-sm font-medium text-gray-600 transition hover:text-red-600">
              Impact
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition hover:text-red-600 md:block"
            >
              Log In
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition hover:shadow-lg hover:brightness-110 active:scale-95"
            >
              Create Account
            </button>
          </div>
        </div>
      </nav>
      <RoleModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
