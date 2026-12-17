/**
 * Native (Android/iOS) Drive backup needs Google sign-in through a
 * development build, which comes with the APK. The website version lives in
 * drive-backup.web.ts.
 */
import type { FamilyMember } from './family';
import type { Reminder } from './types';

export const driveBackupAvailable = false;

export interface BackupFile {
  app: 'yaad-karo';
  version: 1;
  exportedAt: string;
  reminders: Reminder[];
  /** Added after launch; older backups have no family list. */
  family?: FamilyMember[];
}

export async function backupToDrive(_reminders: Reminder[], _family: FamilyMember[] = []): Promise<string> {
  throw new Error('Drive backup is available on the website for now.');
}

export async function restoreFromDrive(): Promise<BackupFile | null> {
  throw new Error('Drive backup is available on the website for now.');
}
