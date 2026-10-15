import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/auth-helpers";

export async function GET() {
  const session = await getEffectiveSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.role;

  try {
    // ── Common: all approved hospitals
    const hospitals = await prisma.hospital.findMany({
      where: { status: "APPROVED", latitude: { not: null }, longitude: { not: null } },
      select: { id: true, name: true, city: true, latitude: true, longitude: true },
    });

    // ── Common: active requests (not yet delivered/cancelled)
    const activeRequests = await prisma.bloodRequest.findMany({
      where: {
        status: { in: ["MATCHED_DONOR", "MATCHED_TRANSFER", "DISPATCHED", "IN_TRANSIT"] },
      },
      include: {
        hospital: { select: { id: true, name: true, latitude: true, longitude: true } },
        sourceHospital: { select: { id: true, name: true, latitude: true, longitude: true } },
        assignedRider: {
          select: {
            id: true,
            fullName: true,
            status: true,
            latitude: true,
            longitude: true,
            bike: { select: { code: true, coldBoxId: true } },
          },
        },
      },
    });

    // ── Riders — full or filtered by role
    let riders: any[] = [];
    if (role === "ADMIN" || role === "STAFF") {
      riders = await prisma.rider.findMany({
        where: { active: true },
        select: {
          id: true,
          fullName: true,
          status: true,
          latitude: true,
          longitude: true,
          lastSeenAt: true,
          bike: { select: { code: true, coldBoxId: true } },
        },
      });
    } else if (role === "HOSPITAL") {
      const hospital = await prisma.hospital.findUnique({
        where: { userId: session.userId },
        select: { id: true },
      });

      const riderIds = hospital
        ? activeRequests
            .filter((r) => r.hospitalId === hospital.id || r.sourceHospitalId === hospital.id)
            .map((r) => r.assignedRiderId)
            .filter((x): x is string => !!x)
        : [];

      riders = await prisma.rider.findMany({
        where: { id: { in: riderIds } },
        select: {
          id: true,
          fullName: true,
          status: true,
          latitude: true,
          longitude: true,
          lastSeenAt: true,
          bike: { select: { code: true, coldBoxId: true } },
        },
      });
    } else if (role === "RIDER") {
      riders = await prisma.rider.findMany({
        where: { userId: session.userId },
        select: {
          id: true,
          fullName: true,
          status: true,
          latitude: true,
          longitude: true,
          lastSeenAt: true,
          bike: { select: { code: true, coldBoxId: true } },
        },
      });
    }

    return NextResponse.json({
      hospitals,
      riders,
      activeRequests,
      refreshedAt: new Date().toISOString(),
    });
  } catch (err) {
    // Demo fallback for previewing maps
    return NextResponse.json({
      hospitals: [
        { id: "hosp-1", name: "Central Hospital Yaoundé", city: "Yaoundé", latitude: 3.865, longitude: 11.518 },
        { id: "hosp-2", name: "General Hospital Douala", city: "Douala", latitude: 4.051, longitude: 9.767 },
      ],
      riders: [
        {
          id: "rider-1",
          fullName: "Jean-Paul Bakary",
          status: "AVAILABLE",
          latitude: 3.855,
          longitude: 11.510,
          lastSeenAt: new Date().toISOString(),
          bike: { code: "HL-BIKE-001", coldBoxId: "CB-01" },
        },
        {
          id: "rider-2",
          fullName: "Marc Ondo",
          status: "ON_RIDE",
          latitude: 3.860,
          longitude: 11.522,
          lastSeenAt: new Date().toISOString(),
          bike: { code: "HL-BIKE-002", coldBoxId: "CB-02" },
        },
      ],
      activeRequests: [
        {
          id: "req-1",
          requestCode: "HL-261015-001",
          status: "IN_TRANSIT",
          hospital: { id: "hosp-1", name: "Central Hospital Yaoundé", latitude: 3.865, longitude: 11.518 },
          sourceHospital: { id: "hosp-2", name: "General Hospital Douala", latitude: 3.850, longitude: 11.500 },
          assignedRider: {
            id: "rider-2",
            fullName: "Marc Ondo",
            status: "ON_RIDE",
            latitude: 3.860,
            longitude: 11.522,
            bike: { code: "HL-BIKE-002", coldBoxId: "CB-02" },
          },
        },
      ],
      refreshedAt: new Date().toISOString(),
    });
  }
}
