# PivotGrid

> PivotGrid · @motifx-community/ui 0.1.0-beta.20

A pivot table: rows summed up by row fields down the side and column fields across the top, with a value of every data field where they cross and totals for every member. The data layer computes it (`loadPivot`), in the browser for rows in memory or on the server where the adapter can. Members open and close, and the table draws only the rows and columns in view.

## Import

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
```

## Rows, columns and values

Each field has an `area`: `row` fields make the members down the side, `column` fields the members across the top, and `data` fields the values where they cross. A date field grouped by `['year', 'quarter']` makes two levels. Press a member's header, or Enter on it, to open it; its total follows its children. See [Fields and areas](pivotgrid-fields.md) and [Totals and layout](pivotgrid-layout.md).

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

## Rows in memory or on a server

`data` takes rows in memory: the pivot computes every member at once in the browser, so opening one only shows it. `dataSource` takes a `DataSource` of any adapter, and the pivot covers its query (filter, search) and loads again when it changes. An adapter that computes pivots (`capabilities.pivot`: OData with `$apply`, or a REST service with a pivot address) is asked for the members open only, and again when one opens; any other adapter's rows are loaded and pivoted in the browser.

Below, 100,000 sales stand in for a server that answers a little later. A failed load is told under the table with a Retry button, and in `onDataErrorOccurred`.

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

## Large results

100,000 sales by region, city and product down the side and by month across the top, every member open. Only the rows and columns in view are drawn; the headers stay at the top and the start while the cells scroll.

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

Measured in Chrome on a desktop computer: the pivot of the 100,000 rows is computed in about a tenth of a second, and the table shows about 0.4 seconds after the page starts loading. Every member is computed at once, so a member opens or closes in about 25 ms.

## Feedback

Loading issues…

## Example files

`Overview.tsx`

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const sales = makeSales(20000);

export default function Overview() {
  return <PivotGrid style="block-size: 26rem" data={sales} fields={fields} label="Sales by region and quarter" />;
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

`Server.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';
import { SalesServer } from './sales-server';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'row' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },
];

/** A pivot a server computes: one answer per open member, and a failed answer shown with Retry. */
export default function Server() {
  const s = reactive({ answers: 0, open: 0 });
  const server = new SalesServer(makeSales(100000), (options) => {
    s.answers++;
    s.open = Array.isArray(options.expandedRows) ? options.expandedRows.length : 0;
  });
  const sales = new data.DataSource<Sale, number>({ adapter: server });
  let grid: PivotGrid<Sale> | null = null;

  return (
    <>
      <PivotGrid
        class="pg-server"
        style="block-size: 24rem"
        dataSource={sales}
        fields={fields}
        label="Sales computed on the server"
        ref={(g: PivotGrid<Sale>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Fail the next answer" variant="outline" onclick={() => server.failNext()} />
        <Button text="Load again" variant="outline" onclick={() => grid?.refresh()} />
        <output class="pg-server-answers">{() => `Answers: ${s.answers} · open members in the last: ${s.open}`}</output>
      </Stack>
    </>
  );
}
```

`sales-server.ts`

```tsx
import { data } from '@motifx-community/data';
import type { Sale } from './sales';

/**
 * Sales in memory acting as a server that computes pivots (`capabilities.pivot`): it answers a little later, computes
 * the children of the open members only, and can fail its next answer.
 */
export class SalesServer extends data.ArrayAdapter<Sale, number> {
  private failing = false;

  constructor(
    private readonly sales: Sale[],
    private readonly asked: (options: data.PivotLoadOptions<Sale>) => void,
  ) {
    super({ data: sales, key: 'id' });
  }

  failNext() {
    this.failing = true;
  }

  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }

  protected override async loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    this.asked(options);
    await new Promise((done) => setTimeout(done, 400));
    if (this.failing) {
      this.failing = false;
      throw new Error('The sales service did not answer.');
    }
    return data.pivotGroups(this.sales, options);
  }
}
```

`Large.tsx`

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row', expanded: true },
  { field: 'product', title: 'Product', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter', 'month'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const sales = makeSales(100000);

export default function Large() {
  return <PivotGrid style="block-size: 30rem" data={sales} fields={fields} label="100,000 sales by place, product and month" />;
}
```
