/**
 * Earth radius in kilometers
 */
const EARTH_RADIUS_KM = 6371;

export interface LatLng {
  latitude: number;
  longitude: number;
}

/**
 * Haversine distance between two coordinates in kilometers.
 * Fast, no external API needed, accurate to ~0.5% for short distances.
 */
export function haversineDistance(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Format a distance in km to a human-readable string.
 */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Approximate "map-aware" distance.
 * For now we use Haversine × 1.25 as a rough road factor.
 * In Phase 8 we'll swap this for a real Mapbox Distance API call.
 */
export function estimatedRoadDistance(a: LatLng, b: LatLng): number {
  return haversineDistance(a, b) * 1.25;
}

/**
 * Validate that a pair of coordinates is plausible.
 */
export function isValidLatLng(lat?: number | null, lng?: number | null): boolean {
  if (lat == null || lng == null) return false;
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false; // null island
  return true;
}
