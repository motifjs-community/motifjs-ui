# GridLookup

> Choice · @motifx-community/ui 0.1.0-beta.33

Selects one row of a DataGrid that opens on a popup, for lists that one search box cannot narrow down: the filter row, the header filters and sorting work on every column. The field shows the text of the selected row and works as in [DropDown](dropdown.md).

## Import

```tsx
import { GridLookup } from '@motifx-community/ui';
```

## Filtering by several columns

`columns` are the columns of [DataGrid](datagrid.md). Type on the field and the popup opens with the text in the first filter box; Tab goes on to the next one. The filters are cleared each time the popup opens, and the sort stays.

```tsx
import { data } from '@motifx-community/data';

/** Rows in memory that answer a little later, the way a server does; for the examples. */
export class SlowAdapter<T extends object, K> extends data.ArrayAdapter<T, K> {
  constructor(
    options: data.ArrayAdapterOptions<T>,
    private readonly delayMs = 300,
  ) {
    super(options);
  }

  override async load(options: data.LoadOptions = {}): Promise<data.LoadResult<T>> {
    await new Promise((done) => setTimeout(done, this.delayMs));
    return super.load(options);
  }
}
```

## GridLookup or Lookup

[Lookup](lookup.md) shows columns too, with one search box over them: it is the lighter choice when one text finds the row. GridLookup is for conditions on several columns, such as a city and a date range. It brings the DataGrid with it, about 115 kB compressed for an app that does not use the grid elsewhere.

## Data

| Topic | Details |
| --- | --- |
| `Its own query` | The grid reads a source of its own over the adapter of `dataSource`, loaded when the popup first opens. Its filters and sort never reach another grid or list on the same source, and theirs never reach it. |
| `Cascading fields` | The filter and the `params` you set on `dataSource` do apply: they are read each time the popup opens. |
| `Values on unloaded pages` | The text of the value is requested by key, without loading the source, as in [Lookup](lookup.md#by-key). The grid opens at the top and marks the row when it comes into view. |
| `Items in memory` | Give `items` instead of `dataSource`. They can be plain or reactive; after changing them in place, call `refresh()`. |

## Keyboard

| Key | Action |
| --- | --- |
| `A character` | On the field: opens the popup and types it in the first filter box. |
| `Down, Up, Enter, Space` | On the field: opens the popup. In a filter box, Down goes to the rows. |
| `Enter, Space` | On a row: selects it and closes the popup. |
| `Tab, Shift+Tab` | Moves between the filter boxes, and leaves the popup after the last one. |
| `Escape, Alt+Up` | Closes the popup and goes back to the field. A date picker or a menu open over the grid closes first. |
| `Escape` | On the closed field: clears it, with `clearButton`. |

## Accessibility

The field is a `combobox` that opens a `dialog` named by its label, with the grid in it. Focus moves into the grid, and returns to the field when the popup closes.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `Bind<readonly GridColumnItem[]>` | `[]` | The columns, as in [DataGrid](datagrid-api.md). New ones show the next time the popup opens. |
| `settings` | `GridSettingsProps` | `{ filterRow: true, … }` | The settings of the grid, such as `headerFilter` or `searchPanel`. The column menu, moving and choosing columns, the row status column and the selected count are off unless you turn them on. The grid never edits, and it selects one row. |
| `popupWidth, popupHeight` | `Bind<string>` | `grid-lookup.popup-width`, `grid-lookup.popup-height` | The size of the popup, as CSS lengths. It is never wider than the page, and at least as wide as the field (`matchWidth`). |
| `everything of the field` |  |  | `items`, `dataSource`, `textField`, `valueField`, `valueText`, `normalizeKey`, `placeholder`, `clearButton`, `fieldTemplate`, `matchWidth`, `onOpened`, `onClosed`, validation and more, as in [DropDown](dropdown.md). |
| `open(search?), close()` |  |  | Opens the popup, with `search` typed in the first filter box, and closes it. `opened` is reactive. |
| `grid` | `DataGrid \| null` |  | The grid, once the popup has been opened. |
| `refresh()` |  |  | Reads your items again after you changed them in place, and loads the rows of a data source again. |

## Feedback

Loading issues…

## Example files

`Customers.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { GridLookup } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';

interface Customer {
  id: number;
  company: string;
  city: string;
  since: string;
  credit: number;
  active: boolean;
}

const cities = ['Berlin', 'London', 'Madrid', 'México D.F.', 'Paris', 'São Paulo', 'İstanbul', 'Seattle'];
const rows: Customer[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  company: `${['Alfreds', 'Bon app', 'Ernst', 'Folk och fä', 'Hanari', 'Island', 'Lehmanns', 'Wartian'][i % 8]} ${['Futterkiste', 'Trading', 'Handel', 'HB', 'Carnes', 'Markt', 'Foods', 'Herkku'][(i >> 3) % 8]} ${i + 1}`,
  city: cities[(i * 3 + (i >> 3)) % 8],
  since: `${2015 + (i % 11)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
  credit: ((i * 137) % 200) * 250,
  active: i % 7 !== 0,
}));

/** 5,000 customers behind a server that answers after 250 ms, narrowed down by several columns at once. The value is a row on no loaded page. */
export default function Customers() {
  const order = reactive({ customer: 4321 as number | null });
  const customers = new data.DataSource<Customer, number>({
    adapter: new SlowAdapter<Customer, number>({ data: rows, key: 'id' }, 250),
    loadMode: 'blocks',
    pageSize: 50,
  });

  return (
    <>
      <GridLookup
        class="gl-field"
        label="&Customer"
        placeholder="Choose a customer"
        dataSource={customers}
        textField="company"
        valueField="id"
        columns={[
          { field: 'company', title: 'Company', flex: 2, width: 200 },
          { field: 'city', title: 'City', width: 120 },
          { field: 'since', title: 'Since', type: 'date', width: 140 },
          { field: 'credit', title: 'Credit', type: 'number', width: 110 },
          { field: 'active', title: 'Active', type: 'boolean', width: 90 },
        ]}
        settings={{ headerFilter: true }}
        clearButton
        x-model={() => order.customer}
        stretch
      />
      <output class="gl-customer">{() => `customer: ${order.customer ?? '—'}`}</output>
    </>
  );
}
```

`slow-adapter.ts`

```tsx
import { data } from '@motifx-community/data';

/** Rows in memory that answer a little later, the way a server does; for the examples. */
export class SlowAdapter<T extends object, K> extends data.ArrayAdapter<T, K> {
  constructor(
    options: data.ArrayAdapterOptions<T>,
    private readonly delayMs = 300,
  ) {
    super(options);
  }

  override async load(options: data.LoadOptions = {}): Promise<data.LoadResult<T>> {
    await new Promise((done) => setTimeout(done, this.delayMs));
    return super.load(options);
  }
}
```
