export const RiderStatusLabels = {
  OFFLINE: "Off duty",
  AVAILABLE: "Available",
  ON_RIDE: "On a ride",
} as const;

export const HEARTBEAT_INTERVAL_MS = 15000; // 15 seconds
export const LOCATION_STALE_MS = 60000; // 60 seconds
