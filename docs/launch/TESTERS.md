# Tester programme

Goal: **at least 12 people (aim for 20) opted in to the Play closed test by 27 December and staying for 14 days**, because Google requires it before the app can go public. iPhone testers go through TestFlight, which has no 14-day rule.

## Who to ask

Friends and family with **Android phones** who will open the app a few times a week: parents, cousins, college friends, colleagues. People who actually pay EMIs, insurance and recharges give the best feedback. Mix in a few who prefer Hindi or Telugu.

Each tester needs a **Gmail address** (the one their Play Store uses).

## Setup in Play Console (once)

1. Create a Google Group, such as `yaad-karo-testers@googlegroups.com`, at groups.google.com. Set it so anyone with the link can join. Testers join the group, and you never type emails one by one.
2. Play Console > **Closed testing > Testers** > add the Google Group > Save.
3. Copy the **opt-in link** shown there (it looks like `https://play.google.com/apps/testing/app.yaadkaro`).

## Invite message (WhatsApp)

**English**

```
Hi! 👋 I've built an app called Yaad Karo. It reminds you about insurance renewals, EMIs, recharges, medicines, passport expiry and more, for the whole family.

Before it goes public on the Play Store, Google needs 12 people to test it for 2 weeks. Could you help? It takes 2 minutes:

1️⃣ Join this group with your Play Store Gmail: <GOOGLE GROUP LINK>
2️⃣ Open this link and tap "Become a tester": <PLAY OPT-IN LINK>
3️⃣ Install Yaad Karo from the Play Store link on that page

Please keep it installed for 14 days and open it every few days. Add a couple of real reminders! If anything feels broken or confusing, tap Settings → "Report a problem or idea", or just message me.

Thank you! 🙏
```

**Hindi**

```
नमस्ते! 👋 मैंने Yaad Karo नाम का ऐप बनाया है। यह इंश्योरेंस रिन्यूअल, EMI, रिचार्ज, दवाइयाँ, पासपोर्ट की एक्सपायरी जैसी चीज़ें पूरे परिवार के लिए याद दिलाता है।

Play Store पर आने से पहले Google को 12 लोगों से 2 हफ़्ते की टेस्टिंग चाहिए। क्या आप मदद करेंगे? बस 2 मिनट लगेंगे:

1️⃣ अपनी Play Store वाली Gmail से यह ग्रुप जॉइन करें: <GOOGLE GROUP LINK>
2️⃣ यह लिंक खोलें और "Become a tester" दबाएँ: <PLAY OPT-IN LINK>
3️⃣ उसी पेज से Yaad Karo इंस्टॉल करें

कृपया 14 दिन तक ऐप रखें और हर कुछ दिन में खोलें। कोई दिक्कत हो तो Settings → "समस्या या सुझाव भेजें" दबाएँ या मुझे मैसेज करें। धन्यवाद! 🙏
```

**Telugu**

```
నమస్తే! 👋 నేను Yaad Karo అనే యాప్ తయారు చేశాను. ఇన్సూరెన్స్ రిన్యూవల్, EMI, రీచార్జ్, మందులు, పాస్‌పోర్ట్ గడువు లాంటివి కుటుంబం మొత్తానికి గుర్తు చేస్తుంది.

Play Store లోకి రావడానికి ముందు Google కి 12 మంది 2 వారాలు టెస్ట్ చేయాలి. మీరు సహాయం చేస్తారా? 2 నిమిషాలే:

1️⃣ మీ Play Store Gmail తో ఈ గ్రూప్ లో చేరండి: <GOOGLE GROUP LINK>
2️⃣ ఈ లింక్ తెరిచి "Become a tester" నొక్కండి: <PLAY OPT-IN LINK>
3️⃣ అదే పేజీ నుండి Yaad Karo ఇన్‌స్టాల్ చేయండి

దయచేసి 14 రోజులు యాప్ ఉంచి, కొన్ని రోజులకు ఒకసారి తెరవండి. ఏదైనా సమస్య ఉంటే Settings → "సమస్య లేదా సూచన పంపండి" నొక్కండి లేదా నాకు మెసేజ్ చేయండి. ధన్యవాదాలు! 🙏
```

## Before Play is ready: the direct APK

Until the Play closed test is live, anyone on Android can try the latest build straight away:

**https://github.com/21f2001553/yaad-karo/releases/download/android-test/yaad-karo.apk**

Open it on the phone, tap to install, and allow "install unknown apps" for the browser when Android asks. When the Play version arrives, uninstall this one first, because the two are signed differently.

## What to ask testers to try (week 1)

1. Open the app, pick your language, and allow notifications.
2. Settings → "Send a test notification". Did it arrive in about 5 seconds?
3. Add 3 real reminders from different categories, such as insurance, recharge and medicine.
4. Add one that's due **tomorrow**, and check you get the alert at 9 AM.
5. Sign in with Google and check Settings says it's backed up to Drive.
6. Open the calendar and the spending summary.

## Week 2

1. Start a family list and invite one other tester.
2. Turn on email alerts and confirm the email arrives.
3. Switch to dark mode and to another language.
4. Uninstall, reinstall, sign in with Google again, and check that your reminders come back from Drive.

## Tracking

| # | Name | Gmail | Phone model | Joined group | Opted in | Installed | Feedback |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| … | | | | | | | |

Play Console > Closed testing shows how many testers are opted in. The 14 days count from when **12** are opted in, and they must **stay** opted in. If someone leaves, the clock can stall.

## When you apply for production (around 10 January)

Google asks a few questions. Honest short answers work best:

- **How did you recruit testers?** Friends, family and colleagues, invited through a Google Group.
- **How easy was it to recruit?** Easy, through personal contacts.
- **How did testers use the app?** They added real renewals, bills and medicines, tested alerts, Google Drive backup, family sharing and languages over two weeks.
- **Feedback and changes:** list 3–5 real fixes from tester reports (from the GitHub issues labelled `tester-feedback`).
- **Who is the app for?** Indian households who want to remember renewals, bills, EMIs and medicines for the whole family.
- **Is it ready?** Yes. Mention the fixes made and that no crashes are open.
