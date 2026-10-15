export const PRICING = {
  RATE_PER_KM: 600,
  BASE_EXECUTION_FEE: 500, // flat fee per ride
} as const;

export const PAYMENT_CONFIG = {
  RATE_PER_KM: 600,
  BASE_EXECUTION_FEE: 500,
  HOSPITAL_MONTHLY_FEE: 40000,
  TRIAL_DAYS: 30,
  SELF_TRANSPORT_FEE: 500,
} as const;

export const PAYMENT_METHODS = [
  { id: "MTN_MOMO", label: "MTN Mobile Money", color: "bg-yellow-500" },
  { id: "ORANGE_MONEY", label: "Orange Money", color: "bg-orange-500" },
  { id: "CASH", label: "Cash", color: "bg-gray-500" },
] as const;

export const SIMULATED_PROVIDER_URL = "/api/payments/simulate";

export const BLOOD_BAG_SHELF_LIFE_DAYS = 42;

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
export const DEV_BYPASS_AUTH = DEMO_MODE; // keep the old name working too

// Backward-compatible alias
export const IS_DEV_BYPASS_AUTH = DEV_BYPASS_AUTH;
export const BASE_EXECUTION_FEE = PRICING.BASE_EXECUTION_FEE;

// Blood compatibility — which donor types can give to which recipient types
export const BLOOD_COMPATIBILITY: Record<string, string[]> = {
  // Key = recipient blood type, Value = compatible donor types
  A_POSITIVE: ["A_POSITIVE", "A_NEGATIVE", "O_POSITIVE", "O_NEGATIVE"],
  A_NEGATIVE: ["A_NEGATIVE", "O_NEGATIVE"],
  B_POSITIVE: ["B_POSITIVE", "B_NEGATIVE", "O_POSITIVE", "O_NEGATIVE"],
  B_NEGATIVE: ["B_NEGATIVE", "O_NEGATIVE"],
  AB_POSITIVE: [
    "A_POSITIVE",
    "A_NEGATIVE",
    "B_POSITIVE",
    "B_NEGATIVE",
    "AB_POSITIVE",
    "AB_NEGATIVE",
    "O_POSITIVE",
    "O_NEGATIVE",
  ],
  AB_NEGATIVE: ["A_NEGATIVE", "B_NEGATIVE", "AB_NEGATIVE", "O_NEGATIVE"],
  O_POSITIVE: ["O_POSITIVE", "O_NEGATIVE"],
  O_NEGATIVE: ["O_NEGATIVE"],
};

// Radius defaults (km)
export const DEFAULT_DONOR_RADIUS_KM = 15;
export const DONOR_MATCH_RADIUS_KM = DEFAULT_DONOR_RADIUS_KM;
export const DEFAULT_RIDER_RADIUS_KM = 20;
export const MAX_DONOR_RADIUS_KM = 50;
export const MAX_RIDER_RADIUS_KM = 100;
