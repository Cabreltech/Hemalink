import { prisma } from "./prisma";
import { haversineDistance } from "./geo";
import { compatibleDonorTypes } from "./blood";
import { DEFAULT_DONOR_RADIUS_KM, DEFAULT_RIDER_RADIUS_KM } from "./constants";

export interface MatchedDonor {
  id: string;
  userId: string;
  fullName: string;
  bloodType: string;
  city: string;
  phone: string;
  distanceKm: number;
}

export interface MatchedRider {
  id: string;
  userId: string;
  fullName: string;
  employeeId: string;
  phone: string;
  bikeCode: string | null;
  distanceKm: number;
}

/**
 * Find all verified, available donors compatible with `recipientType`
 * within `radiusKm` of the given coordinates, sorted by distance ascending.
 */
export async function findClosestDonors(
  pickup: { latitude: number; longitude: number },
  recipientType: string,
  radiusKm: number = DEFAULT_DONOR_RADIUS_KM
): Promise<MatchedDonor[]> {
  const compatibleTypes = compatibleDonorTypes(recipientType);

  const donors = await prisma.donor.findMany({
    where: {
      bloodType: { in: compatibleTypes as any },
      status: "APPROVED",
      available: true,
      latitude: { not: null },
      longitude: { not: null },
    },
    select: {
      id: true,
      userId: true,
      fullName: true,
      bloodType: true,
      city: true,
      phone: true,
      latitude: true,
      longitude: true,
    },
  });

  const withDistance: MatchedDonor[] = donors
    .map((d) => ({
      id: d.id,
      userId: d.userId,
      fullName: d.fullName,
      bloodType: d.bloodType,
      city: d.city,
      phone: d.phone,
      distanceKm: haversineDistance(pickup, {
        latitude: d.latitude!,
        longitude: d.longitude!,
      }),
    }))
    .filter((d) => d.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return withDistance;
}

/**
 * Find all active internal staff riders within `radiusKm` of the pickup,
 * sorted by distance ascending based on their latest recorded location.
 */
export async function findClosestRiders(
  pickup: { latitude: number; longitude: number },
  radiusKm: number = DEFAULT_RIDER_RADIUS_KM
): Promise<MatchedRider[]> {
  const riders = await prisma.rider.findMany({
    where: {
      active: true,
    },
    include: {
      bike: true,
      locations: {
        orderBy: { recordedAt: "desc" },
        take: 1,
      },
    },
  });

  const withDistance: MatchedRider[] = riders
    .filter((r) => r.locations.length > 0)
    .map((r) => {
      const loc = r.locations[0];
      return {
        id: r.id,
        userId: r.userId,
        fullName: r.fullName,
        employeeId: r.employeeId,
        phone: r.phone,
        bikeCode: r.bike?.code || null,
        distanceKm: haversineDistance(pickup, {
          latitude: loc.latitude,
          longitude: loc.longitude,
        }),
      };
    })
    .filter((r) => r.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return withDistance;
}
