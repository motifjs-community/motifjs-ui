import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridCopyingEventArgs } from './pivot-grid-copying-event-args';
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

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', cellSelection: 'single', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settle();
  return grid;
}

/** A data cell by its name's start (“East, Figs”). */
const cell = (grid: PivotGrid<Sale>, name: string) => [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__cell')].find((c) => c.getAttribute('aria-label')!.startsWith(`${name},`) || c.getAttribute('aria-label')!.startsWith(`${name}:`))!;
/** The cells in a range, by their names' starts, with their marks. */
const marked = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__cell[data-range]')].map((c) => `${/^(.*?), Amount/.exec(c.getAttribute('aria-label')!)![1]} [${c.getAttribute('data-range')}]`).sort();
function press(target: Element, init: PointerEventInit = {}) {
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, ...init }));
  target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
}
function key(k: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(e);
  return e.defaultPrevented;
}

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid cell selection', () => {
  it('draws a range from a pressed cell to a cell pressed with Shift, and tells it', async () => {
    const told: string[] = [];
    const grid = await make({ onCellSelectionChanged: (e) => told.push(`${e.ranges.length}${e.byUser ? ' by user' : ''}`) });
    expect(grid.viewport.element.getAttribute('aria-multiselectable')).toBe('true');
    expect(cell(grid, 'East, Figs').getAttribute('aria-selected')).toBe('false');
    press(cell(grid, 'East, Figs'));
    press(cell(grid, 'West, Tea'), { shiftKey: true });
    await settle();
    expect(marked(grid)).toEqual(['East, Figs [top start anchor]', 'East, Tea [top end]', 'West, Figs [bottom start]', 'West, Tea [bottom end]']);
    expect(cell(grid, 'West, Tea').getAttribute('aria-selected')).toBe('true');
    expect(grid.cellRanges).toEqual([
      { from: { rowPath: ['East'], columnPath: ['Figs'], rowKind: 'member', columnKind: 'member' }, to: { rowPath: ['West'], columnPath: ['Tea'], rowKind: 'member', columnKind: 'member' } },
    ]);
    expect(grid.selectedCells.map((c) => `${c.rowPath}/${c.columnPath}=${c.value}`)).toEqual(['East/Figs=20', 'East/Tea=15', 'West/Figs=7', 'West/Tea=3']);
    expect(told).toEqual(['1 by user', '1 by user']);
    // A press without Shift starts again; a press with Ctrl adds a range only with `multiple`.
    press(cell(grid, 'Grand total, Grand total'), { ctrlKey: true });
    await settle();
    expect(marked(grid)).toEqual(['Grand total, Grand total [top bottom start end anchor]']);
    grid.cellSelection = 'multiple';
    press(cell(grid, 'East, Figs'), { ctrlKey: true });
    await settle();
    expect(grid.cellRanges.length).toBe(2);
    grid.cellSelection = 'single';
    await settle();
    expect([grid.cellRanges.length, marked(grid)]).toEqual([1, ['East, Figs [top bottom start end anchor]']]);
    grid.cellSelection = 'none';
    await settle();
    expect([grid.cellRanges, cell(grid, 'East, Figs').hasAttribute('aria-selected'), grid.viewport.element.hasAttribute('aria-multiselectable')]).toEqual([[], false, false]);
    press(cell(grid, 'West, Tea'));
    expect(grid.cellRanges).toEqual([]);
    await grid.dispose();
  });

  it('runs the range from the keys: Shift with an arrow, Home or End, Ctrl+A for every cell, Escape or a move to clear it', async () => {
    const grid = await make();
    cell(grid, 'East, Figs').focus();
    expect(key('ArrowRight', { shiftKey: true })).toBe(true);
    expect(key('ArrowDown', { shiftKey: true })).toBe(true);
    expect(marked(grid)).toEqual(['East, Figs [top start anchor]', 'East, Tea [top end]', 'West, Figs [bottom start]', 'West, Tea [bottom end]']);
    expect(document.activeElement).toBe(cell(grid, 'West, Tea'));
    // Shift and Home stop at the first data column, not the row headers.
    key('Home', { shiftKey: true });
    expect(marked(grid)).toEqual(['East, Figs [top start end anchor]', 'West, Figs [bottom start end]']);
    key('a', { ctrlKey: true });
    expect(marked(grid)).toContain('West, Tea []');
    expect(marked(grid).length).toBe(9);
    expect(key('Escape')).toBe(true);
    expect([marked(grid), key('Escape')]).toEqual([[], false]);
    key('ArrowRight', { shiftKey: true });
    key('ArrowUp');
    expect(marked(grid)).toEqual([]);
    await grid.dispose();
  });

  it('copies the ranges with the names of their rows and columns, and the active cell alone without them', async () => {
    const copies: PivotGridCopyingEventArgs[] = [];
    const grid = await make({ onCopying: (e) => copies.push({ ...e }) });
    cell(grid, 'East, Figs').focus();
    expect(key('c', { ctrlKey: true })).toBe(true);
    expect(copies[0]).toMatchObject({ text: '20', cells: 0 });
    press(cell(grid, 'East, Tea'));
    press(cell(grid, 'Grand total, Grand total'), { shiftKey: true });
    expect(await grid.copy()).toBe('Region › City\tTea\tGrand total\r\nEast\t15\t35\r\nWest\t3\t10\r\nGrand total\t18\t45');
    expect(copies[1].html).toBe('<table><thead><tr><th>Region › City</th><th>Tea</th><th>Grand total</th></tr></thead><tbody><tr><td>East</td><td>15</td><td>35</td></tr><tr><td>West</td><td>3</td><td>10</td></tr><tr><td>Grand total</td><td>18</td><td>45</td></tr></tbody></table>');
    expect(grid.element.querySelector('.mx-sr-only[aria-live]:not(.mx-pivot-grid__field-panel *)')!.textContent).toBe('6 cells copied');
    grid.onCopying((e) => (e.cancel = true));
    expect(await grid.copy()).toBe('');
    await grid.dispose();
  });

  it('takes ranges from code, before the first layout too, and drops one whose corner a new layout has not', async () => {
    const told: string[] = [];
    const grid = mount(
      new PivotGrid<Sale>({
        data: SALES,
        fields: FIELDS,
        rowHeight: 30,
        locale: 'en-US',
        cellSelection: 'multiple',
        onCellSelectionChanged: (e) => told.push(`${e.ranges.length}${e.byUser ? ' by user' : ''}`),
      } as PivotGridProps<Sale>),
    );
    grid.cellRanges = [{ from: { rowPath: ['West'], columnPath: [] }, to: { rowPath: ['West'], columnPath: [] } }];
    const vp = grid.viewport.element;
    Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
    Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
    (grid as unknown as { askMeasure(): void }).askMeasure();
    await settle();
    expect(marked(grid)).toEqual(['West, Grand total [top bottom start end anchor]']);
    expect(grid.selectCells({ rowPath: ['East'], columnPath: ['Tea'] }, { rowPath: [], columnPath: ['Tea'] }, true)).toBe(true);
    expect(grid.selectCells({ rowPath: ['North'], columnPath: ['Tea'] }, undefined, true)).toBe(false);
    expect(grid.cellRanges.length).toBe(2);
    // East opens: its line heads its cities, and East's range runs over them to the grand total.
    [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.trim() === 'East')!.click();
    await settle();
    expect(grid.selectedCells.filter((c) => c.columnPath[0] === 'Tea').map((c) => `${c.rowPath.join(' › ')} ${c.rowKind}`)).toEqual(['East member', 'East › Ankara member', 'East › Bursa member', 'East total', 'West member', ' grand']);
    grid.fieldOption('region', 'area', undefined);
    await settle();
    expect([grid.cellRanges, told.at(-1)]).toEqual([[], '0']);
    grid.clearCellSelection();
    expect(told).toEqual(['1', '2', '2', '0']);
    await grid.dispose();
  });
});
