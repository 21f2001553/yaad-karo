/// <reference types="node" />
// Writes PRIVACY.md, TERMS.md and ACKNOWLEDGEMENTS.md from src/content/legal.ts,
// so the repository and the app say the same thing. Run: npm run legal
import { writeFileSync } from 'node:fs';

import { ACKNOWLEDGEMENTS, PRIVACY, TERMS, type LegalDoc } from '../src/content/legal.ts';

function md(doc: LegalDoc): string {
  const out = [`# ${doc.title}`, '', doc.intro, ''];
  for (const s of doc.sections) {
    out.push(`## ${s.title}`, '');
    for (const b of s.body) out.push(b, '');
    if (s.bullets) out.push(...s.bullets.map((b) => `- ${b}`), '');
  }
  out.push('_This file is generated from `src/content/legal.ts`; edit it there and run `npm run legal`._', '');
  return out.join('\n');
}

writeFileSync('PRIVACY.md', md(PRIVACY));
writeFileSync('TERMS.md', md(TERMS));
writeFileSync('ACKNOWLEDGEMENTS.md', md(ACKNOWLEDGEMENTS));
console.log('Wrote PRIVACY.md, TERMS.md, ACKNOWLEDGEMENTS.md');
