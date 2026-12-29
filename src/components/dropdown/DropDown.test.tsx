import { Component, reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { data } from '@motifx-community/data';
import { dataKinds } from '../../../tests/data-kinds';
import { mountHost, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { DropDown } from './DropDown';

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

function press(el: Element, key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e.defaultPrevented;
}

const display = (d: { element: HTMLElement }) => d.element.querySelector<HTMLElement>('[role="combobox"]')!;
const shownText = (d: { element: HTMLElement }) => d.element.querySelector('.mx-drop-down__text')!.textContent;
const options = (d: { element: HTMLElement }) => Array.from(d.element.querySelectorAll<HTMLElement>('[role="option"]'));
const active = (d: { element: HTMLElement }) => d.element.querySelector<HTMLElement>('[role="option"][data-active]')?.textContent;
const popupShown = (d: { element: HTMLElement }) => !!d.element.querySelector('.mx-popup') && !d.element.querySelector<HTMLElement>('.mx-popup')!.hidden;

const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya'];

describe('DropDown', () => {
  it('keeps what shows the value on a reState that finds it the same', async () => {
    const host = page(<DropDown label="City" items={CITIES} value="Bursa" />);
    await settle();
    const before = host.element.querySelector('.mx-drop-down__text')!.firstChild;
    host.reState();
    await settle();
    expect(host.element.querySelector('.mx-drop-down__text')!.firstChild).toBe(before);
    expect(host.element.querySelector('.mx-drop-down__text')!.textContent).toBe('Bursa');
  });

  it('writes a new value into the same part', async () => {
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} label="City" items={CITIES} placeholder="Pick" />);
    await settle();
    const value = d.element.querySelector('.mx-drop-down__value')!;
    expect(value.textContent).toBe('Pick');
    d.value = 'Konya';
    await settle();
    expect(d.element.querySelector('.mx-drop-down__value')).toBe(value);
    expect(shownText(d)).toBe('Konya');
    d.value = 'İzmir';
    await settle();
    expect(d.element.querySelector('.mx-drop-down__value')).toBe(value);
    expect(shownText(d)).toBe('İzmir');
  });

  it("runs the field template's cleanup with its host whole, on a new value and when the box goes", async () => {
    const drawn: string[] = [];
    const released: string[] = [];
    const template = (item: string, host: ComponentBase) => {
      const mark = new Component('span');
      mark.setText(`*${item}`);
      host.controls.add(mark);
      drawn.push(item);
      return () => {
        host.controls.remove(mark);
        released.push(item);
      };
    };
    let d!: DropDown<string, string>;
    const host = page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} label="City" items={CITIES} value="Bursa" fieldTemplate={template} />);
    await settle();
    expect(shownText(d)).toBe('*Bursa');
    d.value = 'Konya';
    await settle();
    expect(shownText(d)).toBe('*Konya');
    // Every drawing but the one shown has been cleaned up.
    expect(drawn.at(-1)).toBe('Konya');
    expect(released).toEqual(drawn.slice(0, -1));
    await host.dispose();
    expect(released).toEqual(drawn);
  });

  it('draws the value once as it is built: from its items, and from a data source once the item is known', async () => {
    type Item = { id: string; name: string };
    const drawn: string[] = [];
    const template = (item: string | Item, host: ComponentBase) => {
      const name = typeof item === 'string' ? item : item.name;
      drawn.push(name);
      host.setText(`*${name}`);
    };
    let fromItems!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (fromItems = x)} label="City" items={CITIES} value="Bursa" fieldTemplate={template} />);
    await settle();
    expect(shownText(fromItems)).toBe('*Bursa');
    expect(drawn).toEqual(['Bursa']);

    drawn.length = 0;
    const source = new data.DataSource<Item, unknown>({ adapter: new data.ArrayAdapter<Item>({ data: [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }], key: 'id' }) });
    const fromSource = new DropDown<Item, string>({ label: 'Item', dataSource: source, textField: 'name', valueField: 'id', value: 'b', fieldTemplate: template });
    page(fromSource);
    await settle();
    expect(shownText(fromSource)).toBe('*Beta');
    expect(drawn).toEqual(['Beta']);
  });

  it('is a labelled combobox showing the chosen item, the same in JSX and programmatically', async () => {
    const s = reactive({ city: 'Bursa' as string | null });
    let jsx!: DropDown<string, string>;
    page(<DropDown ref={(d: DropDown<string, string>) => (jsx = d)} label="&City" items={CITIES} x-model={() => s.city} />);
    const coded = new DropDown({ label: 'Size', items: ['S', 'M', 'L'], placeholder: 'Pick one' });
    page(coded);
    await settle();

    const box = display(jsx);
    expect(box.getAttribute('aria-haspopup')).toBe('listbox');
    expect(box.getAttribute('aria-expanded')).toBe('false');
    expect(box.getAttribute('aria-labelledby')).toBe(jsx.element.querySelector('label')!.id);
    expect(box.getAttribute('aria-keyshortcuts')).toBe('Alt+C');
    expect(shownText(jsx)).toBe('Bursa');
    s.city = 'Konya';
    await settle();
    expect(shownText(jsx)).toBe('Konya');

    expect(shownText(coded)).toBe('Pick one');
    coded.value = 'M';
    await settle();
    expect(shownText(coded)).toBe('M');
    expect(coded.selectedItem).toBe('M');
  });

  it('reads functions over plain data again on reState: the field, the open list and its items', async () => {
    const plain = { city: 'Bursa', items: ['Ankara', 'Bursa'], placeholder: 'Pick' };
    const given = plain.items;
    const s = reactive({ city: 'Ankara' as string | null });
    let d!: DropDown<string, string>;
    let m!: DropDown<string, string>;
    const host = page(
      <DropDown ref={(x: DropDown<string, string>) => (d = x)} items={() => plain.items} value={() => plain.city} placeholder={() => plain.placeholder} />,
      <DropDown ref={(x: DropDown<string, string>) => (m = x)} items={CITIES} x-model={() => s.city} />,
    );
    await settle();
    d.open();
    await settle();
    plain.items = ['Ankara', 'Bursa', 'Konya'];
    plain.city = 'Konya';
    await settle();
    expect(shownText(d)).toBe('Bursa');
    host.reState();
    await settle();
    expect(shownText(d)).toBe('Konya');
    expect(options(d).map((o) => o.textContent)).toEqual(['Ankara', 'Bursa', 'Konya']);
    expect(given).toEqual(['Ankara', 'Bursa']);
    m.value = 'İzmir';
    expect(s.city).toBe('İzmir');
    m.clear();
    expect(s.city).toBeNull();
  });

  it('opens with the keyboard on the chosen item and chooses with Enter', async () => {
    const s = reactive({ city: 'Bursa' as string | null });
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} x-model={() => s.city} />);
    await settle();
    display(d).focus();
    expect(press(display(d), 'ArrowDown')).toBe(true);
    await settle();
    expect(popupShown(d)).toBe(true);
    expect(d.opened).toBe(true);
    expect(display(d).getAttribute('aria-expanded')).toBe('true');
    expect(active(d)).toBe('Bursa');
    expect(options(d).find((o) => o.textContent === 'Bursa')!.getAttribute('aria-selected')).toBe('true');
    expect(display(d).getAttribute('aria-activedescendant')).toBe(options(d)[1].id);

    press(display(d), 'ArrowDown');
    press(display(d), 'ArrowDown');
    expect(active(d)).toBe('İzmir');
    press(display(d), 'End');
    expect(active(d)).toBe('Konya');
    press(display(d), 'Home');
    press(display(d), 'Enter');
    expect(s.city).toBe('Ankara');
    expect(popupShown(d)).toBe(false);
    expect(document.activeElement).toBe(display(d));
    expect(display(d).hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('closes on Escape without choosing, and Tab chooses the highlighted item', async () => {
    const s = reactive({ city: 'Bursa' as string | null });
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} x-model={() => s.city} />);
    await settle();
    display(d).focus();
    d.open();
    press(display(d), 'ArrowDown');
    d.element.querySelector('.mx-popup')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    // Escape on the field reaches the popup through the list owner.
    press(display(d), 'Escape');
    expect(s.city).toBe('Bursa');
    d.open();
    press(display(d), 'ArrowDown');
    press(display(d), 'Tab');
    expect(s.city).toBe('İstanbul');
    expect(d.opened).toBe(false);
  });

  it('jumps to an item by typing, open or closed', async () => {
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} />);
    await settle();
    display(d).focus();
    press(display(d), 'k');
    await settle();
    expect(d.opened).toBe(true);
    expect(active(d)).toBe('Konya');
    // Letters typed close together search together: "ki" finds nothing, the highlight stays.
    press(display(d), 'i');
    expect(active(d)).toBe('Konya');
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now + 1000);
    press(display(d), 'i');
    expect(active(d)).toBe('İstanbul');
    clock.mockReturnValue(now + 2000);
    press(display(d), 'i');
    expect(active(d)).toBe('İzmir');
    clock.mockRestore();
  });

  it('chooses with a click and toggles from a press on the box', async () => {
    const onClosed = vi.fn();
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} onClosed={onClosed} />);
    await settle();
    d.element.querySelector<HTMLElement>('.mx-drop-down__chevron')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle();
    expect(d.opened).toBe(true);
    options(d)[3].click();
    expect(d.value).toBe('İzmir');
    expect(d.opened).toBe(false);
    expect(onClosed).toHaveBeenCalledWith('code');
  });

  it('reads objects of any shape, with groups, icons and disabled items', async () => {
    const people = [
      { id: 1, name: 'Ada', team: 'Core', away: false },
      { id: 2, name: 'Grace', team: 'Core', away: true },
      { id: 3, name: 'Linus', team: 'Tools', away: false },
    ];
    let d!: DropDown<(typeof people)[number], number>;
    page(
      <DropDown
        ref={(x: DropDown<(typeof people)[number], number>) => (d = x)}
        items={people}
        textField="name"
        valueField="id"
        groupField="team"
        enabledField={(p: (typeof people)[number]) => !p.away}
        iconField={(_p: unknown) => '/i.svg'}
        value={3}
      />,
    );
    await settle();
    expect(shownText(d)).toBe('Linus');
    d.open();
    await settle();
    const groups =Array.from(d.element.querySelectorAll('[role="listbox"] > [role="group"]'));
    expect(groups.map((g) => g.querySelector('.mx-list__header')!.textContent)).toEqual(['Core', 'Tools']);
    expect(options(d)[1].getAttribute('aria-disabled')).toBe('true');
    expect(options(d)[0].querySelector('.mx-list__icon img')).not.toBeNull();
    press(display(d), 'Home');
    press(display(d), 'ArrowDown');
    // The away one is skipped.
    expect(active(d)).toBe('Linus');
    options(d)[1].click();
    expect(d.value).toBe(3);
  });

  it('lists the options of a group together, whatever order they are given in, for the keys and the search too', async () => {
    const people = [
      { id: 1, name: 'Ada', team: 'Core' },
      { id: 2, name: 'Linus', team: 'Tools' },
      { id: 3, name: 'Grace', team: 'Core' },
      { id: 4, name: 'Ken', team: 'Tools' },
      { id: 5, name: 'Gina', team: 'Core' },
    ];
    type Person = (typeof people)[number];
    const d = new DropDown<Person, number>({ items: people, textField: 'name', valueField: 'id', groupField: 'team', value: 5, searchEnabled: true });
    const texts = () => options(d).map((o) => o.textContent);
    const headers = () => Array.from(d.element.querySelectorAll('.mx-list__header')).map((h) => h.textContent);
    page(d);
    await settle();
    d.open();
    await settle();
    expect(headers()).toEqual(['Core', 'Tools']);
    expect(texts()).toEqual(['Ada', 'Grace', 'Gina', 'Linus', 'Ken']);
    expect(active(d)).toBe('Gina');
    const search = d.element.querySelector<HTMLInputElement>('.mx-drop-down__search input')!;
    press(search, 'ArrowDown');
    expect(active(d)).toBe('Linus');
    d.groupField = (p: Person) => p.name[0];
    await settle();
    expect(headers()).toEqual(['A', 'L', 'G', 'K']);
    expect(texts()).toEqual(['Ada', 'Linus', 'Grace', 'Gina', 'Ken']);
    expect(active(d)).toBe('Linus');
    d.groupField = 'team';
    search.value = 'i';
    search.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settle();
    expect(texts()).toEqual(['Gina', 'Linus']);
  });

  it('searches inside the list with a search box', async () => {
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} searchEnabled />);
    await settle();
    display(d).focus();
    d.open();
    const search = d.element.querySelector<HTMLInputElement>('.mx-drop-down__search input')!;
    expect(document.activeElement).toBe(search);
    expect(search.getAttribute('aria-controls')).toBe(d.element.querySelector('[role="listbox"]')!.id);
    search.value = 'zm';
    search.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settle();
    expect(options(d).map((o) => o.textContent)).toEqual(['İzmir']);
    expect(search.getAttribute('aria-activedescendant')).toBe(options(d)[0].id);
    press(search, 'Enter');
    expect(d.value).toBe('İzmir');
    expect(document.activeElement).toBe(display(d));
    d.open();
    await settle();
    expect(options(d).length).toBe(5);
  });

  it('matches the start of the text with searchMode, and searches the open list again when it changes', async () => {
    const s = reactive({ mode: 'startswith' as 'contains' | 'startswith' });
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={['Ankara', 'Antalya', 'İstanbul']} searchEnabled searchMode={() => s.mode} />);
    await settle();
    d.open();
    const search = d.element.querySelector<HTMLInputElement>('.mx-drop-down__search input')!;
    search.value = 'an';
    search.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await settle();
    const texts = () => options(d).map((o) => o.textContent);
    expect(texts()).toEqual(['Ankara', 'Antalya']);
    s.mode = 'contains';
    await settle();
    expect(texts()).toEqual(['Ankara', 'Antalya', 'İstanbul']);
    d.searchMode = 'startswith';
    await settle();
    expect(texts()).toEqual(['Ankara', 'Antalya']);
    expect(active(d)).toBe('Ankara');
  });

  it('follows enabledField and normalizeKey while the list is open', async () => {
    const towns = [{ id: 'A  ', name: 'Ankara', off: false }, { id: 'B  ', name: 'Bursa', off: true }];
    const d = new DropDown<(typeof towns)[number], string>({ items: towns, textField: 'name', valueField: 'id', value: 'B' });
    page(d);
    await settle();
    d.open();
    await settle();
    const marks = () => options(d).map((o) => [o.getAttribute('aria-disabled'), o.getAttribute('aria-selected')]);
    expect(marks()).toEqual([[null, 'false'], [null, 'false']]);
    d.enabledField = (town: (typeof towns)[number]) => !town.off;
    d.normalizeKey = (key: unknown) => (typeof key === 'string' ? key.trimEnd() : key);
    await settle();
    expect(marks()).toEqual([[null, 'false'], ['true', 'true']]);
    expect(shownText(d)).toBe('Bursa');
  });

  it('tells once when the list opens, already open then, and not when it cannot open', async () => {
    const opened = vi.fn();
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} onOpened={() => opened(d.opened)} />);
    await settle();
    d.readOnly = true;
    expect(d.open()).toBe(false);
    d.element.querySelector<HTMLElement>('.mx-field__box')!.click();
    expect(opened).not.toHaveBeenCalled();
    d.readOnly = false;
    display(d).focus();
    press(display(d), 'ArrowDown');
    expect(d.open()).toBe(true);
    expect(opened.mock.calls).toEqual([[true]]);
    press(display(d), 'Escape');
    d.opened = true;
    expect(opened).toHaveBeenCalledTimes(2);
  });

  it('closes the list when code moves the focus elsewhere, not when it goes nowhere or stays in the box', async () => {
    const closed = vi.fn();
    const c = new DropDown<string, string>({ items: CITIES, clearButton: true, value: 'Bursa', onClosed: closed });
    page(c);
    await settle();
    const other = document.body.appendChild(document.createElement('button'));
    const field = display(c);
    c.focus();
    c.open();
    expect(document.activeElement).toBe(field);
    c.element.querySelector<HTMLElement>('.mx-drop-down__clear')!.focus();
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

  it('highlights no row of the search before while a data source is searched, and starts anew the next time it opens', async () => {
    type Item = { id: number; text: string };
    let waiting: (() => void)[] = [];
    class Slow extends data.ArrayAdapter<Item, number> {
      protected override async loadRows(options: data.LoadOptions) {
        await new Promise<void>((done) => waiting.push(done));
        return super.loadRows(options);
      }
    }
    const answer = async () => {
      for (const done of waiting.splice(0)) done();
      for (let i = 0; i < 4; i++) await settle();
    };
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const source = new data.DataSource<Item, number>({ adapter: new Slow({ data: [{ id: 1, text: 'Ada' }, { id: 2, text: 'Bob' }, { id: 3, text: 'Bea' }], key: 'id' }), loadMode: 'all', searchFields: ['text'] });
    const d = new DropDown<Item, number>({ dataSource: source, valueField: 'id', searchEnabled: true, searchDelay: 10 });
    page(d);
    await answer();
    d.open();
    await settle();
    expect(active(d)).toBe('Ada');
    const search = d.element.querySelector<HTMLInputElement>('.mx-drop-down__search input')!;
    const type = (text: string) => {
      search.value = text;
      search.dispatchEvent(new InputEvent('input', { bubbles: true }));
    };
    type('b');
    press(search, 'Enter');
    expect(d.value).toBeNull();
    await wait(20);
    expect(source.status).toBe('loading');
    expect(active(d)).toBeUndefined();
    press(search, 'Enter');
    expect(d.value).toBeNull();
    await answer();
    expect(active(d)).toBe('Bob');
    // Typed and taken back: the rows on show are the right ones after all.
    type('be');
    expect(active(d)).toBeUndefined();
    type('b');
    await wait(20);
    expect(active(d)).toBe('Bob');
    // Closed before the next search ran: the list opens with every row, and that search does not come after.
    type('be');
    d.close();
    d.open();
    await wait(20);
    await answer();
    expect(options(d).map((o) => o.textContent)).toEqual(['Ada', 'Bob', 'Bea']);
  });

  it('says when there is nothing to pick, in the reader’s language', async () => {
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={[]} />);
    await settle();
    d.open();
    await settle();
    expect(d.element.querySelector('.mx-list__empty')!.textContent).toBe('No items');
    await uiLocale.use('tr');
    await settle();
    expect(d.element.querySelector('.mx-list__empty')!.textContent).toBe('Öğe yok');
  });

  it('follows items given anew', async () => {
    const s = reactive({ items: [{ value: 1, text: 'One' }] });
    let d!: DropDown<{ value: number; text: string }, number>;
    page(<DropDown ref={(x: DropDown<{ value: number; text: string }, number>) => (d = x)} items={() => s.items} value={2} />);
    await settle();
    s.items = [{ value: 1, text: 'One' }, { value: 2, text: 'Two' }];
    await settle();
    expect(shownText(d)).toBe('Two');
  });

  describe.each(dataKinds)('%s data', (_, make) => {
    it('gives back the very items, and shows a change in place after refresh()', async () => {
      const items = make([{ value: 1, text: 'One' }, { value: 2, text: 'Two' }]);
      const changed = vi.fn();
      let d!: DropDown<{ value: number; text: string }, number>;
      page(<DropDown ref={(x: DropDown<{ value: number; text: string }, number>) => (d = x)} items={items} value={2} onValueChanged={changed} />);
      await settle();
      expect(d.selectedItem).toBe(items[1]);
      d.open();
      await settle();
      options(d)[0].click();
      await settle();
      expect(d.value).toBe(1);
      expect(d.selectedItem).toBe(items[0]);
      expect(changed).toHaveBeenCalledTimes(1);
      items[0].text = 'Un';
      items.push({ value: 3, text: 'Three' });
      await settle();
      expect(shownText(d)).toBe('One');
      d.refresh();
      await settle();
      expect(shownText(d)).toBe('Un');
      d.open();
      await settle();
      expect(options(d).map((o) => o.textContent)).toEqual(['Un', 'Two', 'Three']);
    });

    it('keeps an object value it wrote to a reactive model as the very item', async () => {
      const items = make([{ name: 'Ada' }, { name: 'Linus' }]);
      const form = reactive({ person: null as { name: string } | null });
      const changed = vi.fn();
      let d!: DropDown<{ name: string }, { name: string }>;
      page(<DropDown ref={(x: DropDown<{ name: string }, { name: string }>) => (d = x)} items={items} textField="name" x-model={() => form.person} onValueChanged={changed} />);
      await settle();
      d.open();
      await settle();
      options(d)[1].click();
      await settle();
      expect(d.value).toBe(items[1]);
      expect(d.selectedItem).toBe(items[1]);
      expect(shownText(d)).toBe('Linus');
      expect(changed).toHaveBeenCalledTimes(1);
    });
  });

  it('empties with its clear button or Escape, and is checked when required', async () => {
    const s = reactive({ city: 'Bursa' as string | null });
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} clearButton required x-model={() => s.city} />);
    await settle();
    expect(press(display(d), 'Escape')).toBe(true);
    expect(s.city).toBeNull();
    expect(press(display(d), 'Escape')).toBe(false);
    expect(await d.validate()).toBe(false);
    expect(d.validationMessage).toBe('This field is required.');
    d.value = 'Konya';
    d.element.querySelector<HTMLButtonElement>('.mx-drop-down__clear')!.click();
    expect(d.value).toBeNull();
  });

  it('does not open while read-only or disabled', async () => {
    const s = reactive({ on: true });
    let d!: DropDown<string, string>;
    page(<DropDown ref={(x: DropDown<string, string>) => (d = x)} items={CITIES} readOnly={() => !s.on} />);
    await settle();
    s.on = false;
    await settle();
    expect(d.open()).toBe(false);
    d.readOnly = false;
    d.enabled = false;
    expect(d.open()).toBe(false);
    d.enabled = true;
    expect(d.open()).toBe(true);
  });

  it('draws only the rows in view of a long list', async () => {
    const items = Array.from({ length: 2000 }, (_, i) => ({ value: i, text: `Item ${i}` }));
    let d!: DropDown<(typeof items)[number], number>;
    page(<DropDown ref={(x: DropDown<(typeof items)[number], number>) => (d = x)} items={items} value={1500} />);
    await settle();
    d.open();
    await settle();
    expect(options(d).length).toBeLessThan(100);
    expect(active(d)).toBe('Item 1500');
    expect(options(d).find((o) => o.textContent === 'Item 1500')!.getAttribute('aria-posinset')).toBe('1501');
    press(display(d), 'End');
    await settle();
    expect(active(d)).toBe('Item 1999');
  });

  it('says the list is loading while its data source loads, and that there are no items only once it has none', async () => {
    let finish!: () => void;
    class Late extends data.ArrayAdapter<{ id: number; text: string }, number> {
      protected override async loadRows(options: data.LoadOptions) {
        await new Promise<void>((r) => (finish = r));
        return super.loadRows(options);
      }
    }
    let dd!: DropDown<{ id: number; text: string }, number>;
    page(<DropDown ref={(d: DropDown<{ id: number; text: string }, number>) => (dd = d)} label="Customer" textField="text" valueField="id" />);
    await settle();
    dd.dataSource = new data.DataSource({ adapter: new Late({ data: [], key: 'id' }) });
    dd.open();
    await settle();
    const empty = () => dd.element.querySelector('.mx-list__empty')?.textContent;
    expect(empty()).toBe('Loading…');
    finish();
    await settle();
    expect(empty()).toBe('No items');
  });

  it('takes an empty text as no value with a data source: it shows an empty field and asks for nothing', async () => {
    type Item = { id: string; name: string };
    const source = new data.DataSource<Item, unknown>({ adapter: new data.ArrayAdapter<Item>({ data: [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }], key: 'id' }) });
    const proto = DropDown.prototype as unknown as { lookUp: (...args: unknown[]) => void };
    const original = proto.lookUp;
    let asked = 0;
    // A loop would ask again and again: the spy stops it after a few rounds so the test ends either way.
    const spy = vi.spyOn(proto, 'lookUp').mockImplementation(function (this: unknown, ...args: unknown[]) {
      if (++asked < 20) original.apply(this, args);
    });
    try {
      const dd = new DropDown<Item, string>({ label: 'Item', dataSource: source, textField: 'name', valueField: 'id', value: '' });
      page(dd);
      await settle();
      expect(asked).toBe(0);
      expect(dd.element.hasAttribute('data-loading')).toBe(false);
      expect(dd.element.querySelector('[data-placeholder]')).not.toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});
