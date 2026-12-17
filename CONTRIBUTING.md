# Contributing to Yaad Karo

Thank you for helping! Yaad Karo is a free, private reminder app for Indian households, and it gets better with every person who joins in. You don't need to be an expert, and you don't need to write code.

## Ways to help

| You like... | You can... |
| --- | --- |
| Using the app | [Report a bug](https://github.com/21f2001553/yaad-karo/issues/new?labels=bug) or [suggest a feature](https://github.com/21f2001553/yaad-karo/issues/new?labels=idea) |
| Languages | Translate the app to Hindi, Telugu, Tamil, Kannada, Marathi, Bengali or your language ([how](#translations)) |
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

1. Copy `src/i18n/en.ts` to `src/i18n/hi.ts` (or `te.ts`, `ta.ts`...).
2. Translate the values. Keep the keys and the `{placeholders}` exactly as they are.
3. Register it in `src/i18n/index.ts` and open a pull request.

Partial translations are welcome: untranslated keys fall back to English.

## Code of conduct

Be kind and patient. Everyone here is volunteering their time. Harassment or disrespect of any kind isn't welcome.

## Say hello

Connect with the maker on [LinkedIn](https://www.linkedin.com/in/visist-tallam/). If Yaad Karo helps your family, you can also [offer a chai](https://21f2001553.github.io/yaad-karo/support).
