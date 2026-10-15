import { PRICING } from "./constants";
import { estimatedRoadDistance, LatLng } from "./geo";

export interface CostBreakdown {
  distanceKm: number;
  ratePerKm: number;
  transportCostFcfa: number;
  baseExecutionFeeFcfa: number;
  totalFcfa: number; // 100% Hemalink revenue
}

export function calculateRideCost(pickup: LatLng, dropoff: LatLng): CostBreakdown {
  const distanceKm = estimatedRoadDistance(pickup, dropoff);
  const transportCostFcfa = Math.round(distanceKm * PRICING.RATE_PER_KM);
  const baseExecutionFeeFcfa = PRICING.BASE_EXECUTION_FEE;
  const totalFcfa = transportCostFcfa + baseExecutionFeeFcfa;

  return {
    distanceKm: Math.round(distanceKm * 100) / 100,
    ratePerKm: PRICING.RATE_PER_KM,
    transportCostFcfa,
    baseExecutionFeeFcfa,
    totalFcfa,
  };
}

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString("fr-FR")} FCFA`;
}

export const PRICING_RATES = {
  RATE_PER_KM_FCFA: PRICING.RATE_PER_KM,
  BASE_EXECUTION_FEE_FCFA: PRICING.BASE_EXECUTION_FEE,
} as const;

export function generateTransactionRef(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TXN-${y}${m}${d}-${rand}`;
}

export function generateInvoiceRef(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${y}${m}-${rand}`;
}
