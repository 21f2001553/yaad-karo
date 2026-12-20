<p align="center">
  <img src="docs/wordmark.png" width="420" alt="Yaad Karo · याद करो" />
</p>

<p align="center">
  <b>Never miss a renewal, expiry or due date again.</b><br/>
  A free, private and open-source reminder app for Indian households.
</p>

<p align="center">
  <a href="https://21f2001553.github.io/yaad-karo/"><b>Try it live</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#contributing">Contribute</a> ·
  <a href="#support-and-connect">Offer a chai</a>
  <br/><br/>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0F766E" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-58-F97316" />
  <img alt="Platforms" src="https://img.shields.io/badge/Android%20·%20iOS%20·%20Web-one%20codebase-0F766E" />
</p>

![Yaad Karo on a laptop](docs/screenshots/welcome-desktop.png)

Insurance premiums, driving licence, PUC, FASTag, mobile recharges, credit card bills, warranties, medicines, pet vaccines, the rent agreement: every Indian home juggles dozens of dates, and one always slips. **Yaad Karo** (याद करो, "remember it") keeps them all in one calm place and reminds you before they are due.

<p>
  <img src="docs/screenshots/home-mobile.png" width="200" alt="Home dashboard" />
  <img src="docs/screenshots/family-mobile.png" width="200" alt="Family" />
  <img src="docs/screenshots/add-mobile.png" width="200" alt="Add a reminder" />
  <img src="docs/screenshots/home-mobile-dark.png" width="200" alt="Dark mode" />
</p>

## Features

| | |
| --- | --- |
| **Made for Indian homes** | 20 categories with smart defaults: insurance, passport and visa, warranties, darshan and tickets, vehicle, recharges and bills, OTT and subscriptions, loans and EMIs, licences, cards, school and college fees, taxes, kitchen and gas, birthdays and anniversaries, medicines, check-ups, groceries, pets, home and custom. PUC every 6 months, recharge every 28 days, EMI monthly, gas cylinder every 45 days, ITR yearly, passport alerts from 6 months before expiry |
| **Any rhythm** | Once, daily, every 3 days, weekly, every 2 weeks, monthly, quarterly, every 6 months, yearly. Tap **Renewed** and it rolls to the next date |
| **Reminders that nudge** | Phone alerts at 9:00 AM on the days you pick (30, 7, 1 days before, on the day) and a daily nudge when overdue |
| **Free email alerts** | One daily email on alert days, even when the app is closed. Opt-in, confirmed, one-click unsubscribe |
| **The whole family** | Add parents, spouse, kids, pets, vehicles and your home, with their email and phone. Filter Home by person |
| **Shared family list** | Invite your spouse or parents with a link on WhatsApp or email. Everyone sees and edits the same list, synced within about 30 seconds. End-to-end encrypted (AES-256-GCM): the key stays in the invite link's `#` part, so the server stores only ciphertext |
| **Google Calendar and more** | Add any reminder to Google Calendar in one tap, or download one `.ics` file with repeats and 9 AM alarms for Google, Apple or Outlook Calendar |
| **11 languages** | The whole app in English, हिन्दी and తెలుగు; the main screens in ಕನ್ನಡ, தமிழ், മലയാളം, Français, Svenska, 日本語, 中文 and 한국어. Tap the globe button |
| **Light and dark mode** | A sun/moon button next to the language menu, remembered on your device |
| **Yearly spend** | What the next 12 months will cost, by month and by category |
| **Sign in with Google or an email code** | Optional. Puts your name on the app and fills in your email. Family members' emails are verified with a 6-digit code |
| **WhatsApp reminders (Premium, coming soon)** | Daily, every 3 days, weekly, monthly or quarterly on WhatsApp. Join the waitlist in the app |
| **Your own storage** | One-tap backup to a private folder in your own Google Drive, and restore on any browser |
| **Calendar** | Every due date for the month, to plan your spending |
| **Share** | Send any reminder on WhatsApp |
| **Looks good everywhere** | Phone, tablet and laptop layouts, light and dark mode |

<p>
  <img src="docs/screenshots/home-desktop.png" width="49%" alt="Home on a laptop" />
  <img src="docs/screenshots/family-desktop.png" width="49%" alt="Family on a laptop" />
  <img src="docs/screenshots/about-desktop.png" width="49%" alt="About" />
  <img src="docs/screenshots/home-desktop-dark.png" width="49%" alt="Dark mode on a laptop" />
</p>

## Privacy

- **Your reminders stay on your device.** There is no Yaad Karo database of your data.
- **Email alerts are opt-in.** Only the title, person, due date and alert days of active reminders are sent to the alert service, never amounts or notes.
- **Google sign-in is optional.** Your name, email and your family's contact details are kept on your device.
- **Backups go to your own Google Drive,** in the hidden app-data folder (`drive.appdata` scope): Yaad Karo can see only its own file, never your other files.

## Try it on your phone with Expo Go

You need [Node.js](https://nodejs.org) 20 or newer on a laptop, and the **Expo Go** app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent), [iPhone](https://apps.apple.com/app/expo-go/id982107779)).

```bash
git clone https://github.com/21f2001553/yaad-karo.git
cd yaad-karo
npm install
npx expo start
```

A QR code appears in the terminal. On Android, scan it from the Expo Go app; on iPhone, scan it with the Camera app. Keep the phone and laptop on the same Wi-Fi, or run `npx expo start --tunnel` if that doesn't connect.

In the app, open **Settings > Add sample reminders** to see a filled dashboard, and **Send a test notification** to check alerts.

To open the website version on the laptop instead, press `w` in the same terminal.

## Development

```bash
npm test          # unit tests for dates, renewals and alert planning
npm run typecheck # TypeScript
npm run lint      # ESLint
npm run build:web # static website in dist/
```

The website deploys to GitHub Pages on every push to `main` (`.github/workflows/pages.yml`).

### Project layout

```
src/
  app/            screens (Expo Router): tabs, add, edit, reminder detail
  components/     UI building blocks: brand, cards, month grid, forms, sidebar
  i18n/           all user-facing text (en.ts); add hi.ts / te.ts here
  lib/            pure logic: dates, categories, renewals, alert planning, notifications
  state/          reminders, family and account stores, on-device storage
tests/            Node test runner tests for src/lib
```

<a id="translations"></a>
### Adding a language (translations)

Every string on screen comes from `src/i18n/en.ts`. Copy it to `hi.ts` or `te.ts`, translate the values (keep the keys and `{placeholders}`), and register it in `src/i18n/index.ts`.

## Email alerts and Google Drive backup

Both are optional and free.

- **Email alerts:** a small Cloudflare Worker (`worker/`) stores only the title, person, due date and alert days of the reminders of people who turn on email alerts. It sends one email a day at 9:00 AM IST through [Brevo](https://www.brevo.com)'s free plan (300 emails a day). Every email has a one-click link to turn alerts off. Sign-up needs email confirmation, so nobody can subscribe someone else.
- **Sign in with Google and Drive backup (website):** the browser signs in with Google Identity Services (name, email and photo only) and, when you back up, and saves `yaad-karo-backup.json` in the hidden app-data folder of the user's own Drive (`drive.appdata` scope). No server is involved.

- **Email codes and the Premium waitlist:** the same Worker emails 6-digit codes (only a hash is stored, codes expire in 10 minutes, 5 tries) and saves WhatsApp Premium waitlist sign-ups (email, number, preferred rhythm). To see the waitlist, open Cloudflare > D1 > `yaad-karo` > Console and run `SELECT * FROM premium_interest ORDER BY created_at DESC;`.

### Setting them up

1. **Cloudflare:** create an API token from the "Edit Cloudflare Workers" template, add **D1: Edit**, and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as secrets of the GitHub environment `YadKaro` (Settings > Environments).
2. **Brevo:** verify a sender email, create an API key (it starts with `xkeysib-`), and add `BREVO_API_KEY` and `ALERT_FROM_EMAIL` as secrets of the same environment.
3. **Google:** create an OAuth "Web application" client with the Drive API enabled, add the website's origin, and save the client ID as the variable `GOOGLE_CLIENT_ID` in the same environment.
4. Re-run the "Deploy email alerts to Cloudflare" and "Deploy website to GitHub Pages" workflows.

To run the Worker locally: `cd worker && npm install && npx wrangler d1 migrations apply yaad-karo --local && npx wrangler dev --var DRY_RUN:1`. Emails are logged instead of sent, and `GET /__run-daily` runs the daily job by hand.

## Roadmap

The full feature checklist, with the status of every idea, is in [docs/ROADMAP-CHECKLIST.md](docs/ROADMAP-CHECKLIST.md).

- **Android APK and iOS app**, with phone alerts, Google sign-in, Drive backup and home-screen widgets
- **Desktop apps** for Windows, macOS and Linux
- **Smart scan:** photograph a policy or bill and the date fills in, read on the device
- **WhatsApp reminders** (Premium) on the rhythm you choose

## Contributing

Yaad Karo is in its **early, first-version stage**, and contributions are very welcome. Phone apps (Android and iOS), desktop apps (Windows, macOS, Linux) and smart scan are next on the [roadmap](CONTRIBUTING.md#roadmap-where-you-can-help-next). You can:

- **Report a bug or suggest a feature** in [Issues](https://github.com/21f2001553/yaad-karo/issues)
- **Translate** it to Marathi, Bengali, Gujarati or your language, finish the longer pages in Kannada, Tamil, Malayalam and the rest, or polish the Hindi and Telugu ([how](CONTRIBUTING.md#translations))
- **Suggest categories** and renewal rules for Indian paperwork
- **Improve the design** or accessibility
- **Write code:** pick a `good first issue` and open a pull request
- **Share it** with your family and star the repo

Read the [Contributing guide](CONTRIBUTING.md) to get set up in five minutes.

## Support and connect

Yaad Karo is free and ad-free. If it saves you a late fee, you can [offer a chai](https://21f2001553.github.io/yaad-karo/support) (₹49), a meal (₹149), or any amount by UPI at `tallamvisist@upi`.

Say hello on [LinkedIn](https://www.linkedin.com/in/visist-tallam/).

## Privacy, terms and security

- [Privacy Policy](PRIVACY.md): your data stays on your device
- [Terms of Use](TERMS.md)
- [Security policy](SECURITY.md): how to report a vulnerability privately
- [Acknowledgements](ACKNOWLEDGEMENTS.md)

## License

[MIT](LICENSE)
