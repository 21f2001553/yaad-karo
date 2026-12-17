/**
 * "Offer me a chai": voluntary support over UPI. Builds the UPI payment link
 * that Indian payment apps open, and the QR code for scanning from a laptop.
 */
export const UPI_ID = 'tallamvisist@upi';
/** The name the bank shows for this UPI ID. A different name here makes UPI apps flag the payment. */
export const UPI_NAME = 'Tallam  Visist';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/visist-tallam/';

export interface SupportOption {
  id: 'chai' | 'meal' | 'custom';
  amount?: number;
}

export const SUPPORT_OPTIONS: SupportOption[] = [
  { id: 'chai', amount: 49 },
  { id: 'meal', amount: 149 },
  { id: 'custom' },
];

/** Whole rupees from what the person typed, or null if it is not a sensible amount. */
export function parseAmount(input: string): number | null {
  const n = Number(input.replace(/[₹,\s]/g, ''));
  if (!Number.isFinite(n) || n < 1 || n > 100000) return null;
  return Math.round(n);
}

/**
 * A plain UPI link (NPCI "upi://pay") to a personal UPI ID, in the same shape
 * as the QR the bank app makes: only the UPI ID and the bank's name for it.
 * UPI apps decline links that add an amount, currency or note for a personal
 * (non-merchant) ID "for security reasons", so the person types the amount.
 */
export function upiLink(): string {
  return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}`;
}
