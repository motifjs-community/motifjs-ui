# Data layer: Pivots and loading in parts

> Data layer · @motifx-community/data 0.1.0-beta.4

This page describes how a pivot is loaded through a data adapter, whole or [in parts](#parts) as a view scrolls, and what a server answers for each protocol. The [PivotGrid](pivotgrid.md) component issues these loads by itself ([remote data](pivotgrid-remote.md)); this page is for code that loads pivots directly, and for the backend that answers it.

## Loading a pivot

`loadPivot` on any adapter resolves to the members of both axes and the measures of their crossings. `rows` and `columns` list the levels of the axes, `measures` the values computed for every crossing and every total, and `filter` keeps rows out before anything is grouped ([filters as data](datalayer-queries.md)). On a [`DataSource`](datalayer-source.md), `loadPivot` runs over the current query: the source's filter and search are joined with the pivot's own filter, and the source's `params` and `expand` apply unless the pivot gives its own. The rows the source holds stay as they are.

```tsx
const p = await source.loadPivot({
  filter: data.where('amount', '>', 100),
  rows: [{ field: 'region' }, { field: 'city' }],
  columns: [{ field: 'date', interval: 'year' }],
  measures: [{ type: 'sum', field: 'amount' }, { type: 'count' }],
  expandedRows: [['Aegean']],
});
```

`expandedRows` and `expandedColumns` name the members whose children are computed, each by its path: the keys from the top level down. `true`, the default, computes every level whole. A member is shown only when every member above it is expanded and shown, and the top members always are; a path whose own parents are not listed therefore reaches nothing.

## Reading the result

`p.rows` and `p.columns` are the roots of the axes. A root stands for every row, so its values are the grand totals, and its `children` are the top members. A member carries its `key` (the value of its level, `null` for empty values), its `path` from the top level down, its `count` of rows and, when it is expanded, its `children`, ordered by the level's `dir` with the empty member last. `p.values(row, column)` returns the measures where a row member and a column member cross, in the order of `measures`, or `undefined` when no row falls in both. Totals are computed from their rows, not from the values below them: the average of a total is the average of all its rows.

```tsx
/** A sale of the first example: a region, a city, a day and an amount. */
export interface Sale {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const PLACES = [
  { region: 'Marmara', cities: ['İstanbul', 'Bursa', 'Kocaeli'] },
  { region: 'Aegean', cities: ['İzmir', 'Denizli', 'Muğla'] },
  { region: 'Mediterranean', cities: ['Antalya', 'Mersin', 'Adana'] },
] as const;

/** `n` sales over three regions and the years 2024 to 2026, the same ones every time. */
export function makeSales(n = 405): Sale[] {
  return Array.from({ length: n }, (_, i) => {
    const place = PLACES[i % PLACES.length];
    const year = 2024 + (Math.floor(i / 9) % 3);
    const month = String(((i * 5) % 12) + 1).padStart(2, '0');
    const day = String(((i * 11) % 28) + 1).padStart(2, '0');
    return {
      id: i + 1,
      region: place.region,
      city: place.cities[Math.floor(i / 3) % place.cities.length],
      date: `${year}-${month}-${day}`,
      amount: ((i * 7919) % 90_000) / 100,
    };
  });
}
```

The sales are rows in an [`ArrayAdapter`](datalayer.md), so the pivot is grouped in memory. Open adds a region's path to `expandedRows` and loads again, which computes that region's cities. Every number in the table is one `p.values(row, column)` read: the Total column reads against `p.columns` itself, and the first line against `p.rows`.

## Levels, intervals and order

A level groups the rows that share a value of its `field`; a dotted path reads nested values (`'customer.country'`). Values are told apart the way [grouping](datalayer-queries.md) tells them apart: text without case in the adapter's locale, declared `date` fields by day; a member's key is the value of the first row that has it. The same field may stand on several levels with different intervals, a year above a month.

`interval` groups a field's values further. Date parts are read in local time: `'year'` (2024), `'quarter'` (1–4), `'month'` (1–12), `'day'` (the day of the month, 1–31), `'dayOfWeek'` (0 Sunday to 6 Saturday) and `'date'` (the calendar day, a `Date` at local midnight). A number groups numbers in ranges of that width, each member keyed by the start of its range: with `100` the keys are 0, 100, 200, and a value on a boundary belongs to the range it starts. `dir` orders a level's members by their keys, ascending by default; empty values form one member, which comes last either way. `value` reads the level's value with a function instead of `field`: such a level is computed in memory only.

## Measures

A measure is a summary computed for every crossing and total: `type` is `'count'`, `'countDistinct'`, `'sum'`, `'min'`, `'max'` or `'avg'` over `field`, as [summaries](datalayer-queries.md) compute them. `skipEmpty` (default `true`) leaves empty values (`null`, `undefined`, `''`, `NaN`) out; with `false`, `sum` and `avg` count them as 0, in memory only: a backend computes its own way. A measure may read its value with a function (`value`), and `{ type: 'custom', start, add, result }` is a summary of your own: each crossing starts a state with `start`, takes its rows in through `add` and ends with `result`. Both run in memory only: a pivot that uses them loads the rows and groups them in memory even where the backend computes pivots.

```tsx
// The median of amount: a custom measure, computed in memory.
const median: data.PivotCustomMeasure<Sale, number[]> = {
  type: 'custom',
  field: 'amount',
  start: () => [],
  add: (list, value) => (typeof value === 'number' ? [...list, value] : list),
  result: (list) => {
    const sorted = [...list].sort((a, b) => a - b);
    return sorted.length ? sorted[(sorted.length - 1) >> 1] : null;
  },
};
const p = await source.loadPivot({ rows: [{ field: 'region' }], measures: [median] });
```

## Keeping members

`keep` keeps rows by their members, whether the field stands on an axis or not. Each entry reads `field` through `intervals`, the way the axes' levels read theirs, and `paths` names members from the first interval down: with `intervals: ['year', 'quarter']`, `[2024]` is a year and `[2024, 2]` its second quarter. `type` is `'include'` (the default) or `'exclude'`, `null` in a path stands for empty values, and keys are told apart the way members are. An entry's `filter` counts the rows it passes among the members named: they are kept with `'include'` and left out with `'exclude'`, so one entry carries members and conditions together, the way a pivot header filter offers both. Every entry of `keep` applies.

```tsx
keep: [
  { field: 'date', intervals: ['year', 'quarter'], paths: [[2024, 1], [2024, 2]] },
  { field: 'region', paths: [['Marmara'], [null]], type: 'exclude' },
  { field: 'date', intervals: ['year'], paths: [[2024]], filter: data.where('amount', '>', 1000) },
]
```

## Where the pivot is computed

A backend that computes pivots is asked for the groups of the pivot; `capabilities.pivot` says whether it does. The [`ODataAdapter`](datalayer-odata.md) computes pivots with its `aggregation` option, the [`RestAdapter`](datalayer-rest.md) with a `pivot` endpoint, the [`SoapAdapter`](datalayer-soap.md) with a `pivot` operation; an [`ArrayAdapter`](datalayer.md) always groups in memory. Where the pivot needs memory (a level, measure or `keep` entry with `value`, a custom measure, and for OData an interval the service cannot compute), the rows that `filter` passes are loaded with `load` and grouped in memory; `queryPivot` is that grouping, and `adapter.computesPivot(options)` tells which way a pivot goes. The memory engine computes over the rows loaded exactly what a backend is asked for, so the result reads the same either way.

## Loading in parts

A view that shows a large pivot does not read the whole result: it reads the members and values it shows, as it scrolls. Four calls carry that, on every adapter and on a `DataSource`, where they run over the current query as `loadPivot` does. A backend with `capabilities.pivotWindow` computes them: OData with `aggregation`, REST with `pivot` unless it says `window: false`, SOAP with a `pivot` operation likewise. Otherwise, and where a part needs memory, the rows are loaded and grouped in memory, as for `loadPivot`. [PivotGrid](pivotgrid-remote.md) issues these calls by itself.

`loadPivotMembers` returns members of one level of an axis. Each slice asks for a part of one parent's children: from `skip` on, `take` of them, with the number of all of them (`total`); every parent stands on the same level. The members come in the order `loadPivot` gives them (the level's `dir`, empty values last), or ordered by a measure with `sortBySummary`: the measure's place in `measures`, read at the other axis's total or in one member of the other axis named by `levels` and `path`; members without a value go last, and members of the same value keep the order of their values. Each member carries its `key`, `path`, `count` and `values`, the measures at the other axis's total. `childCounts` adds each member's `childCount` on the next level; `descendants` counts the members below each member, so many levels down. `find` names members of the level by their paths, and `found` gives each one's place among its parent's children, -1 for one with no rows: where a view places a member shown open that the parts it loaded do not hold.

```tsx
// The 101st to 200th cities of the Aegean by their amount, largest last; and how many there are.
const m = await source.loadPivotMembers({
  levels: [{ field: 'region' }, { field: 'city' }],
  slices: [{ parent: ['Aegean'], skip: 100, take: 100 }],
  measures: [{ type: 'sum', field: 'amount' }],
  sortBySummary: { measure: 0 },
});
m.slices[0].total;   // every city of the Aegean
m.slices[0].members; // [{ key, path, count, values }], values at the other axis's total
```

With `nonEmpty`, members whose measures are all empty are left out of `members`, `total`, `childCount` and `found` (-1 for a member left out). `data.allEmpty(values)` is the test: there is a value and every one is empty. A `count`, `countDistinct` or `sum` always has a value (0 for no rows), so with one of them, or without measures, no member is left out; the empty member (key `null`) is left out only as any other is, by its measures.

`loadPivotCounts` returns the number of children of members: `paths` names each member by its keys from the top, `[]` counts the top level's members, and the result's `childCount(path)` gives each number, 0 for a member with no rows. Its `measures` are read only with `nonEmpty`: the children counted are then those `loadPivotMembers` would keep.

`loadPivotBlocks` counts what stands below the children of `parents`, a block of `size` children at a time (one block per parent without `size`): per block, `depth + 1` numbers, the block's children first, then the members on each level below them, the children taken in the order `loadPivotMembers` gives them and without those `nonEmpty` leaves out. A view that opens a level by default places every line this way without reading every member; `descendants` of `loadPivotMembers` gives the same numbers for the members of a part.

`loadPivotCells` returns the measures where row members and column members cross: every path of `rowPaths` with every path of `columnPaths`, each member at its own depth, `[]` for a total. The result's `values(rowPath, columnPath)` gives the measures in order, `undefined` where no row falls in both, and `count(rowPath, columnPath)` the number of rows in both. `running` asks for running totals: each a measure added up over a member's siblings on one axis, from the first sibling up to the member itself, the siblings in the order `loadPivotMembers` gives them (`orders` names an order by a measure per level; `null` keeps a level's own order). The result's `running(rowPath, columnPath)` gives one value per running total, `null` where none of the siblings has a value. A backend that answers without running totals has them added up by the adapter, which reads each parent's children and their values first.

`capabilities.pivotBlocks` says whether the backend answers `loadPivotBlocks` and the `descendants` of `loadPivotMembers`: OData with `aggregation`, REST and SOAP where their `pivot` says `blocks: true`. Without it those two are worked out in memory over the loaded rows, and a view such as the PivotGrid reads the members of a level open by default whole instead of asking for blocks.

## REST: the pivot endpoint

`pivot: { url }` on a [`RestAdapter`](datalayer-rest.md) names one endpoint that computes pivots. `loadPivot` sends it a `POST` (`method` changes that) whose JSON body `defaultPivotBody` writes; an operation's `params` go in the query string. The body always carries every field, a missing option written as its default:

```tsx
{
  "filter": { "field": "amount", "op": ">", "value": 100 },
  "keep": [{ "field": "date", "intervals": ["year"], "paths": [[2024]], "type": "include" }],
  "rows": [{ "field": "region" }, { "field": "city" }],
  "columns": [{ "field": "date", "interval": "year" }],
  "measures": [{ "type": "sum", "field": "amount" }, { "type": "count" }],
  "expandedRows": [["Aegean"]],
  "expandedColumns": true
}
```

The endpoint answers with the groups: a JSON array, or an object whose `groups` holds it. A group is one crossing: the keys of the row member and of the column member from the top level down, the number of rows in the crossing, and the measures in order. The answer holds the groups of every pair of depths: for every row depth from 0 (the total of the axis) to the number of row levels, and every column depth likewise, the rows grouped by the levels down to those depths. From depth 2 a group is sent only under a member that is expanded and shown itself; with the body above, the cities of the Aegean alone. The members of an axis are read from the groups where the other axis is at its total, so those groups decide which members exist; a group under a member they do not name is ignored. Keys and values arrive as JSON and are read by the level and the declared `fields`: date parts and ranges as numbers, `'date'` intervals and declared dates as dates, declared numbers as numbers; `count` and `sum` as numbers, `avg` as a number or `null`.

```tsx
[
  { "rows": [], "columns": [], "count": 180, "values": [95400.0, 180] },
  { "rows": [], "columns": [2024], "count": 90, "values": [46100.0, 90] },
  { "rows": ["Aegean"], "columns": [], "count": 60, "values": [31200.0, 60] },
  { "rows": ["Aegean"], "columns": [2024], "count": 30, "values": [15400.0, 30] },
  { "rows": ["Aegean", "İzmir"], "columns": [], "count": 21, "values": [9800.0, 21] },
  { "rows": ["Aegean", "İzmir"], "columns": [2024], "count": 11, "values": [5200.0, 11] }
]
```

The same endpoint answers the parts a view loads as it scrolls, the body marked with `kind`: `'members'`, `'counts'`, `'cells'` or `'blocks'`. `defaultPivotPartBody` writes them, with the levels, measures and `keep` written as in the whole-pivot body; `writePart` and `readPart` replace the writing and the reading. `window: false` declares an endpoint that answers whole pivots only: a view then loads the pivot whole. `blocks: true` declares that the endpoint answers `kind: 'blocks'` and the `descendants` of a members body (`capabilities.pivotBlocks`).

### The members body

```tsx
{
  "kind": "members",
  "filter": null,
  "keep": [],
  "levels": [{ "field": "region" }, { "field": "city" }],
  "slices": [{ "parent": ["Aegean"], "skip": 100, "take": 100 }],
  "measures": [{ "type": "sum", "field": "amount" }],
  "sortBySummary": { "measure": 0, "levels": [], "path": [] },
  "childCounts": false,
  "find": [],
  "nonEmpty": false
}
```

`take` is left out when every child from `skip` on is wanted; `sortBySummary` is `null` for the levels' own order, and its `path` names a member of the other axis by its `levels`; `descendants`, a number of levels, is added where it is asked for. The answer gives one slice per slice asked, in order:

```tsx
{ "slices": [{ "total": 143, "members": [{ "key": "City 102", "count": 7, "values": [1053.0] }] }] }
```

A member carries `childCount` when `childCounts` was asked, and `descendants`, a number per level asked, when `descendants` was. The answer carries `found`, one place per member of `find` (-1 for one with no rows), whenever `find` was not empty. A slice without `total` counts the members sent as all of them. With `nonEmpty: true` the members whose measures are all empty are left out of the whole answer: `members`, `total`, `childCount` and `found` alike.

### The counts body

```tsx
{
  "kind": "counts",
  "filter": null,
  "keep": [],
  "levels": [{ "field": "region" }, { "field": "city" }],
  "paths": [[], ["Aegean"]],
  "measures": [],
  "nonEmpty": false
}
```

It is answered with the number of children of each member, on the level below it; a path the answer does not hold counts as 0:

```tsx
{ "counts": [{ "path": [], "count": 6 }, { "path": ["Aegean"], "count": 30 }] }
```

### The cells body

```tsx
{
  "kind": "cells",
  "filter": null,
  "keep": [],
  "rows": [{ "field": "region" }, { "field": "city" }],
  "columns": [{ "field": "date", "interval": "year" }],
  "measures": [{ "type": "sum", "field": "amount" }],
  "rowPaths": [["Aegean"], ["Aegean", "City 012"]],
  "columnPaths": [[], [2024]],
  "running": [{ "measure": 0, "axis": "rows", "orders": [null, null] }]
}
```

It is answered as a whole pivot is, with the groups of every row path and column path asked. `running` is sent only where running totals are asked for; the groups of such a body may each carry a `running` array (one value per running total, `null` for none), and the crossings no row falls in may then come too, with `count` 0, for their running totals alone. An answer without running totals is also read: the adapter then adds them up itself, with further members and cells requests.

### The blocks body

```tsx
{
  "kind": "blocks",
  "filter": null,
  "keep": [],
  "levels": [{ "field": "region" }, { "field": "city" }, { "field": "date", "interval": "year" }],
  "parents": [["Aegean"]],
  "size": 100,
  "depth": 1,
  "measures": [],
  "sortBySummary": null,
  "nonEmpty": false
}
```

`size` is `null` for one block per parent. It is answered with one entry per parent, in order; each block is `depth + 1` numbers, the block's children first, then the members on each level below them, and a missing `total` counts the blocks' first numbers:

```tsx
{ "blocks": [{ "total": 143, "counts": [[100, 211], [43, 90]] }] }
```

| Option | Default | Description |
| --- | --- | --- |
| `url` | — | The endpoint that computes pivots. |
| `method` | `'POST'` | The method of every pivot request. |
| `write` | `defaultPivotBody` | Writes the body of a whole pivot from its options. |
| `read` | `defaultReadPivot` | Reads the groups of the answer: the body when it is an array, or its `groups`. |
| `window` | `true` | `false` declares an endpoint that answers whole pivots only: a view then loads the pivot whole. |
| `blocks` | `false` | The endpoint answers `kind: 'blocks'` and the `descendants` of a members body (`capabilities.pivotBlocks`). |
| `writePart` | `defaultPivotPartBody` | Writes the body of a part from its kind and options. |
| `readPart` | `defaultReadPivotPart` | Reads a part's answer: for `'cells'` as `read` reads a pivot, the rest as they are. |

```tsx
import { data } from '@motifx-community/data';

/** A sale the endpoint holds. */
export interface SaleRow {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia'];
const CITIES = Array.from({ length: 180 }, (_, c) => `City ${String(c + 1).padStart(3, '0')}`);
const DAYS = Array.from({ length: 730 }, (_, d) => {
  const day = new Date(2024, 0, 1 + d);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
});

/** The rows the endpoint holds: 6,000 sales of 180 cities in 6 regions over two years. */
export const salesRows: SaleRow[] = Array.from({ length: 6000 }, (_, i) => {
  const city = (i * 31) % CITIES.length;
  return { id: i + 1, region: REGIONS[city % REGIONS.length], city: CITIES[city], date: DAYS[(i * 13) % DAYS.length], amount: ((i * 7919) % 90_000) / 100 };
});

// How the engine reads the rows: the locale of texts, and that `date` holds dates (they arrive in JSON as text).
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

/** The endpoint: each body the adapter sends, answered with the memory engine over the rows, as a server would answer it. */
export function answerPivot(body: Record<string, unknown>): unknown {
  switch (body.kind) {
    case 'members':
      return data.pivotMembers(salesRows, body as unknown as data.PivotMembersOptions<SaleRow>, ctx);
    case 'counts': {
      const o = body as unknown as data.PivotCountsOptions<SaleRow>;
      const counts = data.pivotCounts(salesRows, o, ctx);
      return { counts: o.paths.map((path) => ({ path, count: counts.childCount(path) })) };
    }
    case 'cells':
      return data.pivotCellGroups(salesRows, body as unknown as data.PivotCellsOptions<SaleRow>, ctx);
    case 'blocks':
      return data.pivotBlocks(salesRows, body as unknown as data.PivotBlocksOptions<SaleRow>, ctx);
    default:
      // No `kind`: the body of a whole pivot.
      return data.pivotGroups(salesRows, body as unknown as data.PivotLoadOptions<SaleRow>, ctx);
  }
}
```

The endpoint above runs in the page: the adapter's `fetch` hands each body to the data layer's memory engine over 6,000 sales and answers the JSON a server would. The log under the pivot names each body's `kind` as the view scrolls and members open. The [PivotGrid remote page](pivotgrid-remote.md) shows a larger endpoint of the same shape, a million rows on a server in a worker.

## OData: what the adapter sends

The [`ODataAdapter`](datalayer-odata.md) computes pivots on any service that takes `$apply` (the `aggregation` option). There is no pivot body to implement: the adapter writes standard OData Data Aggregation requests, so a service that supports `$apply` answers pivots without code of its own. For a whole pivot it sends one `$apply` per pair of depths of the axes: the pivot's filter and `keep` become `filter(…)` steps, the members whose children a depth holds become a filter too, and the levels down to the depths are grouped with the count and the measures:

```tsx
$apply=filter(amount gt 100)
  /compute(year(date) as _c0)
  /filter(region eq 'Aegean')
  /groupby((region,city,_c0),aggregate($count as _n,amount with sum as _m0))
```

A level with an `interval` is computed into the request with `compute` and grouped under its alias, as above; that needs `aggregation: { compute: true }`, a service that takes `compute` (`year()`, `month()`, `day()`, `date()`, `floor()` for number ranges), and the service's clock reads the dates. Without it a pivot with an interval is grouped in memory, and one with `'dayOfWeek'` always is: OData has no function for it. `keep` needs no `compute`: it becomes a filter over the same functions, `filter(year(date) eq 2024)`, a quarter written as `(month(date) add 2) div 3`.

`loadPivotMembers` lists a parent's children with the same steps and pages them on the service with `$orderby`, `$skip`, `$top` and `$count=true`. A service orders empty values its own way, so the empty member never reaches `$orderby`: it is read apart (`filter(city eq null)/aggregate(…)`) and takes its place among the members in the adapter. Ordered by a measure, the members come in groups the measure's value tells apart (for a sum: above, at and below zero; for another measure: with and without a value), each group counted first and paged after. With `nonEmpty`, every read filters the members on their measures after it aggregates them:

```tsx
$apply=filter(region eq 'Aegean')/filter(city ne null)
  /groupby((region,city),aggregate($count as _n,amount with avg as _m0))/filter(_m0 ne null)
```

`sortBySummary` with a `path` orders by a measure in one member of the other axis. By default every member of the parent is read and ordered in the adapter. With `aggregation: { conditional: true }`, a service that takes `case` in `compute` (OData 4.01), that order is counted and paged on the service like the others: the measure is fed only that member's rows through a computed `case` value, and members without a row in that member go last whatever the direction:

```tsx
$apply=filter(region eq 'Aegean')
  /compute(case(year(date) eq 2025:amount) as _v,case(year(date) eq 2025:1) as _h)
  /filter(city ne null)
  /groupby((region,city),aggregate($count as _n,amount with sum as _m0,_v with sum as _s,_h with sum as _t))
```

No standard `$apply` sums a block of groups, so `loadPivotBlocks` is read as counts per child, keys and counts alone, two reads per parent and level (the empty child apart), and the blocks are summed in the adapter:

```tsx
$apply=filter(region eq 'Aegean')/filter(city ne null)
  /compute(year(date) as _r2)
  /groupby((region,city,_r2))/groupby((region,city),aggregate($count as _c))
```

A pivot takes several reads. `aggregation: { batch: true }` sends them in one `$batch` request; `aggregation: { pageSize: 5000 }` asks for a read of many groups in an order in pages of that many rows, the first page telling how many there are. Without `pageSize`, the pages a service cuts an answer into (`@odata.nextLink`) are followed.

| Option | Default | Description |
| --- | --- | --- |
| `compute` | `false` | The service takes `compute`: levels with an interval are computed there (`year()`, `month()`, `day()`, `date()`, `floor()`), by the service's clock. `'dayOfWeek'` has no OData function and is grouped in memory either way. |
| `conditional` | `false` | The service takes `case` in `compute` (OData 4.01): an order by a measure in a member of the other axis is counted and paged there. |
| `pageSize` | none | The rows one answer to `$apply` may hold: a read of many groups in an order is asked for in pages of it, with `$skip` and `$top`. Without it the pages the service cuts an answer into are followed. |
| `batch` | `false` | Sends a pivot's reads in one `$batch` request, to the `batch` option's `url` when it names one. |

## SOAP: the pivot operation

On a [`SoapAdapter`](datalayer-soap.md), one service operation computes pivots, whole and in parts, with the same bodies and answers as a REST pivot endpoint. By default the operation is called with two parameters, `kind` and `body`: `kind` is `'whole'`, `'members'`, `'counts'`, `'cells'` or `'blocks'`, and `body` is the JSON text of the body a REST endpoint gets for it. The operation returns the JSON text of the REST answer; JSON travels as plain text because XML carries no types. A WCF contract implements it as one operation that takes two strings and returns one.

```tsx
const orders = new data.SoapAdapter<Order, number>({
  url: 'https://example.com/OrderService.svc',
  contract: 'IOrderService',
  key: 'id',
  fields: { date: 'date', amount: 'number' },
  operations: {
    load: { name: 'GetOrders' },
    pivot: { name: 'Pivot', blocks: true },
  },
});
```

| Option | Default | Description |
| --- | --- | --- |
| `name` | — | The operation's name. |
| `action` | the namespace, the contract and the name | The SOAP action sent with the call. |
| `args` | `{ kind, body }` | The arguments by parameter name, in the operation's parameter order; `body` is the JSON text of the REST body. |
| `read` | the result parsed as JSON | Reads the result as the REST defaults read an answer. |
| `window` | `true` | `false` for an operation that answers whole pivots only: a view then loads the pivot whole. |
| `blocks` | `false` | The operation answers `kind: 'blocks'` and members' `descendants` (`capabilities.pivotBlocks`). |

## A server that holds the rows

A server that keeps its rows in a JavaScript process answers every body with the data layer's own engine. Five functions compute the answers over an array of rows, each taking the body as its options and an `EvaluateContext` that gives the locale and the declared field types; declare the types, because JSON carries dates as text. `data.pivotGroups(rows, body, ctx)` gives the groups of a whole pivot; `data.pivotMembers(rows, body, ctx)` the answer of a members body; `data.pivotCounts(rows, body, ctx)` the numbers of a counts body, read with `childCount(path)`; `data.pivotCellGroups(rows, body, ctx)` the groups of a cells body, running totals included; `data.pivotBlocks(rows, body, ctx)` the answer of a blocks body.

```tsx
import { data } from '@motifx-community/data';

const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

// Answers the JSON body of POST /orders/pivot over the rows the server holds.
function answerPivot(rows: Order[], body: any): unknown {
  switch (body.kind) {
    case 'members':
      return data.pivotMembers(rows, body, ctx);
    case 'counts': {
      const counts = data.pivotCounts(rows, body, ctx);
      return { counts: body.paths.map((path: unknown[]) => ({ path, count: counts.childCount(path) })) };
    }
    case 'cells':
      return data.pivotCellGroups(rows, body, ctx);
    case 'blocks':
      return data.pivotBlocks(rows, body, ctx);
    default:
      return data.pivotGroups(rows, body, ctx); // no kind: a whole pivot
  }
}
```

The second example on this page serves exactly this handler through the adapter's `fetch`. A server need not compute over every row either: the worker of the [PivotGrid remote page](pivotgrid-remote.md) feeds the same functions only the rows an index finds under the parents asked for, as a database would.

## API reference

Every option object below also takes the shared load options:

| Option | Default | Description |
| --- | --- | --- |
| `filter` | none | A [filter](datalayer-queries.md) the rows must pass before anything is grouped; `null` stands for none. |
| `keep` | none | Keeps rows by their members ([Keeping members](#keep)); every entry applies. |
| `expand` | none | Related data the rows need when they are grouped in memory; [`ODataAdapter`](datalayer-odata.md) sends it as `$expand`. |
| `params` | none | Passed to the backend as they are; an HTTP adapter sends them in the query string. |
| `signal` | none | An `AbortSignal` that cancels the load. |

### PivotLoadOptions

| Option | Default | Description |
| --- | --- | --- |
| `rows` | `[]` | The levels of the row axis, the largest first. |
| `columns` | `[]` | The levels of the column axis, the largest first. |
| `measures` | `[]` | The values computed for every crossing and every total, in order. |
| `expandedRows` | `true` | The row members whose children are computed, each by its path; `true` computes every level whole. |
| `expandedColumns` | `true` | The column members likewise. |

### PivotLoadResult and PivotMember

| Field | Description |
| --- | --- |
| `rows` | The root of the row axis: the grand total, with the top row members as its `children`. |
| `columns` | The root of the column axis. |
| `values(row, column)` | The measures where a row member and a column member cross, in the order of `measures`; `undefined` when no row falls in both. |

| Field | Description |
| --- | --- |
| `key` | The value of the level (of its interval); `null` for empty values. The root of an axis has none (`undefined`). |
| `path` | The keys from the top level down to the member; empty for the root. |
| `count` | The number of rows the member holds. |
| `children` | The members of the next level, in order, when the member is expanded; the root always is. |

### PivotLevel

| Option | Default | Description |
| --- | --- | --- |
| `field` | — | The field whose values group the rows; a dotted path reads nested values (`'customer.country'`). |
| `interval` | none | Groups the values further: a date part (`'year'`, `'quarter'`, `'month'`, `'day'`, `'dayOfWeek'`, `'date'`, read in local time), or a number, the width of the ranges that group numbers. |
| `dir` | `'asc'` | Orders the level's members by their keys; empty values form one member, the last either way. |
| `value` | none | Reads the value with a function instead of `field`; such a level is grouped in memory only. |

### PivotMeasure: PivotSummary and PivotCustomMeasure

| Option | Default | Description |
| --- | --- | --- |
| `type` | — | `'count'`, `'countDistinct'`, `'sum'`, `'min'`, `'max'` or `'avg'`; `'count'` needs no field. |
| `field` | none | The field whose values are summarized. |
| `skipEmpty` | `true` | Leaves empty values (`null`, `undefined`, `''`, `NaN`) out; with `false`, `sum` and `avg` count them as 0. Applied in memory only: a backend computes its own way. |
| `value` | none | Reads the value with a function instead of `field`; computed in memory only. |

| Option | Default | Description |
| --- | --- | --- |
| `type` | — | `'custom'`. |
| `field` | none | The field whose value `add` receives; without it, and without `value`, `add` receives `undefined` and the row. |
| `value` | none | Reads the value with a function instead of `field`. |
| `start()` | — | Returns the state a crossing starts with. |
| `add(state, value, row)` | — | Takes one row into the state and returns the state to keep. |
| `result(state)` | — | Returns the measure's value from the last state. |

### PivotKeep

| Option | Default | Description |
| --- | --- | --- |
| `field` | — | The field the members are read from; it need not stand on an axis. |
| `intervals` | none | The intervals the paths run through, the largest first; without them the values are read as they are. |
| `value` | none | Reads the value with a function instead of `field`; kept in memory only. |
| `paths` | — | The members kept or left out, each a path of keys from the first interval down; `null` stands for empty values. |
| `type` | `'include'` | `'include'` keeps the rows of the members named, `'exclude'` keeps every other row. |
| `filter` | none | A row this filter passes counts as one of the members too: kept with `'include'`, left out with `'exclude'`. |

### PivotMembersOptions

| Option | Default | Description |
| --- | --- | --- |
| `levels` | — | The levels of the axis, the largest first; the members returned stand on the level below the slices' parents. |
| `slices` | — | The parts wanted, each `{ parent, skip, take }`: the children of `parent` (its keys from the top; `[]` for the top level) from `skip` on, `take` of them, all of them without `take`. Every parent stands on the same level. |
| `measures` | `[]` | Computed for each member at the other axis's total, in order. |
| `sortBySummary` | none | Orders the members by a measure instead of by their values (`PivotSummarySort`). |
| `childCounts` | `false` | Also counts each member's children on the next level (`childCount`). |
| `descendants` | none | Also counts the members below each member, on this many levels down (`descendants` of each member); it needs `capabilities.pivotBlocks`. |
| `find` | none | Members of the level whose places among their parent's children are wanted, each by its keys from the top (`found`). |
| `nonEmpty` | `false` | Leaves out the members whose measures are all empty: of `members`, `total`, `childCount` and `found` alike. |

### PivotMembersResult and PivotSliceMember

| Field | Description |
| --- | --- |
| `slices` | One per slice asked, in order: the slice's `parent`, the `total` of all the parent's children, and the `members` of the part. |
| `found` | The place of each member `find` named among its parent's children, in order; -1 for one with no rows. |

| Field | Description |
| --- | --- |
| `key` | The value of the level; `null` for empty values. |
| `path` | The keys from the top level down to the member. |
| `count` | The number of rows the member holds. |
| `values` | The measures of the member at the other axis's total, in order. |
| `childCount` | The number of the member's children on the next level, with `childCounts`. |
| `descendants` | The number of members below it on each level down, as many as `descendants` asked for; its children first. |

### PivotSummarySort

| Option | Default | Description |
| --- | --- | --- |
| `measure` | — | The measure ordered by, by its place in `measures`; the level's `dir` turns the order around. Members without a value go last either way, and members of the same value keep the order of their values. |
| `levels` | none | The levels of the other axis, the largest first, for `path`. |
| `path` | none | The member of the other axis the measure is read in, by its keys from the top; without it, at its total. |

### PivotCountsOptions and PivotCountsResult

| Option | Default | Description |
| --- | --- | --- |
| `levels` | — | The levels of the axis, the largest first. |
| `paths` | — | The members whose children are counted, each by its keys from the top; `[]` counts the top level's members. |
| `measures` | `[]` | Computed for each child at the other axis's total; read only with `nonEmpty`. |
| `nonEmpty` | `false` | Counts only the children whose measures are not all empty, the members `loadPivotMembers` would keep. |

| Field | Description |
| --- | --- |
| `childCount(path)` | The number of a member's children, the member named by its path as the request named it; 0 for one with no rows. |

### PivotBlocksOptions and PivotParentBlocks

| Option | Default | Description |
| --- | --- | --- |
| `levels` | — | The levels of the axis, the largest first; the children counted stand on the level below the parents. |
| `parents` | — | The members whose children are counted, by their keys from the top; `[]` for the top level's members. Every parent stands on the same level. |
| `size` | none | The children of a block; without it every parent's children are one block. |
| `depth` | — | The levels counted below the children: 0 counts the children alone, 1 their children too, and so on. |
| `measures` | `[]` | Computed for each member, for `sortBySummary` and `nonEmpty`. |
| `sortBySummary` | none | Orders the children as `loadPivotMembers` orders them. |
| `nonEmpty` | `false` | Counts only the members whose measures are not all empty, on every level. |

| Field | Description |
| --- | --- |
| `parent` | The parent, by its keys as the request named it. |
| `total` | The number of its children. |
| `counts` | Per block of children, in order: `depth + 1` numbers, the block's children first, then the members on each level below them. |

### PivotCellsOptions and PivotCellsResult

| Option | Default | Description |
| --- | --- | --- |
| `rows` | — | The levels of the row axis, the largest first. |
| `columns` | — | The levels of the column axis. |
| `measures` | — | The measures of every crossing, in order. |
| `rowPaths` | — | The row members, each by its keys from the top; `[]` is the total of the rows. |
| `columnPaths` | — | The column members likewise. |
| `running` | none | Running totals to return with the measures: each a measure added up over a member's siblings on an axis, from the first up to the member itself (`PivotRunningTotal`). |

| Option | Default | Description |
| --- | --- | --- |
| `measure` | — | The measure added up, by its place in `measures`. |
| `axis` | — | `'rows'` or `'columns'`: the axis whose members' siblings are added up. |
| `orders` | none | How the siblings on each level of the axis are ordered by a measure, as `loadPivotMembers` orders them; `null` keeps a level's own order. |

| Field | Description |
| --- | --- |
| `values(rowPath, columnPath)` | The measures where the members cross, in order; `undefined` when no row falls in both. |
| `count(rowPath, columnPath)` | The number of rows in both. |
| `running(rowPath, columnPath)` | The running totals asked for, one per entry of `running`, `null` where none of the siblings has a value; the method itself is there only when running totals were asked for. |

### PivotGroup

| Field | Description |
| --- | --- |
| `rows` | The keys of the row member, from the top level down; empty for the total of the axis. |
| `columns` | The keys of the column member likewise. |
| `count` | The number of rows in the crossing. |
| `values` | The measures of the crossing, in order. |
| `running` | For a cells body with `running`: the running totals of the crossing, one per running total, `null` for none. |

## Feedback

Loading issues…

## Example files

`LoadPivot.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

interface Cell {
  id: string;
  text: string;
}

interface Line {
  id: string;
  depth: number;
  label: string;
  count: number;
  expandable: boolean;
  open: boolean;
  path: readonly unknown[];
  cells: Cell[];
}

/** `loadPivot` over sales in memory: the row members down, the years across, `values(row, column)` in the cells. */
export default function LoadPivot() {
  const s = reactive({ years: [] as { id: string; text: string }[], lines: [] as Line[] });
  const sales = new data.ArrayAdapter<Sale, number>({ data: makeSales(), key: 'id', fields: { date: 'date' } });
  let expanded: unknown[][] = [];

  const sum = (values: readonly unknown[] | undefined) =>
    values && typeof values[0] === 'number' ? values[0].toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—';

  const load = async () => {
    const p = await sales.loadPivot({
      rows: [{ field: 'region' }, { field: 'city' }],
      columns: [{ field: 'date', interval: 'year' }],
      measures: [{ type: 'sum', field: 'amount' }],
      expandedRows: expanded,
    });
    const years = p.columns.children ?? [];
    s.years = years.map((y) => ({ id: String(y.key), text: String(y.key) }));
    const lines: Line[] = [];
    const walk = (member: data.PivotMember, depth: number) => {
      const id = JSON.stringify(member.path);
      lines.push({
        id,
        depth,
        label: member.path.length ? String(member.key) : 'All regions',
        count: member.count,
        expandable: member.path.length === 1,
        open: !!member.children,
        path: member.path,
        cells: [...years, p.columns].map((column) => ({ id: `${id}:${String(column.key)}`, text: sum(p.values(member, column)) })),
      });
      for (const child of member.children ?? []) walk(child, depth + 1);
    };
    walk(p.rows, 0);
    s.lines = lines;
  };

  const toggle = (line: Line) => {
    expanded = line.open ? expanded.filter((path) => JSON.stringify(path) !== line.id) : [...expanded, [...line.path]];
    void load();
  };
  void load();

  return (
    <div class="table-scroll" tabindex="0">
      <table class="token-table">
        <thead>
          <tr>
            <th>Member</th>
            {s.years.map((y) => (
              <th key={y.id}>{y.text}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {s.lines.map((line) => (
            <tr key={line.id}>
              <th scope="row">
                <div style={`display: flex; align-items: center; gap: 0.5rem; padding-inline-start: ${line.depth * 1.25}rem`}>
                  {line.expandable && <Button text={line.open ? 'Close' : 'Open'} size="sm" variant="ghost" onclick={() => toggle(line)} />}
                  <span>{`${line.label} · ${line.count} sales`}</span>
                </div>
              </th>
              {line.cells.map((cell) => (
                <td key={cell.id}>{cell.text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

`sales.ts`

```tsx
/** A sale of the first example: a region, a city, a day and an amount. */
export interface Sale {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const PLACES = [
  { region: 'Marmara', cities: ['İstanbul', 'Bursa', 'Kocaeli'] },
  { region: 'Aegean', cities: ['İzmir', 'Denizli', 'Muğla'] },
  { region: 'Mediterranean', cities: ['Antalya', 'Mersin', 'Adana'] },
] as const;

/** `n` sales over three regions and the years 2024 to 2026, the same ones every time. */
export function makeSales(n = 405): Sale[] {
  return Array.from({ length: n }, (_, i) => {
    const place = PLACES[i % PLACES.length];
    const year = 2024 + (Math.floor(i / 9) % 3);
    const month = String(((i * 5) % 12) + 1).padStart(2, '0');
    const day = String(((i * 11) % 28) + 1).padStart(2, '0');
    return {
      id: i + 1,
      region: place.region,
      city: place.cities[Math.floor(i / 3) % place.cities.length],
      date: `${year}-${month}-${day}`,
      amount: ((i * 7919) % 90_000) / 100,
    };
  });
}
```

`Endpoint.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { answerPivot, salesRows, type SaleRow } from './sales-endpoint';

const fields: PivotGridField<SaleRow>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

// One line per request, from its body.
function describe(body: Record<string, unknown>): string {
  switch (body.kind) {
    case 'members': {
      const slices = body.slices as { parent: unknown[]; skip?: number; take?: number }[];
      return `members: ${slices.length} slice(s), parents on level ${(slices[0]?.parent ?? []).length}${body.descendants ? `, descendants ${body.descendants}` : ''}`;
    }
    case 'counts':
      return `counts: ${(body.paths as unknown[]).length} path(s)`;
    case 'cells':
      return `cells: ${(body.rowPaths as unknown[]).length} row × ${(body.columnPaths as unknown[]).length} column paths`;
    case 'blocks':
      return `blocks: ${(body.parents as unknown[]).length} parent(s), depth ${body.depth}`;
    default:
      return 'a whole pivot';
  }
}

/** A REST pivot endpoint served in the page: `fetch` answers each body with the memory engine, and the log names its kind. */
export default function Endpoint() {
  const s = reactive({ asked: 0, requests: [] as { id: number; text: string }[] });

  const fetch = async (_url: string, init: RequestInit): Promise<Response> => {
    if (!init.body) return new Response(JSON.stringify(salesRows), { status: 200, headers: { 'content-type': 'application/json' } });
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    s.requests.unshift({ id: ++s.asked, text: describe(body) });
    if (s.requests.length > 6) s.requests.pop();
    return new Response(JSON.stringify(answerPivot(body)), { status: 200, headers: { 'content-type': 'application/json' } });
  };

  const adapter = new data.RestAdapter<SaleRow, number>({
    url: '/sales',
    key: 'id',
    fields: { date: 'date' },
    pivot: { url: '/sales/pivot', blocks: true },
    fetch,
  });
  const source = new data.DataSource<SaleRow, number>({ adapter });

  return (
    <>
      <PivotGrid style="block-size: 24rem" dataSource={source} fields={fields} label="Sales from a pivot endpoint served in the page" />
      <p class="dl-pivot-asked" aria-live="polite">
        {() => `The endpoint answered ${s.asked} request(s), the newest first:`}
      </p>
      <ol class="dl-pivot-log" aria-label="Pivot requests">
        {s.requests.map((r) => (
          <li key={r.id}>{r.text}</li>
        ))}
      </ol>
    </>
  );
}
```

`sales-endpoint.ts`

```tsx
import { data } from '@motifx-community/data';

/** A sale the endpoint holds. */
export interface SaleRow {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia'];
const CITIES = Array.from({ length: 180 }, (_, c) => `City ${String(c + 1).padStart(3, '0')}`);
const DAYS = Array.from({ length: 730 }, (_, d) => {
  const day = new Date(2024, 0, 1 + d);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
});

/** The rows the endpoint holds: 6,000 sales of 180 cities in 6 regions over two years. */
export const salesRows: SaleRow[] = Array.from({ length: 6000 }, (_, i) => {
  const city = (i * 31) % CITIES.length;
  return { id: i + 1, region: REGIONS[city % REGIONS.length], city: CITIES[city], date: DAYS[(i * 13) % DAYS.length], amount: ((i * 7919) % 90_000) / 100 };
});

// How the engine reads the rows: the locale of texts, and that `date` holds dates (they arrive in JSON as text).
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

/** The endpoint: each body the adapter sends, answered with the memory engine over the rows, as a server would answer it. */
export function answerPivot(body: Record<string, unknown>): unknown {
  switch (body.kind) {
    case 'members':
      return data.pivotMembers(salesRows, body as unknown as data.PivotMembersOptions<SaleRow>, ctx);
    case 'counts': {
      const o = body as unknown as data.PivotCountsOptions<SaleRow>;
      const counts = data.pivotCounts(salesRows, o, ctx);
      return { counts: o.paths.map((path) => ({ path, count: counts.childCount(path) })) };
    }
    case 'cells':
      return data.pivotCellGroups(salesRows, body as unknown as data.PivotCellsOptions<SaleRow>, ctx);
    case 'blocks':
      return data.pivotBlocks(salesRows, body as unknown as data.PivotBlocksOptions<SaleRow>, ctx);
    default:
      // No `kind`: the body of a whole pivot.
      return data.pivotGroups(salesRows, body as unknown as data.PivotLoadOptions<SaleRow>, ctx);
  }
}
```
