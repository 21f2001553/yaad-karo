/**
 * Calendar connectors without any extra Google permission:
 * - googleCalendarUrl() opens Google Calendar's "new event" page, filled in.
 * - buildIcs() makes a standard .ics file that Google Calendar, Apple
 *   Calendar and Outlook can all import, with repeats and alarms.
 * Pure functions, so they are tested in tests/calendar.test.ts.
 */
import { addDays } from './dates.ts';
import type { Reminder, RepeatRule } from './types.ts';

const compact = (day: string) => day.replace(/-/g, '');

/** RFC 5545 recurrence rule for a repeat, or undefined for one-off reminders. */
export function rrule(rule: RepeatRule): string | undefined {
  switch (rule.kind) {
    case 'none':
      return undefined;
    case 'days':
      return rule.every % 7 === 0 ? `FREQ=WEEKLY;INTERVAL=${rule.every / 7}` : `FREQ=DAILY;INTERVAL=${rule.every}`;
    case 'months':
      return `FREQ=MONTHLY;INTERVAL=${rule.every}`;
    case 'years':
      return `FREQ=YEARLY;INTERVAL=${rule.every}`;
  }
}

function details(r: Reminder): string {
  const lines = [r.person && r.person !== 'Me' ? `For: ${r.person}` : '', r.provider ? `Provider: ${r.provider}` : '', r.notes ?? '', 'Added from Yaad Karo'];
  return lines.filter(Boolean).join('\n');
}

/** A link that opens Google Calendar with this reminder as an all-day event. */
export function googleCalendarUrl(r: Reminder): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: r.title,
    dates: `${compact(r.dueDate)}/${compact(addDays(r.dueDate, 1))}`,
    details: details(r),
  });
  const rule = rrule(r.repeat);
  if (rule) params.set('recur', `RRULE:${rule}`);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Escapes text for an .ics property value. */
export function icsText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

/** Folds lines longer than 75 octets, as the format requires. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ' ' + rest.slice(74);
  }
  out.push(rest);
  return out.join('\r\n');
}

/** One calendar file with every active reminder, alarms included. */
export function buildIcs(reminders: Reminder[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yaad Karo//Reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Yaad Karo'];
  for (const r of reminders) {
    if (r.status !== 'active') continue;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${r.id}@yaadkaro`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(r.dueDate)}`,
      `DTEND;VALUE=DATE:${compact(addDays(r.dueDate, 1))}`,
      `SUMMARY:${icsText(r.title)}`,
      `DESCRIPTION:${icsText(details(r))}`,
      'TRANSP:TRANSPARENT',
    );
    const rule = rrule(r.repeat);
    if (rule) lines.push(`RRULE:${rule}`);
    // Alarms at 9:00 AM on each alert day: -P{n}D plus 9 hours from midnight.
    for (const days of [...new Set(r.alertDays)].sort((a, b) => b - a)) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(r.title)}`, days === 0 ? 'TRIGGER:PT9H' : `TRIGGER:-P${days - 1}DT15H`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
