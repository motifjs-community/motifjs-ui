import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; date: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', date: '2024-01-15', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', date: '2024-04-02', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', date: '2024-02-20', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', date: '2025-05-05', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', date: '2024-01-30', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
  { field: 'city', title: 'City', area: 'filter' },
];

/** A server (an array adapter) that computes pivots itself and records what it was asked. */
class Server extends data.ArrayAdapter<Sale, number> {
  readonly asked: data.PivotLoadOptions<Sale>[] = [];
  constructor(private readonly sales: Sale[]) {
    super({ data: sales, key: 'id', fields: { date: 'date' } });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }
  protected override loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    this.asked.push(options);
    return Promise.resolve(data.pivotGroups(this.sales, options));
  }
}

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', fieldPanel: { visible: true }, ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settled();
  return grid;
}

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};
const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);
const head = (grid: PivotGrid<Sale>) => [...grid.head.element.querySelectorAll('.mx-pivot-grid__header')].map((c) => c.textContent!.trim());
const chip = (grid: PivotGrid<Sale>, title: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__field-chip')].find((c) => c.textContent!.trim() === title)!;
const hf = (grid: PivotGrid<Sale>) => (grid as any).headerFilter;
const listed = (grid: PivotGrid<Sale>) => hf(grid).listBox.listItems.loaded.map((v: { text: string; count?: number }) => `${v.text}:${v.count ?? ''}`);
type Node = { id: string; text: string; count?: number; children?: Node[] };
const nodes = (list: readonly Node[]): string[] => list.flatMap((n) => [`${n.text}:${n.count ?? ''}`, ...(n.children ? nodes(n.children).map((t) => `  ${t}`) : [])]);

async function openFilter(grid: PivotGrid<Sale>, title: string) {
  chip(grid, title).querySelector<HTMLElement>('.mx-pivot-grid__field-chip-filter')!.click();
  await settle();
  return hf(grid);
}

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid header filter', () => {
  it('lists the values of a field with their counts, keeps those chosen, and shows the chip as filtered', async () => {
    const told: boolean[] = [];
    const grid = await make({ onFieldsChanged: (e) => told.push(e.byUser) });
    const filter = await openFilter(grid, 'Region');
    expect([filter.opened, listed(grid)]).toEqual([true, ['East:3', 'West:2']]);
    // The funnel opens the filter only: the order stays.
    expect(grid.fieldOption('region', 'sortOrder')).toBeUndefined();
    filter.listBox.value = ['West'];
    await filter.apply();
    await settle();
    expect([rows(grid), grid.fieldOption('region', 'filterValues'), grid.fieldOption('region', 'filterType'), told]).toEqual([['West | 3 | 7 | 10', 'Grand total | 3 | 7 | 10'], ['West'], 'include', [true]]);
    expect([chip(grid, 'Region').hasAttribute('data-filtered'), chip(grid, 'Region').getAttribute('aria-label')]).toEqual([true, 'Region, ascending, filtered']);
    // Opened again: every value of the field is offered, the kept one chosen; none chosen takes the filter away.
    const again = await openFilter(grid, 'Region');
    expect([listed(grid), again.listBox.value]).toEqual([['East:3', 'West:2'], ['West']]);
    again.listBox.value = [];
    await again.apply();
    await settle();
    expect([rows(grid).length, grid.fieldOption('region', 'filterValues'), chip(grid, 'Region').hasAttribute('data-filtered')]).toEqual([3, undefined, false]);
    await grid.dispose();
  });

  it('filters a field that only filters, and keeps every value but those left out once all were chosen', async () => {
    const grid = await make();
    const filter = await openFilter(grid, 'City');
    expect(listed(grid)).toEqual(['Ankara:2', 'Bursa:1', 'İzmir:2']);
    filter.listBox.value = ['Ankara', 'Bursa', 'İzmir'];
    filter.listBox.value = ['Ankara', 'İzmir'];
    // Chosen by the user: every value, then one taken away.
    (filter as any).excluding = true;
    await filter.apply();
    await settle();
    expect([grid.fieldOption('city', 'filterValues'), grid.fieldOption('city', 'filterType'), rows(grid)[0]]).toEqual([['Bursa'], 'exclude', 'East | 30 |  | 30']);
    await grid.dispose();
  });

  it('shows a field grouped in levels as a tree and keeps a member from the first level down', async () => {
    const grid = await make();
    const filter = await openFilter(grid, 'Date');
    expect(filter.listBox).toBeNull();
    expect(nodes(filter.tree.items)).toEqual(['2024:4', '  Q1:3', '  Q2:1', '2025:1', '  Q2:1']);
    filter.tree.check('2024,1');
    await settle();
    await filter.apply();
    await settle();
    expect([grid.fieldOption('date', 'filterValues'), head(grid), rows(grid)]).toEqual([[[2024, 1]], ['2024', 'Grand total'], ['East | 15 | 15', 'West | 3 | 3', 'Grand total | 18 | 18']]);
    // Opened again, the quarter is checked; the whole year keeps the year.
    const again = await openFilter(grid, 'Date');
    expect(again.tree.checkedKeys).toEqual(['2024,1']);
    again.tree.check('2025');
    await settle();
    await again.apply();
    await settle();
    expect(grid.fieldOption('date', 'filterValues')).toEqual([[2024, 1], 2025]);
    await grid.dispose();
  });

  it('opens the filter from the chip menu, and offers no filter for a field that does not allow one', async () => {
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'city' ? { ...f, allowFiltering: false } : f)) });
    chip(grid, 'Region').focus();
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
    await settled();
    [...document.querySelectorAll<HTMLElement>('.mx-pivot-grid__menu:not([hidden]) [role^="menuitem"]')].find((i) => i.textContent!.trim() === 'Filter values')!.click();
    await settle();
    expect([hf(grid).opened, hf(grid).column]).toEqual([true, '0']);
    hf(grid).close();
    expect(chip(grid, 'City').hasAttribute('data-filterable')).toBe(false);
    await grid.dispose();
  });

  it('asks a server that computes pivots for the members of the field alone', async () => {
    const server = new Server(SALES);
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }) });
    server.asked.length = 0;
    await openFilter(grid, 'City');
    expect(listed(grid)).toEqual(['Ankara:2', 'Bursa:1', 'İzmir:2']);
    expect(server.asked.map((o) => [o.rows?.map((l) => l.field), o.columns?.length, o.measures?.length, o.keep?.length ?? 0])).toEqual([[['city'], 0, 0, 0]]);
    await grid.dispose();
  });
});
