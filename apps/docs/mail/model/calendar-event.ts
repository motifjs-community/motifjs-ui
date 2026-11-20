/** An event, in the fields the scheduler reads by default. */
export interface CalendarEvent {
    id: number;
    text: string;
    startDate: Date;
    endDate: Date;
    allDay?: boolean;
    description?: string;
    location?: string;
    recurrenceRule?: string;
    calendarId: string;
    /** `false` while its calendar is turned off. */
    visible?: boolean;
}
