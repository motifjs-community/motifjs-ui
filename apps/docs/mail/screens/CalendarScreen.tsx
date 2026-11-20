import { Component, FromService, reactive, type ComponentBase } from '@motifx/core';
import { Calendar, CheckBox, Panel, Scheduler, SplitContainer, commands, toast, type RibbonCommand, type RibbonTab } from '@motifx-community/ui';
import { AppSettings } from '../AppSettings';
import { AgendaIcon, DayViewIcon, MailIcon, MonthIcon, NewEventIcon, PrintIcon, TodayIcon, WeekIcon, WorkWeekIcon, glyphIcon } from '../icons';
import type { CalendarEvent } from '../model/calendar-event';
import { CalendarModel, type CalendarView } from '../model/CalendarModel';
import { ComposeDesk } from '../parts/ComposeDesk';
import { lookGroups } from '../parts/look-groups';
import { shortTime } from '../parts/when';
import { ShellModel } from '../ShellModel';
import { LOCALE } from '../locale';

const VIEWS: { key: CalendarView; text: string; icon: () => ComponentBase; keys: string }[] = [
    { key: 'day', text: 'Day', icon: DayViewIcon, keys: 'Alt+1' },
    { key: 'workWeek', text: 'Work week', icon: WorkWeekIcon, keys: 'Alt+2' },
    { key: 'week', text: 'Week', icon: WeekIcon, keys: 'Alt+3' },
    { key: 'month', text: 'Month', icon: MonthIcon, keys: 'Alt+4' },
    { key: 'agenda', text: 'Agenda', icon: AgendaIcon, keys: 'Alt+5' }
];

const range = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' });

/** The calendar: a month to pick days from and the calendars to show at the side, the scheduler in the middle. */
export default class CalendarScreen extends Component<HTMLDivElement> {
    private readonly cal = FromService(CalendarModel)!;
    private readonly shell = FromService(ShellModel)!;
    private readonly desk = FromService(ComposeDesk)!;
    private readonly settings = FromService(AppSettings)!;
    private scheduler: Scheduler<CalendarEvent> | null = null;
    private readonly display = reactive({ hours: true, scale: 30, now: true });

    constructor() {
        super('div');
        this.addCommands();
        this.shell.show({
            tabs: this.tabs(),
            searchHint: 'Search events',
            query: () => '',
            search: text => this.find(text),
            status: () => `${range.format(this.cal.state.date)} · ${this.cal.calendars.filter(c => c.shown).length} of ${this.cal.calendars.length} calendars shown`
        });
    }

    override onConfigured(): void {
        this.class.add('ml-calendar');
    }

    addCommands(): void {
        const add = (c: Parameters<typeof commands.add>[0]) => commands.add({ category: 'Calendar', scope: this, ...c });
        add({ key: 'cal-new', text: '&New event', icon: NewEventIcon, shortcut: 'Alt+N', run: () => this.newEvent(false) });
        add({ key: 'cal-today', text: '&Today', icon: TodayIcon, shortcut: 'Alt+T', run: () => this.scheduler?.goToday() });
        add({ key: 'cal-previous', text: '&Previous', icon: glyphIcon('chevron-start'), shortcut: 'Alt+PageUp', run: () => this.scheduler?.previous() });
        add({ key: 'cal-next', text: 'Ne&xt', icon: glyphIcon('chevron-end'), shortcut: 'Alt+PageDown', run: () => this.scheduler?.next() });
        for (const v of VIEWS) add({ key: `cal-${v.key}`, text: v.text, icon: v.icon, shortcut: v.keys, checked: () => this.cal.state.view === v.key, run: () => this.showView(v.key) });
        add({ key: 'cal-edit', text: '&Open event', icon: glyphIcon('pencil'), enabled: () => !!this.cal.state.selected, run: () => void this.scheduler?.showAppointmentForm(this.cal.state.selected) });
        add({ key: 'cal-delete', text: '&Delete event', icon: glyphIcon('trash'), enabled: () => !!this.cal.state.selected, run: () => this.deleteSelected() });
        add({ key: 'cal-print', text: '&Print', icon: PrintIcon, run: () => void this.scheduler?.print() });
    }

    showView(view: CalendarView): void {
        this.cal.state.view = view;
        this.scheduler?.showView(view);
    }

    newEvent(allDay: boolean): void {
        const s = this.scheduler;
        if (!s) return;
        const start = new Date(this.cal.state.date);
        if (allDay) start.setHours(0, 0, 0, 0);
        else start.setHours(Math.max(9, new Date().getHours() + 1), 0, 0, 0);
        const end = new Date(start.getTime() + (allDay ? 86_400_000 : 3_600_000));
        void s.showAppointmentForm(null, { start, end, allDay, resources: { calendarId: 'mine' } });
    }

    async deleteSelected(): Promise<void> {
        const e = this.cal.state.selected;
        if (!e || !this.scheduler) return;
        if (await this.scheduler.deleteAppointment(e)) {
            this.cal.state.selected = null;
            this.shell.done(`“${e.text}” deleted.`);
        }
    }

    toggleCalendar(id: string, shown: boolean): void {
        const c = this.cal.calendars.find(x => x.id === id);
        if (!c) return;
        this.cal.setShown(c, shown);
        this.scheduler?.refresh();
    }

    /** Finds the next event whose name has the text, and shows its day. */
    find(text: string): void {
        const q = text.trim().toLowerCase();
        if (!q) return;
        const e = this.cal.events.filter(x => x.visible !== false && x.text.toLowerCase().includes(q)).sort((a, b) => Math.abs(a.startDate.getTime() - Date.now()) - Math.abs(b.startDate.getTime() - Date.now()))[0];
        if (!e) return;
        this.cal.state.date = new Date(e.startDate);
        this.scheduler?.showDate(e.startDate);
        this.scheduler?.scrollTo(e.startDate);
    }

    shareByMail(): void {
        const text = this.scheduler?.exportICalendar({ name: 'Ada’s calendar' });
        if (!text) return;
        this.desk.open({ mode: 'new', subject: 'My calendar for this week', body: 'Hi,\n\nHere is my calendar for this week.\n\nAda', attachments: [{ name: 'calendar.ics', size: new Blob([text]).size }] });
    }

    exportFile(): void {
        const text = this.scheduler?.exportICalendar({ name: 'Ada’s calendar' });
        if (!text) return;
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
        link.download = 'calendar.ics';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        toast.success('calendar.ics is saved.', { title: 'Export' });
    }


    tabs(): RibbonTab[] {
        const cal = this.cal;
        const d = this.display;
        const cmd = (command: string, extra: Partial<RibbonCommand> = {}): RibbonCommand => ({ key: command, command, ...extra });
        return [
            {
                key: 'home',
                text: '&Home',
                groups: [
                    {
                        key: 'cal-new',
                        text: 'New',
                        collapsible: false,
                        commands: [
                            {
                                key: 'cal-new',
                                command: 'cal-new',
                                size: 'large',
                                type: 'split',
                                menu: [
                                    { text: 'Event', icon: NewEventIcon, click: () => this.newEvent(false) },
                                    { text: 'All-day event', icon: TodayIcon, click: () => this.newEvent(true) },
                                    { text: 'Mail message', icon: MailIcon, click: () => this.desk.newMail() }
                                ]
                            }
                        ]
                    },
                    {
                        key: 'cal-go',
                        text: 'Go to',
                        priority: 2,
                        commands: [cmd('cal-today', { size: 'large' }), cmd('cal-previous'), cmd('cal-next')]
                    },
                    {
                        key: 'cal-arrange',
                        text: 'Arrange',
                        priority: 1,
                        commands: VIEWS.map(v => ({ key: `cal-${v.key}`, command: `cal-${v.key}`, type: 'toggle' as const, size: v.key === 'agenda' ? ('medium' as const) : ('large' as const), pressed: () => cal.state.view === v.key }))
                    },
                    {
                        key: 'cal-event',
                        text: 'Event',
                        commands: [cmd('cal-edit'), cmd('cal-delete'), { key: 'cal-mail', text: 'Email about it', icon: MailIcon, enabled: () => !!cal.state.selected, click: () => cal.state.selected && this.desk.newMail([], cal.state.selected.text) }]
                    },
                    {
                        key: 'cal-share',
                        text: 'Share',
                        priority: -1,
                        commands: [
                            { key: 'cal-share-mail', text: 'Email calendar', icon: MailIcon, size: 'large', click: () => this.shareByMail() },
                            cmd('cal-print'),
                            { key: 'cal-export', text: 'Export', glyph: 'download', click: () => this.exportFile() }
                        ]
                    }
                ]
            },
            {
                key: 'view',
                text: '&View',
                groups: [
                    {
                        key: 'cal-scale',
                        text: 'Time',
                        priority: 1,
                        commands: [
                            {
                                key: 'cal-time-scale',
                                text: 'Time scale',
                                glyph: 'clock',
                                size: 'large',
                                type: 'menu',
                                menu: [60, 30, 15].map(n => ({ text: `${n} minutes`, checked: () => d.scale === n, click: () => (d.scale = n) }))
                            },
                            { key: 'cal-hours', text: 'Day hours only', hint: 'Show 7:00 to 20:00 instead of the whole day', glyph: 'columns', type: 'toggle', pressed: () => d.hours, click: () => (d.hours = !d.hours) },
                            { key: 'cal-now', text: 'Current time', glyph: 'dash', type: 'toggle', pressed: () => d.now, click: () => (d.now = !d.now) }
                        ]
                    },
                    {
                        key: 'cal-calendars',
                        text: 'Calendars',
                        commands: cal.calendars.map(c => ({ key: `cal-show-${c.id}`, text: c.text, glyph: 'calendar', type: 'toggle' as const, pressed: () => c.shown, click: () => this.toggleCalendar(c.id, !c.shown) }))
                    },
                    ...lookGroups(this.settings)
                ]
            }
        ];
    }

    override onMounted(): void {
        if (this.shell.takeIntent() === 'new') this.newEvent(false);
    }

    override view() {
        const cal = this.cal;
        const resources = [{ field: 'calendarId', label: 'Calendar', items: cal.calendars, useColorAsDefault: true }];
        return (
            <SplitContainer class="ml-split" position={280} fixedPanel="first" firstMinSize={240} secondMinSize={560} splitterLabel="Calendar pane size">
                <Panel class="ml-pane ml-nav ml-calendar-side" scrollable="vertical">
                    <Calendar
                        class="ml-month"
                        value={() => cal.state.date}
                        showTodayButton
                        firstDayOfWeek={1}
                        onValueChanged={e => {
                            if (!e.value) return;
                            cal.state.date = e.value;
                            this.scheduler?.showDate(e.value);
                        }}
                    />
                    <h2 class="ml-side-title">My calendars</h2>
                    <div class="ml-calendar-list">
                        {cal.calendars.map(c => (
                            <div key={c.id} class="ml-calendar-item" style={`--ml-calendar-color: ${c.color}`}>
                                <CheckBox label={c.text} value={() => c.shown} onValueChanged={e => this.toggleCalendar(c.id, e.value === true)} />
                            </div>
                        ))}
                    </div>
                    <h2 class="ml-side-title">Coming up</h2>
                    <ul class="ml-upcoming">
                        {cal.upcoming(5).map(e => (
                            <li key={e.id} style={`--ml-calendar-color: ${cal.calendarOf(e)?.color ?? 'currentColor'}`}>
                                <strong>{e.text}</strong>
                                <span class="ml-quiet">{e.allDay ? 'All day' : shortTime(e.startDate)}</span>
                            </li>
                        ))}
                    </ul>
                </Panel>
                <div class="ml-pane ml-schedule">
                    <Scheduler<CalendarEvent>
                        class="ml-scheduler"
                        label="Calendar"
                        appointments={cal.events}
                        resources={resources}
                        views={VIEWS.map(v => v.key)}
                        currentView={cal.state.view}
                        currentDate={cal.state.date}
                        startDayHour={() => (this.display.hours ? 7 : 0)}
                        endDayHour={() => (this.display.hours ? 20 : 24)}
                        workStartHour={9}
                        workEndHour={18}
                        cellDuration={() => this.display.scale}
                        firstDayOfWeek={1}
                        showCurrentTime={() => this.display.now}
                        dimPast
                        ref={(s: Scheduler<CalendarEvent>) => (this.scheduler = s)}
                        onViewChanged={e => (cal.state.view = e.to as CalendarView)}
                        onDateChanged={e => (cal.state.date = e.to)}
                        onAppointmentClick={e => (cal.state.selected = e.appointment)}
                        onAppointmentAdded={e => this.shell.done(`“${e.appointment.text}” added to ${cal.calendarOf(e.appointment)?.text ?? 'the calendar'}.`)}
                        onAppointmentDeleted={() => (cal.state.selected = null)}
                    />
                </div>
            </SplitContainer>
        );
    }
}
