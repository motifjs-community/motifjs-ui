import { errorHandler, reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { AppointmentClickEventArgs } from './appointment-click-event-args';
import type { CellClickEventArgs } from './cell-click-event-args';
import { Scheduler } from './Scheduler';

interface Meeting {
  id: number;
  text: string;
  startDate: Date;
  endDate: Date;
  allDay?: boolean;
}

const at = (day: number, hour: number, minute = 0) => new Date(2026, 9, day, hour, minute);
const tick = async () => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
};
const made: Scheduler<Meeting>[] = [];

function make(props: Record<string, unknown> = {}) {
  const scheduler = new Scheduler<Meeting>({
    currentDate: at(28, 0),
    firstDayOfWeek: 1,
    locale: 'en-GB',
    ...props,
  });
  made.push(scheduler);
  return mount(scheduler);
}

const boxes = (s: Scheduler<Meeting>) => [...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__appointment')].filter((b) => !b.hidden);
const textOf = (el: Element) => el.querySelector('.mx-scheduler__appointment-text')?.textContent;

/** jsdom lays nothing out: a time row is 20 pixels high here, from the top of the hours, and moves with their scroll. */
function layOut() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const slot = Number(this.closest<HTMLElement>('[data-cell]')?.dataset.cell?.split(':')[1] ?? -1);
    const scrolled = this.closest('.mx-scheduler__scroll')?.scrollTop ?? 0;
    return slot < 0 ? new DOMRect(0, 0, 700, 400) : new DOMRect(0, slot * 20 - scrolled, 100, 20);
  });
}

afterEach(async () => {
  for (const s of made.splice(0)) await s.dispose();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Scheduler', () => {
  it('shows a week of cells and its appointments, the column of each by its day', async () => {
    const s = make({
      appointments: [
        {
          id: 1,
          text: 'Standup',
          startDate: at(28, 9),
          endDate: at(28, 9, 30),
        },
        {
          id: 2,
          text: 'Trip',
          startDate: at(27, 0),
          endDate: at(29, 0),
          allDay: true,
        },
      ],
    });
    await tick();
    expect(s.element.dataset.view).toBe('week');
    expect(s.element.querySelectorAll('.mx-scheduler__cells [role="gridcell"]').length).toBe(7 * 48);
    const standup = s.element.querySelector<HTMLElement>('.mx-scheduler__layer .mx-scheduler__appointment')!;
    expect(textOf(standup)).toBe('Standup');
    expect(standup.style.getPropertyValue('--_column')).toBe('2');
    const bar = s.element.querySelector('.mx-scheduler__bars .mx-scheduler__appointment') as HTMLElement;
    expect(textOf(bar)).toBe('Trip');
    expect(bar.style.gridColumn).toBe('2 / span 2');
    expect(s.visibleRange).toEqual({ start: at(26, 0), end: at(2 + 31, 0) });
  });

  for (const kind of ['plain', 'reactive'] as const) {
    it(`reads a ${kind} array as it is: a change in place shows after refresh(), the moved appointment keeping its box`, async () => {
      const given: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }];
      const list = kind === 'plain' ? given : (reactive(given) as Meeting[]);
      const s = make({ appointments: list });
      await tick();
      const box = boxes(s)[0];
      list[0].startDate = at(29, 9);
      list[0].endDate = at(29, 10);
      await tick();
      expect(box.style.getPropertyValue('--_column')).toBe('2');
      s.refreshAppointment(list[0]);
      await tick();
      expect(boxes(s)[0]).toBe(box);
      expect(box.style.getPropertyValue('--_column')).toBe('3');
      list.push({
        id: 2,
        text: 'Review',
        startDate: at(29, 9, 30),
        endDate: at(29, 11),
      });
      await tick();
      expect(boxes(s).map(textOf)).toEqual(['Standup']);
      s.refresh();
      await tick();
      expect(boxes(s).map(textOf)).toEqual(['Standup', 'Review']);
      expect(boxes(s)[0]).toBe(box);
      expect(box.style.getPropertyValue('--_width')).toBe('0.5');
      expect(s.shownAppointments[0]).toBe(list[0]);
    });
  }

  it('moves by its view, asks first, and tells what it shows', async () => {
    const asked: string[] = [];
    const told: string[] = [];
    const s = make({
      onDateChanging: (e: { to: Date; cancel: boolean }) => {
        asked.push(e.to.toDateString());
        if (e.to.getDate() === 21) e.cancel = true;
      },
      onDateChanged: (e: { range: { start: Date } }) => told.push(e.range.start.toDateString()),
    });
    await tick();
    expect(s.next()).toBe(true);
    expect(s.currentDate.getDate()).toBe(4);
    expect(s.previous()).toBe(true);
    expect(s.previous()).toBe(false);
    expect(s.currentDate.getDate()).toBe(28);
    expect(asked.length).toBe(3);
    expect(told).toEqual([at(2 + 31, 0).toDateString(), at(26, 0).toDateString()]);
    expect(s.showView('month')).toBe(true);
    await tick();
    expect(s.element.dataset.view).toBe('month');
    expect(s.element.querySelectorAll('.mx-scheduler__month-grid [role="gridcell"]').length % 7).toBe(0);
    expect(s.next()).toBe(true);
    expect(s.currentDate.getMonth()).toBe(10);
  });

  it('draws the line at the time it is now as soon as the line is made, also when a day view comes back', async () => {
    const s = make({ currentDate: new Date() });
    await tick();
    const line = () => s.element.querySelector<HTMLElement>('.mx-scheduler__now');
    const share = () => {
      const now = new Date();
      return ((now.getHours() * 60 + now.getMinutes()) / (24 * 60)) * 100;
    };
    const drawnAt = () => parseFloat(line()!.style.getPropertyValue('inset-block-start'));
    expect(Math.abs(drawnAt() - share())).toBeLessThan(1);
    expect(s.showView('month')).toBe(true);
    await tick();
    expect(s.showView('week')).toBe(true);
    await tick();
    expect(line()).not.toBeNull();
    expect(Math.abs(drawnAt() - share())).toBeLessThan(1);
  });

  it('showCurrentTime takes the line away and brings it back, in the day columns and along a timeline', async () => {
    const st = reactive({ line: true });
    for (const view of ['week', 'timelineDay']) {
      st.line = true;
      const s = make({ currentDate: new Date(), views: [view], showCurrentTime: () => st.line });
      await settled();
      const lines = () => [...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__now')].filter((line) => !line.hidden).length;
      expect(lines()).toBe(1);
      st.line = false;
      await tick();
      expect(lines()).toBe(0);
      s.showCurrentTime = true;
      await tick();
      expect(lines()).toBe(1);
    }
  });

  it('scrolls the hours to scrollHour when shown and when it is set, not when the date changes', async () => {
    // The week it goes on to is not this one: with today in it, no hour set goes to the time it is now.
    vi.useFakeTimers({ toFake: ['Date'], now: at(28, 15) });
    layOut();
    const s = make({ scrollHour: 6, startDayHour: 2 });
    await settled();
    const scroll = s.element.querySelector<HTMLElement>('.mx-scheduler__scroll')!;
    // Two rows of 20 pixels an hour, from two o'clock.
    expect(scroll.scrollTop).toBe(4 * 40);
    s.scrollHour = 15;
    await settled();
    expect(scroll.scrollTop).toBe(13 * 40);
    scroll.scrollTop = 0;
    s.next();
    await settled();
    expect(scroll.scrollTop).toBe(0);
    s.scrollHour = null;
    await settled();
    expect(scroll.scrollTop).toBe(7 * 40);
  });

  it('without a scrollHour, opens at the work start; later in the day, an hour before now when today is shown', async () => {
    layOut();
    const openedAt = async (now: Date) => {
      vi.useFakeTimers({ toFake: ['Date'], now });
      const s = make();
      await settled();
      return s.element.querySelector<HTMLElement>('.mx-scheduler__scroll')!.scrollTop / 40;
    };
    expect(await openedAt(at(28, 8, 30))).toBe(9);
    expect(await openedAt(at(28, 9, 30))).toBe(9);
    expect(await openedAt(at(28, 15, 30))).toBe(14);
    // The week shown is not this one.
    expect(await openedAt(at(28 + 7, 15, 30))).toBe(9);
  });

  it('a view can be refused, and a view of its own settings wins over the scheduler', async () => {
    const told: string[] = [];
    const s = make({
      startDayHour: 8,
      endDayHour: 18,
      views: ['day', 'month', { type: 'week', name: 'twoWeeks', intervalCount: 2, startDayHour: 6 }],
      currentView: 'twoWeeks',
      onViewChanging: (e: { to: string; cancel: boolean }) => (e.cancel = e.to === 'day'),
      onViewChanged: (e: { from: string; to: string; byUser: boolean }) => told.push(`${e.from}>${e.to} ${e.byUser}`),
    });
    await tick();
    expect(s.resolvedView).toMatchObject({
      name: 'twoWeeks',
      intervalCount: 2,
      startDayHour: 6,
      endDayHour: 18,
    });
    expect(s.element.querySelectorAll('.mx-scheduler__date').length).toBe(14);
    expect(s.showView('day')).toBe(false);
    expect(s.currentView).toBe('twoWeeks');
    expect(told).toEqual([]);
    [...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__view-button')].find((b) => b.textContent === 'Month')!.click();
    expect(told).toEqual(['twoWeeks>month true']);
  });

  it('a click on an appointment comes with it and opens its tooltip, a double click its form; canceled, neither', async () => {
    const seen: string[] = [];
    let refuse = true;
    const say = (name: string) => (e: AppointmentClickEventArgs<Meeting>) => {
      seen.push(`${name} ${e.appointment.text} ${e.start.getHours()}-${e.end.getHours()} ${e.event.type}`);
      e.cancel = refuse;
    };
    const s = make({
      appointments: [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }],
      onAppointmentClick: say('click'),
      onAppointmentDblClick: say('double'),
      onFormOpening: (e: { cancel: boolean }) => {
        seen.push('form');
        e.cancel = true;
      },
    });
    await tick();
    const opened = () => boxes(s)[0].getAttribute('aria-expanded') === 'true' || !!document.querySelector('.mx-scheduler__tooltip');
    const double = () => boxes(s)[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    boxes(s)[0].click();
    double();
    await settled();
    expect(seen).toEqual(['click Standup 9-11 click', 'double Standup 9-11 dblclick']);
    expect(opened()).toBe(false);
    refuse = false;
    boxes(s)[0].click();
    await settled();
    expect(opened()).toBe(true);
    double();
    await settled();
    expect(seen.slice(2)).toEqual(['click Standup 9-11 click', 'double Standup 9-11 dblclick', 'form']);
  });

  it('selects cells with the keys and says so', async () => {
    const seen: (string | null)[] = [];
    const s = make({
      startDayHour: 8,
      onSelectionChanged: (e: { selection: { start: Date; end: Date } | null }) =>
        seen.push(e.selection ? `${e.selection.start.getHours()}-${e.selection.end.getHours()}` : null),
    });
    await tick();
    const cells = s.element.querySelector('.mx-scheduler__cells') as HTMLElement;
    const key = (k: string, shift = false) =>
      cells.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          shiftKey: shift,
          bubbles: true,
        }),
      );
    expect(s.selectCells({ start: at(28, 9), end: at(28, 10), allDay: false })).toBe(true);
    await tick();
    key('ArrowDown', true);
    key('ArrowDown', true);
    await tick();
    expect(s.selectedCells).toEqual({
      start: at(28, 9),
      end: at(28, 11),
      allDay: false,
      resources: null,
    });
    expect(s.element.querySelectorAll('[aria-selected="true"]').length).toBe(4);
    key('Escape');
    await tick();
    expect(s.selectedCells).toBeNull();
    expect(seen).toEqual(['9-10', '9-11', null]);
  });

  it('a month day that is full shows "+N more", and its list', async () => {
    const day = Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      text: `M${i + 1}`,
      startDate: at(28, 8 + i),
      endDate: at(28, 9 + i),
    }));
    let opened: number | null = null;
    const s = make({
      appointments: day,
      currentView: 'month',
      maxAppointmentsPerCell: 2,
      onMoreOpening: (e: { appointments: unknown[] }) => (opened = e.appointments.length),
    });
    await tick();
    const more = [...s.element.querySelectorAll<HTMLButtonElement>('.mx-scheduler__more')].find((b) => !b.hidden)!;
    expect(more.textContent).toBe('+4 more');
    expect(boxes(s).length).toBe(2);
    more.click();
    await tick();
    expect(opened).toBe(6);
    expect([...document.querySelectorAll('.mx-scheduler__more-item .mx-scheduler__more-text')].map((t) => t.textContent)).toEqual([
      'M1',
      'M2',
      'M3',
      'M4',
      'M5',
      'M6',
    ]);
  });

  it('finds appointments, and reads other field names', async () => {
    const s = make({
      fields: { key: 'code', start: 'from', end: 'to', text: 'title' },
      appointments: [
        {
          code: 'a',
          title: 'Call',
          from: '2026-10-28T09:00',
          to: '2026-10-28T10:00',
        },
      ],
    });
    await tick();
    expect(textOf(boxes(s)[0])).toBe('Call');
    expect(s.findAppointment('a')).toMatchObject({ title: 'Call' });
    expect(s.appointmentsIn(at(28, 9, 30), at(28, 9, 45)).length).toBe(1);
  });

  it('asks a data source for the days shown only', async () => {
    const rows: Meeting[] = [
      { id: 1, text: 'In', startDate: at(28, 9), endDate: at(28, 10) },
      { id: 2, text: 'Out', startDate: at(10, 9), endDate: at(10, 10) },
    ];
    const source = new data.DataSource<Meeting, number>({
      adapter: new data.ArrayAdapter<Meeting, number>({
        data: rows,
        key: 'id',
      }),
      loadMode: 'all',
    });
    const s = make({ dataSource: source });
    for (let i = 0; i < 6; i++) await tick();
    expect(source.rows.map((r) => r.text)).toEqual(['In']);
    expect(boxes(s).map(textOf)).toEqual(['In']);
    source.dispose();
  });

  it('workDays are the days of the work week and the ones shaded as work, also when set later', async () => {
    const s = make({ currentView: 'workWeek', startDayHour: 8, endDayHour: 18, workDays: [1, 3] });
    await tick();
    const days = () => `${s.visibleRange.start.getDate()}-${s.visibleRange.end.getDate()}, ${s.element.querySelectorAll('.mx-scheduler__all-day-cell').length} days`;
    /** The columns with a cell of the work hours. */
    const worked = () => [...new Set([...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__cells [data-work]')].map((c) => c.dataset.cell!.split(':')[0]))];
    expect(days()).toBe('26-29, 2 days');
    s.workDays = [2, 3, 4];
    await tick();
    expect(days()).toBe('27-30, 3 days');
    const off = (day: number) => s.checkTime({ id: 1, text: '', startDate: at(day, 10), endDate: at(day, 11) }, at(day, 10), at(day, 11)).offHours;
    expect([off(26), off(27)]).toEqual([true, false]);
    s.currentView = 'week';
    await tick();
    expect(worked()).toEqual(['1', '2', '3']);
    s.workDays = [6];
    await tick();
    expect(worked()).toEqual(['5']);
  });

  it('allDayLines is how many lines the all-day panel shows before "+N more"', async () => {
    const s = make({
      allDayLines: 2,
      appointments: Array.from({ length: 6 }, (_, i) => ({ id: i + 1, text: `T${i + 1}`, startDate: at(28, 0), endDate: at(29, 0), allDay: true })),
    });
    const panel = () => [boxes(s).length, [...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__more')].find((b) => !b.hidden)?.textContent];
    await tick();
    expect(panel()).toEqual([2, '+4 more']);
    s.allDayLines = 4;
    await tick();
    expect(panel()).toEqual([4, '+2 more']);
    // The line of "+1 more" takes the room of the last one.
    s.allDayLines = 5;
    await tick();
    expect(panel()).toEqual([6, undefined]);
  });

  it('onCellClick comes with the cell, by the mouse and by Space, from the hours, the all-day panel and a month', async () => {
    const seen: string[] = [];
    const s = make({
      startDayHour: 8,
      onCellClick: (e: CellClickEventArgs<Meeting>) => seen.push(`${e.event.type} ${e.cell.start.getDate()} ${e.cell.start.getHours()}-${e.cell.end.getHours()}${e.cell.allDay ? ' all day' : ''}`),
    });
    await tick();
    const click = (selector: string) => s.element.querySelector<HTMLElement>(selector)!.click();
    click('.mx-scheduler__cells [data-cell="2:4"]');
    click('.mx-scheduler__all-day-cell[data-cell="3:-1"]');
    s.selectCells({ start: at(28, 9), end: at(28, 10), allDay: false });
    await tick();
    expect(seen).toEqual(['click 28 10-10', 'click 29 0-0 all day']);
    s.element.querySelector('.mx-scheduler__cells')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    expect(seen.slice(2)).toEqual(['keydown 28 9-10']);
    s.currentView = 'month';
    await tick();
    click('[data-cell="0:-1"]');
    expect(seen.slice(3)).toEqual(['click 28 0-0 all day']);
  });

  it('announce says a new date, a new view and what was done; turned off, nothing', async () => {
    const list = reactive([] as Meeting[]);
    const s = make({ appointments: list });
    await tick();
    const said = () => s.element.querySelector('.mx-scheduler__live')!.textContent!.replace(/\s/g, ' ');
    expect(said()).toBe('');
    s.next();
    await tick();
    expect(said()).toBe('2 – 8 Nov 2026');
    s.showView('month');
    await tick();
    expect(said()).toBe('Month view, November 2026');
    await s.addAppointment({ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) });
    await tick();
    expect(said()).toBe('Standup added');
    // Nothing new is said: the last words stay.
    s.announce = false;
    s.next();
    await s.addAppointment({ id: 2, text: 'Review', startDate: at(28, 9), endDate: at(28, 10) });
    await tick();
    expect(said()).toBe('Standup added');
  });

  it('writes its texts from uiLocale, its own texts winning', async () => {
    const s = make({ texts: { schedulerAllDay: 'Whole day' } });
    await tick();
    expect(s.element.querySelector('.mx-scheduler__all-day-label')?.textContent).toBe('Whole day');
    expect(s.element.getAttribute('aria-label')).toBe('Scheduler');
    s.texts = { today: 'Now', schedulerLabel: 'Plan' };
    await tick();
    expect(s.element.querySelector('.mx-scheduler__all-day-label')?.textContent).toBe('All day');
    expect(s.element.querySelector('.mx-scheduler__today')?.textContent).toBe('Now');
    expect(s.element.getAttribute('aria-label')).toBe('Plan');
  });

  it('rows of cells that go with other hours leave nothing behind: drawn again, only the cells on the page are written', async () => {
    const errors: unknown[] = [];
    const stop = errorHandler.addListener((e) => errors.push(e));
    const s = make({ cellDuration: 30, startDayHour: 8, endDayHour: 18 });
    await tick();
    const cells = () => s.element.querySelectorAll('.mx-scheduler__cells .mx-scheduler__cell').length;
    const before = cells();
    s.cellDuration = 60;
    await tick();
    s.startDayHour = 10;
    await tick();
    s.reState();
    await tick();
    stop();
    expect(errors).toEqual([]);
    expect(cells()).toBe((before / 20) * 8);
  });

  it("print() marks the app's root in its window while the window prints, and takes the mark away after", async () => {
    const told: string[] = [];
    let refuse = false;
    const s = make({
      onPrinting: (e: { cancel: boolean }) => {
        told.push('printing');
        e.cancel = refuse;
      },
      onPrinted: () => told.push('printed'),
    });
    await tick();
    const seen: boolean[] = [];
    // With no app running, the app's root in the page is the body's component.
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      seen.push(document.body.hasAttribute('data-mx-print-one'), s.element.hasAttribute('data-print-one'));
    });
    try {
      expect(await s.print()).toBe(true);
      expect(print).toHaveBeenCalledTimes(1);
      expect(seen).toEqual([true, true]);
      expect([document.body.hasAttribute('data-mx-print-one'), s.element.hasAttribute('data-print-one'), document.documentElement.hasAttribute('data-mx-print-one')]).toEqual([false, false, false]);
      expect(told).toEqual(['printing', 'printed']);
      refuse = true;
      expect(await s.print()).toBe(false);
      expect(print).toHaveBeenCalledTimes(1);
      expect(told).toEqual(['printing', 'printed', 'printing']);
    } finally {
      print.mockRestore();
    }
  });
});
