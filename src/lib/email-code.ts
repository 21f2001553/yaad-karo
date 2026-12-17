/**
 * Email verification with a 6-digit code, through the Yaad Karo alerts
 * service. Used to sign in without Google and to confirm family members'
 * email addresses. Only the email address is sent.
 */
import { ALERTS_API_URL } from '@/config';

export const emailCodeAvailable = ALERTS_API_URL.length > 0;

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${ALERTS_API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach Yaad Karo. Check your internet connection.');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export async function sendEmailCode(email: string): Promise<void> {
  await post('/api/otp/send', { email: email.trim() });
}

export async function checkEmailCode(email: string, code: string): Promise<void> {
  await post('/api/otp/verify', { email: email.trim(), code: code.trim() });
}

export type Rhythm = 'alertDays' | 'daily' | 'every3days' | 'weekly' | 'monthly' | 'quarterly';

/** Adds the person to the WhatsApp Premium waitlist. */
export async function joinPremiumWaitlist(email: string, phone: string, rhythm: Rhythm): Promise<void> {
  await post('/api/premium/interest', { email: email.trim(), phone: phone.trim(), rhythm });
}
