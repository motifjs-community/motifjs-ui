# Data layer: Filtering, sorting and grouping

> Data layer · @motifx-community/data 0.1.0-beta.3

Every adapter takes the same query, `LoadOptions` (a filter, a sort order, a page, the fields to select, grouping levels and summaries), and answers it with a `LoadResult`. This page describes each part of the query, the filter format the whole kit shares, and the memory engine that runs a query over rows in the browser.

## Filters as data

A filter is plain data: a condition `{ field, op, value }`, or `and`, `or` and `not` of other filters. Because it is data, it can be kept in state, stored and sent, and every adapter translates it for its backend (the REST adapter sends it as JSON, the OData adapter writes `$filter`) or applies it in memory where the backend cannot filter. The builders under `data` produce the same objects:

```tsx
import { data } from '@motifx-community/data';

const filter = data.and(
  data.where('city', '=', 'Ankara'),
  data.or(data.where('amount', '>=', 100), data.where('product', '=', 'Desk')),
  data.not(data.where('customer', 'startswith', 'test')),
);

// The same filter as data:
// { and: [
//   { field: 'city', op: '=', value: 'Ankara' },
//   { or: [{ field: 'amount', op: '>=', value: 100 }, { field: 'product', op: '=', value: 'Desk' }] },
//   { not: { field: 'customer', op: 'startswith', value: 'test' } },
// ] }
```

[FilterBuilder](filterbuilder.md) is the kit's component that builds these filters, as a user edits conditions. The [expression language](expressions.md) is a different thing: it computes values and rules from text, while a filter is a data structure every backend can run.

### Operators

Text compares without case in the adapter's locale unless the condition sets `caseSensitive`; [How values compare](#comparison) gives the rules.

| Operator | Meaning |
| --- | --- |
| `=` | Equal. With an empty value it matches the rows whose field is blank, as `isblank` does. |
| `<>` | Not equal. With an empty value it matches the rows whose field is not blank, as `isnotblank` does. |
| `<  <=  >  >=` | Order, by the field's type: numbers, dates by day or moment, text in the locale's collation. A blank row value never matches, and with an empty condition value nothing matches. |
| `contains` | The value stands somewhere in the field's text. An empty value filters nothing out, like an empty filter box. |
| `notcontains` | The value stands nowhere in the field's text. An empty value filters nothing out. |
| `startswith` | The field's text starts with the value. |
| `endswith` | The field's text ends with the value. |
| `between` | The field is inside `[from, to]`, both ends included; a `null` end leaves that side open. |
| `in` | The field equals one of the values of an array; an empty value among them matches blank rows. |
| `notin` | The field equals none of the values of an array. |
| `isblank` | The field is blank (see below); the condition takes no value. |
| `isnotblank` | The field is not blank; the condition takes no value. |

### Fields that hold several values

A field may hold an array of values, such as the tags of an article. A condition matches the row when one of the values matches; with a negative operator (`<>`, `notin`, `notcontains`), when none of them does.

### Blank values

`isblank` matches `null`, `undefined`, `NaN` and text of only spaces. A field that holds an array is blank when no value in it is other than blank; an empty array is blank too. `=` with an empty value asks the same question, and `<>` with an empty value matches the rest, so a condition whose editor was left empty behaves as a blank test. The text operators with an empty value filter nothing out instead, like an empty filter box.

### Conditions through an interval

A condition with an `interval` compares the value the interval reads, as [a pivot level](datalayer-pivot.md) groups it: a part of a date (`'year'`, `'quarter'`, `'month'`, `'day'`, `'dayOfWeek'` or `'date'`, the calendar day), or ranges of numbers of a given width, each named by its start. A value the interval cannot read is blank. The OData adapter writes date intervals with its date functions.

```tsx
// Orders of 2026, whatever the day:
data.where('orderedOn', '=', 2026, { interval: 'year' });
// Amounts of 100 up to but not including 150 (ranges of 50, named by their start):
data.where('amount', '=', 100, { interval: 50 });
```

### Filters a backend cannot write

`adapter.canFilter(filter)` indicates whether the backend applies a filter. The base adapter answers `true` for every filter; the OData adapter answers `false` for one its query language cannot write, such as a condition on the day of the week, which OData has no function for. Such a filter is left to the caller, who loads the rows without it and filters them in memory with `createRowFilter`.

### Helpers

| Function | Returns | Description |
| --- | --- | --- |
| `data.where(field, op, value?, options?)` | `FilterCondition` | One condition. `options` compares text with case (`{ caseSensitive: true }`, or `true` alone) or compares the field through an `interval`. |
| `data.and(...filters)  data.or(...filters)` | `FilterExpression \| null` | Joins filters. Arguments that are `null` or `undefined` are left out, a single remaining argument is returned as it is, and nothing left gives `null`, so optional conditions join without checks. |
| `data.not(filter)` | `FilterExpression` | The rows the filter does not match. |
| `data.none()` | `FilterExpression` | A filter no row passes (an `or` of nothing): a search that matched no field. |
| `data.isCondition(filter)` | `boolean` | Whether a filter expression is a single condition; a type guard for code that walks an expression. |
| `data.isFilterExpression(value)` | `boolean` | Whether a value is a filter expression: a condition with a known operator, or `and`, `or`, `not` of them. |
| `data.fieldsInFilter(filter)` | `Set<string>` | The names of the fields the filter reads. |
| `data.validateFilter(value)` | `void` | Throws a `TypeError` that names the place and the problem when the value is not a filter expression. Adapters validate the filter of every load and reject a wrong one with `MJD302`. |
| `data.createRowFilter(filter, context?)` | `(row) => boolean` | A function that tests a row against the filter, for filtering in memory. A field without a declared type takes the type of the condition's value. |

## How values compare

The memory engine compares two values by the field's type: numbers as numbers, `date` fields by calendar day, `datetime` fields by moment, `guid` ids without case, booleans with `false` before `true`, and everything else as text. The type comes from the adapter's `fields` option; a field without a declared type takes the type of the value it meets: the condition's value when filtering, the first value that is not empty when sorting or grouping.

Text compares in the adapter's `locale`, without case unless the condition sets `caseSensitive`; with `locale: 'tr'`, `'izmir'` matches `'İzmir'`. Digits inside text compare as numbers, so `'order 2'` sorts before `'order 10'`. A `date` field also reads a `'2026-03-01'` text as that calendar day, the way a date editor writes it.

Three adapter options change what memory reads and compares for a particular field. Each is called once per field and returns a function for the fields it covers, `undefined` for the rest:

| Option | Description |
| --- | --- |
| `fields` | The declared type of each field: `'string'`, `'number'`, `'boolean'`, `'date'` (a calendar day, compared by day), `'datetime'` (a moment) or `'guid'` (an id, compared without case). |
| `locale` | The locale text is compared in, in memory: its case rules and its collation. With `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`. |
| `filterValue` | Filtering in memory reads the field with this function instead (a computed value); `undefined` for the field's own value. |
| `sortValue` | Sorting in memory reads the field with this function instead (a computed value); `undefined` for the field's own value. |
| `compare` | Sorting in memory compares the field's values with this function instead of the type rules; empty values still go last. |

```tsx
const RANK: Record<string, number> = { ordered: 0, shipped: 1, delivered: 2 };

const orders = new data.ArrayAdapter<Order, number>({
  data: rows,
  key: 'id',
  locale: 'tr',
  fields: { orderedOn: 'date', amount: 'number' },
  // Filtering and sorting read the full name, a value the rows do not hold:
  filterValue: (field) => (field === 'customer' ? (row) => `${row.firstName} ${row.lastName}` : undefined),
  sortValue: (field) => (field === 'customer' ? (row) => `${row.lastName} ${row.firstName}` : undefined),
  // The status sorts by rank, not by its text:
  compare: (field) => (field === 'status' ? (a, b) => RANK[a as string] - RANK[b as string] : undefined),
});
```

These options reach only the work done in memory. A backend that filters or sorts itself never sees them, so a field a backend cannot compute is paired with `capabilities` that move its work into memory; see [Where the work runs](#engine).

## Sorting

`sort` is a list of `{ field, dir }` items, applied in order: rows equal in the first item are ordered by the second. `dir` is `'asc'` or `'desc'`. The sort is stable, so rows equal in every item keep the order the backend returned them in, and a dotted `field` reads a nested value (`'customer.name'`).

Empty values (`null`, `undefined`, `''`, `NaN`) go last, whatever the direction. Other values compare as [the field's type says](#comparison), and `sortValue` and `compare` change what a field sorts by. `data.sortRows(rows, sort, context)` sorts an array with the same rules, without the rest of a query.

## Paging, counting and selecting fields

`skip` and `take` cut the page out of the matching rows, after filtering and sorting. Both are numbers of 0 or more, fractions floored; anything else fails the load with `MJD302`. With `count: true` the result also carries `total`, the number of matching rows without the paging; it is the number a pager shows. When the query groups, `skip` and `take` count top-level groups instead, and `count` also fills `groupCount`; see [Groups](#groups).

`select` names the fields the rows of the result hold; a dotted path reaches a nested field and is written back at the same place. Without `select`, the `ArrayAdapter` returns the row objects themselves; with it, every row of the result is a new object of the selected fields alone. `data.pickFields(row, fields)` picks the same way from one row.

`expand` names related data to include with each row. The concept is OData's `$expand` ([OData](datalayer-odata.md)); the REST adapter's default query passes the list on as `expand`, and a backend without the concept ignores it. `params` go to the backend as they are, for values of your own, and `signal` cancels the load: a cancelled load rejects with `MJD105`.

## Build a query

The playground below runs a query over 240 invented orders in an `ArrayAdapter`, every 19th without a city. The editors build one or two conditions, a sort and a page; under them stand the load as code, the filter as the data it stands for, and the rows and `total` the load resolves to. The blank tests, empty values and the `amount` ranges of the sections above can all be tried here.

```tsx
/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string | null;
  product: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];
const PRODUCTS = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];

/** `n` orders, the same ones every time; every 19th has no city, so blank values can be tried. */
export function makeOrders(n = 240): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: i % 19 === 0 ? null : CITIES[(i * 7) % CITIES.length],
    product: PRODUCTS[Math.floor(i / 6) % PRODUCTS.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: 40 + ((i * 7919) % 90_000) / 100,
  }));
}
```

## Groups

`group` names grouping levels: rows with the same value of `field` form a group, and groups are ordered by that value (`dir`, `'asc'` by default). The result's `groups` holds one `RowGroup` per group of the first level: its `field`, its `key`, its `count` of rows with all levels below included, and either its rows in `items` (on the last level) or the groups of the next level in `groups`. The result's `rows` holds the same rows flat, in group order, and the query's `sort` orders them inside the groups.

Values group the way filters compare them: text without case in the locale, declared `date` fields by day. The key keeps the value as the first row of the group holds it. Empty values form one group whose key is `null`, ordered last whatever the direction.

With `group`, `skip` and `take` page by top-level groups, each page carrying whole groups with their rows, and `count` fills `groupCount` with the number of top-level groups, next to `total` with the number of rows. `groupsOnly: true` answers with the groups, their counts and their `groupSummary` alone and leaves `rows` empty, for a view that opens closed groups on demand.

## Summaries

`summary` computes values over every matching row, not only the page; `groupSummary` computes its items for every group, at every level. An item is `{ type, field }`, and the values come back in item order: the query's in the result's `summary`, a group's in its own `summary`.

| Type | Meaning |
| --- | --- |
| `count` | The number of rows. It reads no field, so the item needs none. |
| `countDistinct` | The number of different values that are not empty, compared the way filters compare them: text without case in the locale, `date` fields by day. Over no values it is 0. |
| `sum  avg` | Read numbers; a value that does not read as a number is left out. Over no values, `sum` is 0 and `avg` is `null`. |
| `min  max` | Follow the field's order: numbers, dates by day or moment, text in the locale's collation. Over no values they are `null`. |

`skipEmpty` leaves empty values (`null`, `undefined`, `''`, `NaN`) out of an item; its default is `true`. With `false`, `sum` and `avg` count them as 0, which changes the denominator of `avg`; `min` and `max` have no order for them and leave them out either way. The option works in memory only: a backend computes summaries its own way.

In memory, a summary reads its field through the evaluate context's `summaryValue` when the caller provides one, for computed values. `data.summarize(rows, items, context)` computes the same summary values over an array, and `data.SummaryRule` carries one item's rule: `start()` returns an accumulator fed one row at a time, for computing the same summaries over rows a view already holds.

The example groups the orders by city, and inside each city by product, with the `sum` of the amounts as the group summary, three top-level groups a page. The list mirrors the shape of `groups`: one line per group with its `field`, `key`, `count` and `summary`, the levels nested. The orders without a city form the group whose key is `null`, on the last page. Under the groups stand the query's own `summary` values, computed over all 240 orders on every page.

```tsx
/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string | null;
  product: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];
const PRODUCTS = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];

/** `n` orders, the same ones every time; every 19th has no city, so blank values can be tried. */
export function makeOrders(n = 240): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: i % 19 === 0 ? null : CITIES[(i * 7) % CITIES.length],
    product: PRODUCTS[Math.floor(i / 6) % PRODUCTS.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: 40 + ((i * 7919) % 90_000) / 100,
  }));
}
```

## Where the work runs

A backend runs the parts of a query its capabilities include, and the adapter runs the rest in memory over the rows the backend returns; [the overview](datalayer.md#capabilities) introduces the split and [the API reference](datalayer-api.md#capabilities) lists every capability. The split keeps results exact: filtering, sorting, grouping or summarizing in memory needs every matching row, so paging and counting move into memory with them; grouping and summaries stay together; and a field selection is applied after the memory work, so it never drops a field the work reads.

The same engine is callable directly: `data.queryArray(rows, options, context)` runs a whole `LoadOptions` over an array and returns a `LoadResult`; it is what the `ArrayAdapter` answers with. Without `select`, the rows of the result are the array's own objects. The context is optional; `adapter.evaluateContext` gives an adapter's own, built from its options.

```tsx
const result = data.queryArray(
  orders,
  {
    filter: data.where('city', '=', 'Ankara'),
    group: [{ field: 'product' }],
    groupSummary: [{ type: 'sum', field: 'amount' }],
    count: true,
  },
  { locale: 'tr', fields: { orderedOn: 'date' } },
);
```

## API reference

### LoadOptions

| Option | Type | Description |
| --- | --- | --- |
| `filter` | `FilterExpression \| null` | The rows the query matches. See [Filters as data](#filters). |
| `sort` | `SortItem[]` | The order of the rows: `{ field, dir }` items, applied in order. See [Sorting](#sorting). |
| `skip` | `number` | Rows left out before the page, 0 or more (fractions are floored); with `group`, top-level groups. |
| `take` | `number` | Rows the page holds; with `group`, top-level groups. |
| `count` | `boolean` | Also returns the number of matching rows in `total` and, with `group`, of top-level groups in `groupCount`. |
| `select` | `string[]` | The fields the rows of the result hold; a dotted path reaches a nested field. See [Selecting fields](#paging). |
| `expand` | `string[]` | Related data to include, OData's `$expand` ([OData](datalayer-odata.md)); a backend without the concept ignores it. |
| `group` | `GroupItem[]` | Grouping levels; the result holds `groups`, and `rows` in group order. See [Groups](#groups). |
| `groupsOnly` | `boolean` | With `group`: only the groups with their keys, counts and `groupSummary`, no rows; `rows` is empty. |
| `groupSummary` | `SummaryItem[]` | Summary values of each group, at every level. |
| `summary` | `SummaryItem[]` | Summary values of all matching rows, not only the page. See [Summaries](#summaries). |
| `params` | `Record<string, unknown>` | Passed to the backend as they are. |
| `signal` | `AbortSignal` | Cancels the load; a cancelled load rejects with `MJD105`. |

### LoadResult

| Member | Type | Description |
| --- | --- | --- |
| `rows` | `T[]` | The rows of the page; with `group`, every row of the page's groups, in group order; empty with `groupsOnly`. |
| `total` | `number` | With `count`: the number of matching rows, paging aside. |
| `groups` | `RowGroup<T>[]` | With `group`: the top-level groups of the page. |
| `groupCount` | `number` | With `group` and `count`: the number of top-level groups. |
| `summary` | `unknown[]` | With `summary`: its values, in the order of the items. |

### Filter types

| Member | Description |
| --- | --- |
| `FilterExpression` | A `FilterCondition`, or `{ and: FilterExpression[] }`, `{ or: FilterExpression[] }`, `{ not: FilterExpression }`. Plain data, so a filter can be kept, sent and translated into each backend's query language. |
| `FilterCondition.field` | The field the condition reads; a dotted path reaches a nested value. |
| `FilterCondition.op` | A `FilterOperator`: one of the [operators](#filters) above. |
| `FilterCondition.value` | The value compared: `[from, to]` for `between`, an array for `in` and `notin`, none for `isblank` and `isnotblank`. |
| `FilterCondition.caseSensitive` | Compares text exactly. The default compares without case, in the locale. |
| `FilterCondition.interval` | Compares the field through an interval, as a pivot level groups it. See [Conditions through an interval](#filters). |

### Sort, group and summary items

| Type | Meaning |
| --- | --- |
| `SortItem` | `{ field, dir }`: one sort level; `dir` is `'asc'` or `'desc'`. A dotted `field` reads a nested value. |
| `GroupItem` | `{ field, dir? }`: one grouping level; rows with the same value of `field` form a group, ordered by that value. `dir` defaults to `'asc'`. |
| `SummaryItem` | `{ type, field?, skipEmpty? }`: one summary value. See [Summaries](#summaries). |

### RowGroup

| Member | Description |
| --- | --- |
| `field` | The field of the grouping level. |
| `key` | The value of `field` in the group, as the first row of the group holds it; `null` for empty values. |
| `count` | The rows in the group, all levels below included. |
| `items` | The rows of the group, on the last grouping level; left out above it and with `groupsOnly`. |
| `groups` | The groups of the level below, above the last level. |
| `summary` | The values of `groupSummary`, in order. |

### EvaluateContext

The context the memory engine reads rows with; `createRowFilter`, `sortRows`, `queryArray` and `summarize` all take one. An adapter builds its own from its options (`adapter.evaluateContext`). `groupValue`, `groupCompare` and `summaryValue` have no adapter option: callers of the engine, such as the kit's components, pass them for computed values of their own.

| Member | Description |
| --- | --- |
| `fields` | The declared field types, as the adapter option of the same name. |
| `locale` | The locale text is compared in. |
| `filterValue` | Filtering reads the field with this function instead (a computed value). |
| `sortValue` | Sorting reads the field with this function instead (a computed value). |
| `compare` | Sorting compares the field's values with this function instead of the type rules; empty values still go last. |
| `groupValue` | Grouping reads the field with this function instead (a value of its own to group by), also to order the groups. |
| `groupCompare` | The groups of a field are ordered with this function instead (of their values); empty values still go last. |
| `summaryValue` | Summaries read the field with this function instead (a computed value). |

## Feedback

Loading issues…

## Example files

`Playground.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { DataGrid, DropDown, Pagination, Stack, TextBox, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

const FIELDS = ['customer', 'city', 'product', 'orderedOn', 'amount'];
const OPS = ['=', '<>', '<', '<=', '>', '>=', 'contains', 'notcontains', 'startswith', 'endswith', 'isblank', 'isnotblank'];
const PAGE = 8;

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 70, sortable: false },
  { field: 'customer', title: 'Customer', width: 150, flex: 1, sortable: false },
  { field: 'city', title: 'City', width: 110, sortable: false },
  { field: 'product', title: 'Product', width: 110, sortable: false },
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 120, sortable: false },
  { field: 'amount', title: 'Amount', type: 'number', width: 100, sortable: false },
];

/** One or two conditions, a sort and a page, run over 240 orders in an ArrayAdapter. */
export default function Playground() {
  const s = reactive({
    field: 'city', op: '=', text: 'Ankara',
    join: 'and', field2: 'amount', op2: '>=', text2: '250',
    sortField: 'amount', sortDir: 'desc' as 'asc' | 'desc',
    page: 1, total: 0, rows: [] as Order[],
  });
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });

  // The value of a condition: none for the blank tests, a number for the amount field, otherwise the text.
  const valueOf = (field: string, op: string, text: string): unknown =>
    op === 'isblank' || op === 'isnotblank' ? undefined : field === 'amount' ? (text.trim() === '' ? null : Number(text)) : text;
  const condition = (field: string, op: string, text: string) => data.where(field, op as data.FilterOperator, valueOf(field, op, text));
  const filterOf = (): data.FilterExpression => {
    const first = condition(s.field, s.op, s.text);
    if (s.join === 'none') return first;
    const second = condition(s.field2, s.op2, s.text2);
    return (s.join === 'and' ? data.and(first, second) : data.or(first, second))!;
  };

  const lit = (v: unknown) => (typeof v === 'string' ? `'${v}'` : String(v));
  const whereCode = (field: string, op: string, text: string) => {
    const v = valueOf(field, op, text);
    return v === undefined ? `data.where('${field}', '${op}')` : `data.where('${field}', '${op}', ${lit(v)})`;
  };
  const codeText = () => {
    const first = whereCode(s.field, s.op, s.text);
    const filter = s.join === 'none' ? first : `data.${s.join}(\n    ${first},\n    ${whereCode(s.field2, s.op2, s.text2)},\n  )`;
    return `await orders.load({\n  filter: ${filter},\n  sort: [{ field: '${s.sortField}', dir: '${s.sortDir}' }],\n  skip: ${(s.page - 1) * PAGE}, take: ${PAGE}, count: true,\n});`;
  };

  let last = 0;
  const run = async () => {
    const mine = ++last;
    const options: data.LoadOptions = {
      filter: filterOf(),
      sort: [{ field: s.sortField, dir: s.sortDir }],
      skip: (s.page - 1) * PAGE,
      take: PAGE,
      count: true,
    };
    const result = await orders.load(options);
    if (mine !== last) return;
    s.rows = result.rows;
    s.total = result.total ?? 0;
    if (!result.rows.length && s.page > 1) s.page = 1;
  };

  return (
    <div class="dlq-playground" onConfig={(c) => c.bindings.watch(() => void run())}>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Field" items={FIELDS} x-model={() => s.field} />
        <DropDown label="Operator" items={OPS} x-model={() => s.op} />
        <TextBox label="Value" updateOn="input" x-model={() => s.text} enabled={() => s.op !== 'isblank' && s.op !== 'isnotblank'} />
      </Stack>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Join with" items={['none', 'and', 'or']} x-model={() => s.join} />
        <DropDown label="Field" items={FIELDS} x-model={() => s.field2} enabled={() => s.join !== 'none'} />
        <DropDown label="Operator" items={OPS} x-model={() => s.op2} enabled={() => s.join !== 'none'} />
        <TextBox label="Value" updateOn="input" x-model={() => s.text2} enabled={() => s.join !== 'none' && s.op2 !== 'isblank' && s.op2 !== 'isnotblank'} />
      </Stack>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Sort by" items={FIELDS} x-model={() => s.sortField} />
        <DropDown label="Direction" items={['asc', 'desc']} x-model={() => s.sortDir} />
        <output class="dlq-total">{() => `${s.total} matching orders`}</output>
      </Stack>
      <pre class="dlq-code">{() => codeText()}</pre>
      <pre class="dlq-json">{() => JSON.stringify(filterOf(), null, 2)}</pre>
      <DataGrid class="dlq-grid" style="block-size: 19rem" rows={() => s.rows} rowKey="id" columns={columns} label="The page the load returns" locale="en" />
      <Pagination label="Pages of matching orders" total={() => s.total} pageSize={PAGE} x-model={() => s.page} />
    </div>
  );
}
```

`orders.ts`

```tsx
/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string | null;
  product: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];
const PRODUCTS = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];

/** `n` orders, the same ones every time; every 19th has no city, so blank values can be tried. */
export function makeOrders(n = 240): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: i % 19 === 0 ? null : CITIES[(i * 7) % CITIES.length],
    product: PRODUCTS[Math.floor(i / 6) % PRODUCTS.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: 40 + ((i * 7919) % 90_000) / 100,
  }));
}
```

`Groups.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, Pagination, Stack } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

interface Line {
  key: string;
  depth: number;
  text: string;
}

const GROUPS_A_PAGE = 3;

/** The orders grouped by city, and inside each city by product, with group summaries and the query's own summary. */
export default function Groups() {
  const s = reactive({ second: true, page: 1, lines: [] as Line[], groupCount: 0, rowCount: 0, summary: '' });
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });

  // One line per group, nested levels indented: the shape of `groups` as text.
  const lines = (groups: data.RowGroup<Order>[], depth: number, at: string): Line[] =>
    groups.flatMap((g) => {
      const key = `${at}/${String(g.key)}`;
      const sum = (g.summary?.[0] as number) ?? 0;
      const line = { key, depth, text: `${g.field}: ${JSON.stringify(g.key)} · count ${g.count} · summary [${sum.toFixed(2)}]` };
      return [line, ...(g.groups ? lines(g.groups, depth + 1, key) : [])];
    });

  let last = 0;
  const run = async () => {
    const mine = ++last;
    const result = await orders.load({
      group: s.second ? [{ field: 'city' }, { field: 'product' }] : [{ field: 'city' }],
      groupSummary: [{ type: 'sum', field: 'amount' }],
      summary: [{ type: 'count' }, { type: 'sum', field: 'amount' }, { type: 'avg', field: 'amount' }],
      skip: (s.page - 1) * GROUPS_A_PAGE,
      take: GROUPS_A_PAGE,
      count: true,
    });
    if (mine !== last) return;
    s.lines = lines(result.groups ?? [], 0, '');
    s.groupCount = result.groupCount ?? 0;
    s.rowCount = result.rows.length;
    const [count, sum, avg] = result.summary as number[];
    s.summary = `summary: [${count}, ${sum.toFixed(2)}, ${avg.toFixed(2)}] (count, sum and avg of the amounts of all 240 orders)`;
  };

  return (
    <div class="dlq-groups" onConfig={(c) => c.bindings.watch(() => void run())}>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Group by product inside each city" x-model={() => s.second} />
        <output class="dlq-groups-rows">{() => `rows holds the ${s.rowCount} rows of these groups, in group order`}</output>
      </Stack>
      <ul class="dlq-groups-list" aria-label="The groups of the result">
        {s.lines.map((l) => (
          <li key={l.key} style={`padding-inline-start: ${l.depth * 1.5}rem`}>
            {l.text}
          </li>
        ))}
      </ul>
      <output class="dlq-groups-summary">{() => s.summary}</output>
      <Pagination label="Top-level groups" total={() => s.groupCount} pageSize={GROUPS_A_PAGE} x-model={() => s.page} />
    </div>
  );
}
```
