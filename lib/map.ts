export const MAP_DEFAULTS = {
  center: { lat: 3.848, lng: 11.502 }, // Yaoundé
  zoom: 12,
  style: "mapbox://styles/mapbox/streets-v12",
} as const;

export const MARKER_COLORS = {
  hospital: "#dc2626",       // red-600
  hospitalSource: "#f59e0b", // amber-500 (a hospital providing stock)
  donor: "#ec4899",          // pink-500
  riderAvailable: "#22c55e", // green-500
  riderOnRide: "#8b5cf6",    // purple-500
  riderOffline: "#9ca3af",   // gray-400
  requestPickup: "#3b82f6",  // blue-500
  requestDropoff: "#ef4444", // red-500
} as const;

export const REFRESH_INTERVAL_MS = 7000;
