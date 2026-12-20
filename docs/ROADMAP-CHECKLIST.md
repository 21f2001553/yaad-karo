# Yaad Karo feature checklist

> **Read this before every improvement round.** Before starting new work on Yaad Karo, go through this list: pick the next items, update their status, and add any new ideas at the bottom of the right section. When something ships, change its status and link the pull request.

Last reviewed: 20 December 2026

**Status key:** ✅ Done · 🟡 In progress · ⬜ Not started · ✏️ Changed shape (see note)

**Phases** follow the [launch plan](https://claude.ai/artifact/WVQ2L2hRiGnhECd7qrdo5a): 0 = now, 1 = Android launch, 2 = Premium, 3 = AI input, 4 = bots and wallet, 5 = revenue and research.

## Where we stand

| | Count |
| --- | --- |
| ✅ Done | 14 |
| 🟡 In progress | 2 |
| ✏️ Changed shape | 2 |
| ⬜ Not started | 36 |

---

## 1. Already in the app

These are built and live on the website. Keep them working as new features land.

| Status | Feature | Notes |
| --- | --- | --- |
| ✅ | 20 Indian categories with smart defaults | Insurance, vehicle, recharges, OTT, EMIs, gas, warranties, medicines and more |
| ✅ | Repeat rhythms and "Renewed" roll-forward | Once to yearly |
| ✅ | Phone alerts on chosen days (30, 7, 1 days before, on the day) | Fixed at 9:00 AM for now |
| ✅ | Free daily email alerts | Brevo free plan, 300 emails a day |
| ✅ | Family members and shared, encrypted family list | Invite by WhatsApp or email link |
| ✅ | Google Calendar and `.ics` export | |
| ✅ | 11 languages, light and dark mode | |
| ✅ | Yearly spend summary | By month and by category |
| ✅ | Auto-debits by bank | |
| ✅ | Sign in with Google or an email code | |
| ✅ | Automatic Google Drive backup | Hidden app-data folder |
| ✅ | Profile edit, reset app, delete account | |
| ✅ | Chai support page with UPI QR | |
| ✅ | Share a reminder on WhatsApp | |

## 2. Sri's feature list (19 December 2026)

| # | Status | Feature | Phase | Free or paid | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | 🟡 | Hide other categories once one is picked, while adding or editing a reminder | 0 | Free | [PR #21](https://github.com/21f2001553/yaad-karo/pull/21) is open, waiting for review |
| 9 | ⬜ | Time of day on each reminder | 0 | Free | Replaces the fixed 9:00 AM. Needed before alarms and WhatsApp |
| 2 | ⬜ | Alarms: full-screen alarm with sound for medicines and critical dues | 1 | Free | Android exact alarms; explain the permission on screen |
| 2 | ⬜ | Android and iPhone apps (EAS Build), desktop as an installable web app | 1 | Free | No `eas.json` yet. Play Store needs 12 testers for 14 days |
| 3 | ⬜ | Buy the domain (yaadkaro.in, and .com if free) | 0 | Not a feature | Then send email from alerts@yaadkaro.in |
| 3 | ⬜ | Copyright and trademark: file "Yaad Karo" in classes 9 and 42, put the owner's name in LICENSE and footer | 0 | Not a feature | LICENSE still says "Yaad Karo contributors" |
| 3 | ⬜ | Make the repo private before paid features are written | 0 | Not a feature | |
| 4 | ⬜ | Money manager: daily expenses beside the bills | 2 | Free | Amount, category, person, note. Feeds the spend view |
| 4 | ⬜ | Excel (.xlsx) export of expenses for a month or year | 2 | Free | |
| 2 | 🟡 | WhatsApp reminders | 2 | Premium | Waitlist is live in the app. Start Meta business verification early |
| 2 | ⬜ | Payment pipeline for Premium (Razorpay on web, Play Billing, Apple IAP) | 2 | n/a | One plan record in the Worker's database |
| 2 | ⬜ | Photo and document input: snap a bill, policy or prescription, or share a PDF into the app | 3 | Premium (a few free) | On-device text reading, then AI fills title, date and amount |
| 2 | ⬜ | In-app agent: "Add car insurance due 12 March, remind a week before" in any language | 3 | Premium (a few free) | Calls Claude through the Worker |
| 10 | ✏️ | Gmail connector, as bill forwarding to bills@yaadkaro.in | 3 | Premium | Reading Gmail directly needs a yearly Google security review |
| 2 | ⬜ | WhatsApp personal bot: reply "done", "snooze 2 days", or send a photo to add | 4 | Premium | |
| 2 | ⬜ | Voice call reminders for elderly parents | 4 | Family Care plan | In their language |
| 6 | ⬜ | Pull data from WhatsApp chats (export chat, share to Yaad Karo) | 4 | Premium | WhatsApp has no API for personal chats |
| 5 | ✏️ | Password wallet, as a document wallet: policy numbers, licence, PAN, card expiry, fingerprint lock | 4 | Free | Holding passwords is too risky for a small team |
| 10 | ⬜ | Small AI model on the phone | 5 | Premium | Research. Ship the cloud assistant first |
| 7 | ⬜ | Business revenue: recharges, OTT, insurance commissions | 5 | Free to users | See section 3 |
| 8 | ⬜ | Plan suggestions: cheaper-plan cards on renewals, partners pay behind the scenes | 5 | Free to users | Label partner offers clearly |

## 3. New ideas (20 December 2026)

### "Pay now" links on each reminder

We only open the provider's own app or website. Yaad Karo never touches money or passwords.

| Status | Feature | Phase | Notes |
| --- | --- | --- | --- |
| ⬜ | "Pay now" button that opens the official app or site per category: PhonePe or GPay for bills and recharges, insurer renewal page, Netflix account page, Amazon order | 2 | Some apps open only to their home screen, not the exact bill |
| ⬜ | Users can save their own link on a reminder (for example a society maintenance page) | 2 | |
| ⬜ | UPI and BBPS bill-pay link for electricity, gas, broadband, FASTag and EMIs | 2 | One link covers hundreds of billers |
| ⬜ | Allow only official domains for built-in links | 2 | So links never look like phishing |
| ⬜ | Start with the top 10 categories | 2 | Insurance, EMI, gas, recharge, OTT, Amazon and so on |

### Compare and earn

| Status | Feature | Phase | Notes |
| --- | --- | --- | --- |
| ⬜ | "Compare 3 quotes" next to "Renew with current insurer" | 5 | Through an IRDAI-licensed partner. We never advise |
| ⬜ | Affiliate links (Amazon, insurance comparison, recharge partners) | 5 | Commission when someone renews through us |
| ⬜ | Renewal price check: "Your Netflix went up ₹50, here's the cheaper plan" | 5 | |
| ⬜ | Forgotten subscription finder: "You pay for 3 OTT apps and used 1" | 5 | |

### More reasons to choose Yaad Karo

| Status | Feature | Phase | Notes |
| --- | --- | --- | --- |
| ⬜ | Warranty tracker: save the invoice photo, get a claim link before the warranty ends | 3 | The warranty category exists; photo and claim link do not |
| ⬜ | Family "paid" status: when a parent taps Pay and marks it done, everyone sees it | 2 | Builds on the shared family list |
| ⬜ | Category-aware forms: insurance asks for policy number, amount and due date | 2 | Partly there through category defaults |

## 4. What sets us apart from Google Calendar

Check each new feature against these. If it doesn't strengthen one of them, question it.

- [x] **It knows what a bill or policy is.** Categories come with the right rhythm and alert days.
- [x] **It sees the money.** Spend summary and auto-debits. Money manager will extend it.
- [ ] **The reminder reaches the right person in the right way.** WhatsApp and calls in their language are not built yet.
- [x] **Built for family.** Shared, encrypted family list is live. Calls for parents are next.
- [ ] **It does the typing for you.** Bill scanning and email forwarding are not built yet.
- [ ] **One tap to pay.** "Pay now" links are not built yet.

**The pitch:** "You'll never miss a payment or renewal again, and neither will your parents." Not "a better calendar."

## 5. Business setup (not code)

| Status | Step | When |
| --- | --- | --- |
| ⬜ | Udyam registration as a sole proprietor | Week 1 |
| ⬜ | Google Play developer account (USD 25) | Week 1 |
| ⬜ | Meta Business account and WhatsApp Business verification | Week 1 |
| ⬜ | 20 friends and family lined up as Android testers | Week 2 |
| ⬜ | Google OAuth consent screen verification | Week 2 |
| ⬜ | Apple Developer account (USD 99 a year) | Month 3 |
| ⬜ | Register a company once revenue is steady | Month 6 or later |

---

## How to use this checklist

1. Before an improvement round, read sections 2 and 3 and pick the next items, lowest phase first.
2. Update the status here in the same pull request that ships the feature, and link it.
3. Add new ideas to the right section with ⬜ and a phase.
4. Update "Last reviewed" and the counts at the top.
