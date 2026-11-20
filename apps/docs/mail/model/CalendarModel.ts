import { reactive, untracked } from '@motifx/core';
import { sampleCalendars, sampleEvents } from '../data/sample-calendar';
import type { CalendarEvent } from './calendar-event';
import type { CalendarInfo } from './calendar-info';

export type CalendarView = 'day' | 'workWeek' | 'week' | 'month' | 'agenda';

/**
 * The calendars and their events, the day and the view shown. The scheduler writes the events it adds, changes and
 * deletes into `events` itself; a calendar turned off hides its events through their `visible` field.
 */
export class CalendarModel {
    readonly calendars = reactive(sampleCalendars());
    readonly events: CalendarEvent[] = sampleEvents();
    readonly state = reactive({
        view: 'workWeek' as CalendarView,
        date: new Date(),
        selected: null as CalendarEvent | null
    });

    constructor() {
        this.calendars.forEach(c => this.applyShown(c));
    }

    /** The calendar of an event. Its color and name do not change, so nothing follows the calendars for it. */
    calendarOf(e: CalendarEvent): CalendarInfo | undefined {
        return untracked(() => this.calendars.find(c => c.id === e.calendarId));
    }

    setShown(c: CalendarInfo, shown: boolean): void {
        c.shown = shown;
        this.applyShown(c);
    }

    applyShown(c: CalendarInfo): void {
        for (const e of this.events) if (e.calendarId === c.id) e.visible = c.shown;
    }

    /** Today's and the coming events, for the other screens. */
    upcoming(count: number): CalendarEvent[] {
        const now = Date.now();
        return this.events
            .filter(e => !e.recurrenceRule && e.visible !== false && e.endDate.getTime() > now)
            .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
            .slice(0, count);
    }
}
