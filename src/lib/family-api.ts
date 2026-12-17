/** Talks to the shared-family endpoints of the Yaad Karo service. Only encrypted data is sent. */
import { ALERTS_API_URL } from '@/config';

export const familyApiAvailable = ALERTS_API_URL.length > 0;

export type PutResult = { ok: true; version: number } | { ok: false; version: number; data: string };

async function call(path: string, key: string, init: RequestInit = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  let res: Response;
  try {
    res = await fetch(`${ALERTS_API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    });
  } catch {
    throw new Error('offline');
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: res.status, body };
}

function fail(status: number, body: Record<string, unknown>): never {
  const err = new Error(typeof body.error === 'string' ? body.error : `Request failed (${status})`) as Error & { status?: number };
  err.status = status;
  throw err;
}

/** The family list, or null if it was deleted. */
export async function getSpace(id: string, key: string): Promise<{ version: number; data: string } | null> {
  const { status, body } = await call(`/api/family/${id}`, key);
  if (status === 404) return null;
  if (status !== 200) fail(status, body);
  return { version: Number(body.version), data: String(body.data) };
}

export async function putSpace(id: string, key: string, version: number, data: string): Promise<PutResult> {
  const { status, body } = await call(`/api/family/${id}`, key, { method: 'PUT', body: JSON.stringify({ version, data }) });
  if (status === 200) return { ok: true, version: Number(body.version) };
  if (status === 409 && typeof body.data === 'string') return { ok: false, version: Number(body.version), data: body.data };
  fail(status, body);
}

export async function deleteSpace(id: string, key: string): Promise<void> {
  const { status, body } = await call(`/api/family/${id}`, key, { method: 'DELETE' });
  if (status !== 200 && status !== 404) fail(status, body);
}
