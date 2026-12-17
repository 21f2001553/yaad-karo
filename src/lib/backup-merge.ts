/**
 * Joins the reminders on this device with the ones in a backup, so signing in
 * on a new browser never loses anything from either side. When both have the
 * same item, the one changed last wins.
 */
interface Stamped {
  id: string;
  updatedAt?: string;
  createdAt?: string;
}

function stamp(x: Stamped): string {
  return x.updatedAt ?? x.createdAt ?? '';
}

export function mergeById<T extends Stamped>(local: T[], backup: T[]): T[] {
  const byId = new Map<string, T>();
  for (const item of backup) byId.set(item.id, item);
  for (const item of local) {
    const other = byId.get(item.id);
    if (!other || stamp(item) >= stamp(other)) byId.set(item.id, item);
  }
  return [...byId.values()];
}

/** A short fingerprint of what was last saved, to skip uploads when nothing changed. */
export function fingerprint(value: unknown): string {
  const text = JSON.stringify(value);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `${text.length}:${(h >>> 0).toString(36)}`;
}
