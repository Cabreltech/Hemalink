import { BLOOD_COMPATIBILITY } from "./constants";

/**
 * Returns the list of donor blood types that can give to a given recipient.
 */
export function compatibleDonorTypes(recipientType: string): string[] {
  return BLOOD_COMPATIBILITY[recipientType] ?? [];
}

/**
 * True if a donor of `donorType` can give to a recipient of `recipientType`.
 */
export function canDonateTo(donorType: string, recipientType: string): boolean {
  return compatibleDonorTypes(recipientType).includes(donorType);
}

/**
 * A quick check: is this donor a universal donor (O-)?
 */
export function isUniversalDonor(type: string): boolean {
  return type === "O_NEGATIVE";
}

/**
 * Is this recipient a universal recipient (AB+)?
 */
export function isUniversalRecipient(type: string): boolean {
  return type === "AB_POSITIVE";
}
