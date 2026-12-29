import { Component, reactive, type ComponentBase } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { Autocomplete } from './Autocomplete';
import { ComboBox } from './ComboBox';
import { dataKinds } from '../../../tests/data-kinds';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  uiLocale.strings = enStrings;
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle(rounds = 8) {
  for (let i = 0; i < rounds; i++) await tick();
}

function type(c: { inputPart: { element: HTMLInputElement } }, text: string) {
  c.inputPart.element.value = text;
  c.inputPart.element.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

function press(el: Element, key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e.defaultPrevented;
}

const options = (c: { element: HTMLElement }) => Array.from(c.element.querySelectorAll<HTMLElement>('[role="option"]')).map((o) => o.textContent);
const active = (c: { element: HTMLElement }) => c.element.querySelector('[role="option"][data-active]')?.textContent;

const CITIES = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir'];

interface Customer {
  id: number;
  name: string;
}
const CUSTOMERS: Customer[] = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, name: `Customer ${String(i + 1).padStart(3, '0')}` }));

/** A pretend server: every load waits for `answer`. */
class SlowAdapter<T extends object> extends data.ArrayAdapter<T, number> {
  private waiting: (() => void)[] = [];
  protected override async loadRows(options: data.LoadOptions): Promise<data.LoadResult<T>> {
    await new Promise<void>((done) => this.waiting.push(done));
    return super.loadRows(options);
  }
  async answer() {
    for (const done of this.waiting.splice(0)) done();
    await settle(20);
  }
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const row = (c: { element: HTMLElement }, text: string) => Array.from(c.element.querySelectorAll<HTMLElement>('[role="option"]')).find((o) => o.querySelector('.mx-list__text')!.textContent === text)!;
const chosen = (c: { element: HTMLElement }) => Array.from(c.element.querySelectorAll('[role="option"][aria-selected="true"]')).map((o) => o.textContent);

describe('ComboBox', () => {
  it('filters the list while typing and takes the highlighted item with Enter', async () => {
    const s = reactive({ city: null as string | null });
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} label="&City" items={CITIES} x-model={() => s.city} />);
    await settle();
    const input = c.inputPart.element;
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    input.focus();
    type(c, 'an');
    await settle();
    expect(c.opened).toBe(true);
    expect(options(c)).toEqual(['Ankara', 'Antalya', 'İstanbul']);
    expect(active(c)).toBe('Ankara');
    expect(input.getAttribute('aria-activedescendant')).toBeTruthy();
    press(input, 'ArrowDown');
    expect(active(c)).toBe('Antalya');
    press(input, 'Enter');
    expect(s.city).toBe('Antalya');
    expect(input.value).toBe('Antalya');
    expect(c.opened).toBe(false);

    s.city = 'Bursa';
    await settle();
    expect(input.value).toBe('Bursa');
  });

  it('reads functions over plain data again on reState, and writes a value set programmatically to x-model', async () => {
    const plain = { items: ['Ankara', 'Bursa'], city: 'Ankara' };
    const given = plain.items;
    const s = reactive({ city: null as string | null });
    let c!: ComboBox<string, string>;
    let m!: ComboBox<string, string>;
    const host = page(
      <ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={() => plain.items} value={() => plain.city} />,
      <ComboBox ref={(x: ComboBox<string, string>) => (m = x)} items={CITIES} x-model={() => s.city} />,
    );
    await settle();
    plain.items = ['Ankara', 'Bursa', 'Bolu'];
    plain.city = 'Bolu';
    await settle();
    expect(c.inputPart.element.value).toBe('Ankara');
    host.reState();
    await settle();
    expect(c.inputPart.element.value).toBe('Bolu');
    c.inputPart.element.focus();
    type(c, 'b');
    await settle();
    expect(options(c)).toEqual(['Bursa', 'Bolu']);
    expect(given).toEqual(['Ankara', 'Bursa']);
    m.value = 'Bursa';
    expect(s.city).toBe('Bursa');
  });

  it('shows the text of an object value given before its items', async () => {
    const products = [
      { id: 1, name: 'Coffee' },
      { id: 2, name: 'Tea' },
    ];
    const s = reactive({ product: 2 as number | null });
    let c!: ComboBox<(typeof products)[number], number>;
    page(<ComboBox ref={(x: ComboBox<(typeof products)[number], number>) => (c = x)} value={() => s.product} items={products} textField="name" valueField="id" />);
    await settle();
    expect(c.inputPart.element.value).toBe('Tea');
  });

  it('goes back to the chosen item when the text matches none, or keeps it as a custom value', async () => {
    let strict!: ComboBox<string, string>;
    const free = new ComboBox<string, string>({ items: CITIES, acceptCustomValue: true });
    page(<ComboBox ref={(x: ComboBox<string, string>) => (strict = x)} items={CITIES} value="İzmir" />, free);
    await settle();
    strict.inputPart.element.focus();
    type(strict, 'Nowhere');
    free.inputPart.element.focus();
    expect(strict.value).toBe('İzmir');
    expect(strict.inputPart.element.value).toBe('İzmir');

    type(free, 'bursa');
    press(free.inputPart.element, 'Escape');
    strict.inputPart.element.focus();
    expect(free.value).toBe('Bursa');
    free.inputPart.element.focus();
    type(free, 'Mersin');
    strict.inputPart.element.focus();
    expect(free.value).toBe('Mersin');
  });

  it('opens the whole list from the arrow or Alt+Down, and Escape closes it', async () => {
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={CITIES} value="Bursa" clearButton />);
    await settle();
    c.element.querySelector<HTMLButtonElement>('.mx-combo-box__arrow')!.click();
    await settle();
    expect(options(c).length).toBe(5);
    expect(active(c)).toBe('Bursa');
    expect(press(c.inputPart.element, 'Escape')).toBe(true);
    expect(c.opened).toBe(false);
    press(c.inputPart.element, 'ArrowDown', { altKey: true });
    expect(c.opened).toBe(true);
    press(c.inputPart.element, 'Escape');
    expect(press(c.inputPart.element, 'Escape')).toBe(true);
    expect(c.value).toBeNull();
    expect(c.inputPart.element.value).toBe('');
  });

  it('searches a data source on the server side and finds the value on no loaded page', async () => {
    const source = new data.DataSource<Customer, number>({
      adapter: new data.ArrayAdapter({ data: CUSTOMERS, key: 'id' }),
      loadMode: 'blocks',
      pageSize: 50,
      searchFields: ['name'],
    });
    let c!: ComboBox<Customer, number>;
    page(<ComboBox ref={(x: ComboBox<Customer, number>) => (c = x)} dataSource={source} textField="name" valueField="id" searchDelay={0} value={250} />);
    await settle(20);
    expect(c.inputPart.element.value).toBe('Customer 250');

    c.inputPart.element.focus();
    type(c, '12');
    await settle(20);
    expect(c.listItems.count).toBe(13);
    expect(options(c).slice(0, 3)).toEqual(['Customer 012', 'Customer 112', 'Customer 120']);
    press(c.inputPart.element, 'ArrowDown');
    press(c.inputPart.element, 'Enter');
    expect(c.value).toBe(112);
  });

  it('takes values equal once normalized as one with normalizeKey, given at the start, later, or by a function', async () => {
    const towns = [{ id: 'A  ', name: 'Ankara' }, { id: 'B  ', name: 'Bursa' }];
    const trim = (key: unknown) => (typeof key === 'string' ? key.trimEnd() : key);
    const s = reactive({ on: false });
    const given = new ComboBox<(typeof towns)[number], string>({ items: towns, textField: 'name', valueField: 'id', value: 'A', normalizeKey: trim });
    const later = new ComboBox<(typeof towns)[number], string>({ items: towns, textField: 'name', valueField: 'id', value: 'B' });
    const bound = new ComboBox<(typeof towns)[number], string>({ items: towns, textField: 'name', valueField: 'id', value: 'B', normalizeKey: () => (s.on ? trim : String) });
    // `1` and `'1'` are two values in memory, unless said.
    const numbers = new ComboBox<{ id: number; name: string }, unknown>({ items: [{ id: 1, name: 'One' }], textField: 'name', valueField: 'id', value: '1' });
    page(given, later, bound, numbers);
    await settle();
    expect(given.inputPart.element.value).toBe('Ankara');
    expect(given.selectedItem).toBe(towns[0]);
    given.open();
    await settle();
    expect(chosen(given)).toEqual(['Ankara']);
    expect(active(given)).toBe('Ankara');

    expect(later.inputPart.element.value).toBe('B');
    later.open();
    await settle();
    expect(chosen(later)).toEqual([]);
    later.normalizeKey = trim;
    await settle();
    expect(later.inputPart.element.value).toBe('Bursa');
    expect(chosen(later)).toEqual(['Bursa']);

    expect(bound.inputPart.element.value).toBe('B');
    s.on = true;
    await settle();
    expect(bound.inputPart.element.value).toBe('Bursa');

    expect(numbers.inputPart.element.value).toBe('1');
    numbers.normalizeKey = String;
    await settle();
    expect(numbers.inputPart.element.value).toBe('One');
  });

  it('finds the item of a text key of a data source whose keys are numbers', async () => {
    const source = new data.DataSource<Customer, number>({ adapter: new data.ArrayAdapter({ data: CUSTOMERS, key: 'id' }), loadMode: 'blocks', pageSize: 50 });
    const c = new ComboBox<Customer, unknown>({ dataSource: source, textField: 'name', valueField: 'id', value: '250' });
    page(c);
    await settle(20);
    expect(c.inputPart.element.value).toBe('Customer 250');
    c.value = '1';
    await settle(20);
    expect(c.inputPart.element.value).toBe('Customer 001');
    c.open();
    await settle(20);
    expect(chosen(c)).toEqual(['Customer 001']);
  });

  it('draws icons, groups and disabled items from their fields, in the open list too', async () => {
    const people = [
      { name: 'Ada', team: 'Red', photo: 'ada.png', on: true },
      { name: 'Alan', team: 'Red', photo: undefined, on: false },
      { name: 'Arda', team: 'Blue', photo: 'arda.png', on: true },
    ];
    type Person = (typeof people)[number];
    const s = reactive({ on: 'on' as string | ((p: Person) => boolean) });
    let c!: ComboBox<Person, string>;
    page(<ComboBox ref={(x: ComboBox<Person, string>) => (c = x)} items={people} textField="name" valueField="name" enabledField={() => s.on} />);
    await settle();
    c.open();
    await settle();
    const icons = () => Array.from(c.element.querySelectorAll('[role="option"]')).map((o) => o.querySelector('.mx-list__icon img')?.getAttribute('src') ?? null);
    const headers = () => Array.from(c.element.querySelectorAll('.mx-list__header')).map((h) => h.textContent);
    const disabled = () => Array.from(c.element.querySelectorAll('[role="option"][aria-disabled="true"]')).map((o) => o.textContent);
    expect(icons()).toEqual([null, null, null]);
    expect(headers()).toEqual([]);
    expect(disabled()).toEqual(['Alan']);
    c.iconField = 'photo';
    c.groupField = (p: Person) => p.team;
    await settle();
    expect(icons()).toEqual(['ada.png', null, 'arda.png']);
    expect(headers()).toEqual(['Red', 'Blue']);

    // A disabled item is not taken: not by a click, by its text, or by the highlight.
    row(c, 'Alan').click();
    expect(c.value).toBeNull();
    c.inputPart.element.focus();
    type(c, 'alan');
    await settle();
    expect(active(c)).toBeUndefined();
    press(c.inputPart.element, 'Enter');
    expect(c.value).toBeNull();
    type(c, 'a');
    await settle();
    press(c.inputPart.element, 'ArrowDown');
    expect(active(c)).toBe('Arda');

    s.on = (p: Person) => p.name === 'Alan';
    await settle();
    expect(disabled()).toEqual(['Ada', 'Arda']);
    row(c, 'Alan').click();
    expect(c.value).toBe('Alan');
  });

  it('lists the items of a group together, whatever order they are given in, searched too', async () => {
    const people = [
      { id: 1, name: 'Ada', team: 'Core' },
      { id: 2, name: 'Linus', team: 'Tools' },
      { id: 3, name: 'Grace', team: 'Core' },
      { id: 4, name: 'Ken', team: 'Tools' },
      { id: 5, name: 'Gina', team: 'Core' },
    ];
    type Person = (typeof people)[number];
    const c = new ComboBox<Person, number>({ items: people, textField: 'name', valueField: 'id', groupField: 'team', value: 4 });
    const headers = () => Array.from(c.element.querySelectorAll('.mx-list__header')).map((h) => h.textContent);
    page(c);
    await settle();
    c.open();
    await settle();
    expect(headers()).toEqual(['Core', 'Tools']);
    expect(options(c)).toEqual(['Ada', 'Grace', 'Gina', 'Linus', 'Ken']);
    expect(active(c)).toBe('Ken');
    press(c.inputPart.element, 'ArrowUp');
    expect(active(c)).toBe('Linus');
    c.groupField = (p: Person) => p.name[0];
    await settle();
    expect(headers()).toEqual(['A', 'L', 'G', 'K']);
    expect(options(c)).toEqual(['Ada', 'Linus', 'Grace', 'Gina', 'Ken']);
    c.groupField = 'team';
    c.typeText('i');
    await settle();
    expect(options(c)).toEqual(['Gina', 'Linus']);
    expect(active(c)).toBe('Gina');
  });

  it('shows its placeholder, given as text or as a function', async () => {
    const s = reactive({ hint: 'Pick a city' });
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={CITIES} placeholder={() => s.hint} />);
    await settle();
    expect(c.inputPart.element.placeholder).toBe('Pick a city');
    expect(c.element.hasAttribute('data-placeholder')).toBe(true);
    s.hint = 'City';
    await settle();
    expect(c.inputPart.element.placeholder).toBe('City');
    c.placeholder = '';
    await settle();
    expect(c.inputPart.element.placeholder).toBe('');
    expect(c.element.hasAttribute('data-placeholder')).toBe(false);
  });

  it('matches the start of the text with searchMode, and searches the open list again when it changes', async () => {
    const s = reactive({ mode: 'startswith' as 'contains' | 'startswith' });
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={CITIES} searchMode={() => s.mode} />);
    await settle();
    c.inputPart.element.focus();
    type(c, 'an');
    await settle();
    expect(options(c)).toEqual(['Ankara', 'Antalya']);
    s.mode = 'contains';
    await settle();
    expect(options(c)).toEqual(['Ankara', 'Antalya', 'İstanbul']);
    c.searchMode = 'startswith';
    await settle();
    expect(options(c)).toEqual(['Ankara', 'Antalya']);
    expect(c.inputPart.element.value).toBe('an');
  });

  it('leaves the choice to the keys with autoHighlight off: Enter takes only the exact text', async () => {
    const c = new ComboBox<string, string>({ items: CITIES, autoHighlight: false });
    page(c);
    await settle();
    const input = c.inputPart.element;
    input.focus();
    type(c, 'an');
    await settle();
    expect(c.opened).toBe(true);
    expect(active(c)).toBeUndefined();
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    press(input, 'Enter');
    expect(c.value).toBeNull();
    type(c, 'bursa');
    await settle();
    press(input, 'Enter');
    expect(c.value).toBe('Bursa');
    type(c, 'an');
    await settle();
    press(input, 'ArrowDown');
    press(input, 'Enter');
    expect(c.value).toBe('Ankara');
    c.autoHighlight = true;
    type(c, 'an');
    await settle();
    expect(active(c)).toBe('Ankara');
  });

  it('highlights no row of the search before while a data source is searched', async () => {
    const adapter = new SlowAdapter<Customer>({ data: CUSTOMERS, key: 'id' });
    const source = new data.DataSource<Customer, number>({ adapter, loadMode: 'all', searchFields: ['name'] });
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 10 });
    page(c);
    await adapter.answer();
    const input = c.inputPart.element;
    input.focus();
    c.open();
    await settle();
    type(c, '25');
    expect(active(c)).toBeUndefined();
    await wait(20);
    // Asked for, not answered: the rows on show are not matches.
    expect(active(c)).toBeUndefined();
    await adapter.answer();
    expect(active(c)).toBe('Customer 025');
    // Typed on: until its rows are here, Enter does not take the match of the text before.
    type(c, '250');
    press(input, 'Enter');
    expect(c.value).toBeNull();
  });

  it('keeps the highlight moved with the keys while more rows of a data source load', async () => {
    const adapter = new SlowAdapter<Customer>({ data: CUSTOMERS, key: 'id' });
    const source = new data.DataSource<Customer, number>({ adapter, loadMode: 'blocks', pageSize: 20 });
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id' });
    page(c);
    await adapter.answer();
    c.inputPart.element.focus();
    c.open();
    await wait(20);
    await adapter.answer();
    for (let i = 0; i < 18; i++) press(c.inputPart.element, 'ArrowDown');
    const highlighted = c.inputPart.element.getAttribute('aria-activedescendant');
    expect(highlighted).toMatch(/-17$/);
    await wait(20);
    await adapter.answer();
    expect(source.rowAt(25)).toBeDefined();
    expect(c.inputPart.element.getAttribute('aria-activedescendant')).toBe(highlighted);
  });

  it('does not open for a text left before its search ran', async () => {
    const source = new data.DataSource<Customer, number>({ adapter: new data.ArrayAdapter({ data: CUSTOMERS, key: 'id' }), searchFields: ['name'] });
    const opened = vi.fn();
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 10, onOpened: opened });
    const other = new ComboBox<string, string>({ items: CITIES });
    page(c, other);
    await settle(20);
    c.inputPart.element.focus();
    type(c, 'zz');
    other.inputPart.element.focus();
    expect(c.inputPart.element.value).toBe('');
    c.inputPart.element.focus();
    type(c, 'yy');
    press(c.inputPart.element, 'Escape');
    await wait(30);
    expect(opened).not.toHaveBeenCalled();
    expect(c.opened).toBe(false);
  });

  it('drops the late answer for a value that is gone', async () => {
    const adapter = new SlowAdapter<Customer>({ data: CUSTOMERS, key: 'id' });
    const source = new data.DataSource<Customer, number>({ adapter, loadMode: 'blocks', pageSize: 20 });
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id' });
    page(c);
    await adapter.answer();
    c.value = 250;
    await settle();
    c.value = null;
    await adapter.answer();
    expect(c.inputPart.element.value).toBe('');
    expect(c.selectedItem).toBeUndefined();
    // Nor does it replace what is typed meanwhile.
    c.value = 251;
    await settle();
    c.inputPart.element.focus();
    type(c, 'Cust');
    await adapter.answer();
    expect(c.inputPart.element.value).toBe('Cust');
  });

  it('asks a data source nothing for a text shorter than minSearchLength', async () => {
    const asked: string[] = [];
    class Watched extends data.ArrayAdapter<Customer, number> {
      protected override loadRows(options: data.LoadOptions): Promise<data.LoadResult<Customer>> {
        asked.push(JSON.stringify(options.filter ?? null));
        return super.loadRows(options);
      }
    }
    const source = new data.DataSource<Customer, number>({ adapter: new Watched({ data: CUSTOMERS, key: 'id' }), loadMode: 'blocks', pageSize: 20, searchFields: ['name'] });
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 0, minSearchLength: 3 });
    page(c);
    await settle(20);
    asked.length = 0;
    c.typeText('0');
    await settle(20);
    c.typeText('02');
    await settle(20);
    expect(asked).toEqual([]);
    expect(c.opened).toBe(false);
    c.typeText('029');
    await settle(20);
    expect(asked.length).toBe(1);
    expect(c.opened).toBe(true);
    // Shorter again closes the list, and the text searched last is not asked for twice.
    c.typeText('02');
    await settle(20);
    expect(c.opened).toBe(false);
    c.typeText('029');
    await settle(20);
    expect(asked.length).toBe(1);
    expect(c.opened).toBe(true);
    // The arrow asks for the text whatever its length.
    c.typeText('02');
    press(c.inputPart.element, 'ArrowDown');
    await settle(20);
    expect(asked.length).toBe(2);
    expect(c.opened).toBe(true);
  });

  it('shows and hides the arrow with showDropDownButton; without it the keys still open the list', async () => {
    const s = reactive({ arrow: false });
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={CITIES} showDropDownButton={() => s.arrow} />);
    await settle();
    const arrow = () => c.element.querySelector<HTMLButtonElement>('.mx-combo-box__arrow');
    expect(arrow()).toBeNull();
    press(c.inputPart.element, 'ArrowDown');
    expect(c.opened).toBe(true);
    c.close();
    s.arrow = true;
    await settle();
    arrow()!.click();
    expect(c.opened).toBe(true);
    expect(document.activeElement).toBe(c.inputPart.element);
    c.showDropDownButton = false;
    expect(arrow()).toBeNull();
    const a = new Autocomplete<string>({ items: CITIES, showDropDownButton: true });
    page(a);
    expect(a.element.querySelector('.mx-combo-box__arrow')).not.toBeNull();
  });

  it('clears the value with its clear button, not while read-only or disabled', async () => {
    const changed = vi.fn();
    const c = new ComboBox<string, string>({ items: CITIES, value: 'Bursa', readOnly: true, onValueChanged: changed });
    page(c);
    await settle();
    const button = () => c.element.querySelector<HTMLButtonElement>('.mx-combo-box__clear');
    expect(button()).toBeNull();
    c.clearButton = true;
    button()!.click();
    expect(c.value).toBe('Bursa');
    c.readOnly = false;
    c.enabled = false;
    button()!.click();
    expect(c.value).toBe('Bursa');
    c.enabled = true;
    button()!.click();
    expect(c.value).toBeNull();
    expect(c.inputPart.element.value).toBe('');
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.mock.calls[0][0]).toMatchObject({ value: null, previousValue: 'Bursa', byUser: true });
    c.clearButton = false;
    expect(button()).toBeNull();
  });

  it("draws the options with itemTemplate, another one in the open list too, and runs each drawing's cleanup", async () => {
    const released: string[] = [];
    const template = (mark: string) => (item: string, host: ComponentBase<HTMLElement>) => {
      host.setText(mark + item);
      return () => void released.push(mark + item);
    };
    const s = reactive({ mark: '*' });
    const one = template('*');
    const two = template('#');
    let c!: ComboBox<string, string>;
    const host = page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={['a', 'b']} itemTemplate={() => (s.mark === '*' ? one : two)} />);
    await settle();
    c.open();
    await settle();
    expect(options(c)).toEqual(['*a', '*b']);
    s.mark = '#';
    await settle();
    expect(options(c)).toEqual(['#a', '#b']);
    expect(released).toEqual(['*a', '*b']);
    row(c, '#b').click();
    expect(c.value).toBe('b');
    // The field shows the item's text.
    expect(c.inputPart.element.value).toBe('b');
    c.itemTemplate = null;
    c.open();
    await settle();
    expect(options(c)).toEqual(['a', 'b']);
    c.itemTemplate = one;
    await settle();
    await host.dispose();
    expect(released).toEqual(['*a', '*b', '#a', '#b', '*a', '*b']);
  });

  it('closes the list when code moves the focus elsewhere, not when it goes nowhere or stays in the box', async () => {
    const closed = vi.fn();
    const c = new ComboBox<string, string>({ items: CITIES, clearButton: true, value: 'Bursa', onClosed: closed });
    page(c);
    await settle();
    const other = document.body.appendChild(document.createElement('button'));
    const field = c.inputPart.element;
    c.focus();
    c.open();
    expect(document.activeElement).toBe(field);
    c.element.querySelector<HTMLElement>('.mx-combo-box__clear')!.focus();
    expect(document.activeElement).not.toBe(field);
    expect(c.opened).toBe(true);
    field.focus();
    field.blur();
    expect(c.opened).toBe(true);
    c.focus();
    other.focus();
    expect(c.opened).toBe(false);
    expect(closed.mock.calls).toEqual([['focus']]);
    // Focus stays where the code put it.
    expect(document.activeElement).toBe(other);
  });

  it('scrolls no list back to the value when its rows load while the list is scrolled', async () => {
    const source = new data.DataSource<Customer, number>({ adapter: new data.ArrayAdapter({ data: CUSTOMERS, key: 'id' }), loadMode: 'blocks', pageSize: 20, searchFields: ['name'] });
    const c = new ComboBox<Customer, number>({ dataSource: source, textField: 'name', valueField: 'id', value: 200 });
    page(c);
    await settle(20);
    c.open();
    await settle(20);
    const list = c.element.querySelector<HTMLElement>('[role="listbox"]')!;
    const input = c.inputPart.element;
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    // A view of ten rows, scrolled past the value's: its block loads.
    const sizes = { clientWidth: 300, clientHeight: 320, scrollHeight: 9600, scrollTop: 6500 };
    for (const [name, value] of Object.entries(sizes)) Object.defineProperty(list, name, { configurable: true, value });
    const scrolls: ScrollToOptions[] = [];
    Object.defineProperty(list, 'scrollTo', { configurable: true, value: (to: ScrollToOptions) => scrolls.push(to) });
    list.dispatchEvent(new Event('scroll'));
    await vi.waitFor(() => expect(source.rowAt(199)).toBeDefined());
    await wait(50);
    await settle(20);
    // The value's row is marked, so the keys go on from it, and the list stays where the user scrolled it.
    expect(input.getAttribute('aria-activedescendant')).toMatch(/-199$/);
    expect(scrolls).toEqual([]);
  });

  it('tells once when the list opens, and why it closes', async () => {
    const told: string[] = [];
    let c!: ComboBox<string, string>;
    page(<ComboBox ref={(x: ComboBox<string, string>) => (c = x)} items={CITIES} onOpened={() => told.push('opened')} onClosed={(reason) => told.push(reason)} />);
    await settle();
    const input = c.inputPart.element;
    input.focus();
    type(c, 'a');
    type(c, 'an');
    expect(c.open()).toBe(true);
    press(input, 'Escape');
    c.close();
    expect(told).toEqual(['opened', 'escape']);
    c.opened = true;
    c.opened = false;
    c.open();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    type(c, 'an');
    press(input, 'Tab');
    c.open();
    await settle();
    row(c, 'Bursa').click();
    expect(told.slice(2)).toEqual(['opened', 'code', 'opened', 'outside', 'opened', 'focus', 'opened', 'code']);
    c.readOnly = true;
    expect(c.open()).toBe(false);
    expect(told).toHaveLength(10);
  });

  it('suggests text with Autocomplete, the value being the text', async () => {
    const s = reactive({ q: '' });
    let a!: Autocomplete<string>;
    page(<Autocomplete ref={(x: Autocomplete<string>) => (a = x)} items={CITIES} x-model={() => s.q} />);
    await settle();
    expect(a.element.querySelector('.mx-combo-box__arrow')).toBeNull();
    a.inputPart.element.focus();
    type(a, 'iz');
    await settle();
    expect(options(a)).toEqual(['İzmir']);
    press(a.inputPart.element, 'Enter');
    expect(s.q).toBe('İzmir');
    type(a, 'anything');
    press(a.inputPart.element, 'Enter');
    expect(s.q).toBe('anything');
  });

  describe.each(dataKinds)('%s data', (_, make) => {
    it('gives back the very items, and shows a change in place after refresh()', async () => {
      const cities = make([{ id: 1, name: 'Ankara' }, { id: 2, name: 'Bursa' }]);
      const form = reactive({ city: null as { id: number; name: string } | null });
      const changed = vi.fn();
      let c!: ComboBox<{ id: number; name: string }, { id: number; name: string }>;
      page(
        <ComboBox
          ref={(x: ComboBox<{ id: number; name: string }, { id: number; name: string }>) => (c = x)}
          items={cities}
          textField="name"
          x-model={() => form.city}
          onValueChanged={changed}
        />,
      );
      await settle();
      changed.mockClear();
      c.open();
      await settle();
      c.element.querySelectorAll<HTMLElement>('[role="option"]')[1].click();
      await settle();
      expect(c.value).toBe(cities[1]);
      expect(changed).toHaveBeenCalledTimes(1);
      expect(changed.mock.calls[0][0].value).toBe(cities[1]);
      expect(c.inputPart.element.value).toBe('Bursa');

      cities[1].name = 'Bursa (TR)';
      cities.push({ id: 3, name: 'Konya' });
      await settle();
      expect(c.inputPart.element.value).toBe('Bursa');
      c.refresh();
      await settle();
      expect(c.inputPart.element.value).toBe('Bursa (TR)');
      c.open();
      await settle();
      expect(options(c)).toEqual(['Ankara', 'Bursa (TR)', 'Konya']);
    });
  });
});
