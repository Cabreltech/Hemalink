import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Clock, Bike, Droplet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/auth-helpers";
import { bloodTypeLabels } from "@/lib/profile";
import { formatFcfa } from "@/lib/pricing";

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await getEffectiveSession();
  const { id } = await params;

  let request: any = null;
  try {
    request = await prisma.bloodRequest.findUnique({
      where: { id },
      include: {
        hospital: true,
        assignedRider: { include: { bike: true } },
        assignedDonor: true,
        sourceHospital: true,
      },
    });
  } catch (err) {
    console.warn("DB offline or error fetching request:", err);
  }

  if (!request) {
    if (id.startsWith("demo-") || id.startsWith("req-") || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
      request = {
        id,
        requestCode: "REQ-2026-YDE-001",
        bloodType: "O_POSITIVE",
        unitsNeeded: 3,
        urgency: "CRITICAL",
        status: "IN_TRANSIT",
        notes: "Emergency maternity delivery request",
        createdAt: new Date(),
        hospital: {
          name: "Centre Pasteur Yaoundé",
          phone: "+237 222 23 10 15",
          address: "Rue Henri Dunant",
          city: "Yaoundé",
        },
        sourceHospital: {
          name: "Hôpital Général de Yaoundé",
          phone: "+237 222 20 28 01",
          address: "Ngousso",
          city: "Yaoundé",
        },
        assignedRider: {
          fullName: "Jean-Paul Bakary",
          phone: "+237 677 123 456",
          bike: {
            code: "HL-BIKE-001",
            model: "Yamaha AG200",
            coldBoxId: "CBX-014",
          },
        },
        assignedDonor: null,
      };
    } else {
      notFound();
    }
  }

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700",
    MATCHED_DONOR: "bg-blue-50 text-blue-700",
    MATCHED_TRANSFER: "bg-blue-50 text-blue-700",
    DISPATCHED: "bg-purple-50 text-purple-700",
    IN_TRANSIT: "bg-purple-50 text-purple-700",
    DELIVERED: "bg-green-50 text-green-700",
    CANCELLED: "bg-gray-50 text-gray-700",
    FAILED: "bg-red-50 text-red-700",
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard/requests" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600">
        <ArrowLeft size={16} /> Back to requests
      </Link>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{request.requestCode}</h1>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[request.status]}`}>
              {request.status.replace(/_/g, " ")}
            </span>
          </div>
          <p className="text-gray-500">
            {bloodTypeLabels[request.bloodType]} · {request.unitsNeeded} unit{request.unitsNeeded > 1 && "s"} · {request.urgency}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Details</h2>
        <dl className="grid gap-4 md:grid-cols-2">
          <Detail label="Requesting hospital" value={request.hospital.name} />
          {request.sourceHospital && (
            <Detail label="Source hospital" value={request.sourceHospital.name} />
          )}
          {request.assignedRider && (
            <Detail label="Assigned rider" value={request.assignedRider.fullName} />
          )}
          {request.assignedRider?.bike && (
            <Detail label="Bike / cold box" value={`${request.assignedRider.bike.code} · ${request.assignedRider.bike.coldBoxId}`} />
          )}
          {request.distanceKm != null && (
            <Detail label="Distance" value={`${request.distanceKm.toFixed(1)} km`} />
          )}
          {request.totalFcfa != null && (
            <Detail label="Total bill" value={formatFcfa(request.totalFcfa)} />
          )}
          <Detail label="Created" value={new Date(request.createdAt).toLocaleString()} />
        </dl>
      </div>

      {request.assignedDonor && (
        <div className="mb-6 rounded-3xl border border-blue-100 bg-blue-50/30 p-6">
          <h2 className="mb-2 text-sm font-semibold text-blue-900">Donor matched</h2>
          <p className="text-sm text-blue-800">
            Blood type {bloodTypeLabels[request.assignedDonor.bloodType]} · {request.assignedDonor.city} ·{" "}
            <span className="text-xs">Contact is managed by Hemalink</span>
          </p>
        </div>
      )}

      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Ride cost breakdown</h2>
        {request.totalFcfa == null ? (
          <p className="text-sm text-gray-500">Cost will appear once a route is set.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between text-gray-600">
              <span>Transport ({request.distanceKm?.toFixed(1)} km × 600 FCFA)</span>
              <span className="font-medium">{formatFcfa(request.transportCostFcfa!)}</span>
            </li>
            <li className="flex justify-between text-gray-600">
              <span>Base execution fee</span>
              <span className="font-medium">{formatFcfa(request.baseFeeFcfa!)}</span>
            </li>
            <li className="mt-2 flex justify-between border-t border-gray-100 pt-3 text-base">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="font-bold text-red-600">{formatFcfa(request.totalFcfa)}</span>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-800">{value}</dd>
    </div>
  );
}
