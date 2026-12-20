/**
 * End-to-end encryption for the shared family list in the Android and iPhone
 * apps. Phones have no Web Crypto, so this uses expo-crypto, with exactly the
 * same keys and format as family-crypto.ts (the website), so a family can mix
 * phones and browsers.
 */
import * as Crypto from 'expo-crypto';

const enc = new TextEncoder();
const dec = new TextDecoder();

export const familyCryptoAvailable = true;

function b64url(bytes: Uint8Array): string {
  return b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function unb64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function digest(label: string, secret: string): Promise<Uint8Array> {
  return new Uint8Array(await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, enc.encode(`yaadkaro-family|${label}|${secret}`)));
}

/** A new family: a 22-character id and a 43-character secret. */
export function newInvite(): { id: string; secret: string } {
  return { id: b64url(Crypto.getRandomBytes(16)), secret: b64url(Crypto.getRandomBytes(32)) };
}

/** What the server sees as the password for this family. */
export async function accessKey(secret: string): Promise<string> {
  return b64url(await digest('access', secret));
}

async function aesKey(secret: string): Promise<Crypto.AESEncryptionKey> {
  return Crypto.AESEncryptionKey.import(await digest('encrypt', secret));
}

/** Same output as Web Crypto: base64 IV, a dot, then base64 ciphertext with the tag at the end. */
export async function encryptJson(secret: string, value: unknown): Promise<string> {
  const sealed = await Crypto.aesEncryptAsync(enc.encode(JSON.stringify(value)), await aesKey(secret), { nonce: { length: 12 } });
  const iv = await sealed.iv('bytes');
  const ct = await sealed.ciphertext({ includeTag: true, encoding: 'bytes' });
  return `${b64(iv)}.${b64(ct)}`;
}

export async function decryptJson(secret: string, data: string): Promise<unknown> {
  const [iv, ct] = data.split('.');
  const sealed = Crypto.AESSealedData.fromParts(unb64(iv), unb64(ct), 16);
  const plain = await Crypto.aesDecryptAsync(sealed, await aesKey(secret));
  return JSON.parse(dec.decode(plain));
}
