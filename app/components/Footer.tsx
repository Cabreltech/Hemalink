import React from "react";
import Link from "next/link";
import { Droplet } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row text-center md:text-left">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-sm">
            <Droplet size={15} fill="currentColor" />
          </div>
          <span className="font-bold text-gray-900">Hemalink</span>
        </Link>
        <p className="text-sm text-gray-500">
          Connecting heroes, one drop at a time.
        </p>
        <p className="text-sm text-gray-400">
          © {new Date().getFullYear()} Hemalink. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
