import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridChartData } from './pivot-grid-chart-data';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

// East: Figs 20, Tea 15 (Ankara 20 and 10, Bursa 5); West: Figs 7, Tea 3 (İzmir).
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
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

/** A chart's rows as `x: value, value …`, its series by name. */
const drawn = (chart: PivotGridChartData) => {
  const series = chart.series();
  return { series: series.map((s) => s.name), rows: chart.data().map((r) => `${r.x}: ${series.map((s) => r[s.yField as string] ?? '-').join(', ')}`) };
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid chart data', () => {
  it("draws the rows along the chart's axis and the columns as series, or the other way round", async () => {
    const grid = await make();
    expect(drawn(grid.chartData())).toEqual({ series: ['Figs', 'Tea'], rows: ['East: 20, 15', 'West: 7, 3'] });
    expect(drawn(grid.chartData({ argumentAxis: 'column' }))).toEqual({ series: ['East', 'West'], rows: ['Figs: 20, 7', 'Tea: 15, 3'] });
    expect(drawn(grid.chartData({ grandTotals: true }))).toEqual({ series: ['Figs', 'Tea', 'Grand total'], rows: ['East: 20, 15, 35', 'West: 7, 3, 10', 'Grand total: 27, 18, 45'] });
    const chart = grid.chartData({ type: 'line' });
    expect(chart.series().map((s) => [s.type, s.yField, s.format && (s.format as (v: unknown) => string)(1234.5)])).toEqual([
      ['line', 's0', '1,234.5'],
      ['line', 's1', '1,234.5'],
    ]);
    await grid.dispose();
  });

  it('follows the pivot: a member opened, a display calculation, data fields named', async () => {
    const grid = await make({ rowHeaderLayout: 'tabular' });
    const chart = grid.chartData({ totals: true });
    [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes('East'))!.click();
    for (let i = 0; i < 4; i++) await settled();
    expect(drawn(chart).rows).toEqual(['East › Ankara: 20, 10', 'East › Bursa: -, 5', 'East total: 20, 15', 'West: 7, 3']);
    // Every region whatever the table shows, by its total.
    expect(drawn(grid.chartData({ level: 0 })).rows).toEqual(['East: 20, 15', 'West: 7, 3']);
    expect(drawn(grid.chartData({ level: 1 })).rows).toEqual(['East › Ankara: 20, 10', 'East › Bursa: -, 5', 'West › İzmir: 7, 3']);
    grid.fields = [...FIELDS.slice(0, 3), amount(), amount({ name: 'share', title: 'Share', summaryDisplayMode: 'percentOfColumnTotal' })];
    for (let i = 0; i < 4; i++) await settled();
    const two = grid.chartData();
    expect(two.series().map((s) => s.name)).toEqual(['Figs · Amount', 'Figs · Share', 'Tea · Amount', 'Tea · Share']);
    expect(two.data()[0].s1).toBeCloseTo(20 / 27);
    expect((two.series()[1].format as (v: unknown) => string)(0.25)).toBe('25%');
    expect(grid.chartData({ dataFields: ['share'] }).series().map((s) => s.name)).toEqual(['Figs', 'Tea']);
    await grid.dispose();
  });
});

/** A server that computes the parts of pivots: what the chart of a pivot read in parts reads. */
class Server extends data.ArrayAdapter<Sale, number> {
  readonly asked: string[] = [];
  constructor() {
    super({ data: SALES, key: 'id' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true, pivotWindow: true };
  }
  protected override loadPivotGroups(): Promise<unknown> {
    return Promise.reject(new Error('no whole pivots here'));
  }
  protected override async loadPivotMemberSlices(o: data.PivotMembersOptions<Sale>): Promise<unknown> {
    this.asked.push(`members ${o.slices.map((s) => `${JSON.stringify(s.parent)}${s.skip ?? 0}+${s.take ?? 'all'}`).join(',')}`);
    return data.pivotMembers(SALES, o, this.evaluateContext);
  }
  protected override async loadPivotCellGroups(o: data.PivotCellsOptions<Sale>): Promise<unknown> {
    return data.pivotCellGroups(SALES, o, this.evaluateContext);
  }
}

describe('PivotGrid chart data in parts', () => {
  it('draws the lines in view, and reads a level whole', async () => {
    const server = new Server();
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), fields: [FIELDS[0], FIELDS[1], FIELDS[2], amount()] });
    for (let i = 0; i < 4; i++) await settled();
    expect(drawn(grid.chartData()).rows).toEqual(['East: 20, 15', 'West: 7, 3']);
    const cities = grid.chartData({ level: 1 });
    // The level comes from the source first: none until then.
    expect(cities.data()).toEqual([]);
    for (let i = 0; i < 8; i++) await settled();
    expect(drawn(cities).rows).toEqual(['East › Ankara: 20, 10', 'East › Bursa: -, 5', 'West › İzmir: 7, 3']);
    expect(server.asked.filter((a) => a.includes('+all'))).toEqual(['members []0+all', 'members ["East"]0+all,["West"]0+all']);
    await grid.dispose();
  });
});
