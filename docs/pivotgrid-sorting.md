# PivotGrid: Sorting and filtering

> PivotGrid · @motifx-community/ui 0.1.0-beta.20

Members stand in the order of their values, their texts, a function of the app's or a data field's totals, and a pivot sums up only the rows its fields keep: given from code, or chosen by the user in a field's header filter.

## Order of members

Members are ordered by their values (`sortBy: 'value'`, the default: months from January), by their texts (`sortBy: 'text'`), or by a data field's grand total (`sortBySummaryField`: the data field's `name`, `title`, `field` or place among the data fields). With `sortBySummaryPath` as well, they are ordered by their values in one member of the other axis instead, named by its keys from the top level down (`['Tea']`); the pivot's menu sets both from a row or column header. `sortOrder: 'desc'` turns any of them around; members with the same total keep their order.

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

## An order of your own

`compare` orders a row or column field's members by their keys with a function of your own, as `Array.sort` takes one: sizes from small to large, the stages of a process, the months of a fiscal year. It comes in place of `sortBy`; `sortOrder: 'desc'` turns it around, `sortBySummaryField` comes before it, and members without a value stay last. It orders the members in the browser, a server's too, but not where the pivot is [read in parts](pivotgrid-remote.md#whole), and the header filter lists them in its order.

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

## Sorting from the table

Pressing a row or column field's chip in the [field panel](pivotgrid-panel.md#panel), or Enter on it, turns its order around, and the chip's menu sorts it either way. The [context menu](pivotgrid-layout.md#menu) of a member's header sorts each field of the other axis by the values of its row or column, and that of a data field's title by that data field. Each sets the field's `sortOrder`, `sortBySummaryField` and `sortBySummaryPath` as `fieldOption` does, so `state` keeps it and `onFieldsChanged` tells it. A field's `allowSorting: false` keeps its order.

## Filtering

`filterValues` keeps the rows with those values of the field (`filterType: 'include'`, the default) or every row but those (`'exclude'`); `null` stands for empty values. It applies in every area, and to a field read with `value`. A field grouped by an interval keeps members: a value is a member of its first level (`2025`, a year) and a list a member from the first level down (`[2024, 1]`, the first quarter of 2024). A filter expression among the values (`data.where('amount', '>', 400)`) counts the rows it passes as one of them. A `dataSource`'s own filter applies first.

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

## Header filter

The funnel in a chip, or “Filter values” in its menu, opens the field's header filter: its values over every row of the source, each with its rows, a search box and “Select all”. The values chosen become the field's `filterValues`; choosing every value and then leaving some out keeps every value but those (`filterType: 'exclude'`), so values that come later are kept too. A field grouped in more than one level (`['year', 'quarter']`) shows a tree, and a member is kept from the first level down. The values come from the data layer: in the browser for rows in memory, from the server where the adapter computes pivots. A field's `allowFiltering: false` offers no filter.

## Entries of your own

`headerFilterItems` gives a field's header filter entries of its own in place of its members: `{ text, value }`, where a value is a member as `filterValues` takes it (`'Marmara'`, `2025`, `[2024, 1]`) or a filter expression over any field of the rows (`data.where('amount', '<', 100)`). A function returns them at each opening, and its `values()` gives the members the list would show, with their texts and rows, to add entries to or to pick from. The entries chosen become `filterValues`. They need not cover every row, so choosing every entry keeps the rows of those entries alone. An entry without `text` reads as its member does.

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

## On a server

With rows in memory, the browser does it all. With an adapter that computes pivots (OData with `aggregation`, REST with `pivot`), the server orders the members by their values (each level's `dir`) and keeps the rows: the values of a field as a filter, the members of a field grouped by an interval as `keep`, and filter expressions with either. The order by text, by `compare` and by a data field's totals is the browser's, over the members the server sent; read in parts, the server orders by data fields too, and an order by text or by `compare` is not used. A header filter asks the server for the members of its field alone. A field read with `value` or a custom summary makes the pivot load the rows and group them in memory, and so does an interval the service cannot compute (OData has no day of the week).

## Feedback

Loading issues…

## Example files

`Sorting.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const ORDERS = [
  { value: 'value', text: 'By value' },
  { value: 'text', text: 'By text' },
  { value: 'summary', text: 'By amount' },
];

/** The months in their order, by their names, or by their total amount. */
export default function Sorting() {
  const s = reactive({ order: 'value', descending: false });
  const fields = (): PivotGridField<Sale>[] => [
    {
      field: 'date',
      title: 'Month',
      type: 'date',
      area: 'row',
      groupInterval: 'month',
      sortBy: s.order === 'text' ? 'text' : 'value',
      sortBySummaryField: s.order === 'summary' ? 'Amount' : undefined,
      sortOrder: s.descending ? 'desc' : 'asc',
    },
    { field: 'product', title: 'Product', area: 'column' },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Months" items={ORDERS} x-model={() => s.order} />
        <CheckBox label="Descending" x-model={() => s.descending} />
      </Stack>
      <PivotGrid class="pg-sorting" style="block-size: 22rem" data={sales} fields={fields} label="Sales by month and product" />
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

`OwnOrder.tsx`

```tsx
import { reactive } from '@motifx/core';
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const BANDS = ['Low', 'Medium', 'High'];
const bandOf = (sale: Sale) => (sale.amount < 100 ? 'Low' : sale.amount < 300 ? 'Medium' : 'High');

/** The bands of the sales from low to high, in place of their alphabetical order. */
export default function OwnOrder() {
  const s = reactive({ own: true, descending: false });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: 'row' },
    {
      name: 'band',
      title: 'Sale band',
      value: bandOf,
      area: 'column',
      compare: s.own ? (a, b) => BANDS.indexOf(a as string) - BANDS.indexOf(b as string) : undefined,
      sortOrder: s.descending ? 'desc' : 'asc',
    },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="In their own order" x-model={() => s.own} />
        <CheckBox label="Descending" x-model={() => s.descending} />
      </Stack>
      <PivotGrid class="pg-own-order" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and band" />
    </>
  );
}
```

`Filtering.tsx`

```tsx
import { data } from '@motifx-community/data';
import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const REGIONS = ['Aegean', 'Black Sea', 'Central Anatolia', 'Marmara', 'Mediterranean'];
const PERIODS: { value: string; text: string; members?: unknown[] }[] = [
  { value: 'all', text: 'Every quarter' },
  { value: 'first', text: 'First quarters', members: [[2024, 1], [2025, 1]] },
  { value: '2025', text: '2025', members: [2025] },
];

/** Regions kept or left out by their values or with large sales, and quarters kept by their members. */
export default function Filtering() {
  const s = reactive({ regions: ['Aegean', 'Marmara'], large: false, exclude: false, period: 'all' });
  const fields = (): PivotGridField<Sale>[] => [
    {
      field: 'region',
      title: 'Region',
      area: 'row',
      expanded: true,
      filterValues: s.large ? [...s.regions, data.where('amount', '>', 400)] : [...s.regions],
      filterType: s.exclude ? 'exclude' : 'include',
    },
    { field: 'city', title: 'City', area: 'row' },
    { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true, filterValues: PERIODS.find((p) => p.value === s.period)!.members },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Regions" selection="multiple" items={REGIONS} x-model={() => s.regions} />
        <CheckBox label="Or sales over 400" x-model={() => s.large} />
        <CheckBox label="Leave these out" x-model={() => s.exclude} />
      </Stack>
      <ButtonGroup label="Quarters" items={PERIODS} x-model={() => s.period} />
      <PivotGrid class="pg-filtering" style="block-size: 22rem" data={sales} fields={fields} label="Sales of the chosen regions and quarters" />
    </>
  );
}
```

`FilterItems.tsx`

```tsx
import { data } from '@motifx-community/data';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const COAST = ['Aegean', 'Black Sea', 'Marmara', 'Mediterranean'];

const fields: PivotGridField<Sale>[] = [
  {
    field: 'region',
    title: 'Region',
    area: 'row',
    // The regions, after an entry of the app's own.
    headerFilterItems: async ({ values }) => [{ text: 'On the coast', value: data.where('region', 'in', COAST) }, ...(await values())],
  },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  {
    name: 'size',
    field: 'amount',
    title: 'Sale size',
    area: 'filter',
    headerFilterItems: [
      { text: 'Under 100', value: data.where('amount', '<', 100) },
      { text: '100 to 300', value: data.and(data.where('amount', '>=', 100), data.where('amount', '<', 300)) },
      { text: '300 and over', value: data.where('amount', '>=', 300) },
    ],
  },
];

/** Header filters with entries of their own: a group of regions beside the regions, and ranges of amounts. */
export default function FilterItems() {
  return <PivotGrid class="pg-filter-items" style="block-size: 20rem" data={sales} fields={fields} fieldPanel={{ visible: true }} label="Sales by region and year" />;
}
```
