/**
 * Yaad Karo email alerts.
 *
 * The app keeps all data on the device. Only people who turn on email alerts
 * send a minimal copy (title, person, due date, alert days) here, and a daily
 * cron emails them on their alert days through Brevo's free API.
 *
 * Routes
 *   POST   /api/subscribe          { email }            -> { token, verified }
 *   GET    /api/status             Bearer token          -> { email, verified }
 *   PUT    /api/reminders          Bearer token, { reminders: [...] }
 *   DELETE /api/subscription       Bearer token
 *   GET    /api/verify?code=...    link in the confirmation email
 *   GET    /api/unsubscribe?code=  link in every alert email
 *   POST   /api/otp/send           { email }            -> emails a 6-digit code
 *   POST   /api/otp/verify         { email, code }      -> { verified: true }
 *   POST   /api/premium/interest   { email, phone?, rhythm? }  WhatsApp Premium waitlist
 *   GET    /api/family/:id         Bearer family key    -> { version, data }  (data is encrypted)
 *   PUT    /api/family/:id         Bearer family key, { version, data }  create or update
 *   DELETE /api/family/:id         Bearer family key
 */
import {
  alertsForToday,
  digestHtml,
  digestSubject,
  generateOtp,
  hashOtp,
  isEmail,
  otpHtml,
  sanitizeInterest,
  sanitizeReminders,
  todayInIndia,
  verifyHtml,
  type StoredReminder,
} from './plan.ts';

export interface Env {
  DB: D1Database;
  ALLOWED_ORIGINS: string;
  APP_URL: string;
  ALERT_FROM_NAME: string;
  ALERT_FROM_EMAIL?: string;
  /** This Worker's own https URL, set at deploy time. */
  PUBLIC_URL?: string;
  BREVO_API_KEY?: string;
  /** Set to "1" in local dev to log emails instead of sending them. */
  DRY_RUN?: string;
}

const VERIFY_RESEND_MINUTES = 10;
const OTP_MINUTES = 10;
const OTP_RESEND_SECONDS = 60;
const OTP_MAX_ATTEMPTS = 5;

function randomToken(bytes = 24): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim());
  return allowed.includes(origin)
    ? {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      }
    : { Vary: 'Origin' };
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000',
  'Cache-Control': 'no-store',
};

function json(req: Request, env: Env, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...SECURITY_HEADERS, ...corsHeaders(req, env) },
  });
}

/** Per-hour counters in D1. Returns false once `limit` is reached in the current hour. */
async function allow(env: Env, bucket: string, id: string, limit: number): Promise<boolean> {
  const hour = new Date().toISOString().slice(0, 13);
  const key = `${bucket}:${await sha256(id)}:${hour}`;
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (key, count, expires_at) VALUES (?, 1, datetime('now', '+2 hours'))
     ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count`,
  )
    .bind(key)
    .first<{ count: number }>();
  return (row?.count ?? 1) <= limit;
}

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
}

function clientIp(req: Request): string {
  return req.headers.get('CF-Connecting-IP') ?? 'unknown';
}

function tooMany(req: Request, env: Env): Response {
  return json(req, env, { error: 'Too many requests. Please try again in an hour.' }, 429);
}

const MAX_BODY_BYTES = 256 * 1024;

function page(title: string, message: string, appUrl: string): Response {
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
  <body style="margin:0;background:#FFFBF5;font-family:Inter,Segoe UI,Roboto,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center">
  <div style="background:#fff;border-radius:16px;padding:32px;max-width:420px;margin:16px;text-align:center">
  <div style="font-size:24px;font-weight:800"><span style="color:#0F766E">Yaad</span> <span style="color:#F97316">Karo</span></div>
  <h1 style="font-size:20px;color:#13302D">${title}</h1><p style="color:#5F6F6C">${message}</p>
  <a href="${appUrl}" style="display:inline-block;background:#0F766E;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px">Open Yaad Karo</a>
  </div></body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      ...SECURITY_HEADERS,
    },
  });
}

/**
 * Links in emails open a page with a button instead of acting straight away:
 * mail scanners open links automatically, and that must not confirm or
 * cancel anything on the person's behalf.
 */
function confirmPage(title: string, message: string, action: string, button: string, appUrl: string): Response {
  return page(
    title,
    `${message}</p><form method="post" action="${escapeAttr(action)}"><button type="submit" style="background:#F97316;color:#fff;border:0;font-weight:700;font-size:16px;padding:12px 20px;border-radius:10px;cursor:pointer">${button}</button></form><p>`,
    appUrl,
  );
}

function escapeAttr(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

async function sendEmail(env: Env, to: string, subject: string, html: string): Promise<void> {
  if (env.DRY_RUN === '1' || !env.BREVO_API_KEY || !env.ALERT_FROM_EMAIL) {
    console.log(`[dry-run] email to ${to}: ${subject}`);
    return;
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: env.ALERT_FROM_NAME, email: env.ALERT_FROM_EMAIL },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

async function authed(req: Request, env: Env) {
  const auth = req.headers.get('Authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!/^[0-9a-f]{48}$/.test(token)) return null;
  return env.DB.prepare('SELECT token, email, verified, verify_code FROM subscriptions WHERE token = ?')
    .bind(token)
    .first<{ token: string; email: string; verified: number; verify_code: string }>();
}

function apiBase(req: Request): string {
  return new URL(req.url).origin;
}

async function handle(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '');

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req, env) });

  if (path === '' || path === '/api' || path === '/api/health') {
    return json(req, env, { ok: true, service: 'yaad-karo-alerts' });
  }

  if (Number(req.headers.get('Content-Length') ?? 0) > MAX_BODY_BYTES) {
    return json(req, env, { error: 'Request too large.' }, 413);
  }

  const family = path.match(/^\/api\/family\/([A-Za-z0-9_-]{22})$/);
  if (family) return familySpace(req, env, family[1]);

  if (path === '/api/subscribe' && req.method === 'POST') {
    const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!isEmail(email)) return json(req, env, { error: 'Please enter a valid email address.' }, 400);
    if (!(await allow(env, 'sub-ip', clientIp(req), 5))) return tooMany(req, env);

    // Throttle confirmation emails to one per address every few minutes, so
    // the form can't be used to flood someone's inbox.
    const recent = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM subscriptions WHERE email = ? AND last_verify_sent_at > datetime('now', ?)`,
    )
      .bind(email, `-${VERIFY_RESEND_MINUTES} minutes`)
      .first<{ n: number }>();
    if ((recent?.n ?? 0) > 0) {
      return json(req, env, { error: `We just sent a confirmation email. Please check your inbox, or try again in ${VERIFY_RESEND_MINUTES} minutes.` }, 429);
    }

    const token = randomToken();
    const code = randomToken(16);
    await env.DB.prepare(
      `INSERT INTO subscriptions (token, email, verify_code, verified, created_at, last_verify_sent_at)
       VALUES (?, ?, ?, 0, datetime('now'), datetime('now'))`,
    )
      .bind(token, email, code)
      .run();
    await sendEmail(env, email, 'Confirm your Yaad Karo email alerts', verifyHtml(`${apiBase(req)}/api/verify?code=${code}`));
    return json(req, env, { token, email, verified: false });
  }

  if (path === '/api/verify' && req.method === 'GET') {
    const code = url.searchParams.get('code') ?? '';
    return confirmPage('Confirm email alerts', 'Tap the button to start getting Yaad Karo reminders by email.', `/api/verify?code=${encodeURIComponent(code)}`, 'Confirm my email', env.APP_URL);
  }

  if (path === '/api/verify' && req.method === 'POST') {
    const code = url.searchParams.get('code') ?? '';
    const row = await env.DB.prepare('SELECT token, email FROM subscriptions WHERE verify_code = ?')
      .bind(code)
      .first<{ token: string; email: string }>();
    if (!row) return page('Link expired', 'This confirmation link is no longer valid. Turn on email alerts again in the app.', env.APP_URL);
    await env.DB.prepare('UPDATE subscriptions SET verified = 1 WHERE token = ?').bind(row.token).run();
    // One address, one live subscription: drop older unconfirmed sign-ups.
    await env.DB.prepare('DELETE FROM subscriptions WHERE email = ? AND token != ? AND verified = 0').bind(row.email, row.token).run();
    return page('Email confirmed', `Alerts will arrive at ${escapeAttr(row.email)} at 9:00 AM on your alert days.`, env.APP_URL);
  }

  if (path === '/api/unsubscribe' && req.method === 'GET') {
    const code = url.searchParams.get('code') ?? '';
    return confirmPage('Turn off email alerts?', 'You will stop getting reminder emails from Yaad Karo.', `/api/unsubscribe?code=${encodeURIComponent(code)}`, 'Turn off email alerts', env.APP_URL);
  }

  if (path === '/api/unsubscribe' && req.method === 'POST') {
    const code = url.searchParams.get('code') ?? '';
    const row = await env.DB.prepare('SELECT token FROM subscriptions WHERE verify_code = ?').bind(code).first<{ token: string }>();
    if (row) await deleteSubscription(env, row.token);
    return page('Email alerts turned off', 'You will not get any more emails from Yaad Karo. Your reminders on your device are unchanged.', env.APP_URL);
  }

  if (path === '/api/otp/send' && req.method === 'POST') {
    const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!isEmail(email)) return json(req, env, { error: 'Please enter a valid email address.' }, 400);
    // Per network and per address caps, plus an overall cap that protects the
    // free email quota for everyone's daily reminders.
    if (!(await allow(env, 'otp-ip', clientIp(req), 8))) return tooMany(req, env);
    if (!(await allow(env, 'otp-email', email, 4))) return tooMany(req, env);
    if (!(await allow(env, 'otp-all', 'all', 60))) return json(req, env, { error: 'Email codes are busy right now. Please try again later or sign in with Google.' }, 429);
    const recent = await env.DB.prepare(`SELECT 1 AS x FROM otps WHERE email = ? AND last_sent_at > datetime('now', ?)`)
      .bind(email, `-${OTP_RESEND_SECONDS} seconds`)
      .first();
    if (recent) return json(req, env, { error: 'We just sent a code. Please wait a minute before asking for another.' }, 429);
    const code = generateOtp();
    await env.DB.prepare(
      `INSERT INTO otps (email, code_hash, expires_at, attempts, last_sent_at)
       VALUES (?, ?, datetime('now', ?), 0, datetime('now'))
       ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, last_sent_at = excluded.last_sent_at`,
    )
      .bind(email, await hashOtp(email, code), `+${OTP_MINUTES} minutes`)
      .run();
    if (env.DRY_RUN === '1') console.log(`[dry-run] code for ${email}: ${code}`);
    await sendEmail(env, email, `${code} is your Yaad Karo code`, otpHtml(code));
    return json(req, env, { ok: true, expiresInMinutes: OTP_MINUTES });
  }

  if (path === '/api/otp/verify' && req.method === 'POST') {
    const body = (await req.json().catch(() => null)) as { email?: unknown; code?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body?.code === 'string' ? body.code.replace(/\D/g, '') : '';
    if (!(await allow(env, 'verify-ip', clientIp(req), 30))) return tooMany(req, env);
    const row = await env.DB.prepare(`SELECT code_hash, attempts, expires_at > datetime('now') AS live FROM otps WHERE email = ?`)
      .bind(email)
      .first<{ code_hash: string; attempts: number; live: number }>();
    if (!row || !row.live) return json(req, env, { error: 'This code has expired. Please ask for a new one.' }, 400);
    if (row.attempts >= OTP_MAX_ATTEMPTS) return json(req, env, { error: 'Too many wrong tries. Please ask for a new code.' }, 429);
    if (code.length !== 6 || (await hashOtp(email, code)) !== row.code_hash) {
      await env.DB.prepare('UPDATE otps SET attempts = attempts + 1 WHERE email = ?').bind(email).run();
      return json(req, env, { error: 'That code is not right. Please check the email and try again.' }, 400);
    }
    await env.DB.prepare('DELETE FROM otps WHERE email = ?').bind(email).run();
    return json(req, env, { verified: true, email });
  }

  if (path === '/api/premium/interest' && req.method === 'POST') {
    if (!(await allow(env, 'premium-ip', clientIp(req), 10))) return tooMany(req, env);
    const interest = sanitizeInterest(await req.json().catch(() => null));
    if (!interest) return json(req, env, { error: 'Please enter a valid email address.' }, 400);
    await env.DB.prepare(
      `INSERT INTO premium_interest (email, phone, rhythm, created_at, updated_at) VALUES (?, ?, ?, datetime('now'), datetime('now'))
       ON CONFLICT(email) DO UPDATE SET phone = excluded.phone, rhythm = excluded.rhythm, updated_at = excluded.updated_at`,
    )
      .bind(interest.email, interest.phone, interest.rhythm)
      .run();
    return json(req, env, { ok: true });
  }

  const sub = await authed(req, env);
  if (!sub) return json(req, env, { error: 'Not signed up for email alerts.' }, 401);

  if (path === '/api/status' && req.method === 'GET') {
    const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM reminders WHERE token = ?').bind(sub.token).first<{ n: number }>();
    return json(req, env, { email: sub.email, verified: sub.verified === 1, reminders: count?.n ?? 0 });
  }

  if (path === '/api/reminders' && req.method === 'PUT') {
    const body = (await req.json().catch(() => null)) as { reminders?: unknown } | null;
    const reminders = sanitizeReminders(body?.reminders);
    const stmts = [
      env.DB.prepare('DELETE FROM reminders WHERE token = ?').bind(sub.token),
      ...reminders.map((r) =>
        env.DB.prepare('INSERT INTO reminders (token, id, title, person, due_date, alert_days) VALUES (?, ?, ?, ?, ?, ?)').bind(
          sub.token,
          r.id,
          r.title,
          r.person,
          r.due_date,
          JSON.stringify(r.alert_days),
        ),
      ),
    ];
    await env.DB.batch(stmts);
    return json(req, env, { ok: true, saved: reminders.length, verified: sub.verified === 1 });
  }

  if (path === '/api/subscription' && req.method === 'DELETE') {
    await deleteSubscription(env, sub.token);
    return json(req, env, { ok: true });
  }

  return json(req, env, { error: 'Not found' }, 404);
}

const FAMILY_MAX_CHARS = 200_000;

async function fullHash(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time compare for two hex strings of equal length. */
function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * A family's shared list. The app encrypts it before upload, so all this
 * does is store an opaque blob, check the family key and stop two phones
 * overwriting each other (optimistic versioning: a stale write gets 409
 * with the latest copy, the app merges and tries again).
 */
async function familySpace(req: Request, env: Env, id: string): Promise<Response> {
  if (!(await allow(env, 'fam-ip', clientIp(req), 1200))) return tooMany(req, env);
  const key = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!/^[A-Za-z0-9_-]{43}$/.test(key)) return json(req, env, { error: 'Missing family key.' }, 401);
  const keyHash = await fullHash(`family|${id}|${key}`);
  const row = await env.DB.prepare('SELECT key_hash, version, data, updated_at FROM family_spaces WHERE id = ?')
    .bind(id)
    .first<{ key_hash: string; version: number; data: string; updated_at: string }>();
  if (row && !sameHex(row.key_hash, keyHash)) return json(req, env, { error: 'This invite is not valid.' }, 403);

  if (req.method === 'GET') {
    if (!row) return json(req, env, { error: 'This family list was deleted.' }, 404);
    return json(req, env, { version: row.version, data: row.data, updatedAt: row.updated_at });
  }

  if (req.method === 'PUT') {
    const body = (await req.json().catch(() => null)) as { version?: unknown; data?: unknown } | null;
    const version = typeof body?.version === 'number' && Number.isInteger(body.version) ? body.version : -1;
    const data = typeof body?.data === 'string' ? body.data : '';
    if (version < 0 || !data || data.length > FAMILY_MAX_CHARS || !/^[A-Za-z0-9+/=.]+$/.test(data)) {
      return json(req, env, { error: 'Invalid family data.' }, 400);
    }
    if (!row) {
      if (version !== 0) return json(req, env, { error: 'This family list was deleted.' }, 404);
      if (!(await allow(env, 'fam-new', clientIp(req), 10))) return tooMany(req, env);
      await env.DB.prepare(`INSERT INTO family_spaces (id, key_hash, version, data, updated_at) VALUES (?, ?, 1, ?, datetime('now'))`)
        .bind(id, keyHash, data)
        .run();
      return json(req, env, { version: 1 });
    }
    if (version !== row.version) return json(req, env, { error: 'Changed elsewhere.', version: row.version, data: row.data }, 409);
    const res = await env.DB.prepare(
      `UPDATE family_spaces SET version = version + 1, data = ?, updated_at = datetime('now') WHERE id = ? AND version = ?`,
    )
      .bind(data, id, version)
      .run();
    if (!res.meta.changes) return json(req, env, { error: 'Changed elsewhere. Please try again.' }, 409);
    return json(req, env, { version: version + 1 });
  }

  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM family_spaces WHERE id = ?').bind(id).run();
    return json(req, env, { ok: true });
  }

  return json(req, env, { error: 'Not found' }, 404);
}

async function deleteSubscription(env: Env, token: string) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM reminders WHERE token = ?').bind(token),
    env.DB.prepare('DELETE FROM sent WHERE token = ?').bind(token),
    env.DB.prepare('DELETE FROM subscriptions WHERE token = ?').bind(token),
  ]);
}

/** The daily run: one digest email per person with everything due today. */
export async function runDaily(env: Env, now = new Date(), base = 'https://example.invalid'): Promise<{ emails: number; alerts: number }> {
  const today = todayInIndia(now);
  const subs = await env.DB.prepare('SELECT token, email, verify_code FROM subscriptions WHERE verified = 1').all<{
    token: string;
    email: string;
    verify_code: string;
  }>();
  let emails = 0;
  let alertCount = 0;
  for (const sub of subs.results) {
    const rows = await env.DB.prepare('SELECT id, title, person, due_date, alert_days FROM reminders WHERE token = ?')
      .bind(sub.token)
      .all<{ id: string; title: string; person: string; due_date: string; alert_days: string }>();
    const sentRows = await env.DB.prepare('SELECT id, due_date, days_left FROM sent WHERE token = ?')
      .bind(sub.token)
      .all<{ id: string; due_date: string; days_left: number }>();
    const sent = new Set(sentRows.results.map((s) => `${s.id}|${s.due_date}|${s.days_left}`));
    const reminders: StoredReminder[] = rows.results.map((r) => ({ ...r, alert_days: JSON.parse(r.alert_days) as number[] }));
    const due = alertsForToday(reminders, today, (r, d) => sent.has(`${r.id}|${r.due_date}|${d}`));
    if (due.length === 0) continue;
    try {
      await sendEmail(env, sub.email, digestSubject(due), digestHtml(due, env.APP_URL, `${base}/api/unsubscribe?code=${sub.verify_code}`));
      await env.DB.batch(
        due.map((a) =>
          env.DB.prepare(`INSERT OR IGNORE INTO sent (token, id, due_date, days_left, sent_at) VALUES (?, ?, ?, ?, datetime('now'))`).bind(
            sub.token,
            a.reminder.id,
            a.reminder.due_date,
            a.daysLeft,
          ),
        ),
      );
      emails++;
      alertCount += due.length;
    } catch (err) {
      console.error(`Failed to email ${sub.token.slice(0, 6)}…`, err);
    }
  }
  // Keep the sent log and old codes small.
  await env.DB.prepare(`DELETE FROM sent WHERE sent_at < datetime('now', '-60 days')`).run();
  await env.DB.prepare(`DELETE FROM otps WHERE expires_at < datetime('now', '-1 day')`).run();
  await env.DB.prepare(`DELETE FROM rate_limits WHERE expires_at < datetime('now')`).run();
  // Family lists nobody has opened for over a year.
  await env.DB.prepare(`DELETE FROM family_spaces WHERE updated_at < datetime('now', '-400 days')`).run();
  return { emails, alerts: alertCount };
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      const url = new URL(req.url);
      // Local testing hook: trigger the daily run by hand when DRY_RUN is on.
      if (env.DRY_RUN === '1' && url.pathname === '/__run-daily') {
        const when = url.searchParams.get('now');
        return Response.json(await runDaily(env, when ? new Date(when) : new Date(), url.origin));
      }
      return await handle(req, env);
    } catch (err) {
      console.error(err);
      return json(req, env, { error: 'Something went wrong. Please try again.' }, 500);
    }
  },
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    // The cron has no request URL, so unsubscribe links use PUBLIC_URL.
    ctx.waitUntil(runDaily(env, new Date(), env.PUBLIC_URL ?? 'https://example.invalid').then((r) => console.log('daily run', r)));
  },
};
