# PivotGrid: Drill-down

> PivotGrid · @motifx-community/ui 0.1.0-beta.22

A cell sums up rows. `drillDown` gives them as a filter and as a data source: for a `DataGrid` in a window, a report, or rows to export.

## Drilling down

`drillDown(cell)` takes a cell as `onCellClick` gives it or as `selectCells` names it, and resolves to `{ filter, dataSource }`. `onCellDblClick` occurs on a double click on a data cell and on Enter there, so the keys open the rows too; `options` are the data source's (`loadMode`, `pageSize`, `sort`). The data source is the app's to dispose of.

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

## The filter

The filter names the cell's members on every level: a field's value, or its value through the level's interval (`data.where('date', '=', 2024, { interval: 'year' })`), blank for the empty member. A total names its member's levels, the grand total none. With them come the fields' filters and the members they keep, and the data source's query.

## On a server

Where the backend applies the filter, the data source reads the rows from it with the pivot's own adapter, a part at a time: OData writes the parts of dates with `year()`, `month()` and `day()`, REST sends the filter as it is. A field read with `value`, and what a backend cannot write (OData has no day of the week, `canFilter()` says so), have the rows read without it and filtered in the browser.

## Feedback

Loading issues…

## Example files

`DrillDown.tsx`

```tsx
import { reactive } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { DataGrid, MxForm, PivotGrid, type GridColumn, type PivotGridCellDblClickEventArgs, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const columns: GridColumn<Sale>[] = [
  { field: 'date', title: 'Date', type: 'date', width: 130 },
  { field: 'city', title: 'City', width: 140 },
  { field: 'product', title: 'Product', width: 140, flex: 1 },
  { field: 'units', title: 'Units', type: 'number', width: 90 },
  { field: 'amount', title: 'Amount', type: 'number', width: 120, format: { maximumFractionDigits: 2 } },
];

/** A double click or Enter on a cell shows the sales it sums up, in a window. */
export default function DrillDown() {
  // The data source of the rows shown stays out of the reactive state; `shown` tells a new one.
  const s = reactive({ open: false, title: '', shown: 0 });
  let rows: data.DataSource<Sale, any> | null = null;
  let pivot: PivotGrid<Sale> | null = null;

  const drill = async (e: PivotGridCellDblClickEventArgs<Sale>) => {
    const { dataSource } = await pivot!.drillDown(e, { loadMode: 'blocks', sort: [{ field: 'date', dir: 'desc' }] });
    rows?.dispose();
    rows = dataSource;
    s.shown++;
    s.title = `${e.text} · ${[...e.rowPath, ...e.columnPath].join(' · ') || 'all sales'}`;
    s.open = true;
  };

  return (
    <>
      <PivotGrid class="pg-drill" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and quarter" onCellDblClick={drill} ref={(g: PivotGrid<Sale>) => (pivot = g)} />
      <MxForm class="pg-drill-window" title={() => s.title} x-model={() => s.open} width={720} resizable>
        <DataGrid style="block-size: 22rem" dataSource={() => (s.shown ? rows : null)} columns={columns} label="The sales of the cell" locale="en" />
      </MxForm>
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
