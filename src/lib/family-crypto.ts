/**
 * End-to-end encryption for the shared family list (Web Crypto, AES-GCM).
 *
 * The invite secret never leaves the family's devices. From it we derive:
 * - an AES key that encrypts the list before upload, and
 * - a separate access key that the server checks (it stores only a hash).
 * So the server can tell who may read and write, but cannot read the list.
 */
const enc = new TextEncoder();
const dec = new TextDecoder();

export const familyCryptoAvailable = typeof globalThis.crypto?.subtle?.importKey === 'function';

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function unb64(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function digest(label: string, secret: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(`yaadkaro-family|${label}|${secret}`)));
}

/** A new family: a 22-character id and a 43-character secret. */
export function newInvite(): { id: string; secret: string } {
  return { id: b64url(crypto.getRandomValues(new Uint8Array(16))), secret: b64url(crypto.getRandomValues(new Uint8Array(32))) };
}

/** What the server sees as the password for this family. */
export async function accessKey(secret: string): Promise<string> {
  return b64url(await digest('access', secret));
}

async function aesKey(secret: string): Promise<CryptoKey> {
  const raw = await digest('encrypt', secret);
  return crypto.subtle.importKey('raw', raw as Uint8Array<ArrayBuffer>, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptJson(secret: string, value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(secret), enc.encode(JSON.stringify(value)));
  return `${b64(iv)}.${b64(new Uint8Array(ct))}`;
}

export async function decryptJson(secret: string, data: string): Promise<unknown> {
  const [iv, ct] = data.split('.');
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await aesKey(secret), unb64(ct));
  return JSON.parse(dec.decode(plain));
}
