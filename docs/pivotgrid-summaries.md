# PivotGrid: Summaries and display

> PivotGrid · @motifx-community/ui 0.1.0-beta.17

A data field sums up the rows of each cell. It shows that value as it is, or as a share of a total or of its parent, a change from the member before, a running total, or a calculation of your own.

## Summaries

A data field's `summaryType` sums up the rows of each cell and total: `count` (the default), `countDistinct` (the different values that are not empty), `sum`, `avg`, `min` and `max`. `custom` calls `calculateCustomSummary` once with `summaryProcess: 'start'`, once per row with `'calculate'`, and once with `'finalize'`: it keeps its running value in `totalValue`, which becomes the cell's value. A custom summary is computed in memory, so a server's rows are loaded for it.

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

A count shows as a plain number. `format` takes `Intl` options for numbers and dates, or a function of the value.

## Shares

`summaryDisplayMode` shows a value as a share: of its row's total (`percentOfRowTotal`), of its column's (`percentOfColumnTotal`), of the grand total (`percentOfGrandTotal`), or of its parent member's value on the rows (`percentOfRowParent`) or the columns (`percentOfColumnParent`); a top member's parent is the grand total. A share shows as a percentage unless the field has a `format` of its own. Two data fields of one `field` show the value beside its share; the second needs a `name`.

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

## Changes and running totals

`absoluteVariation` shows how far a value moved from the member before it among its siblings, `percentVariation` by how much of that value; `displayAlong` looks back along the columns (the default) or the rows. The first member has none before it, and its cell stays empty. `runningTotal` adds up the values along the columns or the rows, among the members of one parent, so each year starts again; the display mode then works on the sums: with `percentOfRowParent`, a month shows the share of its year so far.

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

## A calculation of your own

`calculateSummaryValue` works out what a cell shows from the cell and the cells around it (`PivotGridSummaryCell`): `value()` of its data field or of another, `parent(axis)`, `previous(axis)` and `next(axis)` among its siblings, `total(axis)` and `grandTotal()`. A value is what a field shows before its display calculation. It returns what the cell shows, formatted by the field's `format` when it is a number or a date; `null` leaves the cell empty.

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

## On a server and in parts

Display calculations run in the browser over the values read, whatever computed them. A cell, its text, what Ctrl+C copies and the value `onCellClick` gives are what it shows; the order of members by a data field's total stays by the summaries. Read in parts, the values a cell needs are read with those in view (the totals, the parent, the member before), and a running total comes from the data layer with the values (`running` of `loadPivotCells`); the cell reads as loading until they come.

## Feedback

Loading issues…

## Example files

`Summaries.tsx`

```tsx
import { PivotGrid, type PivotGridCustomSummaryInfo, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

// The amount per unit over a cell's rows: both sums first, divided at the end.
function perUnit(info: PivotGridCustomSummaryInfo<Sale>) {
  const sums = info.totalValue as { amount: number; units: number };
  if (info.summaryProcess === 'start') info.totalValue = { amount: 0, units: 0 };
  else if (info.summaryProcess === 'calculate') {
    sums.amount += info.row!.amount;
    sums.units += info.row!.units;
  } else info.totalValue = sums.units ? sums.amount / sums.units : null;
}

const fields: PivotGridField<Sale>[] = [
  { field: 'product', title: 'Product', area: 'row' },
  { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },
  { field: 'city', title: 'Cities', area: 'data', summaryType: 'countDistinct' },
  { field: 'amount', title: 'Total', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'TRY', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 } },
  { field: 'amount', title: 'Average', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },
  { field: 'amount', title: 'Smallest', type: 'number', area: 'data', summaryType: 'min' },
  { field: 'amount', title: 'Largest', type: 'number', area: 'data', summaryType: 'max' },
  { title: 'Per unit', area: 'data', summaryType: 'custom', calculateCustomSummary: perUnit, format: { maximumFractionDigits: 2 } },
];

/** Every built-in summary of a data field, and one of its own. */
export default function Summaries() {
  return <PivotGrid class="pg-summaries" style="block-size: 18rem" data={sales} fields={fields} label="Summaries of the sales by product" />;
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

`Display.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridSummaryDisplayMode } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const MODES: { value: PivotGridSummaryDisplayMode; text: string }[] = [
  { value: 'percentOfRowTotal', text: 'Of the row' },
  { value: 'percentOfColumnTotal', text: 'Of the column' },
  { value: 'percentOfGrandTotal', text: 'Of all' },
  { value: 'percentOfRowParent', text: 'Of the region' },
];

/** The amount of each city and year beside its share: of its row, of its column, of all, or of its region. */
export default function Display() {
  const s = reactive({ mode: 'percentOfRowTotal' as PivotGridSummaryDisplayMode });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: 'row', expanded: true },
    { field: 'city', title: 'City', area: 'row' },
    { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
    { field: 'amount', name: 'share', title: 'Share', type: 'number', area: 'data', summaryType: 'sum', summaryDisplayMode: s.mode },
  ];

  return (
    <>
      <ButtonGroup label="Share" items={MODES} x-model={() => s.mode} />
      <PivotGrid class="pg-display" style="block-size: 24rem" data={sales} fields={fields} label="Amounts and their shares by city and year" />
    </>
  );
}
```

`Variation.tsx`

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const amount = (more: Partial<PivotGridField<Sale>>): PivotGridField<Sale> => ({ field: 'amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, ...more });

// Down the months of each year: the change from the month before, and the year so far.
const fields: PivotGridField<Sale>[] = [
  { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'month'], expanded: true },
  amount({ title: 'Amount' }),
  amount({ name: 'change', title: 'Change', summaryDisplayMode: 'absoluteVariation', displayAlong: 'row' }),
  amount({ name: 'changePercent', title: 'Change %', summaryDisplayMode: 'percentVariation', displayAlong: 'row', format: undefined }),
  amount({ name: 'soFar', title: 'Year so far', runningTotal: 'row' }),
  amount({ name: 'shareSoFar', title: 'Share of the year so far', runningTotal: 'row', summaryDisplayMode: 'percentOfRowParent', format: undefined }),
];

/** Changes from the month before and running totals through each year. */
export default function Variation() {
  return <PivotGrid class="pg-variation" style="block-size: 24rem" data={sales} fields={fields} label="Monthly amounts, their changes and the year so far" />;
}
```

`OwnCalculation.tsx`

```tsx
import { PivotGrid, type PivotGridField, type PivotGridSummaryCell } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

/**
 * How much more a product sells in a region than it does everywhere, 100 being the same: the product's share of the
 * region against its share of all sales.
 */
function index(cell: PivotGridSummaryCell<Sale>): number | null {
  const value = cell.value() as number | undefined;
  const region = cell.total('column').value() as number | undefined;
  const product = cell.total('row').value() as number | undefined;
  const all = cell.grandTotal().value() as number | undefined;
  if (!value || !region || !product || !all) return null;
  return (value / region / (product / all)) * 100;
}

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Index', type: 'number', area: 'data', summaryType: 'sum', calculateSummaryValue: index, format: { maximumFractionDigits: 0 } },
];

/** A product's index in each region: a calculation of the field's own over the cell and its totals. */
export default function OwnCalculation() {
  return <PivotGrid class="pg-own-calculation" style="block-size: 18rem" data={sales} fields={fields} label="Product index by region" />;
}
```
