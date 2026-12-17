import { setDateNames } from '@/lib/dates';
import { en, type StringKey } from './en';
import { fr } from './fr';
import { hi } from './hi';
import { ja } from './ja';
import { kn } from './kn';
import { ko } from './ko';
import { ml } from './ml';
import { sv } from './sv';
import { ta } from './ta';
import { te } from './te';
import { zh } from './zh';

/**
 * A deliberately tiny translation layer. Every user-facing string goes
 * through t(). A missing translation falls back to English.
 */
export type Locale = 'en' | 'hi' | 'te' | 'kn' | 'ta' | 'ml' | 'fr' | 'sv' | 'ja' | 'zh' | 'ko';

/** Every language, in its own script, with its English name and a short badge. */
export const LOCALES: { id: Locale; label: string; english: string; short: string }[] = [
  { id: 'en', label: 'English', english: 'English', short: 'EN' },
  { id: 'hi', label: 'हिन्दी', english: 'Hindi', short: 'हि' },
  { id: 'te', label: 'తెలుగు', english: 'Telugu', short: 'తె' },
  { id: 'kn', label: 'ಕನ್ನಡ', english: 'Kannada', short: 'ಕ' },
  { id: 'ta', label: 'தமிழ்', english: 'Tamil', short: 'த' },
  { id: 'ml', label: 'മലയാളം', english: 'Malayalam', short: 'മ' },
  { id: 'fr', label: 'Français', english: 'French', short: 'FR' },
  { id: 'sv', label: 'Svenska', english: 'Swedish', short: 'SV' },
  { id: 'ja', label: '日本語', english: 'Japanese', short: '日' },
  { id: 'zh', label: '中文', english: 'Chinese', short: '中' },
  { id: 'ko', label: '한국어', english: 'Korean', short: '한' },
];

type Dictionary = Partial<Record<StringKey, string>>;
const dictionaries: Record<Locale, Dictionary> = { en, hi, te, kn, ta, ml, fr, sv, ja, zh, ko };

const DATE_NAMES: Record<Locale, { long: string[]; short: string[]; weekdays: string[] }> = {
  en: {
    long: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  hi: {
    long: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    short: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
    weekdays: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  },
  te: {
    long: ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జులై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'],
    short: ['జన', 'ఫిబ్ర', 'మార్చి', 'ఏప్రి', 'మే', 'జూన్', 'జులై', 'ఆగ', 'సెప్టెం', 'అక్టో', 'నవం', 'డిసెం'],
    weekdays: ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
  },
  kn: {
    long: ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'],
    short: ['ಜನ', 'ಫೆಬ್ರ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿ', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗ', 'ಸೆಪ್ಟೆಂ', 'ಅಕ್ಟೋ', 'ನವೆಂ', 'ಡಿಸೆಂ'],
    weekdays: ['ಭಾನು', 'ಸೋಮ', 'ಮಂಗಳ', 'ಬುಧ', 'ಗುರು', 'ಶುಕ್ರ', 'ಶನಿ'],
  },
  ta: {
    long: ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
    short: ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'],
    weekdays: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'],
  },
  ml: {
    long: ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'],
    short: ['ജനു', 'ഫെബ്രു', 'മാർ', 'ഏപ്രി', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗ', 'സെപ്റ്റം', 'ഒക്ടോ', 'നവം', 'ഡിസം'],
    weekdays: ['ഞാ', 'തി', 'ചൊ', 'ബു', 'വ്യാ', 'വെ', 'ശ'],
  },
  fr: {
    long: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    short: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    weekdays: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
  },
  sv: {
    long: ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'],
    short: ['jan.', 'feb.', 'mars', 'apr.', 'maj', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'],
    weekdays: ['sön', 'mån', 'tis', 'ons', 'tors', 'fre', 'lör'],
  },
  ja: {
    long: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    short: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    weekdays: ['日', '月', '火', '水', '木', '金', '土'],
  },
  zh: {
    long: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
    short: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
  },
  ko: {
    long: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    short: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
  },
};

/** Japanese, Chinese and Korean write dates year first: 2026年12月17日, 2026년 12월 17일. */
const YEAR_FIRST: Partial<Record<Locale, { y: string; m: string; d: string }>> = {
  ja: { y: '年', m: '月', d: '日' },
  zh: { y: '年', m: '月', d: '日' },
  ko: { y: '년 ', m: '월 ', d: '일' },
};

let current: Locale = 'en';

export function setLocale(locale: Locale) {
  current = dictionaries[locale] ? locale : 'en';
  const names = DATE_NAMES[current];
  setDateNames(names.long, names.short, names.weekdays, YEAR_FIRST[current]);
  if (typeof document !== 'undefined') document.documentElement.lang = current;
}

export function getLocale(): Locale {
  return current;
}

export function t(key: StringKey, params?: Record<string, string | number>): string {
  const template = dictionaries[current][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    params[name] !== undefined ? String(params[name]) : `{${name}}`,
  );
}

export type { StringKey };
