import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { Scheduler } from './Scheduler';

interface Meeting {
  id?: number;
  text: string;
  startDate: Date;
  endDate: Date;
  allDay?: boolean;
  allowDrag?: boolean;
  allowDelete?: boolean;
}

const at = (day: number, hour: number, minute = 0) => new Date(2026, 9, day, hour, minute);
const tick = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
};
const made: Scheduler<Meeting>[] = [];

function make(props: Record<string, unknown> = {}) {
  const scheduler = new Scheduler<Meeting>({ currentDate: at(28, 0), firstDayOfWeek: 1, locale: 'en-GB', ...props });
  made.push(scheduler);
  return mount(scheduler);
}

const boxes = (s: Scheduler<Meeting>) => [...s.element.querySelectorAll<HTMLElement>('.mx-scheduler__appointment')].filter((b) => !b.hidden);
const textOf = (el: Element) => el.querySelector('.mx-scheduler__appointment-text')?.textContent;
const key = (el: Element, k: string, shift = false) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: shift, bubbles: true, cancelable: true }));

/**
 * jsdom lays nothing out: here the hours start at 8, a time row is 20 pixels high with a line of one pixel over its
 * cells (the row's own), and a day is 100 pixels wide. In a timeline of days a cell is 20 pixels wide and high.
 */
function layOut() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const cell = this.dataset.cell ?? this.querySelector<HTMLElement>(':scope > [data-cell]')?.dataset.cell;
    const [column, slot] = (cell ?? '0:-1').split(':').map(Number);
    if (cell && this.closest('.mx-scheduler__line-track')) return this.dataset.cell ? new DOMRect(column * 20, 0, 20, 20) : new DOMRect(0, 0, 700, 20);
    if (slot < 0) return this.matches('.mx-scheduler__all-day-cell, .mx-scheduler__all-day-grid *') ? new DOMRect(column * 100, -20, 100, 20) : new DOMRect(0, 0, 700, 700);
    return this.dataset.cell ? new DOMRect(column * 100, slot * 20 + 1, 100, 19) : new DOMRect(0, slot * 20, 700, 20);
  });
}
/** Where an hour of a day of the week shown is. */
const point = (day: number, hour: number) => ({ clientX: (day - 26) * 100 + 50, clientY: (hour - 8) * 40 });
const pointer = (el: EventTarget, type: string, place: { clientX: number; clientY: number }) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...place });
  Object.defineProperties(e, { pointerId: { value: 1 }, pointerType: { value: 'mouse' } });
  el.dispatchEvent(e);
};
/** Drags `el` by the mouse over the places given. */
const drag = async (el: Element, ...places: { clientX: number; clientY: number }[]) => {
  pointer(el, 'pointerdown', places[0]);
  for (const place of places.slice(1)) pointer(document, 'pointermove', place);
  await tick();
  pointer(document, 'pointerup', places[places.length - 1]);
  await tick();
};
const hours = (m: Meeting) => `${m.startDate.getDate()} ${m.startDate.toTimeString().slice(0, 5)}-${m.endDate.toTimeString().slice(0, 5)}`;

afterEach(async () => {
  for (const s of made.splice(0)) await s.dispose();
  vi.restoreAllMocks();
});

describe('Scheduler editing', () => {
  it('adds, changes and deletes in the array, asking first', async () => {
    const list = reactive([{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }]) as Meeting[];
    const asked: string[] = [];
    const told: string[] = [];
    const s = make({
      appointments: list,
      onAppointmentAdding: (e: { appointment: Partial<Meeting> }) => {
        asked.push('add');
        e.appointment.id = 9;
      },
      onAppointmentAdded: () => told.push('added'),
      onAppointmentUpdating: () => asked.push('update'),
      onAppointmentUpdated: () => told.push('updated'),
      onAppointmentDeleting: () => asked.push('delete'),
      onAppointmentDeleted: () => told.push('deleted'),
    });
    await tick();
    const added = await s.addAppointment({ text: 'Review', startDate: at(29, 14), endDate: at(29, 15) });
    expect(added?.id).toBe(9);
    expect(list.length).toBe(2);
    expect(await s.updateAppointment(list[0], { text: 'Daily' })).toBe(true);
    expect(list[0].text).toBe('Daily');
    expect(await s.deleteAppointment(list[1])).toBe(true);
    await tick();
    expect(list.map((m) => m.text)).toEqual(['Daily']);
    expect(boxes(s).map(textOf)).toEqual(['Daily']);
    expect(asked).toEqual(['add', 'update', 'delete']);
    expect(told).toEqual(['added', 'updated', 'deleted']);
  });

  it('an event can refuse, or make it wait for a promise', async () => {
    const list = reactive([{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }]) as Meeting[];
    let answer: (ok: boolean) => void = () => {};
    const s = make({
      appointments: list,
      onAppointmentDeleting: (e: { cancel: boolean }) => (e.cancel = true),
      onAppointmentUpdating: (e: { promise?: Promise<boolean> }) => (e.promise = new Promise((done) => (answer = done))),
    });
    await tick();
    expect(await s.deleteAppointment(list[0])).toBe(false);
    expect(list.length).toBe(1);
    const changing = s.updateAppointment(list[0], { text: 'Later' });
    await tick();
    expect(list[0].text).toBe('Standup');
    answer(true);
    expect(await changing).toBe(true);
    expect(list[0].text).toBe('Later');
    const refused = s.updateAppointment(list[0], { text: 'No' });
    await tick();
    answer(false);
    expect(await refused).toBe(false);
    expect(list[0].text).toBe('Later');
  });

  it('writes through the data source, whose rows follow', async () => {
    const rows: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }];
    const source = new data.DataSource<Meeting, number>({ adapter: new data.ArrayAdapter<Meeting, number>({ data: rows, key: 'id' }), loadMode: 'all' });
    const s = make({ dataSource: source, remoteFiltering: false });
    for (let i = 0; i < 4; i++) await tick();
    await s.addAppointment({ id: 2, text: 'Review', startDate: at(29, 14), endDate: at(29, 15) });
    await s.updateAppointment(source.rows[0], { text: 'Daily' });
    for (let i = 0; i < 4; i++) await tick();
    expect(source.rows.map((r) => r.text).sort()).toEqual(['Daily', 'Review']);
    expect(boxes(s).map(textOf).sort()).toEqual(['Daily', 'Review']);
    await s.deleteAppointment(source.rows.find((r) => r.text === 'Review')!);
    for (let i = 0; i < 4; i++) await tick();
    expect(boxes(s).map(textOf)).toEqual(['Daily']);
    source.dispose();
  });

  it('moves by the keys: the box goes, Enter saves, Escape takes it back', async () => {
    const list = reactive([{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }]) as Meeting[];
    const drops: string[] = [];
    const s = make({
      appointments: list,
      onMoveEnd: (e: { start: Date; byKeys: boolean }) => drops.push(`${e.start.getDate()} ${e.start.getHours()}:${e.start.getMinutes()} ${e.byKeys}`),
    });
    await tick();
    const box = boxes(s)[0];
    key(box, 'ArrowDown');
    key(box, 'ArrowRight');
    await tick();
    expect(box.dataset.draft).toBe('true');
    expect(box.style.getPropertyValue('--_column')).toBe('3');
    key(box, 'Enter');
    await tick();
    expect(drops).toEqual(['29 9:30 true']);
    expect(list[0].startDate).toEqual(at(29, 9, 30));
    expect(list[0].endDate).toEqual(at(29, 10, 30));
    expect(boxes(s)[0]).toBe(box);
    expect(box.dataset.draft).toBeUndefined();
    key(box, 'ArrowDown', true);
    await tick();
    key(box, 'Escape');
    await tick();
    expect(list[0].endDate).toEqual(at(29, 10, 30));
    expect(box.style.getPropertyValue('--_column')).toBe('3');
  });

  it('Shift and the arrows resize; an event can keep it from going somewhere', async () => {
    const list = reactive([{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }]) as Meeting[];
    const s = make({ appointments: list, onResizing: (e: { end: Date; cancel: boolean }) => (e.cancel = e.end.getHours() >= 11) });
    await tick();
    const box = boxes(s)[0];
    key(box, 'ArrowDown', true);
    await tick();
    expect(box.dataset.invalid).toBeUndefined();
    key(box, 'ArrowDown', true);
    await tick();
    expect(box.dataset.invalid).toBe('true');
    key(box, 'Enter');
    await tick();
    expect(list[0].endDate).toEqual(at(28, 10));
  });

  it('minDuration is the least a resize leaves, by the pointer from either edge and by the keys', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }];
    const st = reactive({ least: 45 });
    const s = make({ appointments: list, startDayHour: 8, snapMinutes: 15, minDuration: () => st.least });
    await tick();
    const box = boxes(s)[0];
    const edge = (name: string) => box.querySelector(`.mx-scheduler__resize[data-edge="${name}"]`)!;
    await drag(edge('end'), point(28, 11), point(28, 9.1));
    expect(hours(list[0])).toBe('28 09:00-09:45');
    await drag(edge('start'), point(28, 9), point(28, 9.7));
    expect(hours(list[0])).toBe('28 09:00-09:45');
    key(box, 'ArrowUp', true);
    key(box, 'Enter');
    await tick();
    expect(hours(list[0])).toBe('28 09:00-09:45');
    // Without one of its own it is the step.
    st.least = undefined as unknown as number;
    await tick();
    await drag(edge('end'), point(28, 9.75), point(28, 9.1));
    expect(hours(list[0])).toBe('28 09:00-09:15');
  });

  it('minDuration holds along a timeline of days too: a day that would leave less is not taken', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Repair', startDate: at(12, 9), endDate: at(15, 9) }];
    const s = make({ appointments: list, views: ['timelineMonth'], minDuration: 2 * 24 * 60 });
    await settled();
    const days = (day: number) => ({ clientX: (day - 1) * 20 + 10, clientY: 10 });
    const edge = (name: string) => boxes(s)[0].querySelector(`.mx-scheduler__resize[data-edge="${name}"]`)!;
    await drag(edge('end'), days(15), days(13));
    expect(list[0].endDate).toEqual(at(15, 9));
    await drag(edge('start'), days(12), days(14));
    expect(list[0].startDate).toEqual(at(12, 9));
    await drag(edge('end'), days(15), days(14));
    expect(list[0].endDate).toEqual(at(14, 9));
  });

  it('onMoveStart and onResizeStart come once, with the time it has, before it goes anywhere; canceled, it stays', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }];
    const log: string[] = [];
    let refuse = false;
    const say = (name: string) => (e: { start: Date; end: Date; byKeys: boolean; cancel: boolean }) => {
      log.push(`${name} ${e.start.getHours()}-${e.end.getHours()}${e.byKeys ? ' keys' : ''}`);
      if (refuse) e.cancel = true;
    };
    const s = make({
      appointments: list,
      startDayHour: 8,
      snapMinutes: 60,
      onMoveStart: say('moveStart'),
      onMoving: say('moving'),
      onMoveEnd: say('moveEnd'),
      onResizeStart: say('resizeStart'),
      onResizing: say('resizing'),
      onResizeEnd: say('resizeEnd'),
    });
    await tick();
    const box = boxes(s)[0];
    const end = box.querySelector('.mx-scheduler__resize[data-edge="end"]')!;
    // A press, and a move of a pixel or two: a click.
    pointer(box, 'pointerdown', point(28, 9.25));
    pointer(document, 'pointermove', point(28, 9.3));
    pointer(document, 'pointerup', point(28, 9.3));
    expect(log).toEqual([]);
    await drag(box, point(28, 9.25), point(28, 10.25), point(28, 11.25));
    expect(log.splice(0)).toEqual(['moveStart 9-11', 'moving 10-12', 'moving 11-13', 'moveEnd 11-13']);
    await drag(end, point(28, 13), point(28, 13.9));
    expect(log.splice(0)).toEqual(['resizeStart 11-13', 'resizing 11-14', 'resizeEnd 11-14']);
    refuse = true;
    await drag(box, point(28, 11.25), point(28, 12.25), point(28, 13.25));
    await drag(end, point(28, 14), point(28, 14.9), point(28, 15.9));
    key(box, 'ArrowDown');
    key(box, 'ArrowDown', true);
    await tick();
    expect(log).toEqual(['moveStart 11-14', 'resizeStart 11-14', 'moveStart 11-14 keys', 'resizeStart 11-14 keys']);
    expect(hours(list[0])).toBe('28 11:00-14:00');
    expect(box.dataset.draft).toBeUndefined();
  });

  it('by the keys, a move that goes on as a resize asks onResizeStart, and keeps the group it went to', async () => {
    const list = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11), roomId: 1 }];
    const log: string[] = [];
    let refuse = true;
    const s = make({
      appointments: list,
      views: ['timelineDay'],
      snapMinutes: 60,
      resources: [{ field: 'roomId', items: [{ id: 1, text: 'Atlas' }, { id: 2, text: 'Orion' }] }],
      groups: ['roomId'],
      onMoveStart: () => log.push('moveStart'),
      onResizeStart: (e: { cancel: boolean }) => {
        log.push('resizeStart');
        e.cancel = refuse;
      },
      onResizeEnd: () => log.push('resizeEnd'),
    });
    await settled();
    const box = () => boxes(s)[0];
    key(box(), 'ArrowDown');
    key(box(), 'ArrowRight', true);
    refuse = false;
    key(box(), 'ArrowRight', true);
    key(box(), 'ArrowRight', true);
    key(box(), 'Enter');
    await tick();
    expect(log).toEqual(['moveStart', 'resizeStart', 'resizeStart', 'resizeEnd']);
    expect(hours(list[0])).toBe('28 09:00-13:00');
    expect(list[0].roomId).toBe(2);
  });

  it('taken on the line between two time rows it keeps its place under the pointer', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }];
    const s = make({ appointments: list, startDayHour: 8 });
    await tick();
    await drag(boxes(s)[0], point(28, 10), point(29, 10.6));
    expect(hours(list[0])).toBe('29 09:30-11:30');
  });

  it('taken back with Escape, letting go is no click on the appointment', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }];
    let clicks = 0;
    const s = make({ appointments: list, startDayHour: 8, onAppointmentClick: () => clicks++ });
    await tick();
    const box = boxes(s)[0] as HTMLElement;
    pointer(box, 'pointerdown', point(28, 9.25));
    pointer(document, 'pointermove', point(28, 10.25));
    key(document.body, 'Escape');
    pointer(document, 'pointerup', point(28, 10.25));
    box.click();
    await tick();
    expect(clicks).toBe(0);
    expect(hours(list[0])).toBe('28 09:00-11:00');
  });

  it('let go where it was, nothing is saved', async () => {
    layOut();
    const list: Meeting[] = [{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 11) }];
    const saved: string[] = [];
    const s = make({ appointments: list, startDayHour: 8, onMoveEnd: () => saved.push('end'), onAppointmentUpdating: () => saved.push('update') });
    await tick();
    await drag(boxes(s)[0], point(28, 9.25), point(29, 9.25), point(28, 9.25));
    expect(saved).toEqual(['end']);
  });

  it("who may change what: editing, and the appointment's own fields winning", async () => {
    const list = reactive([
      { id: 1, text: 'Fixed', startDate: at(28, 9), endDate: at(28, 10), allowDrag: false },
      { id: 2, text: 'Free', startDate: at(28, 12), endDate: at(28, 13) },
    ]) as Meeting[];
    const s = make({ appointments: list, editing: { allowDeleting: false, confirmDelete: false } });
    await tick();
    const [fixed, free] = boxes(s);
    expect(fixed.dataset.draggable).toBeUndefined();
    expect(free.dataset.draggable).toBe('true');
    key(free, 'Delete');
    await tick();
    expect(list.length).toBe(2);
    s.editing = false;
    await tick();
    expect(free.dataset.draggable).toBeUndefined();
    expect(free.querySelectorAll('.mx-scheduler__resize:not([hidden])').length).toBe(0);
  });

  it('Delete on an appointment deletes it (asking first is a setting)', async () => {
    const list = reactive([{ id: 1, text: 'Standup', startDate: at(28, 9), endDate: at(28, 10) }]) as Meeting[];
    const s = make({ appointments: list, editing: { confirmDelete: false } });
    await tick();
    key(boxes(s)[0], 'Delete');
    await tick();
    expect(list.length).toBe(0);
    expect(s.element.querySelector('.mx-scheduler__live')?.textContent).toBe('Standup deleted');
  });
});
