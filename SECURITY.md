# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Use GitHub's private reporting instead: go to the repository's **Security** tab and choose **Report a vulnerability**. If that isn't available, message the maintainer on [LinkedIn](https://www.linkedin.com/in/visist-tallam/) and ask for a private channel.

Include what you found, how to reproduce it and the impact you expect. We aim to acknowledge reports within 7 days and to fix confirmed issues as fast as we can. We're glad to credit you in the release notes.

## How Yaad Karo protects people

- **Data stays on the device.** Reminders, family lists and profiles are stored locally. There is no central database of users' reminders.
- **Minimal server data.** The optional email-alerts service stores only an email address and the title, person, due date and alert days of active reminders. Turning alerts off deletes them.
- **Shared family lists.** Encrypted in the browser with AES-256-GCM before upload. The secret lives only in the invite link's `#` fragment (never sent to servers, and removed from the address bar after opening). From it the app derives two separate keys: one encrypts, the other is the access password, of which the server stores only a SHA-256 hash and compares in constant time. Writes are versioned so two devices can't overwrite each other.
- **Codes.** Email codes are 6 random digits, stored only as a SHA-256 hash, expire in 10 minutes, and allow 5 tries.
- **Abuse limits.** The public endpoints are rate-limited per network (hashed), per email address and overall, so they can't be used to flood inboxes or exhaust the email quota.
- **Scanner-safe links.** Confirmation and unsubscribe links in emails open a page with a button. Automatic link scanners can't confirm or cancel anything.
- **Input checks.** Request bodies are size-capped, and every field is type-checked, length-limited and stripped of control characters. Email addresses with markup characters are rejected, and all text in emails and pages is HTML-escaped.
- **Headers.** The API sends `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, HSTS and `no-store`. Its HTML pages carry a strict Content Security Policy. The website ships a CSP limited to itself, Google sign-in and the alerts API. CORS allows only the app's own sites.
- **Google data.** Sign-in and Drive backup run in the browser with short-lived tokens held in memory. The Drive permission (`drive.appdata`) can see only Yaad Karo's own backup file. Restored backups are validated before use.
- **Secrets.** API keys live only in the GitHub environment and Cloudflare secrets, never in the repository. Workflows don't run on pull requests from forks.

## Supported versions

Only the latest version on `main` (the live website) receives fixes.
