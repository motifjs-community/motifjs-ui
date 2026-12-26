import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { measureNow, whenMeasured } from '../../core/measure';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string; amount: number; city: string };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number', editable: false },
  { field: 'name', title: 'Name' },
  { field: 'amount', title: 'Amount', type: 'number' },
  { field: 'city', title: 'City' },
];

const makeRows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}`, amount: (i + 1) * 10, city: i % 2 ? 'Izmir' : 'Ankara' }));

const ROW = 36;
const HEAD = 36;
const COL = 100;
const PLACE = { left: 0, top: 100, width: 600, height: 400 };
/** The grid of each viewport, for the layout. */
const grids = new WeakMap<HTMLElement, DataGrid<any>>();

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
const px = (text: string, re: RegExp) => Number(re.exec(text)?.[1] ?? 0);

/** A layout for jsdom: the viewport where `PLACE` says, the header on top, rows where their transform puts them, columns 100 px wide in display order. */
function layout(this: HTMLElement): DOMRect {
  const vp = this.closest('.mx-data-grid__viewport') as HTMLElement | null;
  const grid = vp ? grids.get(vp) : undefined;
  if (!vp || !grid) return rect(0, 0, 0, 0);
  const at = PLACE;
  if (this === vp) return rect(at.left, at.top, at.width, at.height);
  if (this.classList.contains('mx-data-grid__head')) return rect(at.left, at.top, at.width, HEAD);
  const bodyTop = at.top + HEAD - vp.scrollTop;
  if (this.classList.contains('mx-data-grid__body')) return rect(at.left, bodyTop, at.width, 10_000);
  const visible: string[] = (grid as any).model.columns.visible();
  const x = (el: HTMLElement) => at.left + Math.max(0, visible.indexOf(el.dataset.field ?? '')) * COL - vp.scrollLeft;
  if (this.classList.contains('mx-data-grid__header-cell')) return rect(x(this), at.top, COL, HEAD);
  const row = this.closest('.mx-data-grid__body > *') as HTMLElement | null;
  if (!row) return rect(0, 0, 0, 0);
  const top = bodyTop + px(row.style.transform, /translateY\((-?[\d.]+)px\)/);
  return this === row ? rect(at.left, top, at.width, ROW) : rect(x(this), top, COL, ROW);
}

async function settle() {
  await settled(4);
}

async function make(props: Partial<DataGridProps<Row>>) {
  const grid = mount(new DataGrid<Row>({ rowKey: 'id', columns, rowHeight: ROW, locale: 'en-US', label: 'Orders', ...props } as DataGridProps<Row>));
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  let top = 0;
  let left = 0;
  Object.defineProperty(vp, 'scrollTop', { configurable: true, get: () => top, set: (v: number) => (top = Math.max(0, Math.min(10_000, v))) });
  Object.defineProperty(vp, 'scrollLeft', { configurable: true, get: () => left, set: (v: number) => (left = Math.max(0, Math.min(300, v))) });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => PLACE.height - HEAD });
  // The edge scroll reads the room it scrolls and how far it can go.
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => PLACE.width });
  Object.defineProperty(vp, 'scrollHeight', { configurable: true, get: () => 10_000 + PLACE.height - HEAD });
  Object.defineProperty(vp, 'scrollWidth', { configurable: true, get: () => 300 + PLACE.width });
  grids.set(vp, grid);
  lastGrid = grid;
  (grid as any).measure();
  await settle();
  return grid;
}

const rowEl = (grid: DataGrid<any>, i: number) => grid.element.querySelector(`.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="${i + 2}"]:not([hidden])`) as HTMLElement;
const cellOf = (grid: DataGrid<any>, i: number, field: string) => rowEl(grid, i).querySelector(`[data-field="${field}"]`) as HTMLElement;
/** The middle of a cell on the screen. */
const point = (grid: DataGrid<any>, i: number, field: string) => {
  const r = cellOf(grid, i, field).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** The grid made last: a drag draws with the window's next measuring round, run at once after each pointer event. */
let lastGrid: DataGrid<any> | null = null;

function pointer(type: string, target: EventTarget, x: number, y: number, init: MouseEventInit = {}, time?: number) {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, ...init });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  if (time !== undefined) Object.defineProperty(e, 'timeStamp', { value: time });
  target.dispatchEvent(e);
  if (lastGrid && !lastGrid.isDisposed) measureNow(lastGrid);
  return e;
}

const click = async (grid: DataGrid<any>, i: number, field: string, init: MouseEventInit = {}) => {
  const cell = cellOf(grid, i, field);
  cell.focus();
  const p = point(grid, i, field);
  pointer('pointerdown', cell, p.x, p.y, init);
  pointer('pointerup', cell, p.x, p.y, init);
  pointer('click', cell, p.x, p.y, init);
  await settle();
};

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(layout);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const viewport = (grid: DataGrid<any>) => grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;

/** Presses on a cell, moves the pointer by `dy` in steps, slowly (no glide), and lets go; then the click. */
async function pan(grid: DataGrid<any>, from: [number, string], dx: number, dy: number, init: MouseEventInit = {}, release = true) {
  const start = point(grid, ...from);
  const cell = cellOf(grid, ...from);
  pointer('pointerdown', cell, start.x, start.y, init, 0);
  for (let step = 1; step <= 4; step++) {
    pointer('pointermove', document.body, start.x + (dx * step) / 4, start.y + (dy * step) / 4, init, step * 200);
    await whenMeasured(grid);
  }
  if (!release) return;
  pointer('pointerup', document.body, start.x + dx, start.y + dy, init, 2000);
  pointer(init.button === 1 ? 'auxclick' : 'click', cell, start.x + dx, start.y + dy, init);
  await settle();
}

describe('DataGrid: scrolling with the mouse (mouseScroll)', () => {
  it('is off by default: a drag selects rows and does not scroll', async () => {
    const grid = await make({ rows: makeRows(100), settings: { selection: 'multiple' } });
    expect(grid.element.hasAttribute('data-mouse-scroll')).toBe(false);
    await pan(grid, [4, 'name'], 0, -72);
    expect(viewport(grid).scrollTop).toBe(0);
    expect(grid.selectedCount).toBeGreaterThan(1);
  });

  it('a drag over the rows scrolls them both ways, selects nothing, and the click after it is no click', async () => {
    const grid = await make({ rows: makeRows(100), settings: { selection: 'multiple', mouseScroll: true } });
    expect(grid.element.hasAttribute('data-mouse-scroll')).toBe(true);
    const clicks: string[] = [];
    grid.onCellClick((e) => clicks.push(e.field));
    await pan(grid, [6, 'name'], 0, -144, {}, false);
    expect(grid.element.hasAttribute('data-mouse-scrolling')).toBe(true);
    expect(viewport(grid).scrollTop).toBe(144);
    const start = point(grid, 2, 'name');
    pointer('pointerup', document.body, start.x, start.y, {}, 2000);
    pointer('click', cellOf(grid, 6, 'name'), start.x, start.y);
    await settle();
    expect(grid.element.hasAttribute('data-mouse-scrolling')).toBe(false);
    expect(clicks).toEqual([]);
    expect(grid.selectedCount).toBe(0);
    // Sideways, and back up.
    await pan(grid, [6, 'city'], -80, 72);
    expect(viewport(grid).scrollLeft).toBe(80);
    expect(viewport(grid).scrollTop).toBe(72);
  });

  it('a press that moves less than the threshold stays a click', async () => {
    const grid = await make({ rows: makeRows(100), settings: { mouseScroll: true } });
    const clicks: string[] = [];
    grid.onCellClick((e) => clicks.push(e.field));
    await pan(grid, [3, 'city'], 0, -3);
    expect(viewport(grid).scrollTop).toBe(0);
    expect(clicks).toEqual(['city']);
  });

  it('Shift+drag selects the rows passed, from the pressed row, without scrolling', async () => {
    const grid = await make({ rows: makeRows(100), settings: { selection: 'multiple', mouseScroll: true } });
    await pan(grid, [1, 'name'], 0, 72, { shiftKey: true });
    expect(viewport(grid).scrollTop).toBe(0);
    expect(grid.selectedKeys).toEqual([2, 3, 4]);
  });

  it('the middle button drags the rows too', async () => {
    const grid = await make({ rows: makeRows(100), settings: { mouseScroll: true } });
    await pan(grid, [6, 'name'], 0, -108, { button: 1 });
    expect(viewport(grid).scrollTop).toBe(108);
  });

  it('let go while moving fast, the rows glide on and slow down; a press stops them', async () => {
    const grid = await make({ rows: makeRows(300), settings: { mouseScroll: true } });
    const start = point(grid, 8, 'name');
    pointer('pointerdown', cellOf(grid, 8, 'name'), start.x, start.y, {}, 1000);
    for (let step = 1; step <= 4; step++) {
      pointer('pointermove', document.body, start.x, start.y - step * 30, {}, 1000 + step * 10);
      await whenMeasured(grid);
    }
    pointer('pointerup', document.body, start.x, start.y - 120, {}, 1045);
    await settle();
    const after = viewport(grid).scrollTop;
    expect(after).toBeGreaterThanOrEqual(120);
    for (let i = 0; i < 6; i++) await whenMeasured(grid);
    const glided = viewport(grid).scrollTop;
    expect(glided).toBeGreaterThan(after);
    // A press stops the glide where it is.
    const p = point(grid, 4, 'name');
    pointer('pointerdown', cellOf(grid, 4, 'name'), p.x, p.y, {}, 5000);
    const held = viewport(grid).scrollTop;
    for (let i = 0; i < 4; i++) await whenMeasured(grid);
    expect(viewport(grid).scrollTop).toBe(held);
    pointer('pointerup', document.body, p.x, p.y, {}, 5010);
  });

  it('leaves the press to an open editor', async () => {
    const grid = await make({ rows: makeRows(100), settings: { editable: true, mouseScroll: true } });
    grid.editCell(2, 'name');
    await settle();
    const input = cellOf(grid, 2, 'name').querySelector('input') as HTMLInputElement;
    expect(input).toBeTruthy();
    const p = point(grid, 2, 'name');
    pointer('pointerdown', input, p.x, p.y, {}, 0);
    pointer('pointermove', document.body, p.x, p.y - 72, {}, 100);
    await whenMeasured(grid);
    pointer('pointerup', document.body, p.x, p.y - 72, {}, 200);
    await settle();
    expect(viewport(grid).scrollTop).toBe(0);
  });

  it('a row without its drag icon is not moved by the mouse: the drag scrolls', async () => {
    const moved = vi.fn();
    const grid = await make({ rows: makeRows(100), rowDragging: { allowReordering: true, showDragIcons: false, onReorder: moved }, settings: { mouseScroll: true } });
    await pan(grid, [6, 'name'], 0, -72);
    expect(viewport(grid).scrollTop).toBe(72);
    expect(grid.element.querySelector('.mx-data-grid__ghost, [data-row-dragging]')).toBeNull();
    expect(moved).not.toHaveBeenCalled();
  });
});
