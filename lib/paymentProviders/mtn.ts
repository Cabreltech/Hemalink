/**
 * MTN Mobile Money provider — STUB.
 *
 * To activate:
 * 1. Apply for MTN MoMo API access: https://momodeveloper.mtn.com
 * 2. Get your Subscription Key, User ID, and API Key.
 * 3. Add to .env: MTN_MOMO_SUBSCRIPTION_KEY, MTN_MOMO_USER_ID, MTN_MOMO_API_KEY, MTN_MOMO_ENV
 * 4. Replace this stub body with real API calls.
 */
export async function chargeMtnMomo(amountFcfa: number, phoneNumber: string) {
  throw new Error("MTN MoMo provider not yet configured. Set MTN_MOMO_API_KEY and enable.");
}
