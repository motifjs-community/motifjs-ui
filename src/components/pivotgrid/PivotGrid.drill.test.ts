import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridCellDblClickEventArgs } from './pivot-grid-cell-dbl-click-event-args';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; product: string; date: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', product: 'Tea', date: '2024-01-10', amount: 10 },
  { id: 2, region: 'East', product: 'Figs', date: '2024-02-03', amount: 20 },
  { id: 3, region: 'East', product: 'Figs', date: '2025-03-04', amount: 5 },
  { id: 4, region: 'West', product: 'Figs', date: '2024-05-06', amount: 7 },
  { id: 5, region: 'West', product: 'Tea', date: '2025-07-08', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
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

/** The ids of the rows a drill-down's data source holds. */
async function idsOf(drill: { dataSource: data.DataSource<Sale, any> }): Promise<number[]> {
  const all = drill.dataSource;
  await all.load();
  const ids = all.rows.map((s) => s.id).sort((a, b) => a - b);
  all.dispose();
  return ids;
}

/** An adapter whose backend cannot write a condition through an interval: such parts are applied in memory. */
class Plain extends data.ArrayAdapter<Sale, number> {
  readonly loaded: (data.FilterExpression | null | undefined)[] = [];
  constructor() {
    super({ data: SALES, key: 'id' });
  }
  override canFilter(filter: data.FilterExpression | null | undefined): boolean {
    return !JSON.stringify(filter ?? null).includes('"interval"');
  }
  protected override async loadRows(options: data.LoadOptions): Promise<data.LoadResult<Sale>> {
    this.loaded.push(options.filter);
    return super.loadRows(options);
  }
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid drill-down', () => {
  it("gives a cell's rows as a filter and a data source: its members, a total's, none for the grand total", async () => {
    const grid = await make();
    const figs = await grid.drillDown({ rowPath: ['East'], columnPath: ['Figs'] }, { loadMode: 'all' });
    expect(figs.filter).toEqual(data.and(data.where('region', '=', 'East'), data.where('product', '=', 'Figs')));
    expect(await idsOf(figs)).toEqual([2, 3]);
    expect(await idsOf(await grid.drillDown({ rowPath: ['West'], columnPath: [], columnKind: 'grand' }, { loadMode: 'all' }))).toEqual([4, 5]);
    const all = await grid.drillDown({ rowPath: [], columnPath: [], rowKind: 'grand', columnKind: 'grand' }, { loadMode: 'all' });
    expect([all.filter, await idsOf(all)]).toEqual([null, [1, 2, 3, 4, 5]]);
    await grid.dispose();
  });

  it('names members through their intervals, with the filters of the fields and the members they keep', async () => {
    const fields: PivotGridField<Sale>[] = [
      { field: 'region', title: 'Region', area: 'row' },
      { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], filterValues: [2024] },
      { field: 'product', title: 'Product', area: 'filter', filterValues: ['Figs'] },
      FIELDS[2],
    ];
    const grid = await make({ fields });
    const cell = await grid.drillDown({ rowPath: ['East'], columnPath: [2024, 1] }, { loadMode: 'all' });
    expect(cell.filter).toEqual(
      data.and(
        data.where('region', '=', 'East'),
        data.where('date', '=', 2024, { interval: 'year' }),
        data.where('date', '=', 1, { interval: 'quarter' }),
        data.where('product', 'in', ['Figs']),
        data.where('date', '=', 2024, { interval: 'year' }),
      ),
    );
    expect(await idsOf(cell)).toEqual([2]);
    // The region's total keeps the year and the product too.
    expect(await idsOf(await grid.drillDown({ rowPath: ['West'], columnPath: [], columnKind: 'grand' }, { loadMode: 'all' }))).toEqual([4]);
    await grid.dispose();
  });

  it('keeps the conditions of a field read with a function in memory', async () => {
    const season = (s: Sale) => (Number(s.date.slice(5, 7)) <= 3 ? 'Winter' : 'Summer');
    const fields: PivotGridField<Sale>[] = [{ title: 'Season', value: season, area: 'row' }, FIELDS[1], FIELDS[2]];
    const grid = await make({ fields });
    const winter = await grid.drillDown({ rowPath: ['Winter'], columnPath: ['Figs'] }, { loadMode: 'all' });
    expect(winter.filter).toEqual(data.where('product', '=', 'Figs'));
    expect(await idsOf(winter)).toEqual([2, 3]);
    await grid.dispose();
  });

  it("reads from the pivot's source where its backend applies the filter, and filters the rest here", async () => {
    const source = new data.DataSource<Sale, number>({ adapter: new Plain(), filter: data.where('amount', '>', 4) });
    const fields: PivotGridField<Sale>[] = [FIELDS[0], { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' }, FIELDS[2]];
    const grid = await make({ data: undefined, dataSource: source, fields });
    const plain = await grid.drillDown({ rowPath: ['East'], columnPath: [], columnKind: 'grand' }, { loadMode: 'all' });
    expect(plain.dataSource.adapter).toBe(source.adapter);
    expect(await idsOf(plain)).toEqual([1, 2, 3]);
    // A year: the backend cannot write it, so the rows of the region come and the year is applied here.
    const adapter = source.adapter as Plain;
    adapter.loaded.length = 0;
    const year = await grid.drillDown({ rowPath: ['East'], columnPath: [2024] }, { loadMode: 'all' });
    expect(year.dataSource.adapter).not.toBe(source.adapter);
    expect(adapter.loaded).toEqual([data.and(data.where('amount', '>', 4), data.where('region', '=', 'East'))]);
    expect(await idsOf(year)).toEqual([1, 2]);
    await grid.dispose();
  });

  it('tells a double click or Enter on a data cell, where drilling down starts', async () => {
    const seen: string[] = [];
    const grid = await make({ onCellDblClick: (e: PivotGridCellDblClickEventArgs<Sale>) => seen.push(`${e.rowPath}/${e.columnPath}:${e.text}:${e.event.type}`) });
    const cell = grid.body.element.querySelector<HTMLElement>('.mx-pivot-grid__cell')!;
    cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    cell.focus();
    grid.viewport.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(seen).toEqual(['East/Figs:25:dblclick', 'East/Figs:25:keydown']);
    await grid.dispose();
  });
});
