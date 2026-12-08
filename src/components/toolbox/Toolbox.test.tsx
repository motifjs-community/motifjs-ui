import { Component, reactive } from '@motifx/core';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dataKinds } from '../../../tests/data-kinds';
import { mountHost, settled, tick } from '../../../tests/helpers';
import { glyph } from '../../core/glyphs';
import { uiLocale } from '../../core/ui-locale';
import { Toolbox } from './Toolbox';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxItem } from './toolbox-item';
import type { ToolboxKey } from './toolbox-key';
import type { ToolboxProps } from './toolbox-props';

// The tooltips a row is given, by its element: the real ones are made on first hover.
const tips = vi.hoisted(() => new Map<Element, string>());
vi.mock('../tooltip/add-tooltip', async (importOriginal) => {
  const real = await importOriginal<typeof import('../tooltip/add-tooltip')>();
  return {
    ...real,
    addTooltip: (anchor: Parameters<typeof real.addTooltip>[0], options: Parameters<typeof real.addTooltip>[1]) => {
      const el = anchor.element as Element;
      tips.set(el, typeof options === 'string' ? options : String(options.text ?? ''));
      const remove = real.addTooltip(anchor, options);
      return () => {
        tips.delete(el);
        remove();
      };
    },
  };
});

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('data-theme');
  delete (window as { ResizeObserver?: unknown }).ResizeObserver;
  await uiLocale.use('en');
  tips.clear();
  vi.restoreAllMocks();
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

function toolbox(props: ToolboxProps = {}): Toolbox {
  const t = new Toolbox(props);
  page(t);
  return t;
}

async function settle() {
  for (let i = 0; i < 6; i++) await tick();
}

const palette = (): ToolboxGroup[] => [
  {
    id: 'shapes',
    text: 'Shapes',
    items: [
      { id: 'rect', text: 'Rectangle', hint: 'Draws a box', icon: () => glyph('table'), data: { kind: 'rect' } },
      { id: 'ellipse', text: 'Ellipse' },
      { id: 'line', text: 'Line', disabled: true },
    ],
  },
  {
    id: 'text',
    text: 'Text',
    items: [
      { id: 'label', text: 'Label' },
      { id: 'name', text: 'İsim alanı' },
      { id: 'light', text: 'Işık' },
      { id: 'title', text: 'Başlık' },
    ],
  },
  {
    id: 'media',
    text: 'Media',
    expanded: false,
    items: [
      { id: 'image', text: 'Image', icon: () => glyph('image') },
      { id: 'school', text: 'École' },
    ],
  },
  { id: 'later', text: 'Later', items: [], emptyText: 'Nothing here yet' },
];

const itemsOf = (group: ToolboxGroup) => group.items as ToolboxItem[];

/** Every row on screen, in order: the groups' headers and their tools. */
function rows(t: Toolbox): HTMLElement[] {
  const tree = t.treePart.element;
  return tree.isConnected ? Array.from(tree.querySelectorAll<HTMLElement>('[role="treeitem"]')) : [];
}
const textOf = (row: HTMLElement) =>
  (row.getAttribute('aria-level') === '1' ? row.querySelector(':scope > .mx-toolbox__header > .mx-toolbox__header-text') : row.querySelector(':scope > .mx-toolbox__text'))!.textContent;
const labels = (t: Toolbox) => rows(t).map(textOf);
const tools = (t: Toolbox) => rows(t).filter((r) => r.getAttribute('aria-level') === '2').map(textOf);
const section = (t: Toolbox, text: string) => rows(t).find((r) => r.getAttribute('aria-level') === '1' && textOf(r) === text)!;
const header = (t: Toolbox, text: string) => section(t, text).querySelector<HTMLElement>(':scope > .mx-toolbox__header')!;
const tool = (t: Toolbox, text: string) => rows(t).find((r) => r.getAttribute('aria-level') === '2' && textOf(r) === text)!;
const status = (t: Toolbox) => t.element.querySelector<HTMLElement>('.mx-toolbox__empty')!;
const stops = (t: Toolbox) => rows(t).filter((r) => r.getAttribute('tabindex') === '0');
const active = () => document.activeElement;
const ghost = () => document.querySelector<HTMLElement>('.mx-toolbox__ghost');

function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = (document.activeElement as HTMLElement) ?? document.body) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}

function click(el: HTMLElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

function pointer(type: string, target: EventTarget, x: number, y: number) {
  const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: 'mouse' });
  target.dispatchEvent(e);
  return e;
}

/** A size observer the test drives: `resize` tells the elements it watches their new width. */
class TestResizeObserver {
  static all: TestResizeObserver[] = [];
  readonly targets = new Set<Element>();
  constructor(private readonly told: ResizeObserverCallback) {
    TestResizeObserver.all.push(this);
  }
  observe(el: Element) {
    this.targets.add(el);
  }
  unobserve(el: Element) {
    this.targets.delete(el);
  }
  disconnect() {
    this.targets.clear();
  }
  static resize(el: Element, width: number, height = 400) {
    const size = [{ inlineSize: width, blockSize: height }];
    for (const each of TestResizeObserver.all) {
      if (!each.targets.has(el)) continue;
      const entry = { target: el, borderBoxSize: size, contentBoxSize: size, devicePixelContentBoxSize: size, contentRect: new DOMRect(0, 0, width, height) };
      each.told([entry as unknown as ResizeObserverEntry], each as unknown as ResizeObserver);
    }
  }
}

describe('Toolbox', () => {
  it('builds the tree pattern, the same in JSX and programmatically', async () => {
    let jsx!: Toolbox;
    const data = palette();
    page(<Toolbox ref={(x: Toolbox) => (jsx = x)} groups={data} label="Palette" class="extra" />);
    const coded = toolbox({ groups: palette() });
    await settle();

    expect(jsx.element.className).toContain('mx-toolbox');
    expect(jsx.element.className).toContain('extra');
    expect(jsx.treePart.element.getAttribute('role')).toBe('tree');
    expect(jsx.treePart.element.getAttribute('aria-label')).toBe('Palette');
    expect(coded.treePart.element.getAttribute('aria-label')).toBe('Toolbox');
    for (const t of [jsx, coded]) {
      expect(labels(t)).toEqual(['Shapes', 'Rectangle', 'Ellipse', 'Line', 'Text', 'Label', 'İsim alanı', 'Işık', 'Başlık', 'Media', 'Later']);
    }

    const shapes = section(coded, 'Shapes');
    expect(shapes.getAttribute('aria-level')).toBe('1');
    expect(shapes.getAttribute('aria-expanded')).toBe('true');
    expect(shapes.hasAttribute('data-expanded')).toBe(true);
    expect(shapes.getAttribute('aria-setsize')).toBe('4');
    expect(shapes.getAttribute('aria-posinset')).toBe('1');
    expect(document.getElementById(shapes.getAttribute('aria-labelledby')!)!.textContent).toBe('Shapes');
    expect(shapes.querySelector(':scope > .mx-toolbox__tools')!.getAttribute('role')).toBe('group');
    expect(section(coded, 'Media').getAttribute('aria-expanded')).toBe('false');
    expect(section(coded, 'Later').querySelector('.mx-toolbox__group-empty')!.textContent).toBe('Nothing here yet');

    const rect = tool(coded, 'Rectangle');
    expect(rect.getAttribute('aria-level')).toBe('2');
    expect(rect.getAttribute('aria-setsize')).toBe('3');
    expect(rect.getAttribute('aria-posinset')).toBe('1');
    expect(rect.getAttribute('aria-selected')).toBe('false');
    const icon = rect.querySelector(':scope > .mx-toolbox__icon')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector<HTMLElement>('.mx-glyph')!.dataset.icon).toBe('table');
    expect(tool(coded, 'Ellipse').querySelector('.mx-toolbox__icon')).toBeNull();

    // One Tab stop: the first row.
    expect(stops(coded)).toEqual([shapes]);
    expect(coded.searchPart!.element.className).toContain('mx-toolbox__search');
    expect(coded.searchPart!.label).toBe('Search tools');
    expect(coded.searchPart!.placeholder).toBe('Search tools');

    coded.searchEnabled = false;
    await settle();
    expect(coded.searchPart).toBeNull();
    expect(coded.element.querySelector('.mx-toolbox__search')).toBeNull();
  });

  it('filters by text: the groups with a match open with their matches only, the pointer out, a status when none', async () => {
    const t = toolbox({ groups: palette(), pointer: { text: 'Pointer' } });
    await settle();
    t.collapse('shapes');
    t.searchPart!.typeText('ell');
    await settle();
    expect(t.searchValue).toBe('ell');
    expect(t.element.hasAttribute('data-searching')).toBe(true);
    expect(labels(t)).toEqual(['Shapes', 'Ellipse']);
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('true');
    expect(section(t, 'Shapes').getAttribute('aria-setsize')).toBe('1');
    expect(tool(t, 'Ellipse').getAttribute('aria-setsize')).toBe('1');
    // While searching a header opens and closes nothing.
    click(header(t, 'Shapes'));
    expect(labels(t)).toEqual(['Shapes', 'Ellipse']);

    t.searchValue = 'IMA';
    await settle();
    expect(labels(t)).toEqual(['Media', 'Image']);
    expect(t.searchPart!.value).toBe('IMA');
    expect(status(t).hasAttribute('data-shown')).toBe(false);

    t.searchValue = 'zzz';
    await settle();
    expect(labels(t)).toEqual([]);
    expect(t.treePart.element.isConnected).toBe(false);
    expect(status(t).getAttribute('role')).toBe('status');
    expect(status(t).textContent).toBe('No tools match');
    expect(status(t).hasAttribute('data-shown')).toBe(true);

    // Escape in the box clears it: the groups are as they were.
    press('Escape', {}, t.searchPart!.element.querySelector('input')!);
    await settle();
    expect(t.searchValue).toBe('');
    expect(t.element.hasAttribute('data-searching')).toBe(false);
    expect(labels(t)).toEqual(['Shapes', 'Text', 'Pointer', 'Label', 'İsim alanı', 'Işık', 'Başlık', 'Media', 'Later', 'Pointer']);
    expect(status(t).hasAttribute('data-shown')).toBe(false);
  });

  it('finds a tool whatever its case and marks: a dotted İ and a dotless ı by the kit language', async () => {
    const t = toolbox({ groups: palette() });
    await settle();
    for (const [query, found] of [
      ['ecole', ['École']],
      ['ECOLE', ['École']],
      ['isim', ['İsim alanı']],
      ['basl', ['Başlık']],
    ] as const) {
      t.searchValue = query;
      await settle();
      expect(tools(t), query).toEqual(found);
    }

    await uiLocale.use('tr');
    t.searchValue = '';
    await settle();
    expect(t.treePart.element.getAttribute('aria-label')).toBe('Araç kutusu');
    expect(t.searchPart!.label).toBe('Araç ara');
    for (const [query, found] of [
      ['İSİM', ['İsim alanı']],
      ['isim', ['İsim alanı']],
      ['IŞI', ['Işık']],
      ['ışı', ['Işık']],
      ['başl', ['Başlık']],
    ] as const) {
      t.searchValue = query;
      await settle();
      expect(tools(t), query).toEqual(found);
    }
    t.searchValue = 'qq';
    await settle();
    expect(status(t).textContent).toBe('Eşleşen araç yok');
  });

  it('opens and closes groups by click and from code, and reports it', async () => {
    const expanded = vi.fn();
    const collapsed = vi.fn();
    const data = palette();
    const t = toolbox({ groups: data, onExpanded: expanded, onCollapsed: collapsed });
    await settle();
    expect(t.expandedKeys).toEqual(['shapes', 'text', 'later']);

    click(header(t, 'Shapes'));
    expect(collapsed).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'shapes', group: data[0], expanded: false, expandedKeys: ['text', 'later'], byUser: true }));
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('false');
    expect(section(t, 'Shapes').hasAttribute('data-expanded')).toBe(false);
    expect(tools(t)).not.toContain('Rectangle');

    expect(t.expand('shapes')).toBe(true);
    expect(expanded).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'shapes', expanded: true, byUser: false }));
    expect(tools(t)).toContain('Rectangle');
    expect(t.expand('nothing')).toBe(false);
    expect(t.collapse('nothing')).toBe(false);

    t.collapseAll();
    expect(t.expandedKeys).toEqual([]);
    expect(labels(t)).toEqual(['Shapes', 'Text', 'Media', 'Later']);
    t.expandAll();
    expect(t.expandedKeys).toEqual(['shapes', 'text', 'media', 'later']);

    // Closed with focus inside, the group keeps it on its header.
    tool(t, 'Ellipse').focus();
    t.collapse('shapes');
    expect(active()).toBe(section(t, 'Shapes'));
  });

  it('takes the open groups from expandedKeys over the groups own field, and keeps them in step', async () => {
    const t = toolbox({ groups: palette(), expandedKeys: ['media'] });
    await settle();
    expect(labels(t)).toEqual(['Shapes', 'Text', 'Media', 'Image', 'École', 'Later']);
    click(header(t, 'Text'));
    expect(t.expandedKeys).toEqual(['text', 'media']);
    t.expandedKeys = ['shapes'];
    await settle();
    expect(labels(t)).toEqual(['Shapes', 'Rectangle', 'Ellipse', 'Line', 'Text', 'Media', 'Later']);
  });

  it('arms one tool at a time, two-way with x-model, and reports it', async () => {
    const s = reactive({ tool: null as ToolboxKey | null });
    const changed = vi.fn();
    const data = palette();
    let t!: Toolbox;
    page(<Toolbox ref={(x: Toolbox) => (t = x)} groups={data} pointer={{ text: 'Pointer' }} x-model={() => s.tool} onArmedChanged={changed} />);
    await settle();
    const armedRows = () => rows(t).filter((r) => r.hasAttribute('data-armed'));
    const pointers = () => rows(t).filter((r) => r.hasAttribute('data-pointer'));
    // None armed: the pointer is.
    expect(pointers().length).toBe(3);
    expect(pointers().every((r) => r.getAttribute('aria-selected') === 'true')).toBe(true);

    click(tool(t, 'Rectangle'));
    expect(s.tool).toBe('rect');
    expect(t.armed).toBe('rect');
    expect(t.armedItem).toBe(itemsOf(data[0])[0]);
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ armed: 'rect', item: itemsOf(data[0])[0], group: data[0], previous: null, byUser: true }));
    expect(armedRows()).toEqual([tool(t, 'Rectangle')]);
    expect(tool(t, 'Rectangle').getAttribute('aria-selected')).toBe('true');
    expect(pointers().every((r) => r.getAttribute('aria-selected') === 'false')).toBe(true);

    click(tool(t, 'Label'));
    expect(s.tool).toBe('label');
    expect(armedRows()).toEqual([tool(t, 'Label')]);
    // A second click puts it down.
    click(tool(t, 'Label'));
    expect(s.tool).toBeNull();
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ armed: null, previous: 'label', byUser: true }));
    expect(armedRows()).toEqual(pointers());
    // The pointer puts down what is armed.
    click(tool(t, 'Ellipse'));
    click(pointers()[1]);
    expect(t.armed).toBeNull();
    expect(s.tool).toBeNull();

    s.tool = 'ellipse';
    await settle();
    expect(t.armed).toBe('ellipse');
    expect(armedRows()).toEqual([tool(t, 'Ellipse')]);
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ armed: 'ellipse', byUser: false }));

    // Armed from code, it shows in x-model too.
    t.armed = 'label';
    expect(s.tool).toBe('label');
    expect(armedRows()).toEqual([tool(t, 'Label')]);
  });

  it('arms with Enter and Space, puts down with Escape, and leaves Escape to the page when none is armed', async () => {
    const t = toolbox({ groups: palette() });
    await settle();
    tool(t, 'Ellipse').focus();
    expect(press('Enter')).toBe(true);
    expect(t.armed).toBe('ellipse');
    expect(press(' ')).toBe(true);
    expect(t.armed).toBeNull();
    press(' ');
    expect(t.armed).toBe('ellipse');
    expect(press('Escape')).toBe(true);
    expect(t.armed).toBeNull();
    expect(press('Escape')).toBe(false);
    // Tab comes back to the armed tool.
    t.armed = 'label';
    tool(t, 'Ellipse').blur();
    await settle();
    expect(stops(t).length).toBe(1);
  });

  it('moves over the rows with the arrows, Home and End; Right and Left open, close and go in and out', async () => {
    const t = toolbox({ groups: palette() });
    await settle();
    expect(t.focus()).toBe(true);
    expect(active()).toBe(section(t, 'Shapes'));
    press('ArrowDown');
    expect(active()).toBe(tool(t, 'Rectangle'));
    press('ArrowDown');
    expect(active()).toBe(tool(t, 'Ellipse'));
    expect(stops(t)).toEqual([tool(t, 'Ellipse')]);
    press('ArrowUp');
    expect(active()).toBe(tool(t, 'Rectangle'));
    press('ArrowLeft');
    expect(active()).toBe(section(t, 'Shapes'));
    press('ArrowLeft');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('false');
    expect(active()).toBe(section(t, 'Shapes'));
    press('ArrowRight');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('true');
    press('ArrowRight');
    expect(active()).toBe(tool(t, 'Rectangle'));

    press('End');
    expect(active()).toBe(section(t, 'Later'));
    press('ArrowUp');
    expect(active()).toBe(section(t, 'Media'));
    press('ArrowRight');
    expect(section(t, 'Media').getAttribute('aria-expanded')).toBe('true');
    press('ArrowRight');
    expect(active()).toBe(tool(t, 'Image'));
    press('Home');
    expect(active()).toBe(section(t, 'Shapes'));
    press('Enter');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('false');
    press(' ');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('true');
    expect(stops(t)).toEqual([section(t, 'Shapes')]);

    // A letter goes to the search box, after what it holds; Down there comes back to the list.
    press('ArrowDown');
    expect(press('e')).toBe(true);
    const input = t.searchPart!.element.querySelector('input')!;
    expect(active()).toBe(input);
    expect(t.searchValue).toBe('e');
    press('ArrowDown');
    expect(rows(t)).toContain(active());
  });

  it('mirrors Right and Left right to left', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const t = toolbox({ groups: palette() });
    await settle();
    t.focus();
    press('ArrowRight');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('false');
    press('ArrowLeft');
    expect(section(t, 'Shapes').getAttribute('aria-expanded')).toBe('true');
    press('ArrowLeft');
    expect(active()).toBe(tool(t, 'Rectangle'));
    press('ArrowRight');
    expect(active()).toBe(section(t, 'Shapes'));
  });

  it('drags a tool out past the threshold: the image follows the pointer, a drop names where and on what', async () => {
    const start = vi.fn();
    const moves: { x: number; y: number; target: Element | null }[] = [];
    const drop = vi.fn();
    const data = palette();
    const t = toolbox({ groups: data, onDragStart: start, onDrop: drop, onDragMove: (e) => moves.push({ x: e.x, y: e.y, target: e.target }) });
    const zone = new Component<HTMLDivElement>('div');
    page(zone);
    await settle();
    const rect = tool(t, 'Rectangle');

    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 12, 11);
    expect(start).not.toHaveBeenCalled();
    expect(ghost()).toBeNull();

    pointer('pointermove', zone.element, 40, 50);
    expect(start).toHaveBeenCalledWith(expect.objectContaining({ item: itemsOf(data[0])[0], group: data[0], x: 40, y: 50, cancel: false }));
    expect(t.isDragging).toBe(true);
    expect(rect.hasAttribute('data-dragging')).toBe(true);
    expect(t.element.hasAttribute('data-dragging')).toBe(true);
    expect(moves).toEqual([{ x: 40, y: 50, target: zone.element }]);
    const image = ghost()!;
    expect(image.getAttribute('data-target')).toBe('copy');
    expect(image.getAttribute('aria-hidden')).toBe('true');
    expect(image.querySelector('.mx-toolbox__drag-text')!.textContent).toBe('Rectangle');
    expect(image.querySelector('.mx-toolbox__drag .mx-toolbox__icon .mx-glyph')).not.toBeNull();

    pointer('pointermove', zone.element, 60, 70);
    expect(moves.at(-1)).toEqual({ x: 60, y: 70, target: zone.element });
    pointer('pointerup', zone.element, 61, 72);
    expect(drop).toHaveBeenCalledWith(expect.objectContaining({ item: itemsOf(data[0])[0], x: 61, y: 72, target: zone.element, allowed: true }));
    expect(ghost()).toBeNull();
    expect(t.isDragging).toBe(false);
    expect(rect.hasAttribute('data-dragging')).toBe(false);
    expect(t.element.hasAttribute('data-dragging')).toBe(false);
    // The click that follows the release arms nothing.
    click(rect);
    expect(t.armed).toBeNull();

    // A press let go before the threshold is a click.
    await new Promise((done) => setTimeout(done, 0));
    pointer('pointerdown', rect, 10, 10);
    pointer('pointerup', rect, 11, 10);
    click(rect);
    expect(t.armed).toBe('rect');
    expect(drop).toHaveBeenCalledTimes(1);
  });

  it('marks where a drop would do nothing, and keeps a tool in place when the drag start is cancelled', async () => {
    const drop = vi.fn();
    let refuse = false;
    const t = toolbox({
      groups: palette(),
      onDragStart: (e) => (e.cancel = refuse),
      onDragMove: (e) => (e.allowed = e.x < 100),
      onDrop: drop,
    });
    await settle();
    const rect = tool(t, 'Rectangle');
    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 50, 10);
    expect(ghost()!.getAttribute('data-target')).toBe('copy');
    pointer('pointermove', document.body, 150, 10);
    expect(ghost()!.getAttribute('data-target')).toBe('none');
    pointer('pointerup', document.body, 150, 10);
    expect(drop).toHaveBeenCalledWith(expect.objectContaining({ allowed: false }));

    refuse = true;
    await new Promise((done) => setTimeout(done, 0));
    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 50, 10);
    expect(ghost()).toBeNull();
    expect(t.isDragging).toBe(false);
    pointer('pointerup', document.body, 50, 10);
    expect(drop).toHaveBeenCalledTimes(1);
  });

  it('cancels a drag with Escape, with cancelDrag and when the browser takes the pointer', async () => {
    const cancel = vi.fn();
    const drop = vi.fn();
    const t = toolbox({ groups: palette(), onDragCancel: cancel, onDrop: drop });
    await settle();
    const rect = tool(t, 'Rectangle');
    t.armed = 'ellipse';

    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 40, 40);
    expect(press('Escape', {}, document.body)).toBe(true);
    expect(cancel).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'escape', x: 40, y: 40 }));
    expect(ghost()).toBeNull();
    expect(rect.hasAttribute('data-dragging')).toBe(false);
    // Escape was the drag's: the armed tool stays.
    expect(t.armed).toBe('ellipse');
    pointer('pointermove', document.body, 60, 60);
    expect(ghost()).toBeNull();
    pointer('pointerup', document.body, 60, 60);
    expect(drop).not.toHaveBeenCalled();

    await new Promise((done) => setTimeout(done, 0));
    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 40, 40);
    t.cancelDrag();
    expect(cancel).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'code' }));
    expect(ghost()).toBeNull();
    pointer('pointerup', document.body, 40, 40);

    await new Promise((done) => setTimeout(done, 0));
    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 40, 40);
    pointer('pointercancel', document.body, 40, 40);
    expect(cancel).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'pointer' }));
    expect(cancel).toHaveBeenCalledTimes(3);
    expect(ghost()).toBeNull();
    expect(drop).not.toHaveBeenCalled();
  });

  it('shows glyphs in a grid when compact: the texts become tooltips, the keys move both ways', async () => {
    const t = toolbox({ groups: palette(), compact: true, searchEnabled: false });
    await settle();
    expect(t.element.hasAttribute('data-compact')).toBe(true);
    expect(t.isCompact).toBe(true);
    expect(tips.get(tool(t, 'Rectangle'))).toBe('Rectangle — Draws a box');
    expect(tips.get(tool(t, 'Ellipse'))).toBe('Ellipse');
    // The text is still there, read by screen readers.
    expect(tool(t, 'Ellipse').querySelector('.mx-toolbox__text')!.textContent).toBe('Ellipse');

    // Two glyphs a row.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (!this.classList.contains('mx-toolbox__tool')) return new DOMRect();
      const cells = Array.from(this.parentElement!.children).filter((c) => c.classList.contains('mx-toolbox__tool'));
      const at = cells.indexOf(this);
      return new DOMRect((at % 2) * 32, Math.floor(at / 2) * 32, 32, 32);
    });
    t.focus();
    press('ArrowDown');
    expect(active()).toBe(tool(t, 'Rectangle'));
    press('ArrowRight');
    expect(active()).toBe(tool(t, 'Ellipse'));
    press('ArrowDown');
    expect(active()).toBe(tool(t, 'Line'));
    press('ArrowUp');
    expect(active()).toBe(tool(t, 'Rectangle'));
    press('ArrowDown');
    press('ArrowDown');
    expect(active()).toBe(section(t, 'Text'));
    press('ArrowDown');
    press('ArrowLeft');
    expect(active()).toBe(section(t, 'Text'));

    t.compact = false;
    await settle();
    expect(t.element.hasAttribute('data-compact')).toBe(false);
    expect(tips.get(tool(t, 'Rectangle'))).toBe('Draws a box');
    expect(tips.has(tool(t, 'Ellipse'))).toBe(false);
  });

  it("takes the grid by itself with compact 'auto' once a text is cut short, and the rows back once they fit", async () => {
    Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: TestResizeObserver });
    TestResizeObserver.all = [];
    let cut = 0;
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
      return this.classList.contains('mx-toolbox__text') ? 80 + cut : 0;
    });
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
      return this.classList.contains('mx-toolbox__text') ? 80 : 0;
    });
    const t = toolbox({ groups: palette(), compact: 'auto' });
    await settled();
    TestResizeObserver.resize(t.element, 200);
    await settled();
    expect(t.isCompact).toBe(false);

    cut = 40;
    TestResizeObserver.resize(t.element, 150);
    await settled();
    expect(t.isCompact).toBe(true);
    expect(t.element.hasAttribute('data-compact')).toBe(true);
    // Not yet as wide as the texts need.
    TestResizeObserver.resize(t.element, 170);
    await settled();
    expect(t.isCompact).toBe(true);

    cut = 0;
    TestResizeObserver.resize(t.element, 200);
    await settled();
    expect(t.isCompact).toBe(false);
    expect(t.element.hasAttribute('data-compact')).toBe(false);
  });

  it('leaves a disabled tool alone, and a disabled toolbox altogether', async () => {
    const armed = vi.fn();
    const start = vi.fn();
    const t = toolbox({ groups: palette(), onArmedChanged: armed, onDragStart: start });
    await settle();
    const line = tool(t, 'Line');
    expect(line.getAttribute('aria-disabled')).toBe('true');
    expect(line.hasAttribute('data-disabled')).toBe(true);
    click(line);
    line.focus();
    press('Enter');
    expect(t.armed).toBeNull();
    pointer('pointerdown', line, 10, 10);
    pointer('pointermove', document.body, 60, 60);
    pointer('pointerup', document.body, 60, 60);
    expect(start).not.toHaveBeenCalled();

    t.enabled = false;
    await settle();
    expect(t.element.hasAttribute('data-disabled')).toBe(true);
    const rect = tool(t, 'Rectangle');
    expect(rect.getAttribute('aria-disabled')).toBe('true');
    click(rect);
    pointer('pointerdown', rect, 10, 10);
    pointer('pointermove', document.body, 60, 60);
    pointer('pointerup', document.body, 60, 60);
    expect(t.armed).toBeNull();
    expect(start).not.toHaveBeenCalled();
    expect(armed).not.toHaveBeenCalled();

    t.enabled = true;
    await settle();
    expect(rect.getAttribute('aria-disabled')).toBeNull();
    expect(line.getAttribute('aria-disabled')).toBe('true');
    click(rect);
    expect(t.armed).toBe('rect');
  });

  it('follows a function field of a group or a tool by itself', async () => {
    const s = reactive({ name: 'Rectangle', open: true, off: false });
    const groups: ToolboxGroup[] = [{ id: 'g', text: 'Group', expanded: () => s.open, items: [{ id: 'r', text: () => s.name, disabled: () => s.off }] }];
    const armed = vi.fn();
    const t = toolbox({ groups, onArmedChanged: armed });
    await settle();
    s.name = 'Box';
    await settle();
    expect(tools(t)).toEqual(['Box']);
    t.armed = 'r';
    // A tool armed that can no longer be used is put down.
    s.off = true;
    await settle();
    expect(t.armed).toBeNull();
    expect(armed).toHaveBeenLastCalledWith(expect.objectContaining({ armed: null, previous: 'r', byUser: false }));
    s.open = false;
    await settle();
    expect(t.expandedKeys).toEqual([]);
  });

  describe.each(dataKinds)('%s data', (_, make) => {
    it('shows groups and tools changed in place after refresh(), by id, and puts down an armed tool that went', async () => {
      const data = make(palette());
      const armed = vi.fn();
      const t = toolbox({ groups: data, onArmedChanged: armed });
      await settle();
      t.armed = 'ellipse';
      const rect = tool(t, 'Rectangle');
      itemsOf(data[0]).push({ id: 'star', text: 'Star' });
      data[1].text = 'Words';
      await settle();
      expect(tools(t)).not.toContain('Star');
      t.refresh();
      await settle();
      expect(labels(t).slice(0, 6)).toEqual(['Shapes', 'Rectangle', 'Ellipse', 'Line', 'Star', 'Words']);
      // What stays keeps its parts.
      expect(tool(t, 'Rectangle')).toBe(rect);

      itemsOf(data[0]).splice(1, 1);
      t.refresh();
      await settle();
      expect(tools(t)).not.toContain('Ellipse');
      expect(t.armed).toBeNull();
      expect(armed).toHaveBeenLastCalledWith(expect.objectContaining({ armed: null, previous: 'ellipse', byUser: false }));

      t.groups = make([{ id: 'only', text: 'Only', items: [{ id: 'one', text: 'One' }] }]);
      await settle();
      expect(labels(t)).toEqual(['Only', 'One']);
    });
  });

  it('passes axe in light and dark, with the pointer, compact, and while nothing matches', async () => {
    // jsdom draws nothing: axe's canvas probe gets no context instead of a warning.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const t = toolbox({ groups: palette(), pointer: { text: 'Pointer', icon: () => glyph('arrow-start') }, armed: 'rect' });
    await settle();
    const check = async (what: string, tree = true) => {
      const result = await axe.run(t.element, { rules: { 'color-contrast': { enabled: false } } });
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), what).toEqual([]);
      // The tree was there to check (with no match, it is not).
      if (tree) expect(result.passes.map((p) => p.id), what).toEqual(expect.arrayContaining(['aria-required-children', 'aria-allowed-attr']));
    };
    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-theme', theme);
      await settle();
      await check(theme);
    }
    t.compact = true;
    await settle();
    await check('compact');
    t.searchValue = 'zzz';
    await settle();
    await check('no match', false);
  });
});
