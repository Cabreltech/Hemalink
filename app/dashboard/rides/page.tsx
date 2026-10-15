import Link from "next/link";
import { redirect } from "next/navigation";
import { Bike, MapPin, ArrowRight, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/auth-helpers";
import { bloodTypeLabels } from "@/lib/profile";

export default async function RidesPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  let rider: any = null;
  let requests: any[] = [];

  try {
    rider = await prisma.rider.findUnique({
      where: { userId: session.userId },
      include: { bike: true },
    });

    if (rider) {
      requests = await prisma.bloodRequest.findMany({
        where: { assignedRiderId: rider.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      });
    }
  } catch (err) {
    // Demo rider fallback
    rider = {
      id: "demo-rider-1",
      fullName: "Jean-Paul Bakary",
      bike: { code: "HL-BIKE-001" },
    };
    requests = [
      {
        id: "demo-req-1",
        requestCode: "HL-261015-001",
        bloodType: "O_POSITIVE",
        unitsNeeded: 2,
        status: "DISPATCHED",
        distanceKm: 4.2,
      },
    ];
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Rides</h1>
        <p className="mt-2 text-gray-500">
          Your assigned deliveries. {rider.bike?.code && `Bike: ${rider.bike.code}`}
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <Bike size={32} className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No rides assigned yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Link
              key={r.id}
              href={`/dashboard/route?requestId=${r.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <Bike size={20} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-gray-900">{r.requestCode}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">{r.status.replace(/_/g, " ")}</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {bloodTypeLabels[r.bloodType]} · {r.unitsNeeded} unit ·{" "}
                  {r.distanceKm?.toFixed(1)} km
                </div>
              </div>
              <ArrowRight size={18} className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-red-500" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
