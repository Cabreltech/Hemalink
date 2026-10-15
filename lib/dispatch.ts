import { prisma } from "./prisma";
import { haversineDistance } from "./geo";

/**
 * Attempt to dispatch a request to an available rider.
 *
 * Rules:
 * - If a rider is AVAILABLE → assign them, set request to DISPATCHED.
 * - If all riders are ON_RIDE or OFFLINE → queue the request (queuedAt, queueReason).
 * - If no riders exist at all → queue with reason "no_riders".
 *
 * Returns the updated request.
 */
export async function attemptDispatch(requestId: string) {
  const request = await prisma.bloodRequest.findUnique({
    where: { id: requestId },
  });
  if (!request) throw new Error("Request not found");

  // Only dispatch if we have pickup coords
  if (request.pickupLatitude == null || request.pickupLongitude == null) {
    return prisma.bloodRequest.update({
      where: { id: request.id },
      data: {
        status: "PENDING",
        queuedAt: new Date(),
        queueReason: "no_pickup_location",
      },
    });
  }

  // Find AVAILABLE riders
  const availableRiders = await prisma.rider.findMany({
    where: {
      status: "AVAILABLE",
      active: true,
    },
    include: { bike: true },
  });

  if (availableRiders.length === 0) {
    // Check if any riders exist at all
    const anyRider = await prisma.rider.findFirst({ where: { active: true } });

    return prisma.bloodRequest.update({
      where: { id: request.id },
      data: {
        queuedAt: new Date(),
        queueReason: anyRider ? "all_riders_busy" : "no_riders",
      },
    });
  }

  // Pick the closest available rider
  const sorted = availableRiders
    .filter((r) => r.latitude != null && r.longitude != null)
    .map((r) => ({
      rider: r,
      distanceKm: haversineDistance(
        { latitude: request.pickupLatitude!, longitude: request.pickupLongitude! },
        { latitude: r.latitude!, longitude: r.longitude! }
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const chosen = sorted[0]?.rider ?? availableRiders[0];

  // Assign
  const updated = await prisma.$transaction(async (tx) => {
    await tx.rider.update({
      where: { id: chosen.id },
      data: { status: "ON_RIDE" },
    });

    return tx.bloodRequest.update({
      where: { id: request.id },
      data: {
        assignedRiderId: chosen.id,
        status: "DISPATCHED",
        dispatchedAt: new Date(),
        queuedAt: null,
        queueReason: null,
      },
    });
  });

  return updated;
}

/**
 * After a ride completes, promote the oldest queued request and dispatch it.
 */
export async function promoteNextQueuedRequest() {
  const next = await prisma.bloodRequest.findFirst({
    where: {
      status: "PENDING",
      queuedAt: { not: null },
      queueReason: { in: ["all_riders_busy", "no_riders"] },
    },
    orderBy: { queuedAt: "asc" },
  });

  if (!next) return null;

  return attemptDispatch(next.id);
}
