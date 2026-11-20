import { LOCALE } from '../locale';

const clock = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' });
const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const date = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' });
const full = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'full', timeStyle: 'short' });

/** A time as a list shows it: the hour today, the day and hour this week, the date before. */
export function shortTime(d: Date): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d.getTime() >= today.getTime()) return clock.format(d);
    if (today.getTime() - d.getTime() < 6 * 86_400_000) return weekday.format(d);
    return date.format(d);
}

export function longTime(d: Date): string {
    return full.format(d);
}
