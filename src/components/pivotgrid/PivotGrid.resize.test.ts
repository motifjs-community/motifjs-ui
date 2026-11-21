import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridColumnResizedEventArgs } from './pivot-grid-column-resized-event-args';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const amount = (more: Partial<PivotGridField<Sale>> = {}): PivotGridField<Sale> => ({ field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', ...more });
const FIELDS: PivotGridField<Sale>[] = [{ field: 'region', title: 'Region', area: 'row' }, { field: 'city', title: 'City', area: 'row' }, { field: 'product', title: 'Product', area: 'column' }, amount()];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', rowHeaderLayout: 'tabular', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

/** The widths of the grid's tracks: the columns of row headers, then the data columns drawn. */
const tracks = (grid: PivotGrid<Sale>) => grid.viewport.element.style.getPropertyValue('--_columns').split(' ');
const columnHeader = (grid: PivotGrid<Sale>, text: string) => [...grid.head.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-axis="column"]')].find((h) => h.textContent!.trim() === text)!;
const corner = (grid: PivotGrid<Sale>, text: string) => [...grid.head.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__corner')].find((h) => h.textContent!.trim() === text)!;
const handle = (el: Element) => el.querySelector<HTMLElement>('.mx-pivot-grid__resize');
const pointer = (target: Element, type: string, x: number) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: 10, isPrimary: true }));
const drag = (target: Element, from: number, to: number) => {
  pointer(target, 'pointerdown', from);
  pointer(target, 'pointermove', to);
  pointer(target, 'pointerup', to);
};
const key = (grid: PivotGrid<Sale>, k: string, shiftKey = false) => grid.viewport.element.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }));
const told = (grid: PivotGrid<Sale>) => {
  const out: PivotGridColumnResizedEventArgs<Sale>[] = [];
  grid.onColumnResized((e) => out.push(e));
  return out;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid column resizing', () => {
  it('resizes a data field’s columns at the end of a column’s header, and a row field’s column at its title in the corner', async () => {
    const grid = await make();
    const events = told(grid);
    expect(tracks(grid).slice(0, 5)).toEqual(['160px', '160px', '120px', '120px', '120px']);
    const figs = handle(columnHeader(grid, 'Figs'))!;
    // A press that moves nothing changes nothing.
    drag(figs, 300, 300);
    expect(events).toEqual([]);
    drag(figs, 300, 340);
    // Every column of the data field: Figs, Tea and the grand total.
    expect(tracks(grid).slice(0, 5)).toEqual(['160px', '160px', '160px', '160px', '160px']);
    expect(events.map((e) => [e.column.area, 'field' in e.column && e.column.field?.field, e.width, e.byUser])).toEqual([['data', 'amount', 160, true]]);
    drag(handle(corner(grid, 'City'))!, 300, 260);
    expect(tracks(grid).slice(0, 2)).toEqual(['160px', '120px']);
    expect(grid.columnWidth({ area: 'row', field: FIELDS[1] })).toBe(120);
    expect(grid.state.fields).toEqual([
      { id: 'city', width: 120 },
      { id: 'amount', width: 160 },
    ]);
    // Never narrower than the least width; the drag ends with no member opened.
    drag(handle(corner(grid, 'Region'))!, 300, 0);
    expect(tracks(grid)[0]).toBe('48px');
    await grid.dispose();
  });

  it('keeps the widths in the state and takes them back; a new list of fields or resetState drops them, a width from code shows', async () => {
    const grid = await make();
    const events = told(grid);
    grid.resizeColumn({ area: 'data', field: FIELDS[3] }, 200);
    expect([grid.columnWidth({ area: 'data', field: FIELDS[3] }), events.at(-1)?.byUser]).toEqual([200, false]);
    const kept = grid.state;
    const again = await make({ state: kept });
    expect(tracks(again)[2]).toBe('200px');
    again.resetState();
    for (let i = 0; i < 4; i++) await settled();
    expect(tracks(again)[2]).toBe('120px');
    grid.fieldOption('amount', 'width', 90);
    for (let i = 0; i < 4; i++) await settled();
    expect(grid.columnWidth({ area: 'data', field: FIELDS[3] })).toBe(90);
    grid.resizeColumn({ area: 'data', field: FIELDS[3] }, 150);
    grid.fields = [...FIELDS];
    for (let i = 0; i < 4; i++) await settled();
    expect(tracks(grid)[2]).toBe('120px');
    await grid.dispose();
    await again.dispose();
  });

  it('keeps the widths of the columns of no field: the tree’s, the data field titles’, the data columns of several data fields', async () => {
    const grid = await make({ rowHeaderLayout: 'tree', dataFieldArea: 'row', fields: [...FIELDS, amount({ name: 'share', title: 'Share', summaryDisplayMode: 'percentOfColumnTotal' })] });
    expect(tracks(grid).slice(0, 3)).toEqual(['160px', '120px', '120px']);
    drag(handle(corner(grid, 'Region · City'))!, 300, 380);
    grid.resizeColumn({ area: 'titles' }, 90);
    drag(handle(columnHeader(grid, 'Tea'))!, 300, 330);
    expect(tracks(grid).slice(0, 4)).toEqual(['240px', '90px', '150px', '150px']);
    expect(grid.state.widths).toEqual({ tree: 240, titles: 90, data: 150 });
    const again = await make({ rowHeaderLayout: 'tree', dataFieldArea: 'row', fields: [...FIELDS, amount({ name: 'share', title: 'Share' })], state: grid.state });
    expect(tracks(again).slice(0, 3)).toEqual(['240px', '90px', '150px']);
    await grid.dispose();
    await again.dispose();
  });

  it('resizes with the arrow keys after "Width" in the menu: Shift a pixel, Enter keeps it, Escape takes it back', async () => {
    const grid = await make();
    const events = told(grid);
    const live = grid.element.querySelector('.mx-pivot-grid > .mx-sr-only[aria-live]')!;
    const start = (grid as unknown as { startAdjust(c: unknown): void }).startAdjust.bind(grid);
    start({ area: 'data', field: grid.arrangedFields[3] });
    expect(live.textContent).toBe('Resizing Amount. Left and right arrows change the width, Enter keeps it, Escape cancels.');
    key(grid, 'ArrowRight');
    key(grid, 'ArrowRight', true);
    expect([tracks(grid)[2], live.textContent]).toEqual(['131px', 'Amount: 131 pixels']);
    expect(events).toEqual([]);
    key(grid, 'Enter');
    expect(events.map((e) => [e.width, e.byUser])).toEqual([[131, true]]);
    start({ area: 'row', field: grid.arrangedFields[0] });
    key(grid, 'ArrowLeft');
    expect(tracks(grid)[0]).toBe('150px');
    key(grid, 'Escape');
    expect(tracks(grid)[0]).toBe('160px');
    expect(events.length).toBe(1);
    await grid.dispose();
  });

  it('marks the pivot whose column headers wrap, and measures it again', async () => {
    const grid = await make();
    expect(grid.element.hasAttribute('data-wrap-headers')).toBe(false);
    grid.wrapColumnHeaders = true;
    await settled();
    expect([grid.element.hasAttribute('data-wrap-headers'), grid.wrapColumnHeaders]).toEqual([true, true]);
    grid.wrapColumnHeaders = false;
    await settled();
    expect(grid.element.hasAttribute('data-wrap-headers')).toBe(false);
    await grid.dispose();
  });

  it('leaves alone a field that allows no resizing, and every column with columnResizing off', async () => {
    const grid = await make({ fields: [...FIELDS.slice(0, 3), amount({ allowResizing: false })], columnResizing: { minWidth: 100 } });
    expect(handle(columnHeader(grid, 'Figs'))).toBeNull();
    drag(handle(corner(grid, 'City'))!, 300, 0);
    expect(tracks(grid)[1]).toBe('100px');
    grid.columnResizing = { enabled: false };
    for (let i = 0; i < 4; i++) await settled();
    expect(grid.head.element.querySelectorAll('.mx-pivot-grid__resize').length).toBe(0);
    await grid.dispose();
  });
});
