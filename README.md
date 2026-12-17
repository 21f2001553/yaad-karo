# Yaad Karo · याद करो

**Every renewal, on time.** A free, open-source reminder app for Indian households: insurance, licences, cards, recharges, warranties, medicines, groceries, check-ups, pets, vehicle services and anything else with a due date.

- **Private by design:** your reminders stay on your device. No account, no server.
- **Phone alerts with no server:** local notifications at 9:00 AM on the days you choose (30, 7, 1 days before, on the day), and a daily nudge for 3 days if you forget.
- **Try it in your browser:** https://21f2001553.github.io/yaad-karo/
- **One codebase:** Android, iOS and the web, built with [Expo](https://expo.dev) (React Native + TypeScript).

<p>
  <img src="docs/screenshots/home.png" width="200" alt="Home dashboard" />
  <img src="docs/screenshots/add.png" width="200" alt="Add a reminder" />
  <img src="docs/screenshots/calendar.png" width="200" alt="Calendar" />
  <img src="docs/screenshots/home-dark.png" width="200" alt="Dark mode" />
</p>

## Features (day 1)

| Screen | What it does |
| --- | --- |
| Home | Overdue, this week, this month and later, coloured by urgency, with category filters and a one-tap **Renewed** button |
| Add / edit | 12 categories with smart defaults (PUC every 6 months, recharge every 28 days, rent agreement every 11 months...), title suggestions, date presets and a calendar picker, repeat, alert days, person, amount, provider, notes |
| Reminder | Details, upcoming alert times, Renewed (rolls a repeating item forward), Edit, Share on WhatsApp, Delete |
| Calendar | Month grid with a dot per due item; tap a day to see or add reminders |
| Settings | Turn on notifications, send a test alert, sample data, delete all data |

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

The website deploys to GitHub Pages on every push to `main` (`.github/workflows/pages.yml`). `vercel.json` is ready for Vercel too.

### Project layout

```
src/
  app/            screens (Expo Router): tabs, add, edit, reminder detail
  components/     UI building blocks: cards, month grid, form
  i18n/           all user-facing text (en.ts); add hi.ts / te.ts here
  lib/            pure logic: dates, categories, renewals, alert planning, notifications
  state/          reminders store and on-device storage
tests/            Node test runner tests for src/lib
```

### Adding a language

Every string on screen comes from `src/i18n/en.ts`. Copy it to `hi.ts` or `te.ts`, translate the values (keep the keys and `{placeholders}`), and register it in `src/i18n/index.ts`.

## Email alerts and Google Drive backup

Both are optional and free.

- **Email alerts:** a small Cloudflare Worker (`worker/`) stores only the title, person, due date and alert days of the reminders of people who turn on email alerts. It sends one email a day at 9:00 AM IST through [Brevo](https://www.brevo.com)'s free plan (300 emails a day). Every email has a one-click link to turn alerts off. Sign-up needs email confirmation, so nobody can subscribe someone else.
- **Google Drive backup (website):** the browser signs in with Google and saves `yaad-karo-backup.json` in the hidden app-data folder of the user's own Drive (`drive.appdata` scope). No server is involved.

### Setting them up

1. **Cloudflare:** create an API token from the "Edit Cloudflare Workers" template, add **D1: Edit**, and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as secrets of the GitHub environment `YadKaro` (Settings > Environments).
2. **Brevo:** verify a sender email, create an API key (it starts with `xkeysib-`), and add `BREVO_API_KEY` and `ALERT_FROM_EMAIL` as secrets of the same environment.
3. **Google:** create an OAuth "Web application" client with the Drive API enabled, add the website's origin, and save the client ID as the variable `GOOGLE_CLIENT_ID` in the same environment.
4. Re-run the "Deploy email alerts to Cloudflare" and "Deploy website to GitHub Pages" workflows.

To run the Worker locally: `cd worker && npm install && npx wrangler d1 migrations apply yaad-karo --local && npx wrangler dev --var DRY_RUN:1`. Emails are logged instead of sent, and `GET /__run-daily` runs the daily job by hand.

## Roadmap

- Custom categories, PIN or fingerprint lock, Drive backup in the phone app
- Hindi and Telugu
- Website hosting and an Android APK
- Family sharing, then a paid tier with WhatsApp, call and email alerts

## License

[MIT](LICENSE)
