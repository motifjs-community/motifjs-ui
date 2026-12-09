# Data layer: DataSource

> Data layer · @motifx-community/data 0.1.0-beta.5

A `DataSource` provides the rows a component shows, loaded through any adapter of the [data layer](datalayer.md), and keeps the query that chose them: the filter, the sort order, the search, the groups and the summaries.

## The rows a component shows

A data source stands between a component and an adapter: it loads rows in one of three [load modes](#modes), holds them next to the query that chose them, applies the changes the adapter reports to them ([Finding rows](#keys)), and reports every change of its own through `onChanged`. The kit's data-bound components, [`DataGrid`](datagrid.md), [`ListBox`](listbox.md), `ComboBox`, `DropDown`, [`Lookup`](lookup.md), `TagBox`, `Chart`, `Scheduler` and [`PivotGrid`](pivotgrid.md), take one as `dataSource` and drive it themselves; a source handed over idle is loaded when it is first shown.

```tsx
import { data } from '@motifx-community/data';

const customers = new data.DataSource({
  adapter: new data.RestAdapter({ url: '/api/customers', key: 'id' }),
  loadMode: 'page',
  pageSize: 20,
  sort: [{ field: 'name', dir: 'asc' }],
  searchFields: ['name', 'city'],
});
await customers.load();
```

`load()` loads the rows of the current query; until the first load the source is `'idle'`. Editing over a source, unsaved rows, validation and save modes, is the `ChangeTracker`'s work: see [Tracking and saving changes](datalayer-changes.md).

## Load modes

`loadMode` specifies how the rows come and how they are read.

| Mode | Rows loaded | Read with |
| --- | --- | --- |
| `'all'` | Every matching row at once: a small list, rows in memory. | `rows`, `rowAt(i)`, `total` |
| `'page'` | One page of `pageSize` rows at a time. The default. | `rows` holds the loaded page, `rowAt(i)` reads it at whole-result indexes, `loadedPageIndex` names it; `total` |
| `'blocks'` | Blocks of `pageSize` rows where the view is, for a virtual list. | `rowAt(i)` and `forEachLoaded`; `rows` stays empty; `total` |

## Paging

`setPage(index)` goes to a page, counted from 0, and loads it; the index is clamped to the page count once the total is known. `pageIndex` is the page requested and `loadedPageIndex` the page whose rows `rows` holds, -1 before the first arrives. While the requested page loads, `rows` keeps the loaded page and `rowAt` reads its rows at their own indexes in the whole result, so a view keeps showing what it has until the new rows arrive.

`pageCount` is the number of pages, `undefined` while the total is unknown, and `isLastPage` indicates whether the requested page is the last. By default every page asks for the total (`count`); with `count: false` the total stays unknown until a page comes back shorter than `pageSize`, which tells where the rows end. `setPageSize(size)` changes the page size and loads the first page; 0 makes one page with every row. In `'all'` the size is only kept for a view that pages the loaded rows itself, and a block size is fixed.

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

The customers above live in an adapter that answers 300 ms later, the way a server does; the service runs in the page. The search and every page turn send one request. Turning a page while one loads keeps the shown rows, and the line over the table tells the requested and the shown page apart. The search belongs to [the query](#query): it starts again from the first page.

## Virtual lists

In `'blocks'` the view tells the source what it shows: `ensure(first, end)` declares the rows `first` to `end - 1` visible, and the blocks they fall in load unless they are in memory already. `ensureRanges` declares several runs of rows at once, for a list with collapsed parts. The kit's components in blocks mode call these themselves as they scroll; `rowAt(index)` returns the row once its block arrived and `undefined` before.

A move of more rows than `jumpRows` is a jump, a scroll bar drag rather than a step: the source waits `scrollStopMs` without movement before loading, and every further move restarts the wait, so a drag loads only where it stops and the rows passed over are never requested. A block still loading that falls further than `nearBlocks` from the view is aborted. At most `cacheBlocks` blocks stay in memory, the ones used longest ago dropped first; `pin(index)` keeps the block of `index`, the focused row, in memory until `pin(-1)` lets it go. `ensure` with `immediate` skips the wait, for a jump made in code.

The total comes with the first block of a query; with `count: false` a block shorter than the block size tells where the rows end instead. Grouping is not available in `'blocks'` (`MJD302`).

| Option | Default | Description |
| --- | --- | --- |
| `pageSize` | `50` | Rows of a block. |
| `cacheBlocks` | `40` | Blocks kept in memory, at least 4; the ones used longest ago are dropped first. |
| `scrollStopMs` | `120` | After a jump, the wait in milliseconds without movement before loading. |
| `jumpRows` | `pageSize` | A move of more rows than this is a jump, which waits for `scrollStopMs`. |
| `nearBlocks` | `1` | Blocks this many away from the view keep loading when it moves, and stay in the cache. |
| `count` | `true` | Asks the first block of a query for the total. Off, a block shorter than the block size tells where the rows end, for a backend that cannot count. |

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

The list above reads 100,000 rows in blocks of 100 through an adapter that answers 200 ms later, in the page. The first block brings the total, which gives the list its length; scrolling loads the blocks the view reaches, and dragging the scroll bar across thousands of rows requests only where it stops. The counter under the list shows both sides: the blocks requested so far, and the blocks in memory, which stays at `cacheBlocks` however far the list scrolls.

## The query

The query is the filter, the sort order, the search text, the grouping levels and `params`. `setFilter`, `setSort`, `setGroup`, `search` and `setParams` change one part; `setQuery` changes several at once and loads once. Every one of them starts again from the first row: the page returns to 0 and a view's blocks are dropped. `reload()` loads the current query again and keeps the page or the view. Only the answer of the last query counts: a load still on its way when the query changes again is aborted.

```tsx
await source.setQuery({
  filter: data.where('city', '=', 'Ankara'),
  sort: [{ field: 'name', dir: 'asc' }],
});
await source.search('an');
await source.reload();
```

Filters are plain data, built with `data.where`, `data.and`, `data.or` and `data.not`: see [Filtering, sorting and grouping](datalayer-queries.md). `search(text)` keeps the rows where one of `searchFields` holds the text, compared with `searchOperator` (`'contains'` by default); the search is joined to the filter, an empty text keeps every row, and a search without the `searchFields` option throws `MJD302`. `params` are handed to the adapter with every load, as they are; an HTTP adapter sends them with each request.

## Groups and summaries

`group` names the grouping levels, in `'all'` and `'page'`: `groups` holds the groups of every row or of the page, with their keys, counts and `groupSummary` values in every level, `rows` every row of them in group order, and `groupCount` the number of top-level groups. A page holds top-level groups, so `pageCount` and `setPage` count groups rather than rows. `setGroup(levels)` changes the grouping.

`summary` asks for values over every matching row, whatever page is shown; the `summary` property holds them in the order of the items. In `'all'` they come with the rows and follow every change of them; in `'page'` and `'blocks'` they load apart, once per query, so turning pages does not ask for them again, and arrive with the `summary` change.

For values other than the source's own, `loadGroups(group, { groupSummary })` resolves to the groups of the current query without rows, and `loadSummary(items)` to summary values over every matching row; neither touches the rows the source holds, and both reject when their load fails. `loadPivot` computes a pivot over the current query, and `loadPivotMembers`, `loadPivotCounts`, `loadPivotBlocks` and `loadPivotCells` load its parts: see [Pivots and loading in parts](datalayer-pivot.md).

## When the adapter cannot do the query

An adapter names what its backend does itself in its [capabilities](datalayer-api.md); what the backend cannot do runs in memory on the rows it returns. When the backend of a `'page'` query cannot filter, sort, group or summarize the way the query asks, every page would need all matching rows. The source therefore loads them once per row set, that is, per combination of filter, search and `params`, and keeps them. Sorting, grouping, summaries and every page are then computed from the kept rows, so turning pages, sorting and grouping send no request until the row set changes or `reload()` discards the kept rows. An ungrouped first page loads separately, so that it does not wait for every row, and changes [saved or pushed](#keys) through the adapter are applied to the kept rows.

## Status and errors

`status` is `'idle'` until the first load, then `'loading'`, `'ready'` or `'error'`. `load`, `reload`, `retry`, `setPage` and the query methods never reject: a failure sets `status` to `'error'` and `error` to a `DataError` with a stable code ([custom adapters and API](datalayer-api.md)), and reports `failed`. `retry()` loads what failed again, and the next successful load clears `error`. The loads that resolve to a result of their own, `loadRange`, `loadGroups`, `loadSummary` and the pivot loads, reject instead: their failures belong to the caller.

While a new query loads in `'all'`, the rows of the query before stay in `rows` until the new ones arrive; `keepRowsWhileLoading: false` drops them at once. In `'page'` and `'blocks'` a new query drops the rows at once (`cleared`). A query whose load fails does not keep the old rows next to its error. In `'blocks'`, a failure before the first block of a query answers is the source's: `status` becomes `'error'`. A block that fails after it leaves the source `'ready'`: the block counts in `failedBlocks`, `isFailed(index)` answers for its rows, and `retry()` loads the failed blocks again.

`onChanged` reports every change with its reason:

| Reason | Occurs when |
| --- | --- |
| `query` | A new query started: the filter, the sort order, the search text, the grouping or `params` changed. |
| `reload` | `reload()` started. |
| `loading` | A load started. |
| `loaded` | Rows arrived. |
| `failed` | A load failed; `error` holds the reason. |
| `cleared` | The rows were dropped for a new query or another page size. |
| `rows` | Loaded rows changed, or rows came or went; `rows` holds the ones whose values changed. |
| `summary` | The summary values arrived (`'page'` and `'blocks'`). |

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack } from '@motifx-community/ui';

interface Task {
  id: number;
  name: string;
}

/** Rows in memory whose next load can be made to fail, the way an unreachable service does. */
class FailingAdapter extends data.ArrayAdapter<Task, number> {
  failNext = false;

  override async load(options: data.LoadOptions = {}): Promise<data.LoadResult<Task>> {
    await new Promise((done) => setTimeout(done, 300));
    if (this.failNext) {
      this.failNext = false;
      throw new Error('The service did not answer');
    }
    return super.load(options);
  }
}

/** A load that fails: the status, the error it leaves, and a retry. */
export default function Errors() {
  const tasks: Task[] = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, name: `Scheduled task ${i + 1}` }));
  const service = new FailingAdapter({ data: tasks, key: 'id' });
  const source = new data.DataSource<Task, number>({ adapter: service, loadMode: 'all' });
  const s = reactive({ status: source.status, error: '', rows: [] as Task[] });
  source.onChanged(() => {
    s.status = source.status;
    s.error = source.error?.message ?? '';
    s.rows = [...source.rows];
  });
  void source.load();

  const fail = () => {
    service.failNext = true;
    void source.reload();
  };

  return (
    <Stack gap="sm">
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Fail the next load" variant="outline" onclick={fail} />
        <Button text="Retry" enabled={() => s.status === 'error'} onclick={() => void source.retry()} />
      </Stack>
      <output class="dls-errors-status" aria-live="polite">
        {() => (s.status === 'error' ? s.error : `${s.status} · ${s.rows.length} tasks`)}
      </output>
      <ul class="dls-errors-rows">
        {s.rows.map((t) => (
          <li key={t.id}>{t.name}</li>
        ))}
      </ul>
    </Stack>
  );
}
```

The first button makes the adapter fail its next load and reloads: the source reports `failed`, `status` becomes `'error'`, and `error` holds a `DataError` whose message names the cause. The rows of the failed reload stay: they belong to the same query. Retry loads the query again and clears the error.

## Finding rows

`byKey(key)` resolves to the row with a key: it looks among the loaded rows and the rows found before, and only then asks the adapter, keeping what it finds for later lookups. A [lookup](lookup.md) shows its value this way when the row is on no loaded page. `rowByKey(key)` answers from the loaded and found rows alone, without a request, `indexOfKey(key)` gives a loaded row's index in the whole result or -1, and `forEachLoaded` walks every loaded row with its index.

Changes saved through the adapter (`insert`, `update`, `remove`, `save`), or announced to it with `push`, reach the loaded rows. An update goes into the loaded row object in place, in every mode. A new or removed row takes or leaves its place in `'all'`, in the query's order, and changes the total in `'page'`; in `'blocks'` the blocks load again, since a row coming or going moves every later row. A grouped or summarized source follows: `'all'` regroups the loaded rows in memory, `'page'` loads again. An adapter without a key cannot match rows, so the source reloads instead. When an adapter's rows are replaced as a whole ([setData](#data)), every source over it loads again from the first page and the rows found by key are dropped.

## Reading everything

`loadRange({ skip, take, filter, sort, count, signal })` loads rows of the current query, its filter, search, sort order and `params`, from `skip`, without groups and without touching the rows the source holds: for an export or a print that goes through every page. `filter` narrows the query's own (joined with AND), `sort` reads these rows in another order, and `count` asks for the total too. Unlike `load()`, it rejects when the load fails.

```tsx
for (let skip = 0; ; skip += 1000) {
  const part = await source.loadRange({ skip, take: 1000 });
  write(part.rows);
  if (part.rows.length < 1000) break;
}
```

## Replacing and narrowing

`setData(rows)` replaces the rows of an `ArrayAdapter`: an array, or a function read on every operation. Every source over that adapter loads the new rows again from the first page, and the returned promise resolves once this source has. The rows of any other adapter are its backend's, and `setData` throws `MJD302`.

`narrow(filter, options)` returns a new data source over the same adapter, for the rows of the current query that `filter` keeps too: the current filter and search become the new source's filter, and its `params`, `select` and `expand` carry over. `options` set the rest, such as `loadMode`, `pageSize` and `sort`. A drill-down that shows the rows behind one cell or group is built this way.

## API reference

Everything below is exported under the `data` namespace: `new data.DataSource(options)`. `LoadMode` is `'all' | 'page' | 'blocks'`, and `DataSourceStatus` is `'idle' | 'loading' | 'ready' | 'error'`. `DataSourceQuery` holds the parts `setQuery` takes (`filter`, `sort`, `group`, `searchText`, `params`), and `LoadRangeOptions` the options of `loadRange`. Every change `onChanged` reports is a `DataSourceChange`: its `reason` is listed under [Status and errors](#status), and with the `rows` reason it carries the changed rows.

### Options of DataSourceOptions

| Option | Default | Description |
| --- | --- | --- |
| `adapter` | — | The adapter the rows load through: [REST](datalayer-rest.md), [OData](datalayer-odata.md), [SOAP](datalayer-soap.md), rows in memory (`ArrayAdapter`), or [one of your own](datalayer-api.md). Required. |
| `loadMode` | `'page'` | How the rows load: `'all'`, `'page'` or `'blocks'`. See [Load modes](#modes). |
| `pageSize` | `20` (`'blocks'`: `50`) | Rows of a page or of a block. 0 is one page with every row (`'page'`). |
| `filter` | — | The initial filter, [as data](datalayer-queries.md). |
| `sort` | — | The initial sort order: `{ field, dir }` items. |
| `group` | — | Grouping levels (`'all'` and `'page'`): `{ field, dir? }` items. See [Groups and summaries](#groups). |
| `groupSummary` | — | Summary values of each group: `{ type, field? }` items. |
| `summary` | — | Summary values over every matching row. In `'page'` and `'blocks'` they load apart, once per query. |
| `searchFields` | — | The fields `search(text)` looks in. |
| `searchOperator` | `'contains'` | How `search` compares: `'contains'`, `'startswith'`, `'endswith'` or `'='`. |
| `select` | — | The fields to load, where the adapter supports a selection. |
| `expand` | — | Related data to include, where the adapter supports it (OData `$expand`). |
| `params` | — | Values handed to the adapter with every load, as they are; an HTTP adapter sends them with each request. |
| `keepRowsWhileLoading` | `true` | `'all'`: a new query keeps the old rows in `rows` until the new ones arrive. With `false` they are dropped at once (`cleared`). |
| `count` | `true` | Asks for the total row count: with each page (`'page'`), with the first block of a query (`'blocks'`). Off, a page or block shorter than its size tells where the rows end, for a backend that cannot count. |
| `cacheBlocks` | `40` | `'blocks'`: blocks kept in memory, at least 4; the ones used longest ago are dropped first. |
| `scrollStopMs` | `120` | `'blocks'`: after a jump, the wait in milliseconds without movement before loading. |
| `jumpRows` | `pageSize` | `'blocks'`: a move of more rows than this is a jump, which waits for `scrollStopMs`. |
| `nearBlocks` | `1` | `'blocks'`: blocks this many away from the view keep loading when it moves, and stay in the cache. |

### Properties of DataSource

| Property | Description |
| --- | --- |
| `adapter` | The adapter the source loads through. |
| `loadMode` | The load mode the source was created with. |
| `status` | `'idle'` until the first load, then `'loading'`, `'ready'` or `'error'`. |
| `error` | The `DataError` of the last failed load, or `null`. |
| `rows` | `'all'`: every row; `'page'`: the rows of the loaded page, in group order with `group`. Empty in `'blocks'`. |
| `total` | The number of rows matching the query; `undefined` until it is known. |
| `pageIndex` | `'page'`: the page requested, counted from 0. |
| `loadedPageIndex` | `'page'`: the page whose rows `rows` holds, or -1 before one arrives. |
| `pageCount` | The number of pages; `undefined` while the total is unknown. Grouped pages count top-level groups. |
| `isLastPage` | Indicates whether the requested page is the last. |
| `pageSize` | Rows of a page or of a block; 0 is one page with every row. |
| `filter, sort, group, searchText, params` | The parts of the current query. |
| `groups` | With `group`: the groups of every row (`'all'`) or of the page (`'page'`). |
| `groupCount` | With `group`: the number of top-level groups. |
| `summary` | The values of the `summary` option, in order, over every matching row. |
| `failedBlocks` | `'blocks'`: blocks that failed after the first answer; `retry()` loads them again. |
| `onChanged` | An event that reports every change with its reason. See [Status and errors](#status). |

### Methods of DataSource

| Method | Description |
| --- | --- |
| `load()` | Loads the rows of the current query: all of them, the requested page, or the blocks the view needs. Resolves once they arrived; a failure does not reject (see [Status and errors](#status)). |
| `reload()` | Loads the rows of the current query again, keeping the page or the view. The rows kept in memory for the query and the rows found by key are dropped. |
| `retry()` | Loads what failed again: the failed blocks in `'blocks'` while the source is `'ready'`, otherwise the whole query. |
| `setPage(index)` | `'page'`: goes to a page, counted from 0 and clamped to the page count once it is known, and loads it. |
| `setPageSize(size)` | Another page size: the rows held go and the first page loads. `'all'` keeps the number for a view that pages the loaded rows itself; a block size is fixed (`MJD302`). |
| `setFilter(filter), setSort(sort), setGroup(group), setParams(params)` | Each changes one part of the query and loads from the first row. |
| `search(text)` | Keeps the rows where one of `searchFields` holds the text (`searchOperator`); an empty text keeps every row. |
| `setQuery(query)` | Changes several parts of the query at once, then loads once from the first row; the parts left out stay. |
| `rowAt(index)` | The row at `index` of the whole result, or `undefined` while it is not loaded. |
| `byKey(key)` | Resolves to the row with this key: among the loaded rows and the rows found before, otherwise from the adapter, keeping what it found. |
| `rowByKey(key)` | The row with this key among the loaded rows and the rows found before, without a request. |
| `indexOfKey(key)` | The index of the loaded row with this key in the whole result, or -1. |
| `forEachLoaded(fn)` | Calls `fn` for every loaded row with its index in the whole result. |
| `ensure(first, end, immediate?)` | `'blocks'`: the view shows rows `first` to `end - 1`; the missing blocks load. `immediate` skips the wait after a jump. |
| `ensureRanges(ranges, immediate?)` | `'blocks'`: the view shows several runs of rows, `[first, end)` each, with rows between them it does not show. |
| `pin(index)` | `'blocks'`: keeps the block of `index` (the focused row) in memory; -1 lets it go. |
| `isFailed(index)` | `'blocks'`: indicates whether the block of `index` failed. |
| `loadRange(options)` | Rows of the current query from `skip`, without groups and without touching the rows the source holds. Rejects when the load fails. See [Reading everything](#range). |
| `loadGroups(group, options?)` | Resolves to the groups of the current query by `group`, without rows: keys, counts and `groupSummary` values in every level. Rejects when the load fails. |
| `loadSummary(items, options?)` | Resolves to summary values of the current query over every matching row, for these items rather than the source's own. Rejects when the load fails. |
| `loadPivot(options)` | A pivot over the current query; `loadPivotMembers`, `loadPivotCounts`, `loadPivotBlocks` and `loadPivotCells` load its parts. See [Pivots and loading in parts](datalayer-pivot.md). |
| `narrow(filter, options?)` | A new data source over the same adapter, for the rows of the current query that `filter` keeps too. |
| `setData(rows)` | Replaces the rows of an `ArrayAdapter` and resolves once this source loaded them again; over any other adapter it throws `MJD302`. |
| `dispose()` | Aborts the loads on their way and stops listening to the adapter. |

## Feedback

Loading issues…

## Example files

`Paging.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Pagination, Stack, TextBox } from '@motifx-community/ui';
import { SlowAdapter } from '../../../../shared/slow-adapter';
import { makeCustomers, type Customer } from './customers';

/** A page of customers at a time from a slow service: search, page turns, and the status of the source. */
export default function Paging() {
  // Answers 300 ms later, the way a server does. In an application: new data.RestAdapter({ url: '/api/customers', key: 'id' }).
  const service = new SlowAdapter<Customer, number>({ data: makeCustomers(123), key: 'id' }, 300);
  const source = new data.DataSource<Customer, number>({
    adapter: service,
    loadMode: 'page',
    pageSize: 6,
    sort: [{ field: 'name', dir: 'asc' }],
    searchFields: ['name', 'city'],
  });
  const s = reactive({ status: source.status, rows: [] as Customer[], total: 0, page: 1, shown: 0 });
  source.onChanged(() => {
    s.status = source.status;
    s.rows = [...source.rows];
    s.total = source.total ?? 0;
    s.page = source.pageIndex + 1;
    s.shown = source.loadedPageIndex + 1;
  });
  void source.load();

  return (
    <Stack gap="sm" style="inline-size: 100%; max-inline-size: 36rem">
      <Stack orientation="horizontal" wrap align="end">
        <TextBox label="Search" placeholder="A name or a city" updateOn="input" onValueChanged={(e) => source.search(String(e.value ?? ''))} />
        <output class="dls-paging-status">{() => `${s.status} · page ${s.page} requested, page ${s.shown || '-'} shown · ${s.total} customers`}</output>
      </Stack>
      <table class="dls-paging-rows">
        <thead>
          <tr>
            <th>Customer</th>
            <th>City</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.city}</td>
              <td>{c.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={() => s.page} pageSize={6} total={() => s.total} onPageChanged={(e) => e.byUser && void source.setPage(e.page - 1)} />
    </Stack>
  );
}
```

`customers.ts`

```tsx
/** Invented customers for the paging example. */
export interface Customer {
  id: number;
  name: string;
  city: string;
  orders: number;
}

const FIRST = ['Ada', 'Deniz', 'Elif', 'Ivan', 'Kerem', 'Lena', 'Mert', 'Omar', 'Petra', 'Sara', 'Tomas', 'Yuki'];
const LAST = ['Aksoy', 'Demir', 'Fischer', 'Garcia', 'Johansson', 'Kaya', 'Moreau', 'Novak', 'Rossi', 'Silva', 'Tanaka', 'Weber'];
const CITIES = ['Ankara', 'Berlin', 'Lisbon', 'Madrid', 'Oslo', 'Prague', 'Rome', 'Tokyo', 'Vienna', 'Warsaw'];

/** `count` customers, the same ones on every run. */
export function makeCustomers(count: number): Customer[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5 + Math.floor(i / FIRST.length)) % LAST.length]}`,
    city: CITIES[(i * 3) % CITIES.length],
    orders: ((i * 37) % 90) + 1,
  }));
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

`Blocks.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { ListBox } from '@motifx-community/ui';
import { SlowAdapter } from '../../../../shared/slow-adapter';

interface Reading {
  id: number;
  name: string;
}

/** 100,000 rows in blocks of 100: scrolling and jumping load only where the view stops. */
export default function Blocks() {
  const s = reactive({ requested: 0, kept: 0, total: 0 });
  const readings: Reading[] = Array.from({ length: 100_000 }, (_, i) => ({
    id: i + 1,
    name: `Reading #${String(i + 1).padStart(6, '0')} · sensor ${String.fromCharCode(65 + (i % 8))}`,
  }));
  // Answers 200 ms later, the way a server does.
  const server = new SlowAdapter<Reading, number>({ data: readings, key: 'id' }, 200);
  server.onLoading(() => s.requested++);
  const source = new data.DataSource<Reading, number>({ adapter: server, loadMode: 'blocks', pageSize: 100 });
  source.onChanged(() => {
    const kept = new Set<number>();
    source.forEachLoaded((_row, index) => kept.add(Math.floor(index / source.pageSize)));
    s.kept = kept.size;
    s.total = source.total ?? 0;
  });

  return (
    <>
      <ListBox label="100,000 readings" dataSource={source} textField="name" valueField="id" height={10} />
      <output class="dls-blocks-counts">{() => `${s.total.toLocaleString('en')} rows in ${Math.ceil(s.total / 100).toLocaleString('en')} blocks · ${s.requested} requested · ${s.kept} in memory`}</output>
    </>
  );
}
```
