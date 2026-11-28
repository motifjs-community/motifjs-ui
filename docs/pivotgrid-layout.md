# PivotGrid: Totals and layout

> PivotGrid · @motifx-community/ui 0.1.0-beta.17

How the result is laid out: the totals and where they stand, the empty rows and columns, the row headers as a tree or in columns, where several data fields run, which members are open, the menu of the headers and cells, and what a data cell shows. Changing these settings lays the last result out again without loading it.

## Totals

An open member has a total of its children: `showRowTotals` and `showColumnTotals` switch them on each axis, and a field's `showTotals: false` for its own members. `showRowGrandTotals` and `showColumnGrandTotals` switch the grand totals; an axis without fields shows its grand total anyway, as its only line. Totals follow their members' children, or come before them on the axes `showTotalsPrior` names (`'rows'`, `'columns'` or `'both'`); in the tree layout, a row total before the children stands on its member's own line.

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

## Empty rows and columns

`showEmptyRows: false` and `showEmptyColumns: false` leave out the rows and the columns whose data fields are all empty at the grand total of the other axis, each with its children and its total. A count or a sum always has a value, so this is for averages, minimums, maximums and custom summaries of fields that are often empty. A member whose children are all left out stands as one that does not open. A pivot [read in parts](pivotgrid-remote.md#parts) asks the data layer for the members that are not empty (`nonEmpty`), so the others are not read at all.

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

## Row headers and data fields

`rowHeaderLayout: 'tree'` (the default) puts the row headers in one column, each level further in, and an open member on a line of its own over its children. `'tabular'` gives each row field a column, and a member stands beside its children, as tall as they are. Several data fields run across the columns under every column member, or down the rows with `dataFieldArea: 'row'`. A field's `width` sets its column of row headers in the tabular layout, or a data field's cells; `rowHeight` fixes the height of a row, which otherwise follows the design language and the density.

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

## Column widths

The end of a column's header resizes its column by dragging, and so does the end of a title of the corner for a column of row headers; “Width” in a header's menu resizes it with the arrow keys. A data column takes its data field's width, so every column of that data field follows; a row field's column of row headers is its own, and the tree's one column, the column of data field titles and the data columns of several data fields down the rows have widths of their own.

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

What the user made is kept in the `state` (and with `layoutKey`), over the fields' `width`, and `onColumnResized` tells each column resized with its `width`. `columnWidth(column)` reads a column's width and `resizeColumn(column, width)` sets it from code. `columnResizing` turns resizing off (`enabled: false`) and sets the least width (`minWidth`, 48 by default) and the steps of the keys (`step` and `fineStep`, 10 and 1 pixels); a field's `allowResizing: false` keeps its columns as they are.

`wrapColumnHeaders` lets the text of the column headers and of the corner's titles wrap onto more lines, and the rows of column headers grow to hold it. Row headers and cells keep one line: every row of the body has one height, which is what lets the pivot draw only the rows in view.

## Opening and closing members

A field with `expanded` opens every member of its levels at first. A member's header opens and closes it, by the pointer anywhere on it and by Enter or Space. `onExpanding` comes first, with the member's `area`, `path` and `expanded` (`true` when it opens), and `cancel` keeps it as it is; `onExpanded` follows once the table shows it, after a server's answer where the children are loaded. `expandAll(area)` and `collapseAll(area)` open and close every member of an axis at once, and `expandAll(area, level)` and `collapseAll(area, level)` every member of one of its levels (0 is the top level), without these events.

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

A field's `allowExpanding: false` keeps the user from opening and closing its members: their headers have no arrow, Enter and Space do nothing on them, and the menu has no such items. `expanded`, `expandAll`, `collapseAll` and the state open them all the same, as the years above.

## Context menu

A right click, a long press, the Menu key or Shift and F10 opens the kit's context menu on a header, a title of the corner or a data cell, which becomes the active cell. On a member's header it opens or closes the member, opens or closes every member of its level, sorts each field of the other axis by the values of its row or column (with several data fields, by one picked in a submenu; chosen again, the field has its own order), and hides its field; on a data field's title it sorts by that data field and hides it. Each menu ends with the field chooser while `fieldChooser.enabled` is not `false`. A field's `allowSorting: false` or `allowDragging: false` leaves out its items.

`onContextMenuPreparing` comes before it opens, with the `area` (`'row'`, `'column'`, `'corner'` or `'data'`), a header's `kind` and `path`, the `field` of the header's level or title, a data cell's `cell` as `onCellClick` has it, and the `items`, which it can add to, take from or reorder; `cancel` opens nothing, and so does an empty list, which leaves the browser's own menu.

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

## Cells

`emptyText` is shown where no row falls (by default nothing). `cellTemplate` puts content of its own in a data cell, made once per cell; its context (`rowPath`, `columnPath`, `rowKind`, `columnKind`, `dataField`, `value`, `text`) is written in place as the cell shows other values, so read it in getters. `onCellClick` gets the same context and the `event`.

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

`cellClass` gives a data cell class names, read again whenever its value changes; the look of totals is the design language's, through `data-row-kind` and `data-column-kind`.

```tsx
<PivotGrid data={sales} fields={fields} cellClass={(ctx) => (typeof ctx.value === 'number' && ctx.value < 0 ? 'loss' : undefined)} />

.mx-pivot-grid__cell.loss { color: var(--mx-color-danger-fg); }
```

## Feedback

Loading issues…

## Example files

`Totals.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const PLACES = [
  { value: 'none', text: 'After' },
  { value: 'rows', text: 'Before, rows' },
  { value: 'columns', text: 'Before, columns' },
  { value: 'both', text: 'Before, both' },
];

/** The totals of open members and the grand totals, each switched on its own, after their members or before them. */
export default function Totals() {
  const s = reactive({ rowTotals: true, columnTotals: true, rowGrand: true, columnGrand: true, prior: 'none' as 'none' | 'rows' | 'columns' | 'both' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Row totals" x-model={() => s.rowTotals} />
        <CheckBox label="Column totals" x-model={() => s.columnTotals} />
        <CheckBox label="Grand total row" x-model={() => s.rowGrand} />
        <CheckBox label="Grand total column" x-model={() => s.columnGrand} />
      </Stack>
      <ButtonGroup label="Totals" items={PLACES} x-model={() => s.prior} />
      <PivotGrid
        class="pg-totals"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        showRowTotals={() => s.rowTotals}
        showColumnTotals={() => s.columnTotals}
        showRowGrandTotals={() => s.rowGrand}
        showColumnGrandTotals={() => s.columnGrand}
        showTotalsPrior={() => s.prior}
        label="Sales by region and quarter"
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

`EmptyMembers.tsx`

```tsx
import { reactive } from '@motifx/core';
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

type Rated = Sale & { rating: number | null };

// Ratings were taken from the second half of 2024, nowhere in the Black Sea and never in Muğla.
const sales: Rated[] = makeSales(20000).map((s) => ({ ...s, rating: s.date < '2024-07-01' || s.region === 'Black Sea' || s.city === 'Muğla' ? null : 1 + (s.id % 5) }));

const fields: PivotGridField<Rated>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'rating', title: 'Rating', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },
];

/** Rows and columns whose average rating is empty, shown or left out. */
export default function EmptyMembers() {
  const s = reactive({ rows: true, columns: true });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Empty rows" x-model={() => s.rows} />
        <CheckBox label="Empty columns" x-model={() => s.columns} />
      </Stack>
      <PivotGrid
        class="pg-empty"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        showEmptyRows={() => s.rows}
        showEmptyColumns={() => s.columns}
        label="Average rating by region and quarter"
      />
    </>
  );
}
```

`Tabular.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', width: 90 },
];

const sales = makeSales(20000);

/** Row headers in a column per field or as a tree, and several data fields across the columns or down the rows. */
export default function Tabular() {
  const s = reactive({ layout: 'tabular' as 'tabular' | 'tree', area: 'column' as 'column' | 'row' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Row headers" items={[{ value: 'tabular', text: 'Tabular' }, { value: 'tree', text: 'Tree' }]} x-model={() => s.layout} />
        <ButtonGroup label="Data fields" items={[{ value: 'column', text: 'Across' }, { value: 'row', text: 'Down' }]} x-model={() => s.area} />
      </Stack>
      <PivotGrid
        class="pg-tabular"
        style="block-size: 26rem"
        data={sales}
        fields={fields}
        rowHeaderLayout={() => s.layout}
        dataFieldArea={() => s.area}
        label="Sales by city and product"
      />
    </>
  );
}
```

`ColumnWidths.tsx`

```tsx
import { reactive } from '@motifx/core';
import { CheckBox, PivotGrid, type PivotGridColumn, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const sales = makeSales(20000);

/** What a column is called: its field's title. */
const titleOf = (column: PivotGridColumn<Sale>) => ('field' in column && column.field ? column.field.title : column.area);

/**
 * Columns resized at the end of a header (a title of the corner for a column of row headers), or with "Width" in its
 * menu and the arrow keys; narrow, the column headers' text wraps.
 */
export default function ColumnWidths() {
  const s = reactive({ told: '', wrap: true });

  return (
    <>
      <CheckBox label="Wrap column headers" x-model={() => s.wrap} />
      <PivotGrid
        class="pg-widths"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        rowHeaderLayout="tabular"
        label="Sales by city and product"
        columnResizing={{ minWidth: 60 }}
        wrapColumnHeaders={() => s.wrap}
        onColumnResized={(e) => (s.told = `${titleOf(e.column)}: ${e.width} px`)}
      />
      <output class="pg-widths-told">{() => s.told}</output>
    </>
  );
}
```

`Expanding.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  // The years open from code only: their headers have no arrow.
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], allowExpanding: false },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** Every member opened and closed from code, a member kept closed by `onExpanding`, years the user does not open, and a log of the events. */
export default function Expanding() {
  const s = reactive({ log: [] as { id: number; text: string }[] });
  let next = 0;
  const log = (text: string) => {
    s.log.unshift({ id: ++next, text });
    if (s.log.length > 5) s.log.pop();
  };
  let grid: PivotGrid<Sale> | null = null;

  return (
    <>
      <PivotGrid
        class="pg-expanding"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        label="Sales by region and quarter"
        onExpanding={(e) => {
          if (e.area === 'row' && e.expanded && e.path[0] === 'Mediterranean') {
            e.cancel = true;
            log('Mediterranean stays closed');
          }
        }}
        onExpanded={(e) => log(`${e.expanded ? 'Opened' : 'Closed'} ${e.path.join(' › ')}`)}
        onContentReady={(e) => log(`Drawn: ${e.result?.rows.children?.length ?? 0} regions`)}
        ref={(g: PivotGrid<Sale>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Open every row" variant="outline" onclick={() => grid?.expandAll('row')} />
        <Button text="Close every row" variant="outline" onclick={() => grid?.collapseAll('row')} />
        <Button text="Open every column" variant="outline" onclick={() => grid?.expandAll('column')} />
        <Button text="Close every column" variant="outline" onclick={() => grid?.collapseAll('column')} />
      </Stack>
      <ol class="pg-expanding-log" aria-label="What happened" aria-live="polite">
        {s.log.map((entry) => (
          <li key={entry.id}>{entry.text}</li>
        ))}
      </ol>
    </>
  );
}
```

`ContextMenu.tsx`

```tsx
import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },
];

/** The pivot's menu on its headers and cells, with an item of the app's own on a data cell. */
export default function ContextMenu() {
  const s = reactive({ picked: 'Right-click a data cell, or press Shift+F10 on it, and choose “Note this value”.' });

  return (
    <>
      <PivotGrid
        class="pg-menu"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        label="Sales with a menu on every header and cell"
        onContextMenuPreparing={(e) => {
          const cell = e.cell;
          if (e.area !== 'data' || !cell) return;
          const where = [cell.rowPath.join(' › ') || 'Grand total', cell.columnPath.join(' › ') || 'Grand total'].join(', ');
          e.items.unshift({ text: 'Note this value', click: () => (s.picked = `${cell.dataField?.title}, ${where}: ${cell.text}`) });
        }}
      />
      <p class="pg-menu-note" aria-live="polite">
        {s.picked}
      </p>
    </>
  );
}
```

`Cells.tsx`

```tsx
import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridCellContext, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, width: 150 },
];

// The largest amount of a city: the bars are measured against it.
const byCity = new Map<string, number>();
for (const sale of sales) byCity.set(sale.city, (byCity.get(sale.city) ?? 0) + sale.amount);
const largest = Math.max(...byCity.values());

// A bar before the text in the cells of a region and a city; the context is written in place, so the getters follow.
function cell(ctx: PivotGridCellContext<Sale>) {
  const share = () => (ctx.rowKind === 'member' && ctx.columnKind === 'member' && typeof ctx.value === 'number' ? Math.round((ctx.value / largest) * 40) : 0);
  return (
    <span style="display: flex; align-items: center; gap: var(--mx-space-2); inline-size: 100%">
      <span style={() => `flex: none; block-size: 0.375rem; border-radius: var(--mx-radius-full); background: var(--mx-color-accent-fg); inline-size: ${share()}%`} />
      <span style="margin-inline-start: auto">{() => ctx.text}</span>
    </span>
  );
}

/** Content of its own in the data cells, a text where no sale falls, and the cell clicked. */
export default function Cells() {
  const s = reactive({ clicked: 'Click a cell.' });

  return (
    <>
      <PivotGrid
        class="pg-cells"
        style="block-size: 18rem"
        data={sales}
        fields={fields}
        emptyText="–"
        cellTemplate={cell}
        onCellClick={(e) => (s.clicked = `${e.rowPath.join(' › ') || 'Grand total'}, ${e.columnPath.join(' › ') || 'Grand total'}: ${e.value === undefined ? 'no sales' : e.text}`)}
        label="Sales by region and city"
      />
      <output class="pg-cells-clicked">{() => s.clicked}</output>
    </>
  );
}
```
