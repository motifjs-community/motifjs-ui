# PivotGrid: Chart

> PivotGrid · @motifx-community/ui 0.1.0-beta.27

`chartData` gives the kit's `Chart` what a pivot shows: its rows and series follow the pivot as it loads, as a member opens or closes, and as it is arranged anew. The chart knows nothing of the pivot.

## A chart of the pivot

`chartData(options)` returns `{ data, xField, series }`, given to a `Chart` as they are. The lines of one axis (the rows by default, `argumentAxis`) stand along the chart's axis, a row each; the lines of the other axis are the series, one per data field where there are several. A value and its text are the cell's, its display calculation done. `data` and `series` are tracked functions: the chart draws again with the pivot.

```tsx
export type Sale = { id: number; region: string; city: string; product: string; date: string; amount: number; units: number };

const PLACES: [string, string][] = [
  ['Marmara', 'İstanbul'],
  ['Marmara', 'Bursa'],
  ['Central Anatolia', 'Ankara'],
  ['Central Anatolia', 'Konya'],
  ['Aegean', 'İzmir'],
  ['Aegean', 'Muğla'],
  ['Black Sea', 'Trabzon'],
  ['Mediterranean', 'Antalya'],
];
const PRODUCTS = ['Tea', 'Coffee', 'Hazelnuts', 'Figs', 'Olive oil'];

/** Sales spread over the places, the products and the days of 2024 and 2025; the same rows every time. */
export function makeSales(count: number): Sale[] {
  return Array.from({ length: count }, (_, i) => {
    const [region, city] = PLACES[(i * 7) % PLACES.length];
    const day = new Date(2024, 0, 1 + ((i * 13) % 731));
    return {
      id: i + 1,
      region,
      city,
      product: PRODUCTS[(i * 3) % PRODUCTS.length],
      date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
      amount: ((i * 7919) % 50000) / 100,
      units: 1 + ((i * 31) % 12),
    };
  });
}
```

## What it draws

Members are drawn, totals and grand totals as asked (`totals`, `grandTotals`). `dataFields` names the data fields drawn, by their `name`, `title`, `field` or place. `level` draws every member of one level of the argument axis, each with its summary, wherever the table stands: the regions, say, while the table shows their cities. `type` is how the series draw, `'bar'` by default.

## Read in parts

A pivot [read in parts](pivotgrid-remote.md#parts) draws the lines in view, and the chart follows the scroll. A `level` is read whole from the source: its members, level by level, and their values.

## Feedback

Loading issues…

## Example files

`PivotChart.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, Chart, PivotGrid, type PivotGridChartData, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const AXES = [
  { value: 'row', text: 'Regions along' },
  { value: 'column', text: 'Years along' },
];

/** The pivot's cells as a chart, which follows it: open a region, and its cities stand in the chart too. */
export default function PivotChart() {
  const s = reactive({ axis: 'row' as 'row' | 'column', made: false });
  let charts: Record<'row' | 'column', PivotGridChartData> | null = null;
  // The pivot's two charts: its rows along the chart's axis, or its columns.
  const made = (pivot: PivotGrid<Sale>) => {
    charts = { row: pivot.chartData({ argumentAxis: 'row', type: 'bar' }), column: pivot.chartData({ argumentAxis: 'column', type: 'bar' }) };
    s.made = true;
  };

  return (
    <>
      <ButtonGroup label="Chart" items={AXES} x-model={() => s.axis} />
      <PivotGrid class="pg-chart" style="block-size: 16rem" data={sales} fields={fields} label="Sales by region and year" ref={made} />
      <Chart class="pg-chart-chart" title="Sales" data={() => (s.made ? charts![s.axis].data() : [])} xField="x" series={() => (s.made ? charts![s.axis].series() : [])} />
    </>
  );
}
```

`sales.ts`

```tsx
export type Sale = { id: number; region: string; city: string; product: string; date: string; amount: number; units: number };

const PLACES: [string, string][] = [
  ['Marmara', 'İstanbul'],
  ['Marmara', 'Bursa'],
  ['Central Anatolia', 'Ankara'],
  ['Central Anatolia', 'Konya'],
  ['Aegean', 'İzmir'],
  ['Aegean', 'Muğla'],
  ['Black Sea', 'Trabzon'],
  ['Mediterranean', 'Antalya'],
];
const PRODUCTS = ['Tea', 'Coffee', 'Hazelnuts', 'Figs', 'Olive oil'];

/** Sales spread over the places, the products and the days of 2024 and 2025; the same rows every time. */
export function makeSales(count: number): Sale[] {
  return Array.from({ length: count }, (_, i) => {
    const [region, city] = PLACES[(i * 7) % PLACES.length];
    const day = new Date(2024, 0, 1 + ((i * 13) % 731));
    return {
      id: i + 1,
      region,
      city,
      product: PRODUCTS[(i * 3) % PRODUCTS.length],
      date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
      amount: ((i * 7919) % 50000) / 100,
      units: 1 + ((i * 31) % 12),
    };
  });
}
```
