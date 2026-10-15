import Link from "next/link";
import { redirect } from "next/navigation";
import { Droplet, PlusCircle, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/auth-helpers";
import { bloodTypeLabels } from "@/lib/profile";
import { formatFcfa } from "@/lib/pricing";

export default async function RequestsPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  let hospital: any = null;
  let requests: any[] = [];

  try {
    hospital = await prisma.hospital.findUnique({
      where: { userId: session.userId },
    });

    if (!hospital && process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
      hospital = await prisma.hospital.findFirst({
        where: { status: "APPROVED" },
      });
    }

    if (hospital) {
      requests = await prisma.bloodRequest.findMany({
        where: { hospitalId: hospital.id },
        orderBy: { createdAt: "desc" },
      });
    }
  } catch (err) {
    // Demo fallback when db is offline
    hospital = {
      id: "demo-hosp-id",
      name: "General Hospital Douala",
    };
    requests = [
      {
        id: "demo-req-1",
        requestCode: "HL-261015-001",
        bloodType: "O_POSITIVE",
        unitsNeeded: 2,
        urgency: "CRITICAL",
        status: "DISPATCHED",
        totalFcfa: 4100,
        createdAt: new Date(),
      },
      {
        id: "demo-req-2",
        requestCode: "HL-261015-002",
        bloodType: "A_POSITIVE",
        unitsNeeded: 1,
        urgency: "MODERATE",
        status: "MATCHED_TRANSFER",
        totalFcfa: 2900,
        createdAt: new Date(),
      },
    ];
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blood Requests</h1>
          <p className="mt-2 text-gray-500">All your hospital's blood requests.</p>
        </div>
        <Link
          href="/dashboard/requests/new"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 font-semibold text-white shadow-md transition hover:brightness-110"
        >
          <PlusCircle size={18} /> New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Droplet size={28} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">No requests yet</h2>
          <p className="mt-2 text-gray-500">Submit your first request to see it here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Link
              key={r.id}
              href={`/dashboard/requests/${r.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Droplet size={20} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-gray-900">{r.requestCode}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">{r.status.replace(/_/g, " ")}</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {bloodTypeLabels[r.bloodType] || r.bloodType} · {r.unitsNeeded} unit{r.unitsNeeded > 1 && "s"} · {r.urgency}
                  {r.totalFcfa != null && ` · ${formatFcfa(r.totalFcfa)}`}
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
