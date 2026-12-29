import { Component, reactive, type ComponentBase } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { TagBox } from './TagBox';
import { dataKinds } from '../../../tests/data-kinds';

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

const options = (c: { element: HTMLElement }) => Array.from(c.element.querySelectorAll<HTMLElement>('[role="option"]'));
const texts = (c: { element: HTMLElement }) => options(c).map((o) => o.textContent);
const option = (c: { element: HTMLElement }, text: string) => options(c).find((o) => o.textContent === text)!;
const active = (c: { element: HTMLElement }) => c.element.querySelector('[role="option"][data-active]')?.textContent;
const checked = (c: { element: HTMLElement }) => options(c).filter((o) => o.getAttribute('aria-selected') === 'true').map((o) => o.textContent);
const tags = (c: { element: HTMLElement }) => Array.from(c.element.querySelectorAll<HTMLElement>('[role="listitem"]'));
const tagTexts = (c: { element: HTMLElement }) => tags(c).map((t) => t.querySelector('.mx-tag-box__tag-text')?.textContent ?? t.textContent);

const SKILLS = ['CSS', 'HTML', 'JavaScript', 'Python', 'Rust', 'TypeScript'];

interface Row {
  id: number;
  name: string;
}
const ROWS: Row[] = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: `Row ${String(i + 1).padStart(4, '0')}` }));

describe('TagBox', () => {
  it("runs the tag template's cleanup with its host whole, on a new template, a value taken out and when the box goes", async () => {
    const drawn: string[] = [];
    const released: string[] = [];
    const template = (tag: string) => (item: string, host: ComponentBase) => {
      const mark = new Component('span');
      mark.setText(tag + item);
      host.controls.add(mark);
      drawn.push(tag + item);
      return () => {
        host.controls.remove(mark);
        released.push(tag + item);
      };
    };
    let c!: TagBox<string, string>;
    const host = page(<TagBox ref={(x: TagBox<string, string>) => (c = x)} items={['a', 'b', 'c']} value={['a', 'b']} tagTemplate={template('1-')} />);
    await settle();
    // Each tag is drawn once as the box is built.
    expect(drawn).toEqual(['1-a', '1-b']);
    expect(tagTexts(c)).toEqual(['1-a', '1-b']);
    c.tagTemplate = template('2-');
    await settle();
    expect(tagTexts(c)).toEqual(['2-a', '2-b']);
    c.value = ['b'];
    await settle();
    expect(tagTexts(c)).toEqual(['2-b']);
    // Every drawing but the one shown has been cleaned up.
    expect(released).toEqual(drawn.filter((x) => x !== '2-b'));
    await host.dispose();
    expect([...released].sort()).toEqual([...drawn].sort());
  });

  it('searches while typing, toggles items with Enter and keeps the list open', async () => {
    const s = reactive({ skills: ['CSS'] as string[] });
    let c!: TagBox<string, string>;
    page(<TagBox ref={(x: TagBox<string, string>) => (c = x)} label="&Skills" items={SKILLS} x-model={() => s.skills} />);
    await settle();
    const input = c.inputPart.element;
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(c.element.querySelector('.mx-tag-box__tags')!.getAttribute('role')).toBe('list');
    expect(tagTexts(c)).toEqual(['CSS']);
    expect(tags(c)[0].querySelector('button')!.getAttribute('aria-label')).toBe('Remove CSS');

    input.focus();
    type(c, 'script');
    await settle();
    expect(c.opened).toBe(true);
    expect(c.element.querySelector('[role="listbox"]')!.getAttribute('aria-multiselectable')).toBe('true');
    expect(texts(c)).toEqual(['JavaScript', 'TypeScript']);
    expect(active(c)).toBe('JavaScript');
    expect(input.getAttribute('aria-activedescendant')).toBe(option(c, 'JavaScript').id);
    const before = s.skills;
    press(input, 'Enter');
    expect(s.skills).toEqual(['CSS', 'JavaScript']);
    expect(before).toEqual(['CSS']);
    expect(input.value).toBe('');
    await settle();
    expect(c.opened).toBe(true);
    expect(texts(c)).toEqual(SKILLS);
    expect(checked(c)).toEqual(['CSS', 'JavaScript']);

    option(c, 'CSS').click();
    expect(s.skills).toEqual(['JavaScript']);
    await tick();
    expect(tagTexts(c)).toEqual(['JavaScript']);

    s.skills = ['Rust', 'HTML'];
    await settle();
    expect(tagTexts(c)).toEqual(['Rust', 'HTML']);
    expect(checked(c)).toEqual(['HTML', 'Rust']);
  });

  it('reads functions over plain data again on reState, and writes a value set programmatically to x-model', async () => {
    const plain = { value: ['Ankara'] as string[] };
    const s = reactive({ cities: [] as string[] });
    let b!: TagBox<string, string>;
    let m!: TagBox<string, string>;
    const host = page(
      <TagBox ref={(x: TagBox<string, string>) => (b = x)} items={['Ankara', 'Bursa', 'İzmir']} value={() => plain.value} />,
      <TagBox ref={(x: TagBox<string, string>) => (m = x)} items={['Ankara', 'Bursa', 'İzmir']} x-model={() => s.cities} />,
    );
    await settle();
    const tags = (t: TagBox<string, string>) => Array.from(t.element.querySelectorAll('.mx-tag-box__tag-text')).map((e) => e.textContent);
    expect(tags(b)).toEqual(['Ankara']);
    plain.value = ['Ankara', 'Bursa'];
    await settle();
    expect(tags(b)).toEqual(['Ankara']);
    host.reState();
    await settle();
    expect(tags(b)).toEqual(['Ankara', 'Bursa']);
    m.value = ['İzmir'];
    expect([...s.cities]).toEqual(['İzmir']);
  });

  it('removes tags with Backspace, their buttons and the keys on a focused tag', async () => {
    const c = new TagBox<string, string>({ items: SKILLS, value: ['CSS', 'HTML', 'Rust', 'Python'] });
    page(c);
    await settle();
    const input = c.inputPart.element;
    input.focus();
    press(input, 'Backspace');
    expect(c.value).toEqual(['CSS', 'HTML', 'Rust']);
    tags(c)[1].querySelector('button')!.click();
    expect(c.value).toEqual(['CSS', 'Rust']);
    expect(document.activeElement).toBe(input);
    await tick();

    press(input, 'ArrowLeft');
    expect(document.activeElement).toBe(tags(c)[1]);
    press(tags(c)[1], 'ArrowLeft');
    expect(document.activeElement).toBe(tags(c)[0]);
    press(tags(c)[0], 'ArrowRight');
    expect(document.activeElement).toBe(tags(c)[1]);
    press(tags(c)[1], 'Delete');
    expect(c.value).toEqual(['CSS']);
    expect(document.activeElement).toBe(tags(c)[0]);
    press(tags(c)[0], 'ArrowRight');
    expect(document.activeElement).toBe(input);
  });

  it('draws the tags again with their texts when in-memory items come later, or are given anew', async () => {
    const c = new TagBox<{ value: string; text: string }, string>({ label: 'Colors', value: ['r', 'b'] });
    page(c);
    await settle();
    expect(tagTexts(c)).toEqual(['r', 'b']);
    c.items = [
      { value: 'r', text: 'Red' },
      { value: 'g', text: 'Green' },
      { value: 'b', text: 'Blue' },
    ];
    await settle();
    expect(tagTexts(c)).toEqual(['Red', 'Blue']);
    expect(tags(c)[0].querySelector('button')!.getAttribute('aria-label')).toBe('Remove Red');
    c.items = [
      { value: 'r', text: 'Kırmızı' },
      { value: 'b', text: 'Mavi' },
    ];
    await settle();
    expect(tagTexts(c)).toEqual(['Kırmızı', 'Mavi']);
  });

  it('keeps the tags of the values that stay when a value comes or goes', async () => {
    const c = new TagBox<string, string>({ items: SKILLS, value: ['CSS', 'HTML', 'Rust'], maxTags: 2 });
    page(c);
    await settle();
    const [css, , more] = tags(c);
    const label = css.querySelector('.mx-tag-box__tag-text');
    c.value = ['CSS', 'Python', 'HTML', 'Rust'];
    await settle();
    expect(tagTexts(c)).toEqual(['CSS', 'Python', '+2']);
    expect(tags(c)[0]).toBe(css);
    expect(tags(c)[0].querySelector('.mx-tag-box__tag-text')).toBe(label);
    expect(tags(c)[2]).toBe(more);
    c.value = ['HTML', 'CSS'];
    await settle();
    expect(tagTexts(c)).toEqual(['HTML', 'CSS']);
    const html = tags(c)[0];
    expect(tags(c)[1]).toBe(css);
    c.value = ['CSS', 'Rust', 'HTML'];
    await settle();
    expect(tags(c)[0]).toBe(css);
    expect(tags(c)[2]).toBe(more);
    expect(more.title).toBe('HTML');
    expect(html.isConnected).toBe(false);
  });

  it('shows the rest as "+N", limits the choice and hides the chosen items', async () => {
    const c = new TagBox<string, string>({ items: SKILLS, value: ['CSS', 'HTML', 'Rust', 'Python'], maxTags: 2, maxSelected: 4, hideSelected: true });
    page(c);
    await settle();
    expect(tagTexts(c)).toEqual(['CSS', 'HTML', '+2']);
    expect(tags(c)[2].title).toBe('Rust, Python');
    c.open();
    await settle();
    expect(texts(c)).toEqual(['JavaScript', 'TypeScript']);
    expect(option(c, 'JavaScript').getAttribute('aria-disabled')).toBe('true');
    option(c, 'JavaScript').click();
    expect(c.value.length).toBe(4);
    c.maxSelected = 0;
    option(c, 'JavaScript').click();
    expect(c.value).toEqual(['CSS', 'HTML', 'Rust', 'Python', 'JavaScript']);
    await settle();
    expect(texts(c)).toEqual(['TypeScript']);
    expect(tagTexts(c)).toEqual(['CSS', 'HTML', '+3']);
    c.maxTags = 0;
    await tick();
    expect(tagTexts(c).length).toBe(5);
  });

  it('takes values equal once normalized as one with normalizeKey, in memory and while the list is open', async () => {
    const codes = [{ id: 'A  ', name: 'Alpha' }, { id: 'B  ', name: 'Beta' }];
    const c = new TagBox<(typeof codes)[number], string>({ items: codes, textField: 'name', valueField: 'id', value: ['A', 'B'] });
    page(c);
    await settle();
    expect(tagTexts(c)).toEqual(['A', 'B']);
    c.open();
    await settle();
    expect(checked(c)).toEqual([]);
    c.normalizeKey = (key: unknown) => (typeof key === 'string' ? key.trimEnd() : key);
    await settle();
    expect(tagTexts(c)).toEqual(['Alpha', 'Beta']);
    expect(checked(c)).toEqual(['Alpha', 'Beta']);
    expect(c.selectedItems).toEqual(codes);
    // Taken out by its item, and added once.
    option(c, 'Alpha').click();
    expect(c.value).toEqual(['B']);
    c.normalizeKey = undefined as never;
    await settle();
    expect(tagTexts(c)).toEqual(['B']);
    const numbers = new TagBox<{ id: number; name: string }, unknown>({ items: [{ id: 1, name: 'One' }], textField: 'name', valueField: 'id', value: ['1'], normalizeKey: String });
    page(numbers);
    await settle();
    expect(tagTexts(numbers)).toEqual(['One']);

    // The same rule for the rows of a data source.
    const source = new data.DataSource<(typeof codes)[number], string>({ adapter: new data.ArrayAdapter({ data: codes, key: 'id' }) });
    const remote = new TagBox<(typeof codes)[number], string>({ dataSource: source, textField: 'name', valueField: 'id', value: ['b'], normalizeKey: (key: unknown) => String(key).trimEnd().toLowerCase() });
    page(remote);
    await settle(20);
    expect(tagTexts(remote)).toEqual(['Beta']);
    remote.open();
    await settle(20);
    expect(checked(remote)).toEqual(['Beta']);
    option(remote, 'Beta').click();
    expect(remote.value).toEqual([]);
  });

  it('keeps the highlight while more rows of a searched data source load', async () => {
    const source = new data.DataSource<Row, number>({ adapter: new data.ArrayAdapter({ data: ROWS, key: 'id' }), loadMode: 'blocks', pageSize: 20, searchFields: ['name'] });
    const c = new TagBox<Row, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 0 });
    page(c);
    await settle(20);
    const input = c.inputPart.element;
    input.focus();
    type(c, 'row');
    await settle(20);
    expect(input.getAttribute('aria-activedescendant')).toMatch(/-0$/);
    for (let i = 0; i < 17; i++) press(input, 'ArrowDown');
    expect(source.rowAt(25)).toBeUndefined();
    await new Promise((done) => setTimeout(done, 30));
    await settle(20);
    expect(source.rowAt(25)).toBeDefined();
    expect(input.getAttribute('aria-activedescendant')).toMatch(/-17$/);
    // A row chosen starts the text and the search again, with nothing highlighted.
    press(input, 'Enter');
    await settle(20);
    expect(c.value).toEqual([18]);
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('draws the icon of an item in the list with iconField, also when it is given later', async () => {
    const items = [{ name: 'a', pic: 'a.png' }, { name: 'b', pic: undefined }];
    const c = new TagBox<(typeof items)[number], string>({ items, textField: 'name', valueField: 'name', selectAll: true });
    page(c);
    await settle();
    c.open();
    await settle();
    const icons = () => options(c).map((o) => o.querySelector('.mx-list__icon img')?.getAttribute('src') ?? null);
    expect(icons()).toEqual([null, null, null]);
    c.iconField = 'pic';
    await settle();
    expect(icons()).toEqual([null, 'a.png', null]);
    c.iconField = (item: (typeof items)[number]) => `${item.name}.svg`;
    await settle();
    expect(icons()).toEqual([null, 'a.svg', 'b.svg']);
  });

  it('lists the items of a group together, whatever order they are given in, without the chosen ones too', async () => {
    const people = [
      { id: 1, name: 'Ada', team: 'Core' },
      { id: 2, name: 'Linus', team: 'Tools' },
      { id: 3, name: 'Grace', team: 'Core' },
      { id: 4, name: 'Ken', team: 'Tools' },
      { id: 5, name: 'Gina', team: 'Core' },
    ];
    type Person = (typeof people)[number];
    const c = new TagBox<Person, number>({ items: people, textField: 'name', valueField: 'id', groupField: 'team', value: [3], hideSelected: true });
    const headers = () => Array.from(c.element.querySelectorAll('.mx-list__header')).map((h) => h.textContent);
    page(c);
    await settle();
    c.open();
    await settle();
    expect(headers()).toEqual(['Core', 'Tools']);
    expect(texts(c)).toEqual(['Ada', 'Gina', 'Linus', 'Ken']);
    press(c.inputPart.element, 'ArrowDown');
    press(c.inputPart.element, 'ArrowDown');
    press(c.inputPart.element, 'ArrowDown');
    expect(active(c)).toBe('Linus');
    c.groupField = undefined as never;
    await settle();
    expect(texts(c)).toEqual(['Ada', 'Linus', 'Ken', 'Gina']);
    expect(active(c)).toBe('Linus');
  });

  it('matches the start of the text with searchMode, and searches the open list again when it changes', async () => {
    const s = reactive({ mode: 'startswith' as 'contains' | 'startswith' });
    let c!: TagBox<string, string>;
    page(<TagBox ref={(x: TagBox<string, string>) => (c = x)} items={SKILLS} searchMode={() => s.mode} />);
    await settle();
    c.inputPart.element.focus();
    type(c, 'script');
    await settle();
    expect(texts(c)).toEqual([]);
    s.mode = 'contains';
    await settle();
    expect(texts(c)).toEqual(['JavaScript', 'TypeScript']);
    expect(active(c)).toBe('JavaScript');
    c.searchMode = 'startswith';
    await settle();
    expect(texts(c)).toEqual([]);
  });

  it('opens the list from typing once minSearchLength characters are there; the arrow opens it at any time', async () => {
    const s = reactive({ min: 2 });
    const opened = vi.fn();
    let c!: TagBox<string, string>;
    page(<TagBox ref={(x: TagBox<string, string>) => (c = x)} items={SKILLS} minSearchLength={() => s.min} onOpened={() => opened(c.opened)} />);
    await settle();
    c.inputPart.element.focus();
    type(c, 's');
    expect(c.opened).toBe(false);
    type(c, 'sc');
    expect(c.opened).toBe(true);
    type(c, 'scr');
    expect(opened.mock.calls).toEqual([[true]]);
    type(c, 's');
    expect(c.opened).toBe(false);
    s.min = 1;
    await settle();
    type(c, 'st');
    expect(c.opened).toBe(true);
    s.min = 5;
    await settle();
    type(c, '');
    expect(c.opened).toBe(false);
    c.element.querySelector<HTMLButtonElement>('.mx-tag-box__arrow')!.click();
    await settle();
    expect(texts(c)).toEqual(SKILLS);
    expect(opened).toHaveBeenCalledTimes(3);
    c.close();
    c.readOnly = true;
    expect(c.open()).toBe(false);
    expect(opened).toHaveBeenCalledTimes(3);
  });

  it('asks a data source nothing for a text shorter than minSearchLength', async () => {
    const asked: string[] = [];
    class Watched extends data.ArrayAdapter<Row, number> {
      protected override loadRows(options: data.LoadOptions): Promise<data.LoadResult<Row>> {
        asked.push(JSON.stringify(options.filter ?? null));
        return super.loadRows(options);
      }
    }
    const source = new data.DataSource<Row, number>({ adapter: new Watched({ data: ROWS, key: 'id' }), loadMode: 'blocks', pageSize: 20, searchFields: ['name'] });
    const c = new TagBox<Row, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 0, minSearchLength: 3 });
    page(c);
    await settle(20);
    asked.length = 0;
    type(c, '0');
    await settle(20);
    type(c, '02');
    await settle(20);
    expect(asked).toEqual([]);
    expect(c.opened).toBe(false);
    type(c, '029');
    await settle(20);
    expect(asked.length).toBe(1);
    expect(c.opened).toBe(true);
    // Shorter again closes the list, and the text searched last is not asked for twice.
    type(c, '02');
    await settle(20);
    expect(c.opened).toBe(false);
    type(c, '029');
    await settle(20);
    expect(asked.length).toBe(1);
    expect(c.opened).toBe(true);
    // The arrow asks for the text whatever its length.
    type(c, '02');
    press(c.inputPart.element, 'ArrowDown');
    await settle(20);
    expect(asked.length).toBe(2);
    expect(c.opened).toBe(true);
  });

  it('opens from a click in the field, or with openOnFieldClick off only from the arrow, the keys and typing', async () => {
    const c = new TagBox<string, string>({ items: SKILLS, value: ['CSS'] });
    page(c);
    await settle();
    const box = c.element.querySelector<HTMLElement>('.mx-field__box')!;
    c.inputPart.element.click();
    expect(c.opened).toBe(true);
    c.close();
    // A click on a tag is not one in the field.
    tags(c)[0].click();
    expect(c.opened).toBe(false);
    c.openOnFieldClick = false;
    c.inputPart.element.click();
    box.click();
    expect(c.opened).toBe(false);
    c.element.querySelector<HTMLButtonElement>('.mx-tag-box__arrow')!.click();
    expect(c.opened).toBe(true);
    c.close();
    press(c.inputPart.element, 'ArrowDown');
    expect(c.opened).toBe(true);
    c.close();
    type(c, 'r');
    expect(c.opened).toBe(true);
  });

  it('takes no row of the search before with Enter while a data source is searched, and does not open for a text left', async () => {
    let waiting: (() => void)[] = [];
    class Slow extends data.ArrayAdapter<Row, number> {
      protected override async loadRows(options: data.LoadOptions) {
        await new Promise<void>((done) => waiting.push(done));
        return super.loadRows(options);
      }
    }
    const answer = async () => {
      for (const done of waiting.splice(0)) done();
      await settle(20);
    };
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const source = new data.DataSource<Row, number>({ adapter: new Slow({ data: ROWS.slice(0, 30), key: 'id' }), loadMode: 'all', searchFields: ['name'] });
    const c = new TagBox<Row, number>({ dataSource: source, textField: 'name', valueField: 'id', searchDelay: 10 });
    const other = new TagBox<string, string>({ items: SKILLS });
    page(c, other);
    await answer();
    const input = c.inputPart.element;
    input.focus();
    type(c, '2');
    await wait(20);
    expect(c.opened).toBe(true);
    expect(active(c)).toBeUndefined();
    press(input, 'Enter');
    expect(c.value).toEqual([]);
    await answer();
    expect(active(c)).toBe('Row 0002');
    type(c, '25');
    press(input, 'Enter');
    expect(c.value).toEqual([]);
    press(input, 'Escape');
    await wait(20);
    expect(c.opened).toBe(false);
    type(c, '27');
    other.inputPart.element.focus();
    await wait(20);
    await answer();
    expect(input.value).toBe('');
    expect(c.opened).toBe(false);
  });

  it('closes the list when code moves the focus elsewhere, not when it goes nowhere or stays in the box', async () => {
    const closed = vi.fn();
    const c = new TagBox<string, string>({ items: SKILLS, clearButton: true, value: ['CSS'], onClosed: closed });
    page(c);
    await settle();
    const other = document.body.appendChild(document.createElement('button'));
    const field = c.inputPart.element;
    c.focus();
    c.open();
    expect(document.activeElement).toBe(field);
    c.element.querySelector<HTMLElement>('.mx-tag-box__clear')!.focus();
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

  it('adds typed text as a tag with acceptCustomValue', async () => {
    const s = reactive({ tags: [] as string[] });
    let c!: TagBox<string, string>;
    page(
      <TagBox
        ref={(x: TagBox<string, string>) => (c = x)}
        items={SKILLS}
        acceptCustomValue
        customValue={(text: string) => (text.length > 1 ? text.toUpperCase() : null)}
        x-model={() => s.tags}
      />,
    );
    await settle();
    c.inputPart.element.focus();
    type(c, 'go');
    press(c.inputPart.element, 'Enter');
    expect(s.tags).toEqual(['GO']);
    type(c, 'x');
    press(c.inputPart.element, 'Enter');
    expect(s.tags).toEqual(['GO']);
    type(c, 'rust');
    press(c.inputPart.element, 'Enter');
    expect(s.tags).toEqual(['GO', 'Rust']);
    type(c, 'Ty');
    press(c.inputPart.element, 'ArrowDown');
    await settle();
    expect(active(c)).toBe('TypeScript');
    press(c.inputPart.element, 'Enter');
    expect(s.tags).toEqual(['GO', 'Rust', 'TypeScript']);
  });

  it('has a "Select all" row and closes on a choice with closeOnSelect', async () => {
    const c = new TagBox<string, string>({ items: SKILLS, selectAll: true, closeOnSelect: true });
    page(c);
    await settle();
    c.inputPart.element.focus();
    press(c.inputPart.element, 'ArrowDown');
    await settle();
    expect(c.opened).toBe(true);
    expect(active(c)).toBe('Select all');
    press(c.inputPart.element, 'Enter');
    await settle();
    expect(c.value).toEqual(SKILLS);
    expect(c.opened).toBe(false);
    c.open();
    expect(option(c, 'Select all').getAttribute('aria-selected')).toBe('true');
    option(c, 'CSS').click();
    c.open();
    expect(option(c, 'Select all').hasAttribute('data-mixed')).toBe(true);
    option(c, 'Select all').click();
    await settle();
    expect(c.value.length).toBe(6);
  });

  it('works with a data source in blocks and finds the tags of values not loaded', async () => {
    const source = new data.DataSource<Row, number>({
      adapter: new data.ArrayAdapter({ data: ROWS, key: 'id' }),
      loadMode: 'blocks',
      pageSize: 50,
      searchFields: ['name'],
    });
    let c!: TagBox<Row, number>;
    page(<TagBox ref={(x: TagBox<Row, number>) => (c = x)} dataSource={source} textField="name" valueField="id" searchDelay={0} value={[4321]} />);
    await settle(30);
    expect(tagTexts(c)).toEqual(['Row 4321']);
    expect(c.selectedItems.map((r) => r.name)).toEqual(['Row 4321']);
    c.inputPart.element.focus();
    type(c, '0012');
    await settle(30);
    expect(c.listItems.count).toBe(1);
    expect(texts(c)).toEqual(['Row 0012']);
    press(c.inputPart.element, 'Enter');
    expect(c.value).toEqual([4321, 12]);
    await tick();
    expect(tagTexts(c)).toEqual(['Row 4321', 'Row 0012']);
    c.open();
    await settle(30);
    expect(options(c).length).toBeLessThan(100);
  });

  it('counts a value the data source matched its own way as its item: shown, checked, and taken out by it', async () => {
    type Code = { id: string; text: string };
    // A service that disregards trailing spaces, as a database compares a `char(n)` code.
    class Codes extends data.ArrayAdapter<Code, string> {
      protected override async loadRows(options: data.LoadOptions): Promise<data.LoadResult<Code>> {
        const f = options.filter as { field?: string; op?: string; value?: unknown } | null | undefined;
        if (f?.op !== 'in' && f?.op !== '=') return super.loadRows(options);
        const wanted = (f.op === 'in' ? (f.value as unknown[]) : [f.value]).map((v) => String(v).trimEnd());
        const { rows } = await super.loadRows({});
        const found = rows.filter((r) => wanted.includes(r.id.trimEnd()));
        return { rows: found, total: found.length };
      }
      protected override async findRow(key: string): Promise<Code | undefined> {
        return (await super.loadRows({})).rows.find((r) => r.id.trimEnd() === String(key).trimEnd());
      }
    }
    const source = new data.DataSource<Code, string>({ adapter: new Codes({ data: [{ id: 'A', text: 'Group A' }, { id: 'B', text: 'Group B' }], key: 'id' }) });
    let c!: TagBox<Code, string>;
    page(<TagBox ref={(x: TagBox<Code, string>) => (c = x)} dataSource={source} textField="text" valueField="id" value={['A  ']} />);
    await settle(30);
    expect(tagTexts(c)).toEqual(['Group A']);
    c.open();
    await settle(30);
    expect(checked(c)).toEqual(['Group A']);
    // Its item, picked again, takes the value out instead of adding a second tag for it.
    option(c, 'Group A').click();
    await settle();
    expect(c.value).toEqual([]);
    option(c, 'Group B').click();
    await settle();
    expect(c.value).toEqual(['B']);
  });

  it('is complete programmatically, follows uiLocale and checks required', async () => {
    const c = new TagBox<string, string>({ label: 'Skills', placeholder: 'Pick some', clearButton: true });
    page(c);
    await settle();
    expect(c.inputPart.element.placeholder).toBe('Pick some');
    c.items = SKILLS;
    c.value = ['CSS', 'HTML'];
    expect(c.inputPart.element.hasAttribute('placeholder')).toBe(false);
    await uiLocale.use('tr');
    await settle();
    expect(tags(c)[0].querySelector('button')!.getAttribute('aria-label')).toBe('CSS öğesini kaldır');
    c.element.querySelector<HTMLButtonElement>('.mx-tag-box__clear')!.click();
    expect(c.value).toEqual([]);
    c.required = true;
    expect(await c.validate()).toBe(false);
    expect(c.inputPart.element.getAttribute('aria-invalid')).toBe('true');
    c.readOnly = true;
    expect(c.open()).toBe(false);
    c.readOnly = false;
    c.showDropDownButton = false;
    expect(c.element.querySelector('.mx-tag-box__arrow')).toBeNull();
    c.inputPart.element.focus();
    press(c.inputPart.element, 'ArrowDown');
    expect(c.opened).toBe(true);
    press(c.inputPart.element, 'Escape');
    expect(c.opened).toBe(false);
  });

  describe.each(dataKinds)('%s data', (_, make) => {
    it('gives back the very items, and shows a change in place after refresh()', async () => {
      const skills = make([{ name: 'CSS' }, { name: 'HTML' }]);
      const form = reactive({ picked: [] as { name: string }[] });
      const changed = vi.fn();
      let c!: TagBox<{ name: string }, { name: string }>;
      page(<TagBox ref={(x: TagBox<{ name: string }, { name: string }>) => (c = x)} items={skills} textField="name" x-model={() => form.picked} onValueChanged={changed} />);
      await settle();
      changed.mockClear();
      c.open();
      await settle();
      option(c, 'HTML').click();
      await settle();
      expect(c.value[0]).toBe(skills[1]);
      expect(c.selectedItems[0]).toBe(skills[1]);
      expect(changed).toHaveBeenCalledTimes(1);
      expect(tagTexts(c)).toEqual(['HTML']);

      skills[1].name = 'HTML5';
      skills.push({ name: 'Rust' });
      await settle();
      expect(tagTexts(c)).toEqual(['HTML']);
      c.refresh();
      await settle();
      expect(tagTexts(c)).toEqual(['HTML5']);
      expect(texts(c)).toEqual(['CSS', 'HTML5', 'Rust']);
      expect(checked(c)).toEqual(['HTML5']);
      option(c, 'HTML5').click();
      await settle();
      expect(c.value).toEqual([]);
      expect(tagTexts(c)).toEqual([]);
    });
  });
});
