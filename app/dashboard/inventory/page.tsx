import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bloodTypeLabels } from "@/lib/profile";
import { Droplet, Plus, PackageCheck, AlertCircle } from "lucide-react";

export default async function InventoryPage() {
  const isDevBypass = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
  const session = await auth();

  if (!session && !isDevBypass) redirect("/login");

  let hospitalId: string | null = null;
  const userRole = (session?.user as any)?.role || "HOSPITAL";

  let units: any[] = [];

  try {
    if (session?.user?.id) {
      const hospital = await prisma.hospital.findUnique({
        where: { userId: session.user.id },
      });
      hospitalId = hospital?.id ?? null;
    }

    if (!hospitalId && isDevBypass) {
      const anyHospital = await prisma.hospital.findFirst({
        where: { status: "APPROVED" },
      });
      hospitalId = anyHospital?.id ?? "dev-hosp-id";
    }

    // Fetch in-stock blood units for this hospital
    if (hospitalId) {
      units = await prisma.bloodUnit.findMany({
        where: { hospitalId, status: "IN_STOCK" },
        orderBy: { expiresAt: "asc" },
      });
    }
  } catch (err) {
    // Demo stock fallback
    units = [
      {
        id: "unit-1",
        barcode: "HL-BAG-00129",
        bloodType: "O_POSITIVE",
        volumeMl: 450,
        status: "IN_STOCK",
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 18),
      },
      {
        id: "unit-2",
        barcode: "HL-BAG-00130",
        bloodType: "A_POSITIVE",
        volumeMl: 450,
        status: "IN_STOCK",
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 24),
      },
      {
        id: "unit-3",
        barcode: "HL-BAG-00131",
        bloodType: "B_POSITIVE",
        volumeMl: 450,
        status: "IN_STOCK",
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      },
    ];
  }

  const countsByType = units.reduce<Record<string, number>>((acc, u) => {
    acc[u.bloodType] = (acc[u.bloodType] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Inventory</h1>
          <p className="mt-2 text-gray-500">
            Manage your hospital's on-site blood reserves and log scans.
          </p>
        </div>

        <Link
          href="/dashboard/inventory/scan"
          className="rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
        >
          Scan blood bag
        </Link>
      </div>

      {/* Stock Summary Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {Object.entries(bloodTypeLabels).map(([code, label]) => {
          const count = countsByType[code] || 0;
          return (
            <div
              key={code}
              className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm"
            >
              <div className="text-xs font-semibold text-gray-400">{label}</div>
              <div className="mt-2 text-2xl font-bold text-gray-900">{count}</div>
              <div className="text-[11px] text-gray-400">units</div>
            </div>
          );
        })}
      </div>

      {/* Units Table / List */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          In-Stock Units ({units.length})
        </h2>

        {units.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <Droplet size={22} />
            </div>
            <div className="text-sm font-medium text-gray-800">No blood bags in stock</div>
            <p className="mx-auto mt-1 max-w-sm text-xs text-gray-400">
              Scan received units to register them into your inventory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="py-3 px-4">Barcode</th>
                  <th className="py-3 px-4">Blood Type</th>
                  <th className="py-3 px-4">Logged At</th>
                  <th className="py-3 px-4">Expires</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-gray-700">
                {units.map((u) => {
                  const daysLeft = Math.ceil(
                    (new Date(u.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                  );
                  const isExpiringSoon = daysLeft <= 7;

                  return (
                    <tr key={u.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-4 font-mono font-medium text-gray-900">
                        {u.barcode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-red-600">
                        {bloodTypeLabels[u.bloodType] || u.bloodType}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {new Date(u.scannedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span
                          className={
                            isExpiringSoon
                              ? "font-semibold text-amber-600"
                              : "text-gray-500"
                          }
                        >
                          {new Date(u.expiresAt).toLocaleDateString()} ({daysLeft}d)
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                          In Stock
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
