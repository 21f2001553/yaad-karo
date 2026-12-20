# Yaad Karo launch: your step-by-step guide

Target: **public on Google Play by 26 January 2027**, iPhone on the App Store in the same week, desktop available now.

The code side is done in the repository. What's left needs **you**, because it involves your identity, your money or your phone. The order matters: the Play Store's 14-day tester rule is the slowest part, so start there.

## The calendar

| When | What | Who |
|---|---|---|
| **Sun 20 – Tue 22 Dec** | Udyam registration, Play developer account, Apple developer account, new SIM for WhatsApp | You |
| **Tue 22 Dec** | Make the Play upload key and add 4 GitHub secrets (step 3) | You, 10 minutes |
| **Wed 23 Dec** | Add the Android sign-in client in Google Cloud (step 4) | You, 5 minutes |
| **Wed 23 – Sat 26 Dec** | First Play upload to closed testing. Invite 20 testers. | You, with the tester kit |
| **By Sun 27 Dec** | At least 12 testers have joined and installed. **The 14 days start now.** | Testers |
| **27 Dec – 10 Jan** | Testers use the app. Fixes ship as new builds. | Testers and Claude |
| **Sun 10 Jan** | Apply for production access in Play Console (Google takes up to 7 days) | You |
| **Early Jan** | iPhone: first build to TestFlight, then App Store review (1–3 days) | You and Claude |
| **~17 – 20 Jan** | Production release submitted on Play | You |
| **26 Jan** | Launch post 🚀 | You |

If the 12 testers aren't in by **31 December**, 26 January gets very tight. Recruit 20 so a few drop-outs don't matter.

## Budget (₹12,000)

| Item | Cost | Notes |
|---|---|---|
| Google Play developer account | $25 once, about ₹2,200 | For life |
| Apple Developer Program | $99 a year, about ₹8,700 | Needed only for iPhone |
| Prepaid SIM for WhatsApp Business | about ₹200 | Must be a number not on regular WhatsApp |
| Domain (optional) | about ₹800 a year | Can wait. The app works on the github.io address. |
| Udyam, Meta verification, Expo builds, GitHub builds | Free | |
| **Total** | **about ₹11,900** | Skip the domain to keep ₹800 spare |

WhatsApp messages cost about ₹0.12–0.15 each once Premium is live, and that's paid only as users join.

## 1. Udyam registration (free, 1 day)

1. Go to **udyamregistration.gov.in**, then "For New Entrepreneurs who are not Registered yet as MSME".
2. Use your Aadhaar and PAN. Type of organisation: **Proprietary**.
3. Name of enterprise: **Yaad Karo** (or your preferred trade name). Main activity: **Services**. NIC code: **62011** (writing, modifying, testing of computer program).
4. Save the Udyam certificate PDF. Meta and the Play organisation account both accept it.

## 2. Google Play developer account ($25)

1. Go to **play.google.com/console/signup** while signed in to the Google account that will own the app. It's best to use the same one as Google Cloud.
2. Choose **Yourself (personal account)**. It's quicker. An organisation account needs a D-U-N-S number, which takes 1–3 weeks.
3. Pay the $25, then complete **identity verification** (PAN or Aadhaar) and **Android device verification** with the Play Console app on your phone. This can take 1–3 days, so do it first.
4. Create the app: name **Yaad Karo**, default language **English (India)**, **App**, **Free**.

Personal accounts need **12 testers opted in for 14 days in a row** before the app can go public. `TESTERS.md` covers this.

## 3. Your Play upload key (10 minutes, once)

This key signs every Android build. Google keeps its own copy for the Play Store, so if you ever lose this key, Google can reset it.

On your laptop (Java needs to be installed; `keytool` comes with it):

```bash
keytool -genkeypair -v -storetype JKS -keystore yaad-karo-upload.jks \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Yaad Karo, C=IN"
```

It asks for a password. Pick a strong one and save it in your password manager. Then:

```bash
base64 -w0 yaad-karo-upload.jks > upload.b64     # on Mac: base64 -i yaad-karo-upload.jks -o upload.b64
```

In GitHub, open **yaad-karo > Settings > Secrets and variables > Actions > New repository secret** and add:

| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the contents of `upload.b64` |
| `ANDROID_KEYSTORE_PASSWORD` | the password you picked |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | the same password |

Back up `yaad-karo-upload.jks` somewhere safe, such as your Google Drive. **Never commit it** and never paste it in chat.

## 4. Google sign-in for the Android app (5 minutes)

Google only lets the app sign people in if it recognises the app's signing certificate.

1. In GitHub, open **Actions > Build Android app** and pick the latest run on `main`. The summary shows **SHA-1: …**. Copy it.
2. In **console.cloud.google.com**, pick the Yaad Karo project, then **APIs & Services > Credentials > Create credentials > OAuth client ID**.
3. Application type: **Android**. Package name: `app.yaadkaro`. SHA-1: the one you copied. Create.
4. After your first Play upload, open **Play Console > Test and release > App integrity > App signing**. Copy the **App signing key certificate SHA-1** and create a **second** Android client with it. (Play re-signs the app with Google's key, so Play installs need this one.)

You don't need to send anything to Claude. The app uses your existing Web client ID, which is already set up.

## 5. Build and upload Android

- **Testers' APK, automatic:** every merge to `main` updates
  `https://github.com/21f2001553/yaad-karo/releases/download/android-test/yaad-karo.apk`
- **Play Store bundle:** in GitHub, go to **Actions > Build Android app > Run workflow** on `main`. When it finishes, download the artifact. It contains `yaad-karo.aab`.
- In Play Console, go to **Test and release > Testing > Closed testing > Create track**, call it "Testers", then **Create release** and upload the `.aab`. Add your testers' Gmail addresses (or a Google Group) and roll out.

Before the first upload, Play Console asks you to fill in the **App content** forms. Copy the answers from `STORE-LISTING.md`.

## 6. Apple developer account ($99 a year)

1. On an iPhone, open the **Apple Developer** app, then **Account > Enroll now**, as an **Individual**. Your Apple ID needs two-factor authentication.
2. Indian cards sometimes fail with "Item not available". If that happens, enrolling through the Apple Developer app on iPhone (paid with Apple ID balance or card) usually works. Otherwise contact Apple Developer Support.
3. Approval takes 1–2 days. When it's approved, tell Claude.

### iPhone build (after approval)

1. Create a free account at **expo.dev**.
2. In Google Cloud, create an **iOS** OAuth client with bundle ID `app.yaadkaro`. Add its client ID to `eas.json` as `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (Claude can do this; the client ID is public).
3. On your laptop, in the project folder:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest build --platform ios --profile production
   npx eas-cli@latest submit --platform ios --latest
   ```
   EAS asks for your Apple ID and creates the certificates for you. No Mac is needed.
4. In **App Store Connect**, add testers in TestFlight, then fill in the listing from `STORE-LISTING.md` and submit for review.

## 7. WhatsApp Business (for Premium, after launch)

1. Buy a **new prepaid SIM** (about ₹200). The number must **not** be on WhatsApp or WhatsApp Business. If it is, delete that account first. Keep the SIM active, because it only needs to receive one code.
2. At **business.facebook.com**, create a Meta Business account named Yaad Karo, then go to **Settings > Security Centre > Start verification** and upload the Udyam certificate. This takes 2–10 days.
3. In **developers.facebook.com**, create an app and add the **WhatsApp** product. You get a free test number straight away, which is enough to build Premium.
4. Add your new SIM number under WhatsApp > API Setup and verify it with the SMS code.
5. Display name: **Yaad Karo**. It must match your business name or your website.

Premium (WhatsApp and calls) is planned after the 26 January launch. The free app launches with phone notifications and email alerts.

## 8. Desktop

Already live. On Windows or Mac, open the website in **Chrome or Edge** and click the **Install** icon in the address bar. In Safari on Mac, choose **File > Add to Dock**. It opens in its own window and now works without internet too.

## Where things live

- Store listing text and Play/Apple forms: `docs/launch/STORE-LISTING.md`
- Tester programme: `docs/launch/TESTERS.md`
- Android builds: `.github/workflows/android.yml`
- iPhone builds: `eas.json`
