import type { CalendarEvent } from '../model/calendar-event';
import type { CalendarInfo } from '../model/calendar-info';

export function sampleCalendars(): CalendarInfo[] {
    return [
        { id: 'mine', text: 'Calendar', color: 'var(--mx-color-chart-series-1)', shown: true },
        { id: 'team', text: 'Website team', color: 'var(--mx-color-chart-series-2)', shown: true },
        { id: 'personal', text: 'Personal', color: 'var(--mx-color-chart-series-3)', shown: true },
        { id: 'holidays', text: 'Holidays', color: 'var(--mx-color-chart-series-4)', shown: false }
    ];
}

/** A day of this week (0 is Monday) at a time. */
function day(weekday: number, hour: number, minute = 0, weeks = 0): Date {
    const d = new Date();
    const monday = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - monday + weekday + weeks * 7);
    d.setHours(hour, minute, 0, 0);
    return d;
}

/** This week and the weeks around it: the team's meetings, the client, the release and some life. */
export function sampleEvents(): CalendarEvent[] {
    let id = 1;
    const event = (text: string, start: Date, end: Date, calendarId: string, extra: Partial<CalendarEvent> = {}): CalendarEvent => ({ id: id++, text, startDate: start, endDate: end, calendarId, ...extra });
    return [
        event('Stand-up', day(0, 9, 30, -2), day(0, 9, 45, -2), 'team', { recurrenceRule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', location: 'Team room' }),
        event('Design review', day(4, 14), day(4, 15, 30), 'team', { location: 'Studio, room 3', description: 'Final homepage and the dashboard icons.' }),
        event('One-to-one with Mert', day(1, 11), day(1, 11, 30), 'mine'),
        event('Call with Harbor Goods', day(2, 16), day(2, 17), 'mine', { description: 'Feedback on the product pages.', location: 'Video call' }),
        event('Content freeze', day(3, 0), day(4, 0), 'team', { allDay: true }),
        event('Go live', day(0, 10, 0, 1), day(0, 11, 0, 1), 'team', { description: 'The new website goes live.' }),
        event('Lunch with Priya', day(2, 12, 30), day(2, 13, 30), 'mine', { location: 'Corner café' }),
        event('Budget check', day(3, 10), day(3, 10, 45), 'mine', { description: 'Two lines with Daniel.' }),
        event('Yoga', day(1, 19), day(1, 20), 'personal', { recurrenceRule: 'FREQ=WEEKLY;BYDAY=TU,TH' }),
        event('Market with Zeynep and Can', day(5, 10), day(5, 13), 'personal'),
        event('Train to Berlin', day(0, 7, 45, 1), day(0, 12, 30, 1), 'mine', { description: 'Coach 12, seat 64.' }),
        event('Offsite', day(2, 0, 0, 2), day(4, 0, 0, 2), 'team', { allDay: true, location: 'Lake house' }),
        event('Interviews', day(3, 13), day(3, 16), 'team', { location: 'Studio, room 1' }),
        event('Dentist', day(4, 8, 30, -1), day(4, 9, 15, -1), 'personal'),
        event('Public holiday', day(4, 0, 0, 1), day(5, 0, 0, 1), 'holidays', { allDay: true })
    ];
}
