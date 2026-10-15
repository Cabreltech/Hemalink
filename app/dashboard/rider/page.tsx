import React from "react";
import { redirect } from "next/navigation";
import { getEffectiveSession } from "@/lib/auth-helpers";
import Link from "next/link";
import { Bike, MapPin, Clock, ArrowRight } from "lucide-react";

export default async function RiderDashboardPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md">
            <Bike size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rider Dispatch Console</h1>
            <p className="mt-1 text-sm text-gray-500">
              Active fleet deliveries, routes, and emergency blood transport.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/rides"
            className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/50 p-5 transition hover:border-red-200 hover:bg-red-50/30"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                <Bike size={18} />
              </div>
              <div>
                <div className="font-semibold text-gray-900">My Deliveries</div>
                <div className="text-xs text-gray-500">View assigned requests</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-gray-400 group-hover:text-red-500" />
          </Link>

          <Link
            href="/dashboard/route"
            className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/50 p-5 transition hover:border-red-200 hover:bg-red-50/30"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                <MapPin size={18} />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Active Navigation</div>
                <div className="text-xs text-gray-500">Live GPS tracking & SAS barcode scan</div>
              </div>
            </div>
            <ArrowRight size={16} className="text-gray-400 group-hover:text-red-500" />
          </Link>
        </div>
      </div>
    </div>
  );
}
