# DataGrid: Editing

> DataGrid · @motifx-community/ui 0.1.0-beta.34

## Editing and save modes

Typing on a cell, pressing Enter or F2, or double-clicking opens its editor, and only the active cell has one. Entered values go into the row's draft in the grid's `ChangeTracker`, stored by key, and the row is saved when the user leaves it. `wait` sends the row and waits for the response, `background` sends it through a single queue and continues, and `batch` keeps everything until “Save changes”. A row with a validation message cannot be left, and Escape cancels the edit. The service in this example rejects a note that contains “error”.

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

## Saving all changes at once

With `saveMode: 'batch'`, every edit, new row and deletion waits for `saveChanges()`. Deletions, updates and new rows are then sent, each type in one call, and rows the server rejects keep their marks. The built-in `save` row action and the Save of the edit form or popup send their own row at once, and the other rows keep waiting. This example uses a server that loads by page, so changes persist while the pages change, and the page's own buttons follow `hasChanges`.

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

## New rows

`addRow()` or the toolbar's “New row” opens a row at the bottom (the grid scrolls to the very end, and a virtual list loads only the last block) or at the top, with the first editable cell in edit mode. Tab on the last cell of a new row saves it and opens the next one, Escape discards it, and an untouched row is removed automatically.

With `newRow.pinned` an empty row stays in view at that position while the rows scroll. Typing into it makes it a new row, which stays there while it is edited; once it is left it joins the new rows and the empty row comes back. “New row” and the Tab chain go to it. It is not shown with `editMode` `'form'` or `'popup'`.

```tsx
/** An order, as stored by the sample server. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  date: string;
  status: string;
  paid: boolean;
  amount: number;
  note: string;
}
```

## Columns with several values

With `multiple: true`, a cell holds a list of values (an array) of the column's `type`: `list` choices, `lookup` keys, numbers or texts. It shows their texts joined the way the locale writes lists (“Red, Navy”) and is edited with a `TagBox`. A pick adds or removes a value and leaves the list open, and a text or number column takes typed texts as values. Enter on the empty input, Tab or leaving the cell keeps the values; Escape closes the list, then clears the typed text, then cancels the edit. An empty list is no value, so `required` asks for at least one.

```tsx
/** A customer, as stored by a second sample service. */
export interface Customer {
  id: number;
  name: string;
  city: string;
}

const FIRST = ['Ada', 'Grace', 'Alan', 'Cahit', 'Katherine', 'Edsger', 'Barbara', 'Donald', 'İlhan', 'Margaret', 'Feza', 'Ali Nesin'];
const LAST = ['Lovelace', 'Hopper', 'Turing', 'Arf', 'Johnson', 'Dijkstra', 'Liskov', 'Knuth', 'Koman', 'Hamilton', 'Gürsey', 'Yılmaz'];
const CITIES = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];

/** `n` sample customers, the same ones every time. */
export function makeCustomers(n: number): Customer[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]} ${Math.floor(i / (FIRST.length * LAST.length)) + 1}`,
    city: CITIES[(i * 5) % CITIES.length],
  }));
}
```

A filter condition holds when one of the values passes it, and with `<>` when none of them does. The header filter lists the values one by one, a row counted once for each, and the search finds the text of any value. Rows sort and group by the joined texts, copying and exporting write them, and pasted text is split at the locale's separator. With an `ODataAdapter`, name the fields in its `collections` option so that their conditions are written with `any()`.

## Check box columns

With `booleanDisplay: 'check'` (or a column's `display`), a yes/no column shows its values as check boxes. A click on the box or Space on the cell checks and unchecks it without opening an editor, where the column can be edited, and with `toggleable` also in a grid that is not. `saveOnToggle` sends the row at once, as the save mode says, instead of when it is left; batch mode keeps it for “Save changes”. With `applyToSelected`, a box changed on a selected row gives its value to every selected row, and they are sent together. `threeState` shows an empty value as indeterminate. `onCellToggling` can keep a change, and `onCellToggled` tells which rows took which value.

The header of such a column has a check box for every row (`toggleAll`): checked when all the rows are, indeterminate when some are, and a click or Space gives every row the same value, sent in one save. If a save sent by a toggle fails, the boxes go back to their values before it, and `onDataErrorOccurred` tells why.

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

| Setting | Default | Description |
| --- | --- | --- |
| `booleanDisplay` | `'text'` | How yes/no columns show their values: the `yes` and `no` strings (`'text'`) or check boxes (`'check'`). A column's `display` takes precedence. |
| `toggleable` | `false` | The boxes can be checked where the grid is not editable. A column's own `editable` takes precedence. |
| `saveOnToggle` | `false` | A toggled box sends its row at once instead of when the row is left. Batch mode still waits for “Save changes”. |
| `applyToSelected` | `false` | A box toggled on a selected row gives its value to every loaded selected row, sent together. |
| `toggleAll` | `true` | The check box in the header of a column whose boxes can be toggled. |
| `threeState` | `false` | An empty value shows as indeterminate, and a click goes unchecked, checked, indeterminate. |

## Row actions

`actions` defines the buttons for each row, as a list or as a function of the row and its state (`isNew`, `isEditing`, `isDirty`, `isSaving`, `hasError`, `isRemoved`, `isSelected`). When a value read by the function changes, the row's buttons update. Built-in actions are referenced by name. Buttons that do not fit in the column move to the “more” menu, and those listed first stay visible. The column can be at the start or the end, pinned to its edge or scrolling with the rows.

```tsx
/** An order, as stored by the sample server. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  date: string;
  status: string;
  paid: boolean;
  amount: number;
  note: string;
}
```

Actions can also appear in the toolbar (`actionsLocation: 'toolbar'`, with the `rowActions` item) or in the bottom bar (`'bottom'`) for the rows they apply to: the selected rows, or the active row when nothing is selected (`actionsTarget`). With no row, nothing appears. With one row, its own actions appear as the row would show them. With several rows, only the actions common to all of them appear, each with a row count (“Approve (3)”), and an action is disabled if it is disabled for any of the rows (`actionsMultipleEnabled: 'any'` runs it on the rows where it is enabled). An action's `location` takes precedence, so “Approve” can be in the toolbar while “Edit” stays in the row, and the column appears only when it contains an action. `onclickMany` runs once with every row. Without it, `onclick` runs row by row and waits for any promise, with progress and a Stop button over the rows, and the outcome is announced (“2 of 3 done, 1 failed”). The built-in `remove` action marks all the rows in batch mode, and in other modes sends them in one save (`ChangeTracker.removeRows`, which is one request when the adapter saves in batches, such as OData `$batch`, a REST batch endpoint or a SOAP `save`). An action's `tone` colors its button and menu items (`'danger'` for the built-in `remove`, and `'accent'` for `save`).

Every row's actions also appear in its context menu (right-click or Shift+F10), wherever they are displayed. Within a selection of several rows, the menu shows the actions common to all of them. With `actionsDisplay: 'menu'`, a row shows only its “more” button with every action in its menu, and the bars show one “Actions” menu button. An action's `menu` setting keeps it either always in the menu or always as a button.

After “select all” on a server, the rows are not loaded. Only actions with `onclickSelection` appear in that case, and they receive the selection in the form of `grid.selection` (`all`, `keys`, `except`, `filter`) to send to the server, so that every row does not have to be loaded.

```tsx
/** An order, as stored by the sample server. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  date: string;
  status: string;
  paid: boolean;
  amount: number;
  note: string;
}
```

| Setting | Default | Description |
| --- | --- | --- |
| `actionsLocation` | `'row'` | Where the actions appear: `'row'`, `'toolbar'` (the `rowActions` toolbar item at the start, which can be placed through `toolbar.items` like other items) or `'bottom'` (the start of the bottom bar). |
| `actionsTarget` | `'auto'` | The rows the bars act on: `'selection'`, `'focused'` (the active row) or `'auto'` (the selected rows when selection is on, otherwise the active row). |
| `actionsDisplay` | `'auto'` | `'auto'` shows the buttons that fit, and the rest are in “more”. `'menu'` shows only the “more” button per row (the column is as wide as that button, or `actionsWidth` when an action is always a button) and one “Actions” menu button in the bars. The context menu always lists all of them. |
| `actionsMultipleEnabled` | `'all'` | Whether an action on several rows is available when it is enabled for all of them, or for any of them (`'any'` runs it on those rows). |
| `actionsShowCount` | `true` | Adds the row count after the text of an action that applies to several rows (“Approve (3)”). |
| `actionsStopOnError` | `false` | When running row by row, a failed row stops the remaining rows. |
| `actionsProgress, actionsStopButton` | `true`, `true` | The panel over the rows while an action runs on several rows (once one of them has returned a promise), and its Stop button. |
| `actionsContextMenu` | `true` | Includes a row's actions in its context menu. |

| Action field | Description |
| --- | --- |
| `id, text, icon, showText, hint` | The same as in the row. Rows share an action through its `id`. |
| `tone` | `'standard' \| 'accent' \| 'danger'`, default `'standard'`. The color of its button and of its item in the “more” menu, the context menu and the bars' “Actions” menu. |
| `visible, disabled` | `boolean` or `(row, state) => boolean`, evaluated for each row. With several rows, it must be visible for every row, and it is disabled as set by `actionsMultipleEnabled`. |
| `location` | `Bind<'row' \| 'toolbar' \| 'bottom'>`. Takes precedence over `actionsLocation`. |
| `menu` | `Bind<'auto' \| 'always' \| 'never'>`, default `'auto'`. Whether it moves to the “more” menu when it does not fit, is always there, or never is (a button even with the `'menu'` display). |
| `multiple` | `Bind<boolean>`, default `true` (`false` for the built-in `edit`). Whether it can run on several rows. |
| `multipleEnabled, stopOnError, showCount, contextMenu` | The action's own `actionsMultipleEnabled`, `actionsStopOnError`, `actionsShowCount` and `actionsContextMenu`, each of which takes precedence. |
| `beginGroup` | A separator before it in a menu. |
| `onclick(row, state)` | Runs for one row. On several rows, without `onclickMany`, it runs for each one in turn. A promise is awaited, and an exception, a rejection or a promise of `false` counts the row as failed. |
| `onclickMany(rows, e)` | Runs once for several rows, and for one row too if there is no `onclick`. `e` is `{ location, signal, progress(done, total?) }`, and Stop aborts `signal`. |
| `onclickSelection(selection, e)` | Runs for a selection whose rows are not loaded (“select all” on a server), with the selection state. Only these actions appear in that case. |

| Member | Parameters / return value | Description |
| --- | --- | --- |
| `onActionRunning` | `{ action, rows, selection, location, cancel }` | Occurs before an action runs (in a row, a bar, a row's menu or programmatically). Set `cancel` to stop it. `rows` is empty for a selection that is not loaded. |
| `onActionRan` | `{ action, rows, location, done, failed, canceled, errors }` | Occurs after an action runs. Without a listener, exceptions from failed rows go to the console. |
| `runAction(id, rows?)` | `Promise<GridActionRanEventArgs \| null>` | Runs an action on `rows`, or on the rows the bars currently act on, where it is visible and enabled. Returns `null` when it is unavailable or was canceled. |
| `actionTargets` | `T[]`, reactive | The rows the bars currently act on. Empty for a selection that is not loaded. |
| `barActions` | `GridBarAction[]`, reactive | The actions the toolbar and the bottom bar currently show: `{ action, location, text, count, disabled, rows }`. |
| `stopAction()` | `void` | Stops the action running on several rows, as its Stop button does. |

## Feedback

Loading issues…

## Example files

`SaveModes.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack } from '@motifx-community/ui';
import type { Order } from './order';
import { OrderService } from './order-service';
import { columns, makeOrders, newOrder } from './orders';

const MODES: data.SaveMode[] = ['wait', 'background', 'batch'];

/** Edits saved according to the save mode, to a server that rejects a note containing "error". */
export default function SaveModes() {
  const s = reactive({ saveMode: 'wait' as data.SaveMode });
  const service = new OrderService({ data: makeOrders(30), key: 'id', createKey: (_values, rows) => rows.length + 1 }, 300);
  const orders = new data.DataSource<Order, number>({ adapter: service, loadMode: 'all' });
  let grid: DataGrid<Order> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Save mode">
        {MODES.map((mode) => (
          <Button key={mode} text={mode} size="sm" variant={() => (s.saveMode === mode ? 'solid' : 'ghost')} aria-pressed={() => s.saveMode === mode} onclick={() => (s.saveMode = mode)} />
        ))}
      </Stack>
      <DataGrid
        class="dg-editing"
        style="block-size: 32rem"
        dataSource={orders}
        columns={columns}
        label="Orders to edit"
        locale="en"
        saveMode={() => s.saveMode}
        settings={{ editable: true, addRows: true, striped: true }}
        newRow={{ create: newOrder }}
        validateRow={(row: Order) => (row.status === 'Cancelled' && row.paid ? { paid: 'A cancelled order is not paid.' } : null)}
        ref={(g: DataGrid<Order>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Delete the active row" variant="outline" onclick={() => void grid?.deleteRow()} />
        <Button text="Undo the deletion" variant="ghost" visible={() => s.saveMode === 'batch'} onclick={() => grid?.activeRow && grid.restoreRow(grid.activeRow)} />
        <output class="dg-changes">{() => `${grid?.changes.count ?? 0} unsaved, ${grid?.errorCount ?? 0} with errors`}</output>
      </Stack>
    </>
  );
}
```

`order-service.ts`

```tsx
import { data } from '@motifx-community/data';
import { SlowAdapter } from '../../../shared/slow-adapter';
import type { Order } from './order';

/** Orders in memory that answer like a server, and turn down a note with "error" in it. */
export class OrderService extends SlowAdapter<Order, number> {
  protected override updateRow(key: number, changes: Partial<Order>): Promise<Partial<Order>> {
    return this.later(changes, () => super.updateRow(key, changes));
  }

  protected override insertRow(values: Partial<Order>): Promise<Partial<Order>> {
    return this.later(values, () => super.insertRow(values));
  }

  private later(values: Partial<Order>, save: () => Promise<Partial<Order>>): Promise<Partial<Order>> {
    const message = 'The server does not take this note.';
    return new Promise((done, fail) =>
      setTimeout(() => {
        if (String(values.note ?? '').includes('error')) fail(data.DataError.create('MJD202', { operation: 'save', fields: { note: message } }, message));
        else save().then(done, fail);
      }, 300),
    );
  }
}
```

`orders.ts`

```tsx
import type { GridColumn } from '@motifx-community/ui';
import type { Order } from './order';

const CUSTOMERS = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Cahit Arf', 'Katherine Johnson', 'Edsger Dijkstra', 'Barbara Liskov', 'Donald Knuth', 'İlhan Koman', 'Margaret Hamilton'];
const CITIES = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];
const STATUSES = ['Draft', 'Approved', 'Shipped', 'Delivered', 'Cancelled'];
const NOTES = ['', 'Leave at the door', 'Call before delivery', 'Gift wrap, please, with a card that says happy birthday', '', 'Fragile'];

/** `n` sample orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 7) % CUSTOMERS.length],
    city: CITIES[(i * 3) % CITIES.length],
    date: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    status: STATUSES[i % STATUSES.length],
    paid: i % 3 === 0,
    amount: ((i * 7919) % 100_000) / 100,
    note: NOTES[i % NOTES.length],
  }));
}

const money = new Intl.NumberFormat('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The order columns: the number pinned to the start, the amount to the end. */
export const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 80, sticky: 'start', editable: false },
  { field: 'customer', title: 'Customer', width: 180, flex: 1, required: true },
  { field: 'city', title: 'City', type: 'list', width: 120, options: CITIES },
  { field: 'date', title: 'Date', type: 'date', width: 130, editable: false, creatable: true },
  { field: 'status', title: 'Status', type: 'list', width: 120, options: STATUSES, required: true },
  { field: 'paid', title: 'Paid', type: 'boolean', width: 80 },
  { field: 'note', title: 'Note', width: 200 },
  {
    field: 'amount',
    title: 'Amount',
    type: 'number',
    width: 120,
    sticky: 'end',
    required: true,
    validate: (v) => (typeof v === 'number' && v < 0 ? 'The amount cannot be negative.' : null),
    format: (v) => (typeof v === 'number' ? money.format(v) : ''),
  },
];

/** The same columns with a filter cell and a header filter on most of them. */
export const filterColumns: GridColumn<Order>[] = columns.map((c) => ({ ...c, filterRow: c.field !== 'note', headerFilter: c.field !== 'note' && c.field !== 'id' }));

const today = () => new Date().toISOString().slice(0, 10);

/** What a new order starts with. */
export const newOrder = () => ({ date: today(), status: 'Draft', paid: false });
```

`order.ts`

```tsx
/** An order, as stored by the sample server. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  date: string;
  status: string;
  paid: boolean;
  amount: number;
  note: string;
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

`BatchSave.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack } from '@motifx-community/ui';
import type { Order } from './order';
import { OrderService } from './order-service';
import { columns, makeOrders, newOrder } from './orders';

/** Every change kept until "Save changes", over a server that loads by page; the page's own buttons. */
export default function BatchSave() {
  const s = reactive({ note: '' });
  const service = new OrderService({ data: makeOrders(200), key: 'id', createKey: (_values, rows) => rows.length + 1 }, 250);
  const orders = new data.DataSource<Order, number>({ adapter: service, loadMode: 'page', pageSize: 15 });
  let grid: DataGrid<Order> | null = null;

  const save = async () => {
    const result = await grid?.saveChanges();
    if (result) s.note = `${result.saved} saved, ${result.failed} failed`;
  };

  return (
    <>
      <DataGrid
        class="dg-batch"
        style="block-size: 34rem"
        dataSource={orders}
        columns={columns}
        label="Orders saved together"
        locale="en"
        saveMode="batch"
        settings={{ editable: true, addRows: true, saveButtons: false }}
        newRow={{ create: newOrder }}
        actions={(_row: Order, state) => (state.isRemoved ? ['restore'] : ['remove'])}
        ref={(g: DataGrid<Order>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save changes" tone="accent" enabled={() => !!grid?.hasChanges} onclick={save} />
        <Button text="Discard" variant="outline" enabled={() => !!grid?.hasChanges} onclick={() => grid?.discardChanges()} />
        <output class="dg-batch-note">{() => `${grid?.changes.count ?? 0} unsaved${s.note ? ` · ${s.note}` : ''}`}</output>
      </Stack>
    </>
  );
}
```

`NewRows.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import { columns, makeOrders, newOrder } from './orders';

const POSITIONS = ['bottom', 'top'] as const;

/**
 * New rows open at the bottom or at the top; Tab on the last cell opens the next one. Pinned, an empty row stays in
 * view there: typing into it makes a new row.
 */
export default function NewRows() {
  const s = reactive({ position: 'bottom' as 'top' | 'bottom', pinned: false });
  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="New rows">
        {POSITIONS.map((position) => (
          <Button key={position} text={position} size="sm" variant={() => (s.position === position ? 'solid' : 'ghost')} aria-pressed={() => s.position === position} onclick={() => (s.position = position)} />
        ))}
        <CheckBox label="Pinned new row" x-model={() => s.pinned} />
      </Stack>
      <DataGrid
        class="dg-new"
        style="block-size: 28rem"
        rows={makeOrders(12)}
        rowKey="id"
        columns={columns}
        label="New rows"
        locale="en"
        settings={{ editable: true, addRows: true }}
        newRow={{ position: () => s.position, pinned: () => s.pinned, create: newOrder }}
      />
    </>
  );
}
```

`MultipleValues.tsx`

```tsx
import { DataGrid, type GridColumn } from '@motifx-community/ui';
import { makeCustomers } from './customers';

type Product = { id: number; name: string; colors: string[]; tags: string[]; sizes: number[]; buyers: number[] };

const COLORS: { value: string; label: string }[] = [
  { value: 'black', label: 'Black' },
  { value: 'white', label: 'White' },
  { value: 'red', label: 'Red' },
  { value: 'navy', label: 'Navy' },
  { value: 'olive', label: 'Olive' },
];
const TAGS = ['new', 'sale', 'organic', 'limited', 'bestseller'];
const NAMES = ['T-shirt', 'Hoodie', 'Jacket', 'Sneakers', 'Cap', 'Scarf', 'Jeans', 'Shirt', 'Socks', 'Coat'];

/** Products whose cells hold several values: colors from a list, free tags, sizes, and buyers from another source. */
export default function MultipleValues() {
  const buyers = makeCustomers(40);
  const products: Product[] = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    name: `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
    colors: COLORS.filter((_, c) => (i + c) % 3 === 0).map((o) => o.value),
    tags: TAGS.filter((_, t) => (i * 7 + t) % 4 === 0),
    sizes: i % 5 === 0 ? [] : [36 + (i % 3) * 2, 42 + (i % 4) * 2],
    // None, one or two buyers.
    buyers: [((i * 7) % 40) + 1, ((i * 13) % 40) + 1].slice(0, i % 3),
  }));
  const columns: GridColumn<Product>[] = [
    { field: 'id', title: 'No', type: 'number', width: 70, editable: false },
    { field: 'name', title: 'Product', width: 140 },
    { field: 'colors', title: 'Colors', type: 'list', options: COLORS, multiple: true, width: 180, required: true },
    { field: 'tags', title: 'Tags', multiple: true, width: 180 },
    { field: 'sizes', title: 'Sizes', type: 'number', multiple: true, width: 120 },
    { field: 'buyers', title: 'Buyers', multiple: true, flex: 1, width: 240, lookup: { dataSource: buyers, valueField: 'id', textField: 'name' } },
  ];

  return (
    <DataGrid
      style="block-size: 28rem"
      rows={products}
      rowKey="id"
      columns={columns}
      label="Products with several values in a cell"
      locale="en"
      saveMode="batch"
      settings={{ editable: true, filterRow: true, headerFilter: true, searchPanel: true, filterDelay: 200 }}
    />
  );
}
```

`customers.ts`

```tsx
/** A customer, as stored by a second sample service. */
export interface Customer {
  id: number;
  name: string;
  city: string;
}

const FIRST = ['Ada', 'Grace', 'Alan', 'Cahit', 'Katherine', 'Edsger', 'Barbara', 'Donald', 'İlhan', 'Margaret', 'Feza', 'Ali Nesin'];
const LAST = ['Lovelace', 'Hopper', 'Turing', 'Arf', 'Johnson', 'Dijkstra', 'Liskov', 'Knuth', 'Koman', 'Hamilton', 'Gürsey', 'Yılmaz'];
const CITIES = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];

/** `n` sample customers, the same ones every time. */
export function makeCustomers(n: number): Customer[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]} ${Math.floor(i / (FIRST.length * LAST.length)) + 1}`,
    city: CITIES[(i * 5) % CITIES.length],
  }));
}
```

`CheckColumns.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';
import type { Order } from './order';
import { makeOrders } from './orders';

type Row = Order & { urgent: boolean | null };

/**
 * `booleanDisplay: 'check'` shows yes/no columns as check boxes, and `toggleable` lets a click or Space check and
 * uncheck them in a grid that is not editable. `saveOnToggle` sends the row at once (batch mode still waits for
 * "Save changes"), `applyToSelected` gives the value to every selected row, and `threeState` shows an empty value as
 * indeterminate.
 */
export default function CheckColumns() {
  const s = reactive({ saveOnToggle: true, applyToSelected: true, threeState: true, batch: false, log: [] as string[] });
  const log = (line: string) => (s.log = [line, ...s.log].slice(0, 4));
  const rows: Row[] = makeOrders(200).map((o, i) => ({ ...o, urgent: i % 4 === 1 ? null : i % 5 === 0 }));
  const source = new data.DataSource<Row, number>({ adapter: new SlowAdapter<Row, number>({ data: rows, key: 'id' }, 400) });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Save on toggle" x-model={() => s.saveOnToggle} />
        <CheckBox label="Apply to selected" x-model={() => s.applyToSelected} />
        <CheckBox label="Three states" x-model={() => s.threeState} />
        <CheckBox label="Batch" x-model={() => s.batch} />
      </Stack>
      <DataGrid
        style="block-size: 24rem"
        dataSource={source}
        columns={[
          { field: 'id', title: 'ID', type: 'number', width: 70 },
          { field: 'customer', title: 'Customer', width: 180 },
          { field: 'city', title: 'City', width: 120 },
          { field: 'paid', title: 'Paid', type: 'boolean', width: 110 },
          { field: 'urgent', title: 'Urgent', type: 'boolean', width: 120 },
          { field: 'amount', title: 'Amount', type: 'number', width: 110 },
        ]}
        label="Orders"
        locale="en"
        saveMode={() => (s.batch ? 'batch' : 'wait')}
        settings={{
          booleanDisplay: 'check',
          toggleable: true,
          saveOnToggle: () => s.saveOnToggle,
          applyToSelected: () => s.applyToSelected,
          threeState: () => s.threeState,
          selection: 'multiple',
        }}
        onCellToggled={(e) => log(`${e.field} → ${e.value === null ? 'indeterminate' : e.value} on ${e.rows.length} row(s)`)}
        onRowUpdated={(e) => log(`Order ${e.key} saved: ${Object.keys(e.changes).join(', ')}`)}
      />
      <output class="dg-check-log">{() => s.log.join(' · ')}</output>
    </>
  );
}
```

`RowActions.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, CheckBox, DataGrid, Stack, type GridAction } from '@motifx-community/ui';
import type { Order } from './order';
import { columns, makeOrders } from './orders';

const PLACES = ['start', 'end'] as const;
const WIDTHS = ['auto', 100, 140, 260] as const;

/** Buttons per row from a function of the row and its state; the rest go into "more". */
export default function RowActions() {
  const s = reactive({ orders: makeOrders(30), at: 'end' as 'start' | 'end', sticky: true, width: 260 as (typeof WIDTHS)[number], note: '' });
  let grid: DataGrid<Order> | null = null;

  const approve: GridAction<Order> = {
    id: 'approve',
    text: 'Approve',
    tone: 'accent',
    visible: (row) => row.status === 'Draft',
    onclick: (row) => {
      row.status = 'Approved';
      // The grid reads the row as it is: draw it again, its buttons with it.
      grid?.repaintRows([row.id]);
      s.note = `Order ${row.id} approved`;
    },
  };
  const print: GridAction<Order> = { id: 'print', text: 'Print', onclick: (row) => (s.note = `Order ${row.id} sent to the printer`) };
  const mail: GridAction<Order> = { id: 'mail', text: 'Mail the customer', disabled: (row) => !row.paid, onclick: (row) => (s.note = `Mail to ${row.customer}`) };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Actions column">
        {PLACES.map((at) => (
          <Button key={at} text={at} size="sm" variant={() => (s.at === at ? 'solid' : 'ghost')} aria-pressed={() => s.at === at} onclick={() => (s.at = at)} />
        ))}
        <CheckBox label="Pinned" x-model={() => s.sticky} />
        {WIDTHS.map((w) => (
          <Button key={`w${w}`} text={w === 'auto' ? w : `${w}px`} size="sm" variant={() => (s.width === w ? 'solid' : 'ghost')} aria-pressed={() => s.width === w} onclick={() => (s.width = w)} />
        ))}
      </Stack>
      <DataGrid
        class="dg-actions"
        style="block-size: 30rem"
        rows={() => s.orders}
        rowKey="id"
        columns={columns}
        label="Orders with actions"
        locale="en"
        saveMode="batch"
        actions={(_row: Order, state) => (state.isRemoved ? ['restore'] : [approve, 'edit', 'remove', print, mail])}
        settings={{ editable: true, actionsPosition: () => s.at, actionsSticky: () => s.sticky, actionsWidth: () => s.width }}
        ref={(g: DataGrid<Order>) => (grid = g)}
      />
      <output class="dg-action-note">{() => s.note}</output>
    </>
  );
}
```

`BarActions.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, CheckBox, DataGrid, Stack, type GridAction, type GridActionLocation } from '@motifx-community/ui';
import type { Order } from './order';
import { columns, makeOrders } from './orders';

const LOCATIONS: GridActionLocation[] = ['row', 'toolbar', 'bottom'];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The actions of the selected rows in the toolbar or the bottom bar; several rows share the ones they all have. */
export default function BarActions() {
  const s = reactive({ orders: makeOrders(40), location: 'toolbar' as GridActionLocation, menu: false, note: '' });
  let grid: DataGrid<Order> | null = null;
  // The grid reads the rows as they are, so after a change in place it redraws them and re-reads their actions.
  const changed = (rows: readonly Order[]) => {
    grid?.repaintRows(rows.map((row) => row.id));
    grid?.refreshActions();
  };

  const approve: GridAction<Order> = {
    id: 'approve',
    text: 'Approve',
    tone: 'accent',
    visible: (row) => row.status === 'Draft',
    // Once for every selected row: one request to the server.
    onclickMany: async (rows) => {
      await wait(300);
      for (const row of rows) row.status = 'Approved';
      changed(rows);
      s.note = `${rows.length} orders approved`;
    },
    onclick: (row) => {
      row.status = 'Approved';
      changed([row]);
      s.note = `Order ${row.id} approved`;
    },
  };
  // Row by row: the grid shows the progress and a Stop button.
  const print: GridAction<Order> = {
    id: 'print',
    text: 'Print',
    onclick: async (row) => {
      await wait(400);
      s.note = `Order ${row.id} printed`;
    },
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Where the actions show">
        {LOCATIONS.map((at) => (
          <Button key={at} text={at} size="sm" variant={() => (s.location === at ? 'solid' : 'ghost')} aria-pressed={() => s.location === at} onclick={() => (s.location = at)} />
        ))}
        <CheckBox label="Menu only" x-model={() => s.menu} />
      </Stack>
      <DataGrid
        class="dg-bar-actions"
        style="block-size: 28rem"
        rows={() => s.orders}
        rowKey="id"
        columns={columns}
        label="Orders to approve"
        locale="en"
        saveMode="batch"
        actions={(_row: Order, state) => (state.isRemoved ? ['restore'] : [approve, print, 'remove'])}
        settings={{ selection: 'multiple', actionsLocation: () => s.location, actionsDisplay: () => (s.menu ? 'menu' : 'auto') }}
        onActionRan={(e) => {
          if (e.canceled) s.note = `${e.action.id}: stopped after ${e.done} rows`;
        }}
        ref={(g: DataGrid<Order>) => (grid = g)}
      />
      <output class="dg-bar-note">{() => s.note}</output>
    </>
  );
}
```
