/**
 * Privacy Policy, Terms of Use and Acknowledgements. Plain English, kept in
 * one place so the in-app pages and the repository copies stay the same.
 * Written for an open-source project run by an individual in India; it is
 * not a substitute for advice from a lawyer.
 */
import { LINKEDIN_URL } from '../lib/support.ts';

export const LEGAL_UPDATED = '20 December 2026';
const ISSUES = 'https://github.com/21f2001553/yaad-karo/issues';

export interface LegalSection {
  title: string;
  body: string[];
  bullets?: string[];
}

export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

const CONTACT = `Open an issue at ${ISSUES} (mark it "privacy" and leave out personal details), or message the maintainer on LinkedIn at ${LINKEDIN_URL}. We aim to reply within 7 days and to resolve requests within 30 days.`;

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  intro: `Effective ${LEGAL_UPDATED}. Yaad Karo is a free, open-source reminder app maintained by an individual developer in India. It is built so that your reminders stay with you. This policy explains the little data that does leave your device, and only when you turn a feature on.`,
  sections: [
    {
      title: 'The short version',
      body: [],
      bullets: [
        'Your reminders, family list and profile are stored on your device (in this browser or on your phone). We do not receive them.',
        'No ads, no trackers, no analytics, and we never sell or rent data.',
        'Optional features (email alerts, email codes, the Premium waitlist) send only what they need, and you can turn them off at any time.',
        'Backups go to your own Google Drive, not to us.',
      ],
    },
    {
      title: 'Data that stays on your device',
      body: [
        'Reminders (title, category, due date, repeat, alert days, person, and optional amount, provider, notes and the auto-debit bank label you type, such as "HDFC savings"), family members (name, relation, colour, and optional email and phone), and your profile if you sign in. Clearing the app data or your browser storage, or using Settings > Delete all reminders, Reset app or Delete my account, removes it. A photo you choose for your profile is shrunk and kept on this device only.',
      ],
    },
    {
      title: 'Email alerts (optional)',
      body: [
        'If you turn on email alerts we store your email address and, for active reminders only, the title, person, due date and alert days. Amounts, providers, notes and auto-debit bank labels are never sent. We use this only to email you on your alert days.',
        'Turning email alerts off, in the app or with the link in any email, deletes your address and these reminder copies straight away.',
      ],
    },
    {
      title: 'Shared family list (optional)',
      body: [
        'If you start or join a shared family list, your reminders and family members are encrypted on your device (AES-256-GCM) before they are uploaded. The key is part of the invite link after the # sign, which browsers never send to us, so we store only encrypted data that we cannot read, plus a one-way hash used to check access.',
        'Anyone you give the invite link to can read and change the list, so share it only with family. Leaving keeps your own copy on your device. "Delete for everyone" removes the shared copy from our service immediately, and lists nobody has opened for over a year are deleted automatically.',
      ],
    },
    {
      title: 'Calendar export (optional)',
      body: [
        'Downloading a calendar file creates it on your device; nothing is sent to us. "Add to Google Calendar" opens Google Calendar with that one reminder filled in, and it is saved only if you press Save there, under Google\'s own privacy terms.',
      ],
    },
    {
      title: 'Email verification codes (optional)',
      body: [
        'When you sign in with an email code, or verify a family member\'s email, we store the email address and a one-way hash of the 6-digit code. The code expires in 10 minutes and the record is deleted when it is used, or within two days after it expires.',
      ],
    },
    {
      title: 'WhatsApp Premium waitlist (optional)',
      body: [
        'If you join the waitlist we store your email, WhatsApp number and how often you would like messages. We use it only to tell you when WhatsApp reminders launch. Ask us and we will remove you.',
      ],
    },
    {
      title: 'Google sign-in and Google Drive backup (optional)',
      body: [
        'Sign-in happens with Google, in your browser on the website or in Google\'s own sign-in sheet in the Android and iPhone apps. Google shares your name, email address and profile photo with the app; they are kept on your device only. Backups are saved to a hidden app folder in your own Google Drive (the drive.appdata permission), which lets Yaad Karo see only its own backup file and none of your other files. When you sign in with Google, the same screen asks for this folder and, if you allow it, the app backs up automatically a few seconds after each change; you can untick Drive there and back up by hand instead. Our servers never receive your Google data or tokens.',
        'Yaad Karo\'s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. You can remove access at any time at myaccount.google.com/permissions.',
      ],
    },
    {
      title: 'Family members\' details',
      body: [
        'If you add someone else\'s name, email or phone number, please make sure they are happy for you to do so. Their details stay on your device. We only email a family member when you ask us to verify their address, and the code is meant to be shared with you by them, which confirms they agree.',
      ],
    },
    {
      title: 'Security and abuse prevention',
      body: [
        'Connections use HTTPS. Codes are stored hashed. To stop the email features being misused, we keep short-lived counters keyed by a one-way hash of the network address; they are deleted within a day. Our hosting providers may keep standard access logs for a short time.',
      ],
    },
    {
      title: 'Service providers',
      body: ['We use a few providers to run the optional features, each under its own privacy terms:'],
      bullets: [
        'Cloudflare (email-alerts service, encrypted family lists, database and website hosting)',
        'Brevo (sending emails)',
        'GitHub Pages (website hosting)',
        'Google (sign-in and Drive backup, only if you use them)',
        'Apple (Sign in with Apple in the iPhone app, only if you use it; Apple may give us a private relay email address instead of your real one)',
      ],
    },
    {
      title: 'Your rights',
      body: [
        'Under India\'s Digital Personal Data Protection Act, 2023 you can ask to see, correct or erase your data, withdraw consent at any time, nominate someone to act for you, and raise a grievance. Most of this you can do yourself in the app, under Settings: edit your name and photo, turn off email alerts, reset the app, sign out, or use Delete my account, which removes your data on this device, your Google Drive backup and your email alerts at once. For anything else, contact us.',
      ],
    },
    {
      title: 'Children',
      body: [
        'Yaad Karo is meant for adults managing their household. Parents can add reminders for their children (such as vaccinations or school fees); this stays on the parent\'s device. We do not knowingly collect data directly from children.',
      ],
    },
    {
      title: 'Changes and contact',
      body: [`If this policy changes, we will update the date above and note it in the app. ${CONTACT}`],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Terms of Use',
  intro: `Effective ${LEGAL_UPDATED}. By using Yaad Karo you agree to these terms. They are short on purpose.`,
  sections: [
    {
      title: 'Free and open source',
      body: [
        'Yaad Karo is free to use. The source code is available under the MIT License, which lets you use, copy, change and share it. The software is provided "as is", without warranty of any kind.',
      ],
    },
    {
      title: 'Reminders are a helping hand',
      body: [
        'Yaad Karo helps you remember dates, but you remain responsible for your own renewals, payments and deadlines. Always check the exact dates and amounts with your insurer, bank, school, government office or other provider. The auto-debit list is only a reminder from what you typed; it is not connected to any bank and cannot see your balance.',
        'Alerts can be delayed or missed: phones can block notifications, browsers cannot alert when closed, and emails can land in spam. We are not liable for any fine, penalty, late fee, lapsed policy, missed payment or other loss that comes from a missed or wrong reminder.',
      ],
    },
    {
      title: 'Fair use',
      body: ['Please do not:'],
      bullets: [
        'add other people\'s email addresses or phone numbers without their permission;',
        'use the email features to send spam or to harass anyone;',
        'try to break, overload or get around the limits of the service;',
        'store anything illegal, or full card numbers, passwords or one-time passwords in your reminders.',
      ],
    },
    {
      title: 'Optional services',
      body: [
        'Email alerts, email codes and the waitlist are free, best-effort services that we may change, limit or stop, for example if free quotas run out. We will try to give notice in the app.',
      ],
    },
    {
      title: 'Supporting the project',
      body: [
        '"Offer a chai" payments are voluntary gifts to the maintainer to support development. They do not buy any product, service or feature, are non-refundable except where the law requires, and are not donations to a charity (no tax receipt or 80G benefit).',
      ],
    },
    {
      title: 'Premium',
      body: [
        'Joining the WhatsApp Premium waitlist does not commit you to buy anything. If Premium launches, its price and terms will be shown clearly before you pay.',
      ],
    },
    {
      title: 'Third parties and trademarks',
      body: [
        'Google, Gmail and Google Drive are trademarks of Google LLC. WhatsApp is a trademark of WhatsApp LLC. UPI is a trademark of NPCI. Netflix, Amazon Prime, JioHotstar, bank names such as SBI, HDFC and ICICI, and temple, yatra or travel booking names such as Tirumala, Sabarimala, Char Dham and IRCTC appear only as examples. Yaad Karo only reminds you; it does not book darshan, tickets or travel, and it does not connect to any bank. Yaad Karo is not affiliated with, endorsed by or sponsored by any of them. Your use of their services is governed by their own terms.',
      ],
    },
    {
      title: 'Liability',
      body: [
        'To the extent the law allows, the maintainer and contributors are not liable for any indirect or consequential loss, and our total liability for anything to do with the app is limited to the amount you paid us in the previous 12 months (which for most people is zero).',
      ],
    },
    {
      title: 'Law and changes',
      body: [
        `These terms are governed by the laws of India. If they change, we will update the date above. ${CONTACT}`,
      ],
    },
  ],
};

export const ACKNOWLEDGEMENTS: LegalDoc = {
  title: 'Acknowledgements',
  intro: 'Yaad Karo stands on the shoulders of open-source projects and free services. Thank you to everyone who builds them.',
  sections: [
    {
      title: 'Open-source software',
      body: [],
      bullets: [
        'Expo, Expo Router and React Native (MIT)',
        'React and React Native Web (MIT)',
        'Ionicons icon set (MIT)',
        'AsyncStorage (MIT)',
        'node-qrcode for UPI QR codes (MIT)',
        'Wrangler and the Cloudflare Workers runtime (MIT / Apache 2.0)',
      ],
    },
    {
      title: 'Fonts',
      body: [],
      bullets: ['Poppins by Indian Type Foundry (SIL Open Font License 1.1)', 'Noto Sans Devanagari by Google, used in the logo artwork (SIL Open Font License 1.1)'],
    },
    {
      title: 'Services',
      body: [],
      bullets: ['GitHub Pages and Cloudflare for hosting', 'Cloudflare Workers and D1 for email alerts', 'Brevo for sending email', 'Google Identity Services and Google Drive for sign-in and backups'],
    },
    {
      title: 'Community',
      body: [
        'Thanks to every family that tried the first version, reported a bug or suggested a category, and to every contributor on GitHub. The bell-and-diya logo was drawn for this project and is part of the MIT-licensed repository.',
      ],
    },
  ],
};
