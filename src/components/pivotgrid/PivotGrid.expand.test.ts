import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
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
  { field: 'region', title: 'Region', area: 'row', allowExpanding: false },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};
const rowHeader = (grid: PivotGrid<Sale>, text: string) => [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-axis="row"]')].find((h) => h.textContent!.trim() === text)!;
const lines = (grid: PivotGrid<Sale>) => grid.layout!.rows.map((l) => (l.member.path.length ? String(l.member.key) : 'Grand total'));
/** The texts of the menu's own items on a place of the table. */
const menuOf = (grid: PivotGrid<Sale>, place: unknown) => {
  const inside = grid as unknown as { menuItems(place: unknown, layout: unknown): { text: string }[]; drawn: unknown };
  return inside.menuItems(place, inside.drawn).map((i) => i.text);
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid allowExpanding', () => {
  it('leaves the members of a field that allows no opening as they are: no arrow, a click and the keys do nothing', async () => {
    const grid = await make();
    const east = rowHeader(grid, 'East');
    expect([east.hasAttribute('data-expandable'), east.getAttribute('aria-expanded')]).toEqual([false, null]);
    east.click();
    await settle();
    expect(lines(grid)).toEqual(['East', 'West', 'Grand total']);
    east.focus();
    east.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    east.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    await settle();
    expect(lines(grid)).toEqual(['East', 'West', 'Grand total']);
    await grid.dispose();
  });

  it('still opens them from code and the state, and their children open as their own field allows', async () => {
    const grid = await make();
    grid.expandAll('row', 0);
    await settle();
    expect(lines(grid)).toEqual(['East', 'Ankara', 'Bursa', 'East', 'West', 'İzmir', 'West', 'Grand total']);
    const again = await make({ state: grid.state });
    expect(lines(again)).toEqual(lines(grid));
    // A field read anew with `allowExpanding` has headers that open again.
    grid.fieldOption('region', 'allowExpanding', true);
    await settle();
    const east = rowHeader(grid, 'East');
    expect([east.hasAttribute('data-expandable'), east.getAttribute('aria-expanded')]).toEqual([true, 'true']);
    east.click();
    await settle();
    expect(lines(grid)).toEqual(['East', 'West', 'İzmir', 'West', 'Grand total']);
    await grid.dispose();
    await again.dispose();
  });

  it('offers no opening in the menu of its headers, nor its level’s on a title of the corner', async () => {
    const grid = await make({ rowHeaderLayout: 'tabular' });
    const east = grid.layout!.rowHeaders.find((h) => h.member.key === 'East');
    expect(menuOf(grid, { area: 'row', header: east, text: 'East' })).toEqual(['Sort “Product” by this row', 'Hide “Region”', 'Width', 'Field chooser']);
    expect(menuOf(grid, { area: 'corner', level: 0, text: 'Region', column: 0 })).toEqual(['Hide “Region”', 'Width', 'Field chooser']);
    // The city's own level opens as its field allows.
    grid.expandAll('row', 0);
    await settle();
    const ankara = grid.layout!.rowHeaders.find((h) => h.member.key === 'Ankara');
    expect(menuOf(grid, { area: 'row', header: ankara, text: 'Ankara' })[0]).toBe('Sort “Product” by this row');
    await grid.dispose();
  });
});
