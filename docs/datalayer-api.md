# Data layer: Custom adapters and API reference

> Data layer · @motifx-community/data 0.1.0-beta.3

Every adapter of the data layer extends `DataAdapter<T, K>` and serves one contract: the same loads, writes, events and errors over any backend. This page shows how to write an adapter of your own and lists the reference of the shared contract: the members of `DataAdapter`, its options, its capabilities, its events, its error codes and the memory helpers behind them. The [`DataSource`](datalayer-source.md#api) and [`ChangeTracker`](datalayer-changes.md#api) references are on their own pages.

## Writing an adapter

An adapter of your own extends `DataAdapter<T, K>` and implements three things: `backendCapabilities`, which declares what the backend does itself; `loadRows`, which asks the backend for rows; and the writes the backend supports: `insertRow`, `updateRow`, `removeRow` and, where one request carries several changes, `saveBatch`. The base class does the rest. It checks the options and rejects invalid ones with `MJD302`, splits every load into the part the backend runs and the part that runs in memory, fires the [events](#events) around every operation, reads and compares keys as the `key` option declares them, turns every failure into a [`DataError`](#errors), and provides [`push`](#push) and [`save`](#save) to every subclass.

`loadRows` receives only what the declared capabilities let the backend apply; the base class runs the remaining options in memory on the rows it returns, with the adapter's `locale`, its declared `fields` and the per-field rules of the [options](#options). Filtering, sorting, grouping or summarizing in memory needs every matching row, so paging and counting move to memory along with it; [Capabilities](#capabilities) lists the rules.

The writes share one contract. `insertRow` receives the object given to `insert` itself: send it, and store it as it is when the backend keeps objects. Each write resolves to the backend's answer, or to nothing: an answer that holds every sent field counts as the saved row, and a smaller one, such as a new key or a version, is written onto what was sent. A write whose capability is off is rejected with `MJD301` before the method is called, so an adapter implements only what its backend supports.

| Member | Description |
| --- | --- |
| `backendCapabilities(): Capabilities` | Abstract. What the backend does itself; the `capabilities` option can only turn parts of it off. See [Capabilities](#capabilities). |
| `loadRows(options: LoadOptions): Promise<LoadResult<T>>` | Abstract. Asks the backend for rows. It receives only the options the capabilities cover; the base class applies the rest in memory to the rows it returns. With `count` among them, the result must carry `total`; an answer without a `rows` array rejects with `MJD104`. |
| `countRows(options: LoadOptions): Promise<number>` | The number of matching rows, for `count`. The default loads with `take: 0` and `count: true` and reads the result's `total`; override it where the backend counts more cheaply. |
| `findRow(key: K, options: ByKeyOptions): Promise<T \| undefined>` | The row of a key, for `byKey`. The default writes the key as a filter and loads one row; a function key loads the rows and scans them. Override it where the backend reads by key directly. |
| `insertRow(values: Partial<T>, options: OperationOptions): Promise<Partial<T> \| void>` | Saves a new row. `values` is the object given to `insert` itself: send it, and store it as it is when the backend keeps objects. Resolve to the backend's answer or to nothing. The default rejects with `MJD301`. |
| `updateRow(key: K, changes: Partial<T>, options: WriteOptions<T>): Promise<Partial<T> \| void>` | Saves changed fields. Resolve to the backend's answer or to nothing; `options.original` is the row as it was read, where the caller gave it. The default rejects with `MJD301`. |
| `removeRow(key: K, options: WriteOptions<T>): Promise<void>` | Deletes the row of a key. The default rejects with `MJD301`. |
| `saveBatch?(changes: readonly Change<T, K>[], options: OperationOptions): Promise<BatchResult<T>[]>` | Optional, for a backend that takes several changes in one request (OData `$batch`, one SOAP call). When it is declared, [`save`](#save) sends two or more changes through it. Resolve to one `BatchResult<T>` per change, in order: `{ ok: true, row? }` as the single writes resolve, or `{ ok: false, error }`; a missing result counts as a failure. |
| `rowsReplaced(): void` | Call it when the backend replaced the rows as a whole: `onChanged` fires with `source: 'replace'` and empty `changes`, and every data source over the adapter loads its rows again. |
| `applyPushedChanges(changes: readonly PushedChange<T, K>[]): void` | Called by [`push`](#push) before `onChanged` fires. An adapter that holds rows of its own applies the pushed changes to them here; the default does nothing. |
| `pivotRemotely(options: PivotLoadOptions<T>): boolean` | Whether the backend can compute this pivot: `false` when a level, a `keep` entry or a measure reads a value of its own, or a measure is `custom`; those need the rows in memory. Override it where the backend has further limits. |
| `loadPivotGroups(options: PivotLoadOptions<T>): Promise<unknown>` | For `capabilities.pivot`: the groups of the options, as the backend sends them (`PivotGroup`). The default rejects with `MJD301`. |
| `loadPivotMemberSlices(options: PivotMembersOptions<T>): Promise<unknown>` | For `capabilities.pivotWindow`: the members of the options, as `{ slices: [{ total, members }] }`. |
| `loadPivotChildCounts(options: PivotCountsOptions<T>): Promise<unknown>` | For `capabilities.pivotWindow`: the counts of the options, as `{ counts: [{ path, count }] }`. |
| `loadPivotBlockCounts(options: PivotBlocksOptions<T>): Promise<unknown>` | For `capabilities.pivotWindow` with `pivotBlocks`: the blocks of the options, as `{ blocks: [{ total, counts }] }`. |
| `loadPivotCellGroups(options: PivotCellsOptions<T>): Promise<unknown>` | For `capabilities.pivotWindow`: the groups of the crossings asked for (`PivotGroup`). |

A backend that computes pivots declares `capabilities.pivot` and overrides `loadPivotGroups`; one that also computes the parts a view loads as it scrolls declares `pivotWindow` and overrides the other pivot hooks. [Pivots and loading in parts](datalayer-pivot.md) explains the options and what a server answers.

### Over HTTP

For an HTTP backend, extend `HttpAdapter` instead: it adds the shared [HTTP options](datalayer-rest.md#requests) and the `onRequesting` and `onResponded` events, and every request goes through its protected `send`. The REST, OData and SOAP adapters are written on top of it.

| Member | Description |
| --- | --- |
| `http: Readonly<HttpAdapterOptions<T>>` | The options as given. The shared options (`fetch`, `headers`, `beforeSend`, `afterReceive`, `timeoutMs`, `retry`, `resilience`, `readError`, `errorTextLength`, `credentials`) are listed on the [REST page](datalayer-rest.md#requests). |
| `send(init: HttpRequestInit): Promise<HttpResponse>` | Sends one request. `init` names the `operation`, `method`, `url`, `query`, `headers`, `data` (sent as JSON unless `body` is set) and `signal`. The request passes through `onRequesting` and `beforeSend`, which may change or cancel it, and through the retry or resilience policy. The answer resolves with its body read; an error status rejects with the `DataError` of `readError`, a timeout with `MJD102`. |
| `readError(response: HttpResponse): DataError` | The error of an answer whose status is outside 200 to 299. The default reads the body with `readErrorBody` and maps the status with `errorForStatus` (see [Errors](#errors)); the `readError` option, where it returns an error, takes precedence. Override it for a backend with an error format of its own. |
| `readBody(raw: Response, request: HttpRequest): Promise<unknown>` | Reads an answer's body: `null` for status 204 or 205 and for an empty body, parsed JSON for a JSON content type (`MJD104` when it does not parse), the text for everything else. |

The example below stores rows of tasks in the browser's `localStorage`, as JSON under one key. The store neither filters nor sorts, so `backendCapabilities` declares everything but the writes off, and `loadRows` returns every row: the search of the list is a filter the base class runs in memory. The writes read the stored array, change it and write it back; `insertRow` assigns the next key, and a key that is not stored rejects with `MJD204`. The store lives in this page, and the rows survive a reload of it.

```tsx
import { data } from '@motifx-community/data';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

const KEY = 'docs-datalayer-tasks';

const SEED: Task[] = [
  { id: 1, title: 'Confirm the venue', done: true },
  { id: 2, title: 'Print the badges', done: false },
  { id: 3, title: 'Order lunch for the workshop', done: false },
  { id: 4, title: 'Send the invitations', done: true },
  { id: 5, title: 'Review the schedule', done: false },
];

/**
 * Tasks in the browser's localStorage, kept as JSON under one key. The store itself neither filters
 * nor sorts: the capabilities declare only the writes, and the base class runs every query in memory.
 */
export class TaskStore extends data.DataAdapter<Task, number> {
  constructor() {
    super({ key: 'id', fields: { title: 'string', done: 'boolean' } });
    if (!localStorage.getItem(KEY)) this.write(SEED);
  }

  protected backendCapabilities(): data.Capabilities {
    return { filter: false, sort: false, paging: false, count: false, select: false, group: false, summary: false, insert: true, update: true, remove: true };
  }

  protected loadRows(): Promise<data.LoadResult<Task>> {
    return Promise.resolve({ rows: this.read() });
  }

  // `values` is the caller's object; the stored row carries the next free key.
  protected override insertRow(values: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const row: Task = { title: '', done: false, ...values, id: rows.reduce((top, r) => Math.max(top, r.id), 0) + 1 };
    this.write([...rows, row]);
    return Promise.resolve(row);
  }

  protected override updateRow(key: number, changes: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'update' }));
    rows[at] = { ...rows[at], ...changes, id: key };
    this.write(rows);
    return Promise.resolve(rows[at]);
  }

  protected override removeRow(key: number): Promise<void> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'remove' }));
    rows.splice(at, 1);
    this.write(rows);
    return Promise.resolve();
  }

  private read(): Task[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Task[];
    } catch {
      return [];
    }
  }

  private write(rows: Task[]) {
    localStorage.setItem(KEY, JSON.stringify(rows));
  }
}
```

## The shared contract

`DataAdapter<T, K>` types the row as `T` and the key as `K`. A failed operation rejects with a [`DataError`](#errors) and reports it through `onError`; `save` resolves instead and carries each failure in its outcome. A cancellation, through a `signal` or an event listener's `cancel`, rejects with an error of kind `'abort'` and is not reported.

| Member | Returns | Description |
| --- | --- | --- |
| `load(options?)` | `Promise<LoadResult<T>>` | Loads rows with `LoadOptions`: `filter`, `sort`, `skip`, `take`, `count`, `select`, `expand`, `group`, `groupSummary`, `groupsOnly`, `summary`, `params` and `signal`; [Filtering, sorting and grouping](datalayer-queries.md) explains them. The result holds `rows` and, as asked, `total`, `groups`, `groupCount` and `summary`. |
| `count(options?)` | `Promise<number>` | The number of rows the filter passes. The options take `filter`, `params` and `signal` only. |
| `byKey(key, options?)` | `Promise<T \| undefined>` | The row of a key, or `undefined` when there is none. The options add `select` and `expand` to `params` and `signal`. Needs the `key` option. |
| `insert(values, options?)` | `Promise<T>` | Saves a new row. Resolves to the saved row: the backend's own object when its answer holds every sent field, or the given object itself with the backend's fields, such as a new key, written onto it. |
| `update(key, changes, options?)` | `Promise<Partial<T>>` | Saves changed fields. Resolves to them as they were saved, with what the backend returned merged in. The options may carry `original`, the row as it was read, for a backend that detects changes made elsewhere. |
| `remove(key, options?)` | `Promise<void>` | Deletes the row of a key. |
| `save(changes, options?)` | `Promise<SaveOutcome<T, K>[]>` | Saves several changes, with one outcome per change; see [Saving many changes](#save). |
| `push(changes)` | `void` | Announces changes made elsewhere; see [Changes from elsewhere](#push). |
| `canFilter(filter)` | `boolean` | Whether the backend applies this filter. For one it cannot write, the caller loads the rows without it and filters them in memory; the OData adapter, for example, answers `false` for a condition its protocol cannot express. |
| `loadPivot(options?)` | `Promise<PivotLoadResult>` | The members and measures of a pivot, totals included; see [Pivots and loading in parts](datalayer-pivot.md). |
| `loadPivotMembers(options)` | `Promise<PivotMembersResult>` | Members of one level of a pivot axis, a part of each parent's children at a time, for a view that loads as it scrolls. |
| `loadPivotCounts(options)` | `Promise<PivotCountsResult>` | The number of children of members of a pivot axis. |
| `loadPivotBlocks(options)` | `Promise<PivotBlocksResult>` | How many members stand below the children of members, a block of children at a time. |
| `loadPivotCells(options)` | `Promise<PivotCellsResult>` | The measures where row members and column members cross; running totals a backend does not give are added up by the adapter. |
| `computesPivot(options)` | `boolean` | Whether the backend computes this pivot itself: `capabilities.pivot`, and nothing in the options that needs memory. |
| `capabilities` | `Capabilities` | What the backend does itself, minus what the `capabilities` option turned off; see [Capabilities](#capabilities). |
| `keys` | `RowKeys<T>` | Reads and compares row keys as the `key` option declares them; see [Row keys](#options). |
| `keyOf(row)` | `K` | The key of a row. Needs the `key` option. |
| `sameKey(a, b)` | `boolean` | Whether two keys name the same row; dates count by their moment, composite keys field by field. |
| `keyString(key)` | `string` | Equal strings for equal keys, for maps and sets. |
| `fields` | `Readonly<Record<string, FieldType>>` | The declared field types, as the options gave them. |
| `locale` | `string \| undefined` | The locale text comparisons in memory use. |
| `evaluateContext` | `EvaluateContext` | How memory reads, compares and sorts this adapter's rows: the fields, the locale and the per-field rules, ready for the [helpers](#helpers). |
| `onLoading … onError` | events | The ten events of the adapter; see [Events](#events). |
| `dispose()` | `void` | Releases the adapter's event emitters. |

## Options

`DataAdapterOptions<T>` is the base of every adapter's options; each adapter adds the options of its backend on top ([REST](datalayer-rest.md#requests), [OData](datalayer-odata.md), [SOAP](datalayer-soap.md)).

| Option | Default | Description |
| --- | --- | --- |
| `key` | None | The row key (`KeyExpr<T>`): a field (`'id'`), several fields (the key is then an object of them, `{ orderId: 7, line: 2 }`), or a function of the row. Without it, `byKey`, `update`, `remove` and `keyOf` reject with `MJD303`; `insert` works, and the key of its outcome stays `undefined`. |
| `fields` | `{}` | The type of each field (`FieldType`: `'string'`, `'number'`, `'boolean'`, `'date'`, `'datetime'` or `'guid'`), where comparisons need one; a field without a declared type takes the type of the value it meets. `'date'` compares by calendar day, `'guid'` without case. |
| `locale` | The runtime's locale | The locale memory compares text in, without case; with `'tr'`, the dotted and the dotless i are told apart. |
| `capabilities` | `{}` | Turns off what an endpoint cannot do (`{ filter: false }`); that part then runs in memory. It only turns off: a capability the backend does not declare cannot be turned on. See [Capabilities](#capabilities). |
| `sortValue` | None | Sorting in memory reads the field with the returned function instead (a computed value); return `undefined` for the field's own value. |
| `filterValue` | None | Filtering in memory reads the field with the returned function instead (a computed value); return `undefined` for the field's own value. |
| `compare` | None | Sorting in memory compares the field's values with the returned function instead of the type rules; empty values still go last. |

### Row keys

The adapter's `keys`, a `RowKeys<T>`, reads and compares keys as the `key` option declares them; code that handles keys of any shape, such as a cache over an adapter, uses it instead of reading fields itself. A composite key is an object of its fields. A function key has no fields, so it cannot be written as a filter; `byKey` then loads the rows and scans them.

| Member | Returns | Description |
| --- | --- | --- |
| `expr` | `KeyExpr<T> \| undefined` | The key as given: a field, several fields, or a function of the row. |
| `fields` | `readonly string[] \| null` | The key fields; `null` for a function key. |
| `isSet` | `boolean` | Whether a key is declared. |
| `isComposite` | `boolean` | Whether the key has more than one field. |
| `keyOf(row)` | `unknown` | The key of a row; a composite key is an object of its fields. |
| `hasKey(row)` | `boolean` | Whether the row has a complete key: no field of it `null`, `undefined` or empty text. For a function key, whether it gives a value. |
| `sameKey(a, b)` | `boolean` | Whether two keys are equal: dates by their moment, composite keys field by field, everything else by value. |
| `keyString(key)` | `string` | Equal strings for equal keys, for use in maps and sets. |
| `keyFilter(key)` | `FilterExpression \| null` | The key written as a filter; `null` for a function key, which has no field to filter on. |

## Capabilities

`Capabilities` names what a backend does itself. The adapter's `capabilities` property is what `backendCapabilities()` declares, minus what the `capabilities` option turned off; whatever is off runs in memory on the rows `loadRows` returns. Only the writes have no memory side: a write whose capability is off rejects with `MJD301`.

Work that runs in memory moves together. Filtering, sorting, grouping or summarizing in memory needs every matching row, so paging and counting move to memory with them; a filter that runs in memory takes grouping and summaries along, since they would otherwise count rows the filter drops; and a field selection runs in memory whenever the memory work needs fields it would drop.

| Capability | Description |
| --- | --- |
| `filter` | The backend applies `filter`. Off, the rows are loaded without it and every matching row is filtered in memory; grouping, summaries, paging and counting move to memory with it. |
| `sort` | The backend applies `sort`. Off, the rows are sorted in memory, which needs every matching row. |
| `paging` | The backend applies `skip` and `take`. Off, the page is cut in memory from all the rows. |
| `count` | The backend returns `total` when `count` is set. Off, the matching rows are counted in memory. |
| `select` | The backend returns only the `select` fields. Off, the fields are picked in memory; memory work that needs other fields also moves the selection there. |
| `group` | The backend groups (`group`, `groupSummary`, `groupsOnly`). Off, the rows are grouped in memory; groups and summaries go together: when one runs in memory, both do. |
| `summary` | The backend computes `summary`. Off, the summaries are computed in memory over every matching row. |
| `pivot` | The backend computes pivots: `loadPivot` asks it through `loadPivotGroups`. Off or missing, the matching rows are loaded and grouped in memory. A pivot that needs memory anyway, such as one with a computed value or a custom measure, is grouped in memory either way. |
| `pivotWindow` | The backend computes the parts of a pivot (`loadPivotMembers`, `loadPivotCounts`, `loadPivotCells`). Off or missing, the rows are loaded and the parts are computed in memory. |
| `pivotBlocks` | With `pivotWindow`: the backend counts what stands below members (`loadPivotBlocks`, and `descendants` of `loadPivotMembers`) without reading every one. Off or missing, the counts are computed in memory. |
| `insert` | The backend inserts rows. Off, `insert` and an insert inside `save` reject with `MJD301`. |
| `update` | The backend updates rows. Off, `update` and an update inside `save` reject with `MJD301`. |
| `remove` | The backend deletes rows. Off, `remove` and a remove inside `save` reject with `MJD301`. |

## Events

The events are `@motifx/core` events: subscribing returns an `IDisposable`, which a component registers with `this.motif.register` so that the subscription ends with the component. The `…ing` events occur before the backend is called; a listener may change what is sent, or set `cancel` to `true`, which rejects the operation with `MJD106`. The `…ed` events occur after the backend answered.

```tsx
const stop = orders.onUpdating((e) => {
  if ((e.changes.amount ?? 0) < 0) e.cancel = true; // the update rejects with MJD106
});
// later:
stop.dispose();
```

| Event | Argument | Description |
| --- | --- | --- |
| `onLoading` | `{ cancel, options }` | Occurs when `load` begins, before the backend is asked. Listeners may change `options` or set `cancel`. |
| `onLoaded` | `{ options, result }` | Occurs when `load` resolves, with the checked options and the result. |
| `onInserting` | `{ cancel, values }` | Occurs before an insert is sent, from `insert` and from `save`. `values` is the object given to `insert` itself; listeners may change it or set `cancel`. |
| `onInserted` | `{ values, key, row }` | Occurs when an insert was saved: the sent values, the new key and the saved row. |
| `onUpdating` | `{ cancel, key, changes }` | Occurs before an update is sent, from `update` and from `save`. Listeners may change `changes` or set `cancel`. |
| `onUpdated` | `{ key, changes, row }` | Occurs when an update was saved; `row` is what `update` resolves to. |
| `onRemoving` | `{ cancel, key }` | Occurs before a remove is sent, from `remove` and from `save`. |
| `onRemoved` | `{ key }` | Occurs when a remove was saved. |
| `onChanged` | `{ changes, source }` | Occurs when rows changed: saved through the adapter (`source: 'write'`; `save` fires it once with every saved change), pushed from elsewhere (`'push'`), or replaced as a whole (`'replace'`, with empty `changes`). `changes` is a list of `PushedChange`. Every data source over the adapter follows this event. |
| `onError` | `{ error }` | Occurs when an operation fails, with its `DataError`. Cancellations (kind `'abort'`) are not reported. |

## Errors

Every operation fails with a `DataError`, a core `MotifError` whose message carries a prefix, as in `[motifjs-data] MJD103: The backend answered 500.`. The `code` is stable; `kind` is the category a handler reacts to.

| Member | Type | Description |
| --- | --- | --- |
| `code` | `DataErrorCode` | The stable code, `MJD101` to `MJD305`. |
| `kind` | `DataErrorKind` | The category a handler reacts to: `'network'`, `'timeout'`, `'held'`, `'http'`, `'parse'`, `'abort'`, `'server'`, `'validation'`, `'conflict'`, `'not-found'`, `'unsupported'`, `'invalid'` or `'key'`. |
| `operation` | `DataOperation` | What failed: `'load'`, `'count'`, `'byKey'`, `'insert'`, `'update'`, `'remove'` or `'save'`. |
| `plainMessage` | `string` | The message without the `[motifjs-data] MJD…:` prefix, ready to show to a user. |
| `status` | `number \| undefined` | The HTTP status, where there is one. |
| `fields` | `Readonly<Record<string, string>> \| undefined` | The backend's messages by field, as `readErrorBody` found them. |
| `details` | `unknown` | The backend's answer body, or whatever else the failure carries. |
| `cause` | `unknown` | The original error, where one was wrapped. |

| Function | Description |
| --- | --- |
| `DataError.create(code, options, ...args)` | A new error of a code. `options` carries `operation` and, as needed, `message` (the backend's own message, used instead of the code's text), `status`, `fields`, `details` and `cause`; `args` fill the code's text. |
| `DataError.from(error, operation)` | Wraps anything thrown into a `DataError`: a `DataError` stays itself, a cancellation becomes `MJD105`, a failure of a core resilience policy `MJD102` or `MJD107` to `MJD109`, a network failure of `fetch` `MJD101`, and anything else `MJD201` with its message. |
| `isAbortError(error)` | Whether a failure is a cancellation: a `DataError` of kind `'abort'`, or any error named `AbortError`. |

The exported `DATA_ERRORS` constant maps every code to its kind and its English text, so an application can provide texts of its own by code. The codes:

| Code | Kind | Meaning |
| --- | --- | --- |
| `MJD101` | `network` | The backend could not be reached. |
| `MJD102` | `timeout` | No answer within the time limit (`timeoutMs`, or a timeout policy of the core). |
| `MJD103` | `http` | The backend answered an error status no more specific code covers; `status` holds it. |
| `MJD104` | `parse` | The answer could not be read: no `rows` array, a missing total, a body that is not valid JSON, a pivot answer of the wrong shape, or a batch answer without a result for a change. |
| `MJD105` | `abort` | The request was cancelled through its `signal`. |
| `MJD106` | `abort` | Cancelled by a listener of an `…ing` event, or by `beforeSend`. |
| `MJD107` | `held` | Not sent: the backend failed repeatedly, and a circuit-breaker policy pauses requests for a while. |
| `MJD108` | `held` | Not sent: too many requests are waiting (a bulkhead policy). |
| `MJD109` | `held` | Not sent: the request rate limit is reached. |
| `MJD201` | `server` | The backend reported an error; the message is the backend's where it sent one. |
| `MJD202` | `validation` | The backend rejected the values: HTTP status 400 or 422 with a message; `fields` holds the messages by field. |
| `MJD203` | `conflict` | A row with this key exists; HTTP status 409. |
| `MJD204` | `not-found` | No row with this key; HTTP status 404 on `byKey`, `update` or `remove`. |
| `MJD205` | `conflict` | The row was changed elsewhere since it was read; HTTP status 412. |
| `MJD301` | `unsupported` | This adapter cannot do this: a write whose capability is off, or a pivot hook the backend does not have. |
| `MJD302` | `invalid` | Invalid options: a negative `skip` or `take`, a filter that does not validate, or a malformed sort, group, summary or pivot item. |
| `MJD303` | `key` | The operation needs the `key` option. |
| `MJD304` | `key` | The new row has no key, and the adapter cannot assign one (the `ArrayAdapter` without `createKey`). |
| `MJD305` | `invalid` | The backend needs the row as it was read (`original` of `WriteOptions`) to save this change; HTTP status 428. |

### Reading HTTP answers

Three exported functions turn HTTP answers into these errors; the HTTP adapters use them, and a custom `readError` can too.

| Function | Description |
| --- | --- |
| `errorForStatus(response, message, fields?)` | The `DataError` of an HTTP error answer: status 400 and 422 with a message or field messages become `MJD202`, 404 on `byKey`, `update` or `remove` `MJD204`, 409 `MJD203`, 412 `MJD205`, 428 `MJD305`, and everything else `MJD103` with the status. |
| `isTransientError(error)` | Whether a failure is worth retrying: no answer, a timeout, or status 408, 429 or 5xx. The default `retry` of the HTTP adapters retries only these. |
| `readErrorBody(body, textLength?)` | The message and the field messages of an error body: it reads `message`, `error`, `error.message` or `title`, and messages by field from `errors` as an object or from `error.details` as `[{ target, message }]`. A plain-text body becomes the message, cut after `textLength` characters (300 by default). |

## Changes from elsewhere

`push(changes)` announces changes the adapter did not make: another user's save arriving over a live connection, a server event. The adapter applies them to rows it holds itself, where it holds any (`applyPushedChanges`), and fires `onChanged` with `source: 'push'`; every data source over the adapter applies them to its loaded rows. A `PushedChange` names one change:

| Member | Description |
| --- | --- |
| `type` | `'insert'`, `'update'` or `'remove'`. |
| `key` | The key of the changed row. |
| `data` | The row for an insert, the changed fields for an update; a remove carries none. |

```tsx
// A live connection reports another user's save:
orders.push([
  { type: 'update', key: 12, data: { status: 'shipped' } },
  { type: 'remove', key: 31 },
]);
```

## Saving many changes

`save(changes)` sends several changes and resolves to one `SaveOutcome` per change, in the order given; a failed change does not stop the others, and nothing is rolled back. The `…ing` event of each change fires first, and a cancelled or unsupported change becomes a failed outcome without being sent. Two or more remaining changes go through `saveBatch` where the adapter declares one; otherwise, and for a single change, they are sent one by one. After the answers, the `…ed` events fire per saved change, and `onChanged` fires once with all of them. [`ChangeTracker`](datalayer-changes.md) collects edits over a data source and saves them this way.

```tsx
const outcomes = await orders.save([
  { type: 'insert', data: { customer: 'Elif Demir', amount: 3 } },
  { type: 'update', key: 12, data: { amount: 5 } },
  { type: 'remove', key: 31 },
]);
const failed = outcomes.filter((o) => !o.ok);
```

| Change | Description |
| --- | --- |
| `{ type: 'insert', data }` | A new row; `data` is handed to the backend as `insert` hands it. |
| `{ type: 'update', key, data, original? }` | Changed fields of a row; `original` is the row as it was read (see `WriteOptions`). |
| `{ type: 'remove', key, original? }` | A row to delete. |

| Outcome | Description |
| --- | --- |
| `{ change, ok: true, key, row? }` | The change was saved: `key` is the new key of an insert, or the key of the update or remove, and `row` is what `insert` or `update` resolves to. A remove has no `row`. |
| `{ change, ok: false, error }` | The change failed, with its `DataError`. The other changes are still sent. |

## Helpers for code of your own

The memory engine behind the fallback is exported, so code of your own, such as an in-page service of these docs or a test double, computes the same answers the adapters do. Every function takes an `EvaluateContext`, the adapter's `evaluateContext` or one you build, for field types, the locale and computed values. The pivot engine's own functions, `queryPivot`, `pivotGroups`, `pivotMembers` and the rest, are on [the pivot page](datalayer-pivot.md).

| Function | Description |
| --- | --- |
| `queryArray(rows, options?, ctx?)` | Runs `LoadOptions` on rows in memory: filter, sort, group, count, page, select and summaries, exactly as the fallback runs them. Without `select`, the result's rows are the given objects. |
| `pickFields(row, fields)` | A new row holding only the named fields. |
| `createRowFilter(filter, ctx?)` | A function that tests a row against a filter expression; a field without a declared type takes the type of the value. |
| `validateFilter(filter)` | Throws a `TypeError` where the value is not a valid filter expression; afterwards the type is narrowed to `FilterExpression`. |
| `fieldsInFilter(filter)` | The set of field names a filter expression reads. |
| `groupOrder(group, sort)` | The sort order grouping needs: the group fields first, then `sort`. |
| `groupContext(group, ctx)` | The context rows are put in group order with; it honors the `groupValue` and `groupCompare` rules of the context. |
| `groupRows(rows, group, summary, ctx?, withItems?)` | Groups rows that are already in group order into `RowGroup` levels; values group the way filters compare them, and empty values form one group with the key `null`. With `withItems: false`, the groups hold only their counts. |
| `rowsOfGroups(groups)` | The rows of the deepest level, in group order. |
| `summarize(rows, items, ctx?)` | The summary values of rows, in the order of the items. An empty set gives `0` for `count`, `countDistinct` and `sum`, and `null` for the others. |
| `SummaryRule` | How one summary item is computed: `value(row)` reads the value, and `start()` gives an accumulator (`add`, `result`) for one set of rows, for computing group summaries incrementally. |

## Feedback

Loading issues…

## Example files

`Tasks.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, ListBox, Stack, TextBox } from '@motifx-community/ui';
import { TaskStore, type Task } from './task-store';

/** A list over the custom adapter: writes go to the browser's storage, the search runs in memory. */
export default function Tasks() {
  const form = reactive({ title: '', selected: null as number | null, open: 0 });
  const store = new TaskStore();
  const tasks = new data.DataSource<Task, number>({
    adapter: store,
    loadMode: 'all',
    sort: [{ field: 'title', dir: 'asc' }],
    searchFields: ['title'],
  });
  tasks.onChanged(() => (form.open = tasks.rows.filter((t) => !t.done).length));

  const add = () => {
    const title = form.title.trim();
    if (title) store.insert({ title, done: false }).then(() => (form.title = ''));
  };
  const toggle = () => {
    const row = tasks.rows.find((t) => t.id === form.selected);
    if (row) store.update(row.id, { done: !row.done });
  };
  const removeSelected = () => {
    if (form.selected === null) return;
    store.remove(form.selected).then(() => (form.selected = null));
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="end">
        <TextBox label="New task" x-model={() => form.title} />
        <Button text="Add" variant="outline" onclick={add} />
      </Stack>
      <ListBox
        label="Tasks"
        dataSource={tasks}
        textField={(t: Task) => (t.done ? `✓ ${t.title}` : t.title)}
        valueField="id"
        searchEnabled
        height={8}
        x-model={() => form.selected}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Done / not done" variant="outline" enabled={() => form.selected !== null} onclick={toggle} />
        <Button text="Delete" variant="outline" enabled={() => form.selected !== null} onclick={removeSelected} />
        <output class="api-tasks-open">{() => `${form.open} open in the list`}</output>
      </Stack>
    </>
  );
}
```

`task-store.ts`

```tsx
import { data } from '@motifx-community/data';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

const KEY = 'docs-datalayer-tasks';

const SEED: Task[] = [
  { id: 1, title: 'Confirm the venue', done: true },
  { id: 2, title: 'Print the badges', done: false },
  { id: 3, title: 'Order lunch for the workshop', done: false },
  { id: 4, title: 'Send the invitations', done: true },
  { id: 5, title: 'Review the schedule', done: false },
];

/**
 * Tasks in the browser's localStorage, kept as JSON under one key. The store itself neither filters
 * nor sorts: the capabilities declare only the writes, and the base class runs every query in memory.
 */
export class TaskStore extends data.DataAdapter<Task, number> {
  constructor() {
    super({ key: 'id', fields: { title: 'string', done: 'boolean' } });
    if (!localStorage.getItem(KEY)) this.write(SEED);
  }

  protected backendCapabilities(): data.Capabilities {
    return { filter: false, sort: false, paging: false, count: false, select: false, group: false, summary: false, insert: true, update: true, remove: true };
  }

  protected loadRows(): Promise<data.LoadResult<Task>> {
    return Promise.resolve({ rows: this.read() });
  }

  // `values` is the caller's object; the stored row carries the next free key.
  protected override insertRow(values: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const row: Task = { title: '', done: false, ...values, id: rows.reduce((top, r) => Math.max(top, r.id), 0) + 1 };
    this.write([...rows, row]);
    return Promise.resolve(row);
  }

  protected override updateRow(key: number, changes: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'update' }));
    rows[at] = { ...rows[at], ...changes, id: key };
    this.write(rows);
    return Promise.resolve(rows[at]);
  }

  protected override removeRow(key: number): Promise<void> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'remove' }));
    rows.splice(at, 1);
    this.write(rows);
    return Promise.resolve();
  }

  private read(): Task[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Task[];
    } catch {
      return [];
    }
  }

  private write(rows: Task[]) {
    localStorage.setItem(KEY, JSON.stringify(rows));
  }
}
```
