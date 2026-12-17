/**
 * Native (Android/iOS) Drive backup needs Google sign-in through a
 * development build, which comes with the APK. The website version lives in
 * drive-backup.web.ts.
 */
import type { Reminder } from './types';

export const driveBackupAvailable = false;

export interface BackupFile {
  app: 'yaad-karo';
  version: 1;
  exportedAt: string;
  reminders: Reminder[];
}

export async function backupToDrive(_reminders: Reminder[]): Promise<string> {
  throw new Error('Drive backup is available on the website for now.');
}

export async function restoreFromDrive(): Promise<BackupFile | null> {
  throw new Error('Drive backup is available on the website for now.');
}
