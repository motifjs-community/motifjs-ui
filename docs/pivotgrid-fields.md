# PivotGrid: Fields and areas

> PivotGrid · @motifx-community/ui 0.1.0-beta.25

A field is a value of the rows placed in an area. Its place, its levels, the order and filter of its members, and how a data field sums up its rows are all set on the field; the summaries and what a data field shows of them are on [Summaries and display](pivotgrid-summaries.md).

## Areas of the pivot

`area` is `row`, `column`, `data` or `filter`; a field without one takes no part, and neither does one with `visible: false`. Within an area, fields stand in the order of `fields`, or by `areaIndex` where they have one. A `filter` field shows nowhere: it only keeps rows by its `filterValues`. `fields` is a value or a tracked function, and a new list loads the pivot again.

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

## Dates and number ranges

`groupInterval` groups a row or column field's values. A date field takes a part: `year`, `quarter`, `month`, `day` (of the month), `dayOfWeek` or `date` (the day itself); a number field takes the width of its ranges (“0 – 100”). A list makes a level per entry, the largest first: `['year', 'quarter', 'month']` opens a year into its quarters and a quarter into its months. An OData service that takes `compute` computes every part but the day of the week in `$apply`; otherwise the rows are grouped in the browser.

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

## Values read by a function

`value` reads a field's value from the row in place of `field`, and `format` as a function shows a member or a value as you write it. A field read with `value` is grouped and summed in memory.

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

## Feedback

Loading issues…

## Example files

`Areas.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

/** Fields moved between the areas at run time, a field taken out, and a filter field that only filters. */
export default function Areas() {
  const s = reactive({ swapped: false, product: true });
  // A function is tracked: a new list of fields loads the pivot again.
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: s.swapped ? 'column' : 'row' },
    { field: 'product', title: 'Product', area: s.swapped ? 'row' : 'column', visible: s.product },
    { field: 'city', title: 'City', area: 'filter', filterValues: ['İstanbul', 'Bursa', 'Ankara', 'İzmir'] },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <PivotGrid class="pg-areas" style="block-size: 18rem" data={sales} fields={fields} label="Sales of four cities by region and product" />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Swap rows and columns" variant="outline" onclick={() => (s.swapped = !s.swapped)} />
        <CheckBox label="Product field" x-model={() => s.product} />
      </Stack>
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

`Intervals.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridGroupInterval } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const INTERVALS: { value: string; text: string; interval: PivotGridGroupInterval }[] = [
  { value: 'tree', text: 'Year, quarter, month', interval: ['year', 'quarter', 'month'] },
  { value: 'month', text: 'Month', interval: 'month' },
  { value: 'weekday', text: 'Day of the week', interval: 'dayOfWeek' },
];

/** Dates grouped by their parts, and amounts by ranges of 100. */
export default function Intervals() {
  const s = reactive({ by: 'tree' });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: INTERVALS.find((i) => i.value === s.by)!.interval },
    { field: 'amount', title: 'Amount', type: 'number', area: 'column', groupInterval: 100, format: { maximumFractionDigits: 0 } },
    { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },
  ];

  return (
    <>
      <ButtonGroup label="Dates by" items={INTERVALS} x-model={() => s.by} />
      <PivotGrid class="pg-intervals" style="block-size: 22rem" data={sales} fields={fields} label="Sales by date and amount" />
    </>
  );
}
```

`Computed.tsx`

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];

const fields: PivotGridField<Sale>[] = [
  { title: 'Size', area: 'row', value: (sale) => (sale.amount >= 250 ? 'Large' : 'Small') },
  // The season's number orders the members, its name shows.
  { title: 'Season', area: 'column', type: 'number', value: (sale) => Math.floor((Number(sale.date.slice(5, 7)) % 12) / 3), format: (season) => SEASONS[Number(season)] },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', format: (units) => `${units} pcs` },
];

/** Members read from the rows by functions, and members and values shown by functions. */
export default function Computed() {
  return <PivotGrid class="pg-computed" style="block-size: 14rem" data={sales} fields={fields} label="Units by sale size and season" />;
}
```
