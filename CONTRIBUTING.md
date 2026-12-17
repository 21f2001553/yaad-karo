# Contributing to Yaad Karo

Thank you for helping! Yaad Karo is a free, private reminder app for Indian households, and it gets better with every person who joins in. You don't need to be an expert, and you don't need to write code.

## Where we are

Yaad Karo is in its **early, first-version stage**: a working website with phone apps on the way. That makes it a great time to join, because ideas and code you add now shape the whole product. Contributions of every size are welcome, and first-time contributors especially.

## Roadmap: where you can help next

| Area | What's planned |
| --- | --- |
| **Phone apps** | Android APK and iOS app from the same Expo codebase: phone alerts, Google sign-in and Drive backup on mobile |
| **Desktop apps** | Windows, macOS and Linux apps (for example with Electron or Tauri), with system notifications |
| **Languages** | 11 are in (English, Hindi and Telugu in full; Kannada, Tamil, Malayalam, French, Swedish, Japanese, Chinese and Korean on the main screens). Next: Marathi, Bengali, Gujarati, and finishing the longer pages |
| **Family sharing on phones** | The encrypted family list works on the website; bring it to the phone app (needs Web Crypto on Hermes) |
| **Smart add** | Scan a policy, bill or receipt and fill in the date automatically, on the device |
| **Premium** | WhatsApp reminders on your chosen rhythm (daily, every 3 days, weekly, monthly, quarterly) |
| **Integrations** | Home-screen widgets, a live calendar subscription feed |
| **Accessibility** | Screen-reader polish, larger text, high-contrast mode |

Have another idea? [Open an issue](https://github.com/21f2001553/yaad-karo/issues/new?labels=idea). We read every one.

## Ways to help

| You like... | You can... |
| --- | --- |
| Using the app | [Report a bug](https://github.com/21f2001553/yaad-karo/issues/new?labels=bug) or [suggest a feature](https://github.com/21f2001553/yaad-karo/issues/new?labels=idea) |
| Languages | Translate the app to Marathi, Bengali, Gujarati or your language, finish the longer pages in the partial languages, or improve any wording ([how](#translations)) |
| Indian paperwork | Suggest categories and defaults: renewal cycles, documents, government deadlines |
| Design | Improve screens, icons, illustrations or accessibility |
| Code | Pick an issue labelled `good first issue` or `help wanted` and open a pull request |
| Writing | Improve the README, guides, or the About page |
| Spreading the word | Star the repo, share it with your family, or write about it |

## Set up

You need Node.js 20 or newer.

```bash
git clone https://github.com/21f2001553/yaad-karo.git
cd yaad-karo
npm install
npm run web        # opens the app in your browser
npm start          # scan the QR code with Expo Go on your phone
```

Before you open a pull request:

```bash
npm test           # unit tests
npm run typecheck  # TypeScript
npm run lint       # ESLint
```

The email-alerts service lives in `worker/` (Cloudflare Workers). See the README for running it locally.

## Pull requests

1. Fork the repo and create a branch from `main`.
2. Keep each pull request to one change, with a short description and a screenshot for anything visual.
3. Every user-facing string goes through `t()` in `src/i18n/en.ts`.
4. Privacy is the product: don't add tracking, ads or anything that sends reminders off the device without the person turning it on.

<a id="translations"></a>
## Translations

Every string on screen is in `src/i18n/en.ts`. To add a language:

1. Copy `src/i18n/hi.ts` to a new file such as `src/i18n/ta.ts`, and rename the export.
2. Translate the values from `en.ts`. Keep the keys and the `{placeholders}` exactly as they are.
3. Register it in `src/i18n/index.ts` (`LOCALES`, `dictionaries` and the month and weekday names) and open a pull request.

Hindi (`hi.ts`) and Telugu (`te.ts`) cover every page. Kannada, Tamil, Malayalam, French, Swedish, Japanese, Chinese and Korean cover the main screens; the longer pages (About, Features, Premium, Settings cards) still fall back to English. Native speakers, please fill these in or suggest better wording.

Partial translations are welcome: untranslated keys fall back to English.

## Security

Found a security problem? Please report it privately, as described in [SECURITY.md](SECURITY.md).

## Code of conduct

Be kind and patient. Everyone here is volunteering their time. Harassment or disrespect of any kind isn't welcome.

## Say hello

Connect with the maker on [LinkedIn](https://www.linkedin.com/in/visist-tallam/). If Yaad Karo helps your family, you can also [offer a chai](https://21f2001553.github.io/yaad-karo/support).
