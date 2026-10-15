export * from "@/lib/constants";
export * from "@/lib/pricing";

import { PRICING } from "@/lib/constants";

export const PRICING_RATES = {
  RATE_PER_KM_FCFA: PRICING.RATE_PER_KM,
  BASE_EXECUTION_FEE_FCFA: PRICING.BASE_EXECUTION_FEE,
} as const;

export function calculateRideEarnings(distanceKm: number) {
  const totalCost = Math.round(distanceKm * PRICING.RATE_PER_KM) + PRICING.BASE_EXECUTION_FEE;

  return {
    distanceKm,
    totalCostFCFA: totalCost,
  };
}
