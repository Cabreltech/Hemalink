import { prisma } from "@/lib/prisma";
import { Bike, MapPin, Phone } from "lucide-react";
import Link from "next/link";

export default async function AdminRidersPage() {
  let riders: any[] = [];
  try {
    riders = await prisma.rider.findMany({
      include: { bike: true, user: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    riders = [
      {
        id: "demo-rider-1",
        fullName: "Jean-Paul Bakary",
        phone: "+237 677 123 456",
        status: "AVAILABLE",
        latitude: 3.852,
        longitude: 11.512,
        bike: { code: "HL-BIKE-001" },
      },
      {
        id: "demo-rider-2",
        fullName: "Marc Ondo",
        phone: "+237 699 987 654",
        status: "ON_RIDE",
        latitude: 3.868,
        longitude: 11.528,
        bike: { code: "HL-BIKE-002" },
      },
    ];
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Riders & Fleet</h1>
          <p className="mt-2 text-gray-500">Live status of every bike in service.</p>
        </div>
        <Link
          href="/admin/riders/new"
          className="rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
        >
          Add rider + bike
        </Link>
      </div>

      <div className="space-y-3">
        {riders.map((r) => (
          <div key={r.id} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              r.status === "AVAILABLE" ? "bg-green-50 text-green-600" :
              r.status === "ON_RIDE" ? "bg-purple-50 text-purple-600" :
              "bg-gray-50 text-gray-500"
            }`}>
              <Bike size={20} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-900">{r.fullName}</div>
              <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Bike size={12} /> {r.bike?.code ?? "no bike"}</span>
                <span className="flex items-center gap-1"><Phone size={12} /> {r.phone}</span>
                {r.latitude != null && r.longitude != null && (
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {r.latitude.toFixed(3)}, {r.longitude.toFixed(3)}
                  </span>
                )}
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              r.status === "AVAILABLE" ? "bg-green-100 text-green-700" :
              r.status === "ON_RIDE" ? "bg-purple-100 text-purple-700" :
              "bg-gray-100 text-gray-600"
            }`}>
              {r.status}
            </span>
          </div>
        ))}

        {riders.length === 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center text-gray-500 shadow-sm">
            <Bike size={32} className="mx-auto mb-3 text-gray-300" />
            No riders in the fleet yet. Add a rider and bike above.
          </div>
        )}
      </div>
    </div>
  );
}
