# PivotGrid: Field panel and chooser

> PivotGrid · @motifx-community/ui 0.1.0-beta.28

The user arranges the fields: in the field panel over the table, where each kind of field has an area of chips. What the user changes is laid over `fields`; `arrangedFields` reads it, `fieldOption` reads and writes it from code, and `onFieldsChanged` tells every change.

## Field panel

`fieldPanel: { visible: true }` shows the panel: the filter, data, column and row fields, each area with its chips in order (`showFilterFields`, `showDataFields`, `showColumnFields` and `showRowFields` hide one). A chip is dragged to another area or along its own; pressing a row or column field's chip turns the order of its members around. `allowFieldDragging: false` keeps every chip in place, and a field's `allowDragging: false` or `allowSorting: false` its own.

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

The funnel in a chip, or “Filter values” in its menu, opens the field's header filter: its values with their rows, a search box and “Select all”, or entries of the app's own. What it keeps and where its values come from is told under [Header filter](pivotgrid-sorting.md#header-filter).

## Field chooser

The field chooser is a window with every field in a list that searches, each checked while it is in an area, beside the four areas (`layout: 'side'`, the default) or over them (`'stacked'`). A field checked in takes the area it was given, else the data fields when it sums up its rows, else the row fields; unchecked, it leaves every area. In the areas, chips move and filter as in the field panel. Changes apply at once (`applyChangesMode: 'instantly'`), or with OK (`'onDemand'`), and Cancel, Escape or the close button leave the pivot as it was. The panel's button opens it, and so does `openFieldChooser()`; `fieldChooser: { enabled: false }` offers none.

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

## From the keys

The chips are one Tab stop; the arrow keys go from chip to chip across the areas, and Home and End to the first and the last. Enter or Space turns the order around, Shift and Left or Right moves the chip along its area, and Delete takes the field out. Alt and Down, Shift and F10 or the menu key open the chip's menu, which sorts, opens the header filter, moves the field to another area, earlier or later, or takes it out. Every move is announced.

## Arranging from code

`fieldOption(field)` returns a copy of a field as arranged, `fieldOption(field, name)` one of its options, and `fieldOption(field, name, value)` or `fieldOption(field, { … })` changes them the way the user's changes are kept. A field is named by its place in `fields`, its `name`, its `field` or its `title`; two fields of one `field` take a `name`. A new `fields` list drops what was changed. Options that only lay the result out (`sortBy`, `sortBySummaryField`, `title`, `format`, `width`, `showTotals`) lay it out again without a load; the others load it again. An axis keeps its open members on the levels it keeps from the top.

## Feedback

Loading issues…

## Example files

`FieldPanel.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'product', title: 'Product', area: 'filter' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },
];

/** The field panel: chips moved between the areas and along them, orders turned, and what the user did told. */
export default function FieldPanel() {
  const s = reactive({ told: 'Move a chip.' });
  let pivot: PivotGrid<Sale> | null = null;
  const where = (f: PivotGridField<Sale>) => (f.area ? `${f.title} in ${f.area}` : `${f.title} out`);

  return (
    <>
      <PivotGrid
        class="pg-panel"
        style="block-size: 26rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        onFieldsChanged={(e) => (s.told = e.fields.map(where).join(', '))}
        label="Sales arranged in the field panel"
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Units into the data fields" variant="outline" onclick={() => pivot?.fieldOption('units', 'area', 'data')} />
        <Button text="Start again" variant="outline" onclick={() => pivot && (pivot.fields = [...fields])} />
        <output class="pg-panel-told">{() => s.told}</output>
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

`FieldChooser.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },
];

/** The field chooser, from the panel's button or from code: beside or over the areas, applied at once or with OK. */
export default function FieldChooser() {
  const s = reactive({ layout: 'side' as 'side' | 'stacked', mode: 'instantly' as 'instantly' | 'onDemand' });
  let pivot: PivotGrid<Sale> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Layout" items={[{ value: 'side', text: 'Side by side' }, { value: 'stacked', text: 'Stacked' }]} x-model={() => s.layout} />
        <ButtonGroup label="Changes" items={[{ value: 'instantly', text: 'At once' }, { value: 'onDemand', text: 'With OK' }]} x-model={() => s.mode} />
        <Button text="Open the field chooser" variant="outline" onclick={() => pivot?.openFieldChooser()} />
      </Stack>
      <PivotGrid
        class="pg-chooser"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        fieldChooser={() => ({ layout: s.layout, applyChangesMode: s.mode })}
        label="Sales arranged in the field chooser"
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
    </>
  );
}
```
