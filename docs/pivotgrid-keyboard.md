# PivotGrid: Keyboard and accessibility

> PivotGrid · @motifx-community/ui 0.1.0-beta.16

The pivot is one Tab stop; the arrow keys move between its cells and headers, and Enter opens a member. Each cell has a name a screen reader reads in full, and every string comes from the kit's language.

## Keyboard

| Key | Description |
| --- | --- |
| `Tab` | Moves into the pivot, to the cell that was active last (at first, the corner), and out of it: the pivot is one Tab stop. |
| `Arrow keys` | Move between cells, the headers and the corner included. A header over several rows or columns is one stop. On a right-to-left page, Left and Right are swapped. |
| `Home / End` | Move to the first or the last cell of the row. |
| `Ctrl + Home / End` | Move to the corner, or to the last cell of the last row. |
| `PageUp / PageDown` | Move a screen of rows up or down; PageUp stops at the first row of values. |
| `Enter, Space` | On the header of a member that opens, open or close it. The header keeps the focus. |
| `Enter on a data cell` | Raise `onCellDblClick`, as a double click does: where drilling down into the cell starts. |
| `Shift + arrow keys, Home / End, PageUp / PageDown` | With `cellSelection`, run the last cell range among the data cells to where the key moves, or start one at the active cell; Home goes to the first data column, Ctrl + Shift + Home to the first data cell. |
| `Ctrl + A, Escape` | With `cellSelection`, select every data cell, or clear the ranges. A move without Shift clears them too. |
| `Ctrl + C` | Copy the cell ranges with the names of their rows and columns, or the active cell's text without them. |
| `Shift + F10, the menu key` | Open the menu of the active header, title or cell, at it, with the focus on its first item: open and close, the whole level, sorting by its row or column, hiding its field, the field chooser. Escape gives the focus back to the cell. |
| `Left / Right after “Width” in a menu` | Resize the column of the header or title the menu opened on, by `columnResizing.step` pixels, with Shift by `fineStep`; Enter or Tab keeps the width, Escape takes it back. Each step is announced (“Amount: 130 pixels”). |
| `Arrow keys, Home / End on a chip` | In the field panel, which is one Tab stop of its own, move from chip to chip across the areas, or to the first and the last. |
| `Enter, Space on a chip` | Turn the order of a row or column field's members around. |
| `Shift + Left / Right, Delete on a chip` | Move the chip along its area, or take the field out of the areas. |
| `Alt + Down, Shift + F10, the menu key on a chip` | Open the chip's menu: sort, the header filter, the moves to the other areas, earlier, later and out. Escape gives the focus back to the chip. |
| `Space in the field chooser's list, Escape` | Check a field into its area or out of every area; close the chooser (with `onDemand`, as Cancel). Its areas take the keys of the field panel's chips. |

## Accessibility

| Topic | Details |
| --- | --- |
| `Pattern` | The scrolling area has `role="grid"` and is named by `label`. Its column headers and its rows are two row groups; every line is a `row`, with `aria-rowindex`, and every cell has `aria-colindex`. `aria-rowcount` and `aria-colcount` count every line, also those not drawn. |
| `Headers` | Column members, totals and data field titles are `columnheader`s, row members and totals `rowheader`s, with `aria-colspan` and `aria-rowspan` where they cover several lines. The corner names the row fields (“Region · City”). |
| `Open members` | The header of a member that opens has `aria-expanded`. The whole header opens it, so there is no separate button to reach. |
| `Cell names` | A data cell is named by its row, its column, its data field and its value: “Marmara › İstanbul, 2024 › Q1, Amount: 31,200”. A cell no row falls in reads “no value”, whatever `emptyText` shows. |
| `One Tab stop` | Only the active cell is in the Tab order. It stays drawn while it scrolls out of view, so the focus is never lost, and the keys scroll it back. |
| `Loading` | The table is a grid once it has rows, and has `aria-busy` while it loads. A load that lasts shows the kit's load panel over the table. A failed load is told under the table with `role="alert"` and a Retry button. |
| `Selection` | With `cellSelection`, the grid is `aria-multiselectable` and every data cell has `aria-selected`; a range's look does not rely on color alone, and with forced colors its cells are framed. Each copy is announced through a polite live region (“6 cells copied”). |
| `Menu` | The kit's context menu, named by the header or title it opens on (“Marmara menu”), else “Cell menu”. Its sort items are check items, checked while the field is sorted that way; with several data fields each opens a submenu of them. |
| `Field panel` | A `group` named “Fields”, each area a `group` named by its visible name. A chip is a button named by its field, the order of its members and whether it is filtered (“Region, ascending, filtered”), and described by the keys it takes. Every drag has its keys, and every move is announced through a polite live region. |

## Localization

The pivot's strings come from `uiLocale.strings` (`pivotGrandTotal`, `pivotTotal`, `pivotEmpty`, `pivotQuarter`, `pivotRange`, `pivotCellLabel`, `pivotNoValue`, and `retry`), or from its own `texts`. `locale` sets the numbers, the dates, the names of months and days, and the order of texts; by default it is the kit's language.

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

## Right to left

On a right-to-left page or inside an element with `dir="rtl"`, the row headers stand at the right and stay there while the cells scroll, and Left and Right move the other way.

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

`Localization.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter', 'month'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const LOCALES = [
  { value: 'en-US', text: 'English' },
  { value: 'tr-TR', text: 'Türkçe' },
  { value: 'de-DE', text: 'Deutsch' },
];

/** The locale of the numbers and the month names, and strings of this pivot's own. */
export default function Localization() {
  const s = reactive({ locale: 'en-US' });

  return (
    <>
      <ButtonGroup label="Locale" items={LOCALES} x-model={() => s.locale} />
      <PivotGrid
        class="pg-localization"
        style="block-size: 16rem"
        data={sales}
        fields={fields}
        locale={() => s.locale}
        texts={{ pivotQuarter: 'Quarter {quarter}', pivotTotal: 'All of {member}', pivotGrandTotal: 'Every region' }}
        label="Sales by region and month"
      />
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

`RightToLeft.tsx`

```tsx
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** A pivot on a right-to-left page: the row headers stand at the right, and Left and Right are swapped. */
export default function RightToLeft() {
  return (
    <div dir="rtl" style="inline-size: 100%">
      <PivotGrid class="pg-rtl" style="block-size: 20rem" data={sales} fields={fields} label="Sales by region and quarter, right to left" />
    </div>
  );
}
```
