import { PaymentMethod } from "@prisma/client";

/**
 * Simulated payment provider.
 *
 * Behaves like a mobile money request:
 * - Returns a "pending" state with a reference.
 * - After ~3 seconds, marks it as SUCCESS (95% of the time) or FAILED (5%).
 *
 * In production, replace with real MTN MoMo / Orange Money API calls.
 */
export interface SimulateResult {
  success: boolean;
  reference: string;
  message: string;
}

export async function simulatePayment(
  method: PaymentMethod,
  amountFcfa: number,
  phoneNumber: string
): Promise<SimulateResult> {
  // Basic validation
  if (!phoneNumber || phoneNumber.length < 9) {
    return {
      success: false,
      reference: "",
      message: "Invalid phone number format.",
    };
  }

  if (amountFcfa <= 0) {
    return {
      success: false,
      reference: "",
      message: "Amount must be greater than zero.",
    };
  }

  // Simulate processing delay
  await new Promise((r) => setTimeout(r, 1500));

  // 95% success rate
  const roll = Math.random();
  if (roll > 0.95) {
    return {
      success: false,
      reference: "",
      message: `${method === "MTN_MOMO" ? "MTN" : "Orange"} Money: transaction declined.`,
    };
  }

  const reference = `SIM-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  return {
    success: true,
    reference,
    message: `Payment of ${amountFcfa.toLocaleString("fr-FR")} FCFA confirmed via ${method === "MTN_MOMO" ? "MTN" : "Orange"} Money.`,
  };
}
