import React from "react";
import Link from "next/link";
import { XCircle } from "lucide-react";

export default function RejectedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-red-50 to-white p-6">
      <div className="w-full max-w-lg rounded-3xl border border-red-100 bg-white p-10 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <XCircle size={28} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Your application wasn't approved
        </h1>
        <p className="mt-3 text-gray-500">
          Please check your email for the specific reason. You're welcome to
          reapply with corrected documents.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
