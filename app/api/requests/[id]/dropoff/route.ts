import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { promoteNextQueuedRequest } from "@/lib/dispatch";

export async function POST(
  req: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  const session = await requireRole(["RIDER"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;
  const { barcode } = await req.json();

  const request = await prisma.bloodRequest.findUnique({ where: { id } });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!request.assignedRiderId) return NextResponse.json({ error: "No rider assigned" }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.bloodRequest.update({
      where: { id },
      data: {
        dropoffBarcode: barcode,
        dropoffConfirmedAt: new Date(),
        status: "DELIVERED",
        deliveredAt: new Date(),
      },
    });

    // Free the rider
    await tx.rider.update({
      where: { id: request.assignedRiderId! },
      data: { status: "AVAILABLE" },
    });
  });

  // Promote any queued request
  try {
    await promoteNextQueuedRequest();
  } catch (err) {
    console.error("Failed to promote next queued request:", err);
  }

  return NextResponse.json({ success: true });
}
