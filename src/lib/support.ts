/**
 * "Offer me a chai": voluntary support over UPI. Builds the UPI payment link
 * that Indian payment apps open, and the QR code for scanning from a laptop.
 */
export const UPI_ID = 'tallamvisist@upi';
export const UPI_NAME = 'Yaad Karo';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/visist-tallam/';

export interface SupportOption {
  id: 'chai' | 'meal' | 'custom';
  amount?: number;
}

export const SUPPORT_OPTIONS: SupportOption[] = [
  { id: 'chai', amount: 99 },
  { id: 'meal', amount: 299 },
  { id: 'custom' },
];

/** Whole rupees from what the person typed, or null if it is not a sensible amount. */
export function parseAmount(input: string): number | null {
  const n = Number(input.replace(/[₹,\s]/g, ''));
  if (!Number.isFinite(n) || n < 1 || n > 100000) return null;
  return Math.round(n);
}

/** A standard UPI deep link (NPCI "upi://pay"). */
export function upiLink(amount: number | null, note = 'Chai for Yaad Karo'): string {
  const params = [
    `pa=${encodeURIComponent(UPI_ID)}`,
    `pn=${encodeURIComponent(UPI_NAME)}`,
    ...(amount ? [`am=${amount.toFixed(2)}`] : []),
    'cu=INR',
    `tn=${encodeURIComponent(note)}`,
  ];
  return `upi://pay?${params.join('&')}`;
}
