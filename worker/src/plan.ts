/**
 * Pure logic for the daily email run, shared with the app's date helpers.
 * No Cloudflare APIs here, so it is unit tested with plain Node.
 */
import { daysBetween, formatDay } from '../../src/lib/dates.ts';

export const OVERDUE_NAG_DAYS = 3;

export interface StoredReminder {
  id: string;
  title: string;
  person: string;
  due_date: string;
  alert_days: number[];
}

export interface DueAlert {
  reminder: StoredReminder;
  daysLeft: number;
}

/** Today's date in India as YYYY-MM-DD, whatever the server's time zone. */
export function todayInIndia(now: Date): string {
  const ist = new Date(now.getTime() + 5.5 * 3_600_000);
  return ist.toISOString().slice(0, 10);
}

/** Which reminders should be emailed today, skipping ones already sent. */
export function alertsForToday(
  reminders: StoredReminder[],
  today: string,
  alreadySent: (r: StoredReminder, daysLeft: number) => boolean,
): DueAlert[] {
  const out: DueAlert[] = [];
  for (const r of reminders) {
    const daysLeft = daysBetween(today, r.due_date);
    const wanted = r.alert_days.includes(daysLeft) || (daysLeft < 0 && daysLeft >= -OVERDUE_NAG_DAYS);
    if (wanted && !alreadySent(r, daysLeft)) out.push({ reminder: r, daysLeft });
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function whenText(daysLeft: number): string {
  if (daysLeft === 0) return 'Due today';
  if (daysLeft === 1) return 'Due tomorrow';
  if (daysLeft > 1) return `Due in ${daysLeft} days`;
  return daysLeft === -1 ? '1 day overdue' : `${-daysLeft} days overdue`;
}

function whenColor(daysLeft: number): string {
  if (daysLeft < 0) return '#DC2626';
  if (daysLeft <= 7) return '#EA7A0C';
  return '#CA8A04';
}

export function digestSubject(alerts: DueAlert[]): string {
  const first = alerts[0];
  const head = `${first.reminder.title}: ${whenText(first.daysLeft).toLowerCase()}`;
  return alerts.length === 1 ? `Yaad Karo · ${head}` : `Yaad Karo · ${head} and ${alerts.length - 1} more`;
}

export function digestHtml(alerts: DueAlert[], appUrl: string, unsubscribeUrl: string): string {
  const rows = alerts
    .map(
      ({ reminder: r, daysLeft }) => `
      <tr><td style="padding:14px 16px;border-bottom:1px solid #E3E1EF">
        <div style="font-size:16px;font-weight:700;color:#13302D">${escapeHtml(r.title)}</div>
        <div style="font-size:13px;color:#5F6F6C;margin-top:2px">${escapeHtml(r.person)} · ${formatDay(r.due_date, true)}</div>
        <div style="font-size:13px;font-weight:700;margin-top:4px;color:${whenColor(daysLeft)}">${whenText(daysLeft)}</div>
      </td></tr>`,
    )
    .join('');
  return `<!doctype html><html><body style="margin:0;background:#FFFBF5;font-family:Inter,Segoe UI,Roboto,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:24px">
    <tr><td style="background:#0F766E;border-radius:16px 16px 0 0;padding:20px 24px;color:#fff">
      <div style="font-size:22px;font-weight:800">Yaad Karo</div>
      <div style="font-size:14px;opacity:.85">Your reminders for today</div>
    </td></tr>
    <tr><td style="background:#fff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
    <tr><td style="background:#fff;border-radius:0 0 16px 16px;padding:20px 16px">
      <a href="${appUrl}" style="display:inline-block;background:#0F766E;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px">Open Yaad Karo</a>
      <p style="font-size:13px;color:#5F6F6C">Done already? Open the app and tap <b>Renewed</b> so we stop reminding you.</p>
    </td></tr>
    <tr><td style="padding:16px;font-size:12px;color:#5F6F6C;text-align:center">
      You get this because you turned on email alerts in Yaad Karo.
      <a href="${unsubscribeUrl}" style="color:#5F6F6C">Turn off email alerts</a>
    </td></tr>
  </table></body></html>`;
}

export function verifyHtml(verifyUrl: string): string {
  return `<!doctype html><html><body style="margin:0;background:#FFFBF5;font-family:Inter,Segoe UI,Roboto,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:24px">
    <tr><td style="background:#fff;border-radius:16px;padding:28px 24px">
      <div style="font-size:22px;font-weight:800"><span style="color:#0F766E">Yaad</span> <span style="color:#F97316">Karo</span></div>
      <p style="font-size:16px;color:#13302D">Please confirm your email to start getting reminder alerts at 9:00 AM on the days you choose.</p>
      <a href="${verifyUrl}" style="display:inline-block;background:#0F766E;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px">Confirm my email</a>
      <p style="font-size:13px;color:#5F6F6C">If you didn't ask for this, ignore this email and nothing will be sent.</p>
    </td></tr>
  </table></body></html>`;
}

const MAX_REMINDERS = 500;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Validates and trims what the app sends; drops anything malformed. */
export function sanitizeReminders(input: unknown): StoredReminder[] {
  if (!Array.isArray(input)) return [];
  const out: StoredReminder[] = [];
  for (const raw of input.slice(0, MAX_REMINDERS)) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== 'string' || typeof r.title !== 'string' || typeof r.dueDate !== 'string') continue;
    if (!DAY.test(r.dueDate) || r.status === 'done') continue;
    const days = Array.isArray(r.alertDays)
      ? r.alertDays.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 365).slice(0, 10)
      : [];
    out.push({
      id: clean(r.id, 64),
      title: clean(r.title, 120),
      person: typeof r.person === 'string' ? clean(r.person, 60) || 'Me' : 'Me',
      due_date: r.dueDate,
      alert_days: days,
    });
  }
  return out;
}

/** Drops control characters (no header or layout tricks in emails) and trims to a length. */
export function clean(s: string, max: number): string {
  return s.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').trim().slice(0, max);
}

export function isEmail(s: unknown): s is string {
  return typeof s === 'string' && s.length <= 254 && /^[^\s@<>"'`(),;:\\[\]]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s);
}

/** A 6-digit code, uniformly random. */
export function generateOtp(random: (n: number) => Uint32Array = (n) => crypto.getRandomValues(new Uint32Array(n))): string {
  // Rejection sampling keeps every code equally likely.
  const limit = Math.floor(0xffffffff / 1_000_000) * 1_000_000;
  for (;;) {
    const [x] = random(1);
    if (x < limit) return String(x % 1_000_000).padStart(6, '0');
  }
}

/** SHA-256 of email and code, so a database leak does not reveal live codes. */
export async function hashOtp(email: string, code: string): Promise<string> {
  const data = new TextEncoder().encode(`${email.trim().toLowerCase()}|${code}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function otpHtml(code: string): string {
  return `<!doctype html><html><body style="margin:0;background:#FFFBF5;font-family:Inter,Segoe UI,Roboto,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:24px">
    <tr><td style="background:#fff;border-radius:16px;padding:28px 24px">
      <div style="font-size:22px;font-weight:800"><span style="color:#0F766E">Yaad</span> <span style="color:#F97316">Karo</span></div>
      <p style="font-size:16px;color:#13302D">Your Yaad Karo verification code is:</p>
      <div style="font-size:34px;font-weight:800;letter-spacing:8px;color:#0F766E;margin:8px 0 16px">${escapeHtml(code)}</div>
      <p style="font-size:13px;color:#5F6F6C">It expires in 10 minutes. If you didn't ask for it, ignore this email.</p>
    </td></tr>
  </table></body></html>`;
}

const RHYTHMS = ['daily', 'every3days', 'weekly', 'monthly', 'quarterly', 'alertDays'];

/** Cleans a Premium waitlist sign-up. Returns null when the email is not valid. */
export function sanitizeInterest(input: unknown): { email: string; phone: string | null; rhythm: string | null } | null {
  if (!input || typeof input !== 'object') return null;
  const r = input as Record<string, unknown>;
  const email = typeof r.email === 'string' ? r.email.trim().toLowerCase() : '';
  if (!isEmail(email)) return null;
  const digits = typeof r.phone === 'string' ? r.phone.replace(/\D/g, '') : '';
  const phone = digits.length >= 10 && digits.length <= 15 ? digits : null;
  const rhythm = typeof r.rhythm === 'string' && RHYTHMS.includes(r.rhythm) ? r.rhythm : null;
  return { email, phone, rhythm };
}
