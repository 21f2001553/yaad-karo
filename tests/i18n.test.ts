/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatDay, monthYear, setDateNames } from '../src/lib/dates.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import { hi } from '../src/i18n/hi.ts';
import { ja } from '../src/i18n/ja.ts';
import { kn } from '../src/i18n/kn.ts';
import { ko } from '../src/i18n/ko.ts';
import { ml } from '../src/i18n/ml.ts';
import { sv } from '../src/i18n/sv.ts';
import { ta } from '../src/i18n/ta.ts';
import { te } from '../src/i18n/te.ts';
import { zh } from '../src/i18n/zh.ts';

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const all = { hi, te, kn, ta, ml, fr, sv, ja, zh, ko };

test('every translation uses known keys and the same {placeholders} as English', () => {
  for (const [lang, dict] of Object.entries(all)) {
    for (const [key, value] of Object.entries(dict)) {
      assert.ok(key in en, `${lang}: unknown key ${key}`);
      assert.equal(placeholders(value as string), placeholders(en[key as keyof typeof en]), `${lang}: ${key}`);
    }
  }
});

test('the main screens are translated in every language', () => {
  const core = ['tab.home', 'home.empty.cta', 'form.save', 'detail.renewed', 'lang.choose', 'theme.toDark', 'category.occasions'] as const;
  for (const [lang, dict] of Object.entries(all)) for (const k of core) assert.ok(dict[k], `${lang} is missing ${k}`);
});

test('dates are written year first in Japanese and Korean, day first elsewhere', () => {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  setDateNames(months, months, ['日', '月', '火', '水', '木', '金', '土'], { y: '年', m: '月', d: '日' });
  assert.equal(formatDay('2026-12-17'), '2026年12月17日');
  assert.equal(monthYear(2026, 11), '2026年12月');
  const ko = months.map((m) => m.replace('月', '월'));
  setDateNames(ko, ko, ['일', '월', '화', '수', '목', '금', '토'], { y: '년 ', m: '월 ', d: '일' });
  assert.equal(formatDay('2026-12-17'), '2026년 12월 17일');
  const long = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  setDateNames(long, long.map((m) => m.slice(0, 3)), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  assert.equal(formatDay('2026-12-17', true), 'Thu, 17 Dec 2026');
  assert.equal(monthYear(2026, 11), 'December 2026');
});
