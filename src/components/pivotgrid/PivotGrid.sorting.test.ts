import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string | null; city: string; date: string; amount: number };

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
    return Promise.resolve(data.pivotGroups(this.sales, options, { fields: { date: 'date' } }));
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
const firsts = (grid: PivotGrid<Sale>) => rows(grid).map((r) => r.split(' | ')[0]);
const chip = (grid: PivotGrid<Sale>, title: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__field-chip')].find((c) => c.textContent!.trim() === title)!;
const hf = (grid: PivotGrid<Sale>) => (grid as any).headerFilter;
const listed = (grid: PivotGrid<Sale>) => hf(grid).listBox.listItems.loaded.map((v: { text: string; count?: number }) => `${v.text}:${v.count ?? ''}`);

async function openFilter(grid: PivotGrid<Sale>, title: string) {
  chip(grid, title).querySelector<HTMLElement>('.mx-pivot-grid__field-chip-filter')!.click();
  await settle();
  return hf(grid);
}

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid sorting and filtering', () => {
  it("orders the members by the field's compare, turned around by sortOrder, empty ones last, in the header filter too", async () => {
    const ORDER = ['West', 'North', 'East'];
    const compare = (a: unknown, b: unknown) => ORDER.indexOf(a as string) - ORDER.indexOf(b as string);
    const sales = [...SALES, { id: 6, region: null, city: 'Van', date: '2024-03-01', amount: 1 }, { id: 7, region: 'North', city: 'Kars', date: '2024-03-02', amount: 2 }];
    const grid = await make({ data: sales, fields: FIELDS.map((f) => (f.field === 'region' ? { ...f, compare, sortBy: 'text' } : f)) });
    const empty = firsts(grid)[3];
    expect(firsts(grid)).toEqual(['West', 'North', 'East', empty, 'Grand total']);
    await openFilter(grid, 'Region');
    expect(listed(grid)).toEqual(['West:2', 'North:1', 'East:3', `${empty}:1`]);
    hf(grid).close();
    grid.fieldOption('region', 'sortOrder', 'desc');
    await settle();
    expect(firsts(grid)).toEqual(['East', 'North', 'West', empty, 'Grand total']);
    // A data field's total comes first.
    grid.fieldOption('region', 'sortBySummaryField', 'Amount');
    await settle();
    expect(firsts(grid)).toEqual(['East', 'West', 'North', empty, 'Grand total']);
    await grid.dispose();
  });

  it('keeps the rows a filter expression among filterValues passes, with members or alone, kept or left out', async () => {
    const big = data.where('amount', '>=', 20);
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'region' ? { ...f, filterValues: ['West', big] } : f)) });
    expect(rows(grid)).toEqual(['East | 20 |  | 20', 'West | 3 | 7 | 10', 'Grand total | 23 | 7 | 30']);
    grid.fieldOption('region', 'filterType', 'exclude');
    await settle();
    expect(rows(grid)).toEqual(['East | 15 | 15', 'Grand total | 15 | 15']);
    // A field grouped by an interval: 2025, or an amount under 5.
    grid.fieldOption('region', { filterValues: undefined, filterType: undefined });
    grid.fieldOption('date', 'filterValues', [2025, data.where('amount', '<', 5)]);
    await settle();
    expect(rows(grid)).toEqual(['West | 3 | 7 | 10', 'Grand total | 3 | 7 | 10']);
    // The state keeps the expression as plain data.
    const state = JSON.parse(JSON.stringify(grid.state));
    const again = await make({ state });
    expect(rows(again)).toEqual(['West | 3 | 7 | 10', 'Grand total | 3 | 7 | 10']);
    await again.dispose();
    await grid.dispose();
  });

  it('sends a server the filter expressions of a grouped field with its members', async () => {
    const server = new Server(SALES);
    const fields = FIELDS.map((f) => (f.field === 'date' ? { ...f, filterValues: [2025, data.where('amount', '<', 5)] } : f));
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), fields });
    expect(server.asked.at(-1)!.keep).toEqual([{ field: 'date', intervals: ['year', 'quarter'], paths: [[2025]], type: 'include', filter: { field: 'amount', op: '<', value: 5 } }]);
    expect(rows(grid)).toEqual(['West | 3 | 7 | 10', 'Grand total | 3 | 7 | 10']);
    await grid.dispose();
  });

  it('offers the entries of headerFilterItems in place of the members, and keeps what they stand for', async () => {
    const items = [{ text: 'Large sales', value: data.where('amount', '>=', 10) }, { value: 'Bursa' }];
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'city' ? { ...f, headerFilterItems: items } : f)) });
    const filter = await openFilter(grid, 'City');
    expect(listed(grid)).toEqual(['Large sales:', 'Bursa:']);
    filter.listBox.value = ['item:0'];
    await filter.apply();
    await settle();
    expect([grid.fieldOption('city', 'filterValues'), rows(grid)]).toEqual([[items[0].value], ['East | 30 | 30', 'Grand total | 30 | 30']]);
    // Opened again, the entry is chosen; with the member it keeps both.
    const again = await openFilter(grid, 'City');
    expect(again.listBox.value).toEqual(['item:0']);
    again.listBox.value = ['item:0', 'item:1'];
    await again.apply();
    await settle();
    expect([grid.fieldOption('city', 'filterValues'), rows(grid)]).toEqual([[items[0].value, 'Bursa'], ['East | 35 | 35', 'Grand total | 35 | 35']]);
    await grid.dispose();
  });

  it('gives a headerFilterItems function the members to start from', async () => {
    const asked: string[] = [];
    const headerFilterItems: PivotGridField<Sale>['headerFilterItems'] = async ({ field, values }) => {
      asked.push(field.field!);
      return [{ text: 'Over 15', value: data.where('amount', '>', 15) }, ...(await values())];
    };
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'city' ? { ...f, headerFilterItems } : f)) });
    const filter = await openFilter(grid, 'City');
    expect([asked, listed(grid)]).toEqual([['city'], ['Over 15:', 'Ankara:2', 'Bursa:1', 'İzmir:2']]);
    filter.listBox.value = ['item:0', 'item:3'];
    await filter.apply();
    await settle();
    expect([grid.fieldOption('city', 'filterValues'), rows(grid)]).toEqual([
      [{ field: 'amount', op: '>', value: 15 }, 'İzmir'],
      ['East | 20 |  | 20', 'West | 3 | 7 | 10', 'Grand total | 23 | 7 | 30'],
    ]);
    await grid.dispose();
  });
});
