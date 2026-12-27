import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { ColorBox } from '../../components/colorbox/ColorBox';
import { ComboBox } from '../../components/combobox/ComboBox';
import { DateBox } from '../../components/datebox/DateBox';
import { DateRangeBox } from '../../components/daterangebox/DateRangeBox';
import { DropDown } from '../../components/dropdown/DropDown';
import { HtmlEditor } from '../../components/htmleditor/HtmlEditor';
import { TagBox } from '../../components/tagbox/TagBox';
import type { Field } from './Field';
import { Popup } from '../popup/Popup';

const CITIES = ['Ankara', 'Antalya', 'Bursa'];
const mounted: Field<any>[] = [];
afterEach(async () => {
  for (const field of mounted.splice(0)) await field.dispose();
});

async function make<F extends Field<any>>(field: F): Promise<F> {
  mounted.push(mount(field));
  await settled();
  return field;
}

const option = (field: Field<any>, text: string) => [...field.element.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent === text)!;
const day = (field: Field<any>, d: string) =>
  [...field.element.querySelectorAll<HTMLElement>('.mx-calendar__cell')].find((td) => td.textContent === d && !td.hasAttribute('data-outside'))!;

describe('a field with a popup made read-only or disabled while it is open', () => {
  it('ComboBox closes its list, and an option pressed then leaves the value', async () => {
    const c = await make(new ComboBox<string, string>({ items: CITIES, value: 'Ankara' }));
    c.open();
    await settled();
    const bursa = option(c, 'Bursa');
    c.readOnly = true;
    await settled();
    expect(c.opened).toBe(false);
    bursa.click();
    await settled();
    expect(c.value).toBe('Ankara');
    c.readOnly = false;
    expect(c.open()).toBe(true);
    await settled();
    c.enabled = false;
    await settled();
    expect(c.opened).toBe(false);
  });

  it('DropDown closes its list, and an option pressed then leaves the value', async () => {
    const d = await make(new DropDown<string, string>({ items: CITIES, value: 'Ankara' }));
    d.open();
    await settled();
    const bursa = option(d, 'Bursa');
    d.readOnly = true;
    await settled();
    expect(d.opened).toBe(false);
    bursa.click();
    await settled();
    expect(d.value).toBe('Ankara');
    d.readOnly = false;
    expect(d.open()).toBe(true);
    await settled();
    d.enabled = false;
    await settled();
    expect(d.opened).toBe(false);
  });

  it('TagBox closes its list, and an option pressed then adds nothing', async () => {
    const t = await make(new TagBox<string, string>({ items: CITIES, value: ['Ankara'] }));
    t.open();
    await settled();
    const bursa = option(t, 'Bursa');
    t.readOnly = true;
    await settled();
    expect(t.opened).toBe(false);
    bursa.click();
    await settled();
    expect(t.value).toEqual(['Ankara']);
  });

  it('DateBox closes its calendar, and a day pressed then leaves the value', async () => {
    const b = await make(new DateBox({ locale: 'en-GB', value: new Date(2026, 9, 25) }));
    b.open();
    await settled();
    const cell = day(b, '27');
    b.readOnly = true;
    await settled();
    expect(b.opened).toBe(false);
    cell.click();
    await settled();
    expect(b.value?.getDate()).toBe(25);
    b.readOnly = false;
    expect(b.open()).toBe(true);
    await settled();
    b.enabled = false;
    await settled();
    expect(b.opened).toBe(false);
  });

  it('DateRangeBox closes its calendars, and a day pressed then leaves the range', async () => {
    const r = await make(new DateRangeBox({ locale: 'en-GB', value: [new Date(2026, 9, 5), new Date(2026, 9, 9)] }));
    r.open();
    await settled();
    const cell = day(r, '20');
    r.readOnly = true;
    await settled();
    expect(r.opened).toBe(false);
    cell.click();
    await settled();
    expect(r.value.map((d) => d?.getDate())).toEqual([5, 9]);
  });

  it('ColorBox closes its picker, and a key on the picker then leaves the color', async () => {
    const c = await make(new ColorBox({ value: '#336699' }));
    c.open();
    await settled();
    const thumb = c.element.querySelector<HTMLElement>('.mx-color-picker__area .mx-color-picker__thumb')!;
    c.readOnly = true;
    await settled();
    expect(c.opened).toBe(false);
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await settled();
    expect(c.value).toBe('#336699');
    c.readOnly = false;
    expect(c.open()).toBe(true);
    await settled();
    c.enabled = false;
    await settled();
    expect(c.opened).toBe(false);
  });
});

describe('HtmlEditor read-only in the source view', () => {
  it('makes the source read-only too, and an input there changes nothing', async () => {
    const h = await make(new HtmlEditor({ value: '<p>Hello</p>', readOnly: true, sourceView: true }));
    const source = h.element.querySelector<HTMLTextAreaElement>('.mx-html-editor__source')!;
    expect(source.readOnly).toBe(true);
    source.value = '<p>Changed</p>';
    source.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settled();
    expect(h.value).toBe('<p>Hello</p>');
    h.readOnly = false;
    await settled();
    expect(source.readOnly).toBe(false);
  });
});

describe('ComboBox settings given after it was built', () => {
  const popupOf = (c: ComboBox<any, any>) => c.controls.items.find((x): x is Popup => x instanceof Popup);

  it('matchWidth reaches a popup already made', async () => {
    const c = await make(new ComboBox<string, string>({ items: CITIES }));
    c.open();
    await settled();
    c.close();
    c.matchWidth = false;
    await settled();
    expect(popupOf(c)!.matchWidth).toBe(false);
  });

  it('textField shows the value by the new field', async () => {
    const items = [
      { id: 1, name: 'Coffee', code: 'CF' },
      { id: 2, name: 'Tea', code: 'TE' },
    ];
    const c = await make(new ComboBox<(typeof items)[number], number>({ items, textField: 'name', valueField: 'id', value: 2 }));
    expect(c.inputPart.element.value).toBe('Tea');
    c.textField = 'code';
    await settled();
    expect(c.inputPart.element.value).toBe('TE');
  });
});
