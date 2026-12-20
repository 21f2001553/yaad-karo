/**
 * Build-time settings. EXPO_PUBLIC_* values are baked into the app when it is
 * built (see .github/workflows/pages.yml). Both are safe to be public.
 */

/** Base URL of the email-alerts Worker, e.g. https://yaad-karo-alerts.<name>.workers.dev */
export const ALERTS_API_URL = (process.env.EXPO_PUBLIC_ALERTS_API_URL ?? '').replace(/\/+$/, '');

/** Google OAuth Web client ID used for Drive backup. */
export const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '';

/** Google OAuth iOS client ID, needed only by the iPhone app. */
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

export const REPO_URL = 'https://github.com/21f2001553/yaad-karo';

/**
 * Where "Report a problem or idea" goes. Set EXPO_PUBLIC_FEEDBACK_URL to a
 * Google Form for testers without GitHub; the default is the GitHub issue form.
 */
export const FEEDBACK_URL = process.env.EXPO_PUBLIC_FEEDBACK_URL || `${REPO_URL}/issues/new?template=tester-feedback.yml`;

/** The live website, used in invites. Each host sets its own at build time. */
export const APP_URL = process.env.EXPO_PUBLIC_APP_URL || 'https://21f2001553.github.io/yaad-karo/';
