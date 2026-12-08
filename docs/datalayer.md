# Data layer

> Data layer · @motifx-community/data 0.1.0-beta.4

The data package, `@motifx-community/data`, loads and saves the rows of an application through one contract, whether they are held in memory or served by a REST endpoint, an OData service or a SOAP service. It filters, sorts, groups, summarizes and pivots rows on the backend where the backend supports it, and in memory where it does not.

## Installation

```tsx
npm i @motifx/core @motifx-community/data
```

The package exports three namespace objects: `data` for adapters, data sources, change tracking, filters and pivots; `expression` for the expression language; and `jsonSchema` for schema validation. Because they are ES module namespaces, a bundler still removes the members an application does not use, and types are referenced through them as well, as in `data.LoadOptions`.

```tsx
import { data } from '@motifx-community/data';

const orders = new data.ArrayAdapter<Order, number>({ data: rows, key: 'id' });
```

Without a bundler, the UMD build adds the same three objects to the global `motif` object of `@motifx/core`: `motif.data`, `motif.expression` and `motif.jsonSchema`.

```tsx
<script src="https://unpkg.com/@motifx/core/dist/index.umd.min.js"></script>
<script src="https://unpkg.com/@motifx-community/data/dist/index.umd.js"></script>
<script>
  const orders = new motif.data.ODataAdapter({ url: 'https://host/odata/Orders', key: 'OrderID' });
</script>
```

## Quick start

An adapter is created with the address of its backend and the key of its rows. `load` takes a query and resolves to a `LoadResult` that holds the rows and, when `count` is set, the total number of matching rows. `insert` resolves to the saved row, including the key the backend assigned.

```tsx
import { data } from '@motifx-community/data';

const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  headers: () => ({ Authorization: `Bearer ${session.token}` }),
  timeoutMs: 15_000,
  retry: { retries: 2 },
});

const page = await orders.load({
  filter: data.and(data.where('city', '=', 'Ankara'), data.where('amount', '>=', 100)),
  sort: [{ field: 'customer', dir: 'asc' }],
  skip: 0,
  take: 20,
  count: true,
});

const saved = await orders.insert({ customer: 'Elif Demir', amount: 5 });
await orders.update(saved.id, { amount: 6 });
await orders.remove(saved.id);
```

A component rarely calls the adapter itself. It reads a `DataSource`, which loads through the adapter, keeps the query and the loaded rows, and reports every change; see [DataSource](datalayer-source.md).

## Parts of the data layer

| Member | Purpose |
| --- | --- |
| `ArrayAdapter  RestAdapter  ODataAdapter  SoapAdapter` | Adapters. Each one loads and saves the rows of one kind of backend through the same contract. |
| `DataSource` | The rows a component shows: the query, the loaded rows, pages or blocks, groups, summaries and the loading status. See [DataSource](datalayer-source.md). |
| `ChangeTracker` | Unsaved edits, new rows and deletions over a data source, validated and saved row by row or in a batch. See [Tracking and saving changes](datalayer-changes.md). |
| `where  and  or  not` | Filters as plain data. Every adapter translates them for its backend or applies them in memory. See [Filtering, sorting and grouping](datalayer-queries.md). |
| `loadPivot` | Pivots, loaded whole or in parts, computed by the backend or in memory. See [Pivots and loading in parts](datalayer-pivot.md). |
| `expression` | An expression language for conditions, computed values and text templates, checked against a schema. See [Expression language](expressions.md). |
| `jsonSchema` | Validation and default values from a JSON Schema; forms built from a schema use it. See [FormLayout: From a schema](formlayout-schema.md). |

## Choosing an adapter

Every adapter provides the same operations: `load`, `count`, `byKey`, `insert`, `update`, `remove`, `save` for several changes with one outcome per change, and `push` for changes made elsewhere. Code written against one adapter therefore works against another, and a data source accepts any of them.

| Adapter | Backend | Details |
| --- | --- | --- |
| `ArrayAdapter` | Rows in memory: an array the application holds, or a function that returns one. | [Rows in memory](#memory) |
| `RestAdapter` | An HTTP endpoint with a JSON protocol. Every request and answer can be changed. | [REST](datalayer-rest.md) |
| `ODataAdapter` | An OData v4 service: queries, aggregation with `$apply`, entity tags and `$batch`. | [OData](datalayer-odata.md) |
| `SoapAdapter` | A SOAP 1.1 or 1.2 service, such as a WCF service, called through named operations. | [SOAP and WCF](datalayer-soap.md) |
| `DataAdapter  HttpAdapter` | The base classes for an adapter of your own, for any other backend. | [Custom adapters](datalayer-api.md#custom) |

## Rows in memory

`ArrayAdapter` serves rows the application already holds, with the same API as the adapters of remote backends. It keeps the row objects as they are: `insert(row)` adds that object to the array and resolves to the same object, and loads, `byKey`, `update`, `push` and the events return the same objects. Rows may be plain objects or reactive objects; the adapter stores them as it receives them.

A new row without a key receives one from `createKey`, which is written onto the object; without `createKey`, inserting such a row fails with `MJD304`. `adapter.rows` returns the current array. `setData(rows)`, or an assignment to `adapter.data`, replaces it with an array or with a function that is read on every operation; every data source over the adapter then loads the new rows from the first row.

```tsx
/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];

/** `n` orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 7) % CITIES.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: ((i * 7919) % 50_000) / 100,
  }));
}
```

The example above holds 1,000 orders in an `ArrayAdapter`. The data source searches the customer and city fields, and the grid shows its rows. An order added through the adapter appears in the grid at once, because changes saved through an adapter reach every data source over it. The list under the grid shows the adapter's events as they occur.

## Where the work runs

An adapter describes what its backend does itself with `Capabilities`: filtering, sorting, paging, counting, field selection, grouping, summaries, pivots, inserts, updates and removals. A backend runs the parts of a query its capabilities include; the adapter runs the rest in memory over the rows the backend returns. The option `capabilities` turns off what a particular endpoint does not support:

```tsx
// The endpoint returns every row: filtering, sorting and paging run in memory.
const cities = new data.RestAdapter<City, string>({
  url: '/api/cities',
  key: 'code',
  capabilities: { filter: false, sort: false, paging: false },
});
```

In memory, text is compared without regard to case, using the case rules of the adapter's `locale`; with `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`. The option `fields` declares the type of a field (`string`, `number`, `boolean`, `date`, `datetime` or `guid`), which decides how its values are compared and how adapters such as OData write them in a request. [Filtering, sorting and grouping](datalayer-queries.md) describes the per-field options `sortValue`, `compare` and `filterValue`, and [the API reference](datalayer-api.md#capabilities) lists every capability.

## Events

`onLoading`, `onInserting`, `onUpdating` and `onRemoving` occur before the backend is called; a listener can change what is sent, or cancel the operation by setting `cancel` to `true`. `onLoaded`, `onInserted`, `onUpdated`, `onRemoved`, `onChanged` and `onError` occur after it. They are `@motifx/core` events: subscribing returns an `IDisposable`, which a component registers so that the subscription ends with the component.

```tsx
class OrderList extends Component<HTMLDivElement> {
  onConfig() {
    this.motif.register(orders.onChanged(({ changes }) => this.apply(changes)));
  }
}
```

## Errors

Every operation that fails rejects with a `DataError`, a `MotifError` whose message reads `[motifjs-data] MJD202: Must be positive`. Its `code` is stable, `kind` is the category to react to, `plainMessage` is the message without the prefix, and `fields` holds the messages of a validation error by field. The loads of a data source do not reject: a failed load sets its `status` to `'error'` and its `error` to the `DataError`, and `retry()` loads again.

| Codes | Concern |
| --- | --- |
| `MJD101–MJD109` | The request: the backend cannot be reached, it does not answer in time, it answers with an HTTP error status or with content that cannot be read, the request is cancelled, or the resilience policy holds it back. |
| `MJD201–MJD205` | The answer of the backend: a server error, a validation error with messages by field, a key that exists already, a row that does not exist, or a row changed elsewhere since it was read. |
| `MJD301–MJD305` | The use of the adapter: an operation the adapter cannot perform, invalid options, a missing `key` setting, a new row without a key, or a change saved without the row as it was read. |

[The API reference](datalayer-api.md#errors) lists every code with its kind.

## Components that take a data source

The components of `@motifx-community/ui` that show rows accept a `DataSource` as `dataSource` and read it through its public API. A `FilterBuilder` produces the data layer's filter format, ready for a data source or an adapter.

| Component | Use of the source |
| --- | --- |
| `DataGrid` | Pages, scrolls, sorts, filters, groups and edits the rows of the source. See [DataGrid](datagrid.md). |
| `PivotGrid` | Loads a pivot of the source, whole or in parts as it scrolls. See [PivotGrid](pivotgrid.md). |
| `ListBox  TagBox` | Show and select items of the source; long lists load as they scroll. See [ListBox](listbox.md) and [TagBox](tagbox.md). |
| `DropDown  ComboBox  Lookup` | Select a value from the source; the selected row is found by its key even when it is on no loaded page. See [Lookup](lookup.md). |
| `Chart  Scheduler` | Draw the rows of the source as series, or as appointments. See [Chart](chart.md) and [Scheduler](scheduler.md). |

## Feedback

Loading issues…

## Example files

`Overview.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack, TextBox, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 80 },
  { field: 'customer', title: 'Customer', width: 160, flex: 1 },
  { field: 'city', title: 'City', width: 120 },
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 130 },
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },
];

/** Orders in memory behind an adapter, a data source that searches them for a grid, and the adapter's events. */
export default function Overview() {
  const s = reactive({ total: 0, events: [] as { id: number; text: string }[] });
  let seq = 0;
  const log = (text: string) => {
    s.events.unshift({ id: ++seq, text });
    if (s.events.length > 5) s.events.pop();
  };

  const orders = new data.ArrayAdapter<Order, number>({
    data: makeOrders(1000),
    key: 'id',
    createKey: (_values, rows) => rows.length + 1,
  });
  orders.onLoading(({ options }) => log(`onLoading: filter ${JSON.stringify(options.filter ?? null)}`));
  orders.onLoaded(({ result }) => log(`onLoaded: ${result.rows.length} rows`));
  orders.onInserted(({ key }) => log(`onInserted: order ${key}`));

  const source = new data.DataSource<Order, number>({
    adapter: orders,
    loadMode: 'all',
    sort: [{ field: 'id', dir: 'desc' }],
    searchFields: ['customer', 'city'],
  });
  source.onChanged(() => (s.total = source.total ?? source.rows.length));

  const add = () => orders.insert({ customer: 'New customer', city: 'Ankara', orderedOn: '2026-11-26', amount: 0 });

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <TextBox label="Search" placeholder="Customer or city" updateOn="input" onValueChanged={(e) => source.search(String(e.value ?? ''))} />
        <Button text="Add an order" variant="outline" onclick={add} />
        <output>{() => `${s.total.toLocaleString('en')} orders`}</output>
      </Stack>
      <DataGrid style="block-size: 22rem" dataSource={source} columns={columns} label="Orders in memory" locale="en" />
      <ol aria-label="Adapter events" aria-live="polite">
        {s.events.map((e) => (
          <li key={e.id}>{e.text}</li>
        ))}
      </ol>
    </>
  );
}
```

`orders.ts`

```tsx
/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];

/** `n` orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 7) % CITIES.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: ((i * 7919) % 50_000) / 100,
  }));
}
```
