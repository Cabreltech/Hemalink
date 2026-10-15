import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { isValidLatLng } from "@/lib/geo";

export async function POST(req: Request) {
  const session = await requireRole(["RIDER"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { latitude, longitude } = await req.json();
  if (!isValidLatLng(latitude, longitude)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const rider = await prisma.rider.findUnique({ where: { userId: session.userId } });
  if (!rider) return NextResponse.json({ error: "Rider profile not found" }, { status: 404 });

  // Update rider's last known location (persisted)
  await prisma.rider.update({
    where: { id: rider.id },
    data: { latitude, longitude, lastSeenAt: new Date() },
  });

  // Also append to history
  await prisma.riderLocation.create({
    data: { riderId: rider.id, latitude, longitude },
  });

  // If rider is on an active ride, update the request's live coordinates
  const activeRequest = await prisma.bloodRequest.findFirst({
    where: {
      assignedRiderId: rider.id,
      status: { in: ["DISPATCHED", "IN_TRANSIT"] },
    },
  });

  if (activeRequest) {
    await prisma.bloodRequest.update({
      where: { id: activeRequest.id },
      data: {
        currentRiderLat: latitude,
        currentRiderLng: longitude,
        currentRiderAt: new Date(),
      },
    });
  }

  return NextResponse.json({ success: true });
}
