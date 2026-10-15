import React from "react";
import Link from "next/link";
import { Droplet, ArrowLeft } from "lucide-react";

export interface SignupLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function SignupLayout({ title, subtitle, children }: SignupLayoutProps) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-white py-12 px-4">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-red-600"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="mb-8 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md">
            <Droplet size={18} fill="currentColor" />
          </div>
          <span className="text-xl font-bold text-gray-900">Hemalink</span>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">{title}</h1>
          <p className="mt-2 text-gray-600">{subtitle}</p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}
