import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string; city: string };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number' },
  { field: 'name', title: 'Name' },
  { field: 'city', title: 'City' },
];

const makeRows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}`, city: i % 2 ? 'Izmir' : 'Ankara' }));

const ROW = 36;
/** The room the rows have sideways beyond the viewport. */
const ACROSS = 300;

afterEach(() => {
  document.body.innerHTML = '';
});

/** A grid whose viewport is 600 × 400, with `ACROSS` more sideways, and `down` more up and down. */
async function make(down: number, props: Partial<DataGridProps<Row>> = {}) {
  const grid = mount(new DataGrid<Row>({ rowKey: 'id', columns, rows: makeRows(5), rowHeight: ROW, locale: 'en-US', label: 'Orders', ...props } as DataGridProps<Row>));
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  let top = 0;
  let left = 0;
  Object.defineProperty(vp, 'scrollTop', { configurable: true, get: () => top, set: (v: number) => (top = Math.max(0, Math.min(down, v))) });
  Object.defineProperty(vp, 'scrollLeft', { configurable: true, get: () => left, set: (v: number) => (left = Math.max(0, Math.min(ACROSS, v))) });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'scrollHeight', { configurable: true, get: () => 400 + down });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 600 });
  Object.defineProperty(vp, 'scrollWidth', { configurable: true, get: () => 600 + ACROSS });
  await settled(4);
  return { grid, vp };
}

/** Turns the wheel over the rows; returns whether the grid took the turn. */
async function wheel(vp: HTMLElement, init: WheelEventInit) {
  const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init });
  vp.dispatchEvent(e);
  await settled(2);
  return e.defaultPrevented;
}

describe('DataGrid: the wheel', () => {
  it('scrolls rows that only scroll sideways sideways: down toward the end, up toward the start, by lines and pages too', async () => {
    const { vp } = await make(0);
    expect(await wheel(vp, { deltaY: 100 })).toBe(true);
    expect(vp.scrollLeft).toBe(100);
    expect(await wheel(vp, { deltaY: -40 })).toBe(true);
    expect(vp.scrollLeft).toBe(60);
    // Lines count at the rows' height, a page at the viewport's width.
    expect(await wheel(vp, { deltaY: 2, deltaMode: 1 })).toBe(true);
    expect(vp.scrollLeft).toBe(60 + 2 * ROW);
    expect(await wheel(vp, { deltaY: 1, deltaMode: 2 })).toBe(true);
    expect(vp.scrollLeft).toBe(ACROSS);
    // At the end it goes toward, the turn is the browser's.
    expect(await wheel(vp, { deltaY: 100 })).toBe(false);
    expect(vp.scrollLeft).toBe(ACROSS);
    expect(vp.scrollTop).toBe(0);
  });

  it('leaves rows that scroll up and down, Shift, Ctrl and a sideways wheel to the browser', async () => {
    const { vp } = await make(500);
    expect(await wheel(vp, { deltaY: 100 })).toBe(false);
    expect(vp.scrollLeft).toBe(0);
    const across = await make(0);
    expect(await wheel(across.vp, { deltaY: 100, shiftKey: true })).toBe(false);
    expect(await wheel(across.vp, { deltaY: 100, ctrlKey: true })).toBe(false);
    expect(await wheel(across.vp, { deltaX: 30, deltaY: 100 })).toBe(false);
    expect(across.vp.scrollLeft).toBe(0);
  });

  it('does nothing when the rows have no room sideways', async () => {
    const { grid, vp } = await make(0);
    Object.defineProperty(vp, 'scrollWidth', { configurable: true, get: () => 600 });
    expect(await wheel(vp, { deltaY: 100 })).toBe(false);
    expect(vp.scrollLeft).toBe(0);
    await grid.dispose();
  });
});
