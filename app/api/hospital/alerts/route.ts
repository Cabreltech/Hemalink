import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";

// GET: fetch active alerts for the current hospital
export async function GET() {
  const session = await requireRole(["HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const hospital = await prisma.hospital.findUnique({
    where: { userId: session.userId },
  });
  if (!hospital) return NextResponse.json({ alerts: [] });

  const alerts = await prisma.bloodRequest.findMany({
    where: {
      sourceHospitalId: hospital.id,
      status: "MATCHED_TRANSFER",
      alertAcknowledgedAt: null,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ alerts });
}

// POST: acknowledge an alert (staff accepts the transfer)
export async function POST(req: Request) {
  const session = await requireRole(["HOSPITAL"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId } = await req.json();

  const updated = await prisma.bloodRequest.update({
    where: { id: requestId },
    data: {
      alertAcknowledgedBy: session.userId,
      alertAcknowledgedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true, request: updated });
}
