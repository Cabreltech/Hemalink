import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { generateRequestCode } from "@/lib/requestCode";
import { compatibleDonorTypes } from "@/lib/blood";
import { haversineDistance, estimatedRoadDistance } from "@/lib/geo";
import { PRICING, DONOR_MATCH_RADIUS_KM } from "@/lib/constants";
import { attemptDispatch } from "@/lib/dispatch";

export async function POST(req: Request) {
  const session = await requireRole(["HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { bloodType, unitsNeeded, urgency, notes } = await req.json();

  if (!bloodType || !urgency) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Resolve hospital
  let hospital: any = null;
  const userRole = session.user?.role || session.role;
  if (userRole === "HOSPITAL") {
    hospital = await prisma.hospital.findUnique({ where: { userId: session.userId } });
  } else {
    hospital = await prisma.hospital.findFirst({ where: { status: "APPROVED" } });
  }
  if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });

  const requestCode = generateRequestCode();

  // Create the request in PENDING state first
  const request = await prisma.bloodRequest.create({
    data: {
      requestCode,
      hospitalId: hospital.id,
      bloodType,
      unitsNeeded: unitsNeeded ?? 1,
      urgency,
      notes,
      status: "PENDING",
      dropoffLatitude: hospital.latitude,
      dropoffLongitude: hospital.longitude,
    },
  });

  // --- Matching logic ---
  const pickup = {
    latitude: hospital.latitude ?? 0,
    longitude: hospital.longitude ?? 0,
  };

  // 1. Check own inventory for compatible units
  const compatibleTypes = compatibleDonorTypes(bloodType);
  const ownStock = await prisma.bloodUnit.findFirst({
    where: {
      hospitalId: hospital.id,
      bloodType: { in: compatibleTypes as any },
      status: "IN_STOCK",
      expiresAt: { gt: new Date() },
    },
  });

  if (ownStock) {
    await prisma.bloodRequest.update({
      where: { id: request.id },
      data: {
        status: "MATCHED_TRANSFER",
        transportMode: "RIDER_HOSPITAL_TRANSFER",
        sourceHospitalId: hospital.id,
      },
    });
    return NextResponse.json({ success: true, requestId: request.id, match: "OWN_STOCK" });
  }

  // 2. Check compatible donors nearby
  const donors = await prisma.donor.findMany({
    where: {
      bloodType: { in: compatibleTypes as any },
      status: "APPROVED",
      available: true,
      latitude: { not: null },
      longitude: { not: null },
    },
  });

  const nearbyDonors = donors
    .map((d) => ({
      donor: d,
      distanceKm: haversineDistance(pickup, {
        latitude: d.latitude!,
        longitude: d.longitude!,
      }),
    }))
    .filter((d) => d.distanceKm <= DONOR_MATCH_RADIUS_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  if (nearbyDonors.length > 0) {
    const top = nearbyDonors[0].donor;
    const pickupCoords = { latitude: top.latitude!, longitude: top.longitude! };
    const roadKm = estimatedRoadDistance(pickupCoords, pickup);
    const transportCost = Math.round(roadKm * PRICING.RATE_PER_KM);

    await prisma.bloodRequest.update({
      where: { id: request.id },
      data: {
        status: "MATCHED_DONOR",
        transportMode: "RIDER_DONOR_PICKUP",
        assignedDonorId: top.id,
        pickupLatitude: top.latitude,
        pickupLongitude: top.longitude,
        distanceKm: Math.round(roadKm * 100) / 100,
        transportCostFcfa: transportCost,
        baseFeeFcfa: PRICING.BASE_EXECUTION_FEE,
        totalFcfa: transportCost + PRICING.BASE_EXECUTION_FEE,
      },
    });

    await attemptDispatch(request.id);
    return NextResponse.json({ success: true, requestId: request.id, match: "DONOR" });
  }

  // 3. Check other hospitals' inventory
  const otherHospitals = await prisma.hospital.findMany({
    where: {
      id: { not: hospital.id },
      status: "APPROVED",
    },
  });

  for (const h of otherHospitals) {
    const stock = await prisma.bloodUnit.findFirst({
      where: {
        hospitalId: h.id,
        bloodType: { in: compatibleTypes as any },
        status: "IN_STOCK",
        expiresAt: { gt: new Date() },
      },
    });
    if (stock && h.latitude && h.longitude) {
      const roadKm = estimatedRoadDistance(
        { latitude: h.latitude, longitude: h.longitude },
        pickup
      );
      const transportCost = Math.round(roadKm * PRICING.RATE_PER_KM);

      await prisma.bloodRequest.update({
        where: { id: request.id },
        data: {
          status: "MATCHED_TRANSFER",
          transportMode: "RIDER_HOSPITAL_TRANSFER",
          sourceHospitalId: h.id,
          pickupLatitude: h.latitude,
          pickupLongitude: h.longitude,
          distanceKm: Math.round(roadKm * 100) / 100,
          transportCostFcfa: transportCost,
          baseFeeFcfa: PRICING.BASE_EXECUTION_FEE,
          totalFcfa: transportCost + PRICING.BASE_EXECUTION_FEE,
        },
      });

      await attemptDispatch(request.id);
      return NextResponse.json({ success: true, requestId: request.id, match: "HOSPITAL" });
    }
  }

  // 4. No match found — leave PENDING, admin will be alerted (Phase 10)
  return NextResponse.json({
    success: true,
    requestId: request.id,
    match: "NONE",
    message: "No match found. Request is pending admin review.",
  });
}
