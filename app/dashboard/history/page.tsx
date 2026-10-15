import React from "react";
import { History } from "lucide-react";

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">History</h1>
        <p className="mt-2 text-gray-500">Your past activity will show up here.</p>
      </div>
      <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-gray-500">
          <History size={28} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Nothing yet</h2>
        <p className="mx-auto mt-2 max-w-md text-gray-500">
          Once you start using Hemalink, your history will appear here.
        </p>
      </div>
    </div>
  );
}
