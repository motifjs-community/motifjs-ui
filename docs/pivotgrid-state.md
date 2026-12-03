# PivotGrid: State and selection

> PivotGrid · @motifx-community/ui 0.1.0-beta.25

What the user arranges and opens, kept in the browser or saved and given back from code, and the cells the user selects and copies to a spreadsheet.

## Keeping what the user arranged

`state` reads what the user arranged: each field's area, place, order (`sortOrder`, `sortBySummaryField`, `sortBySummaryPath`) and filter (`filterValues`, `filterType`) changed over `fields`, by the field's `name`, `field`, `title` or place, and the members opened or closed on each axis, one by one, a level whole or every one. It is plain data: store it anywhere and assign it back, and the pivot starts again from `fields` with it. The `state` prop gives one at first. Other options changed with `fieldOption` (a title, a format) are not part of it.

`layoutKey` keeps the state in the browser's `localStorage` under that name, written on every change, and a pivot made again with the same name takes it back over the `state` prop; `layoutStorage` keeps it in `sessionStorage` or a store of your own. Dates among filter values and member keys come back as dates. Storage that is full or blocked keeps nothing and fails nothing. `resetState()` goes back to `fields` and to the members as their fields open them, and forgets what was kept. A new `fields` list is the app's word: what the user arranged is dropped, and what was kept is not laid over it.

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

## Selecting and copying cells

`cellSelection` lets the user select data cells: one range (`'single'`) or several (`'multiple'`, a press with Ctrl adds one); the default is `'none'`. A press starts a range, a press with Shift runs it to the cell pressed, and the pointer held down draws it, the table scrolling at its edges. Shift with the arrows, Home, End, Page Up and Page Down runs it from the keys among the data cells, Ctrl+A selects every data cell, and Escape or a move without Shift clears the ranges. A range stays on its cells through a new layout and leaves once a corner is gone.

`cellRanges` reads the ranges by their cells' members (`rowPath`, `columnPath`, their kinds and the data field) and takes them from code; `selectCells(from, to, add)` and `clearCellSelection()` do it cell by cell, `selectedCells` gives the cells as `onCellClick` has them, and `onCellSelectionChanged` tells every change. Ctrl+C, or `copy()`, puts the cells of the ranges on the clipboard under the names of their columns and beside those of their rows (a cell outside every range left empty), as tab-separated text and an HTML table that spreadsheets paste as a table; without ranges it copies the active cell's text. `onCopying` can change the text or cancel, and each copy is announced.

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

`State.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField, type PivotGridState } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** What the user arranged, kept in the browser under a `layoutKey`, and a state saved and given back from code. */
export default function State() {
  const s = reactive({ saved: null as PivotGridState | null, shown: '' });
  let pivot: PivotGrid<Sale> | null = null;
  const show = () => {
    if (pivot) s.shown = JSON.stringify(pivot.state, null, 2);
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save the state" variant="outline" onclick={() => (s.saved = pivot?.state ?? null)} />
        <Button
          text="Give it back"
          variant="outline"
          disabled={() => !s.saved}
          onclick={() => {
            if (pivot && s.saved) pivot.state = s.saved;
          }}
        />
        <Button text="Start again" variant="outline" onclick={() => pivot?.resetState()} />
      </Stack>
      <PivotGrid
        class="pg-state"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        layoutKey="docs-pivotgrid-state"
        label="Sales kept as they are arranged"
        onContentReady={show}
        onFieldsChanged={show}
        onExpanded={show}
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <pre class="pg-state-json" tabindex="0" aria-label="The state">
        {s.shown}
      </pre>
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

`Selection.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Cells selected with the pointer and the keys, summed up, and copied with Ctrl+C or a button. */
export default function Selection() {
  const s = reactive({ mode: 'multiple' as 'none' | 'single' | 'multiple', count: 0, sum: 0, copied: '' });
  let pivot: PivotGrid<Sale> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup
          label="Selection"
          items={[
            { value: 'none', text: 'None' },
            { value: 'single', text: 'One range' },
            { value: 'multiple', text: 'Several ranges' },
          ]}
          x-model={() => s.mode}
        />
        <Button text="Copy" variant="outline" onclick={() => pivot?.copy()} />
      </Stack>
      <PivotGrid
        class="pg-selection"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        cellSelection={() => s.mode}
        label="Sales whose cells can be selected and copied"
        onCellSelectionChanged={() => {
          const cells = pivot?.selectedCells ?? [];
          s.count = cells.length;
          // The members' own cells only: a total sums them again.
          s.sum = cells.reduce((sum, c) => sum + (c.rowKind === 'member' && c.columnKind === 'member' && typeof c.value === 'number' ? c.value : 0), 0);
        }}
        onCopying={(e) => (s.copied = e.cells ? `${e.cells} cells copied.` : 'The active cell copied.')}
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <p class="pg-selection-note" aria-live="polite">
        {() => `${s.count} cells selected, ${number.format(s.sum)} in the members' own cells. ${s.copied}`}
      </p>
    </>
  );
}
```
