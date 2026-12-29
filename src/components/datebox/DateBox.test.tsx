import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { DateBox } from './DateBox';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 6; i++) await tick();
}

/** Types digits the way the browser reports them to a masked input. */
function typeKeys(b: DateBox, text: string) {
  const el = b.inputPart.element;
  for (const data of text) {
    el.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data }));
  }
}

function press(el: Element, key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e.defaultPrevented;
}

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const popupShown = (b: DateBox) => !!b.element.querySelector('.mx-popup') && !b.element.querySelector<HTMLElement>('.mx-popup')!.hidden;

describe('DateBox', () => {
  it('types a date in the locale’s order and writes it back through x-model', async () => {
    const s = reactive({ day: null as Date | null });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} label="&Day" locale="tr-TR" x-model={() => s.day} />);
    await settle();
    b.inputPart.element.focus();
    expect(b.inputPart.element.value).toBe('__.__.____');
    b.inputPart.element.setSelectionRange(0, 0);
    typeKeys(b, '2510');
    expect(s.day).toBeNull();
    expect(b.unfinished).toBe(true);
    typeKeys(b, '2026');
    expect(s.day).toEqual(day(2026, 10, 25));
    expect(b.inputPart.element.value).toBe('25.10.2026');

    s.day = day(2027, 1, 2);
    await settle();
    expect(b.inputPart.element.value).toBe('02.01.2027');
  });

  it('reads functions over plain data again on reState, writes a date set programmatically to x-model, and never changes your dates', async () => {
    const first = day(2026, 3, 1);
    const plain = { day: first, type: 'date' as 'date' | 'datetime' };
    const s = reactive({ day: null as Date | null });
    let b!: DateBox;
    let m!: DateBox;
    const host = page(
      <DateBox ref={(x: DateBox) => (b = x)} locale="tr-TR" value={() => plain.day} type={() => plain.type} />,
      <DateBox ref={(x: DateBox) => (m = x)} locale="tr-TR" x-model={() => s.day} />,
    );
    await settle();
    plain.day = day(2026, 4, 2);
    await settle();
    expect(b.inputPart.element.value).toBe('01.03.2026');
    host.reState();
    expect(b.inputPart.element.value).toBe('02.04.2026');
    plain.type = 'datetime';
    host.reState();
    expect(b.type).toBe('datetime');
    expect(first.getTime()).toBe(day(2026, 3, 1).getTime());
    const chosen = day(2026, 5, 3);
    m.value = chosen;
    expect(s.day?.getTime()).toBe(chosen.getTime());
    expect(chosen.getTime()).toBe(day(2026, 5, 3).getTime());
  });

  it('refuses a date that does not exist and says so when checked', async () => {
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="tr-TR" value={day(2026, 1, 1)} />);
    await settle();
    b.inputPart.element.focus();
    b.inputPart.element.select();
    typeKeys(b, '31022026');
    expect(b.value).toEqual(day(2026, 1, 1));
    expect(await b.validate()).toBe(false);
    expect(b.validationMessage).toBe('Enter a valid date.');
    await uiLocale.use('tr');
    await settle();
    expect(b.validationMessage).toBe('Geçerli bir tarih girin.');
  });

  it('checks min, max and disabled dates', async () => {
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="tr-TR" min={day(2026, 1, 1)} max={day(2026, 12, 31)} disabledDates={(d: Date) => d.getDay() === 0} />);
    await settle();
    b.value = day(2025, 6, 1);
    expect(await b.validate()).toBe(false);
    b.value = day(2026, 10, 25);
    expect(await b.validate()).toBe(false);
    b.value = day(2026, 10, 26);
    expect(await b.validate()).toBe(true);
  });

  it('opens a calendar from its button or Alt+Down and takes the day chosen there', async () => {
    const s = reactive({ day: day(2026, 10, 25) as Date | null });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="en-GB" x-model={() => s.day} showTodayButton />);
    await settle();
    const toggle = b.element.querySelector<HTMLButtonElement>('.mx-date-box__toggle')!;
    expect(toggle.getAttribute('aria-label')).toBe('Choose date');
    expect(toggle.getAttribute('aria-haspopup')).toBe('dialog');
    toggle.click();
    expect(popupShown(b)).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(b.element.querySelector('.mx-popup')!.getAttribute('role')).toBe('dialog');
    const focused = document.activeElement as HTMLElement;
    expect(focused.textContent).toBe('25');
    press(focused, 'ArrowRight');
    press(document.activeElement!, 'Enter');
    expect(s.day).toEqual(day(2026, 10, 26));
    expect(popupShown(b)).toBe(false);
    expect(document.activeElement).toBe(b.inputPart.element);

    press(b.inputPart.element, 'ArrowDown', { altKey: true });
    expect(popupShown(b)).toBe(true);
    expect(b.element.querySelector('.mx-calendar__today')).not.toBeNull();
  });

  it('closes on the day it already has too, which replaces a date not finished yet', async () => {
    const s = reactive({ day: day(2026, 10, 25) as Date | null });
    let changes = 0;
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="en-GB" x-model={() => s.day} onValueChanged={(e) => e.byUser && changes++} />);
    await settle();
    const text = b.inputPart.element.value;
    b.open();
    press(document.activeElement!, 'Enter');
    expect(popupShown(b)).toBe(false);
    b.inputPart.element.focus();
    b.inputPart.element.setSelectionRange(0, text.length);
    typeKeys(b, '1');
    press(b.inputPart.element, 'Enter');
    expect(b.inputPart.element.value).not.toBe(text);
    b.open();
    press(document.activeElement!, 'Enter');
    expect(popupShown(b)).toBe(false);
    expect(b.inputPart.element.value).toBe(text);
    expect([s.day, changes]).toEqual([day(2026, 10, 25), 0]);
  });

  it('picks a time from a list, and both with type="datetime"', async () => {
    const s = reactive({ at: new Date(2026, 9, 25, 10, 0) as Date | null });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} type="datetime" locale="tr-TR" timeStep={15} x-model={() => s.at} />);
    await settle();
    expect(b.inputPart.element.value).toBe('25.10.2026 10:00');
    b.open();
    await settle();
    const times =b.element.querySelector<HTMLElement>('.mx-date-box__times')!;
    const options = Array.from(times.querySelectorAll<HTMLElement>('[role="option"]'));
    expect(options.length).toBe(96);
    expect(times.querySelector('[data-active]')!.textContent).toBe('10:00');
    options.find((o) => o.textContent === '14:45')!.click();
    expect(s.at).toEqual(new Date(2026, 9, 25, 14, 45));
    b.open();
    const cell = Array.from(b.element.querySelectorAll<HTMLElement>('.mx-calendar__cell')).find((td) => td.textContent === '27' && !td.hasAttribute('data-outside'))!;
    cell.click();
    expect(s.at).toEqual(new Date(2026, 9, 27, 14, 45));
  });

  it('shows the value in a display format while it is not edited', async () => {
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="en-GB" displayFormat={{ dateStyle: 'long' }} value={day(2026, 10, 25)} />);
    await settle();
    expect(b.inputPart.element.value).toBe('25 October 2026');
    b.inputPart.element.focus();
    expect(b.inputPart.element.value).toBe('25/10/2026');
    b.inputPart.element.blur();
    expect(b.inputPart.element.value).toBe('25 October 2026');
  });

  it('empties with its clear button or Escape, and works programmatically', async () => {
    const b = new DateBox({ locale: 'tr-TR', clearButton: true, type: 'time' });
    page(b);
    b.value = new Date(2026, 0, 1, 8, 30);
    expect(b.inputPart.element.value).toBe('08:30');
    expect(b.element.querySelector('.mx-date-box__toggle')!.getAttribute('aria-label')).toBe('Choose time');
    expect(press(b.inputPart.element, 'Escape')).toBe(true);
    expect(b.value).toBeNull();
    b.value = new Date(2026, 0, 1, 9, 0);
    b.element.querySelector<HTMLButtonElement>('.mx-date-box__clear')!.click();
    expect(b.value).toBeNull();
    b.showPickerButton = false;
    expect(b.element.querySelector('.mx-date-box__toggle')).toBeNull();
  });

  it('types the seconds with showSeconds, and keeps those it does not show until the time is changed', async () => {
    const s = reactive({ seconds: false });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="tr-TR" type="time" showSeconds={() => s.seconds} value={new Date(2026, 0, 1, 10, 20, 30)} />);
    await settle();
    const el = b.inputPart.element;
    expect(el.value).toBe('10:20');
    el.focus();
    press(el, 'Enter');
    expect(b.value).toEqual(new Date(2026, 0, 1, 10, 20, 30));
    s.seconds = true;
    await settle();
    expect(el.value).toBe('10:20:30');
    el.select();
    typeKeys(b, '112233');
    expect(b.value).toEqual(new Date(2026, 0, 1, 11, 22, 33));
    b.showSeconds = false;
    el.select();
    typeKeys(b, '1122');
    expect(b.value).toEqual(new Date(2026, 0, 1, 11, 22, 33));
    el.select();
    typeKeys(b, '1123');
    expect(b.value).toEqual(new Date(2026, 0, 1, 11, 23, 0));
  });

  it('hands the first day of the week, the week numbers and the Today button to its calendar, open or not', async () => {
    const s = reactive({ first: 0 as number | null, weeks: true });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="en-GB" firstDayOfWeek={() => s.first} showWeekNumbers={() => s.weeks} value={day(2026, 10, 25)} />);
    await settle();
    b.open();
    const heads = () => Array.from(b.element.querySelectorAll('.mx-calendar thead th')).map((th) => th.getAttribute('abbr'));
    expect(heads()).toEqual([null, 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    expect(b.element.querySelector('.mx-calendar__today')).toBeNull();
    s.first = null;
    s.weeks = false;
    b.showTodayButton = true;
    await settle();
    expect(heads()[0]).toBe('Monday');
    b.element.querySelector<HTMLButtonElement>('.mx-calendar__today')!.click();
    expect(b.value!.toDateString()).toBe(new Date().toDateString());
    expect(popupShown(b)).toBe(false);
  });

  it('offers a time every timeStep minutes', async () => {
    const s = reactive({ step: 90 });
    let b!: DateBox;
    page(<DateBox ref={(x: DateBox) => (b = x)} locale="en-GB" type="time" timeStep={() => s.step} />);
    await settle();
    b.open();
    await settle();
    const times = () => Array.from(b.element.querySelectorAll('[role="option"]')).map((o) => o.textContent);
    expect(times().slice(0, 3)).toEqual(['00:00', '01:30', '03:00']);
    s.step = 60;
    await settle();
    expect(times().length).toBe(24);
  });

  it('keeps a floating label up while a placeholder or a date not finished yet is in the box, and clears that date', async () => {
    const b = new DateBox({ locale: 'tr-TR', labelMode: 'floating', placeholder: 'When', clearButton: true });
    page(b);
    await settle();
    expect(b.element.hasAttribute('data-placeholder')).toBe(true);
    b.placeholder = '';
    expect(b.element.hasAttribute('data-placeholder')).toBe(false);
    const el = b.inputPart.element;
    const empties = [() => b.clear(), () => press(el, 'Escape'), () => b.element.querySelector<HTMLButtonElement>('.mx-date-box__clear')!.click()];
    for (const empty of empties) {
      el.focus();
      typeKeys(b, '2510');
      expect(b.element.hasAttribute('data-filled')).toBe(true);
      empty();
      el.blur();
      expect([b.unfinished, b.element.hasAttribute('data-filled'), el.value]).toEqual([false, false, '']);
    }
  });
});
