# Data layer: REST

> Data layer · @motifx-community/data 0.1.0-beta.5

`RestAdapter` connects a data source to a REST endpoint: one URL loads, finds, inserts, updates and removes rows over HTTP and JSON. The protocol has a plain default, and every part of it can be replaced to match an existing service.

## Creating a REST adapter

`url` names the collection and `key` the key field; several field names make a composite key (the key is then an object of those fields), and a function reads the key from a row. The adapter also takes the options every adapter shares (`fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](datalayer-api.md), and the HTTP options of [Requests](#requests).

```tsx
import { data } from '@motifx-community/data';

const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  timeoutMs: 15_000,
  retry: { retries: 2 },
});

const source = new data.DataSource<Order, number>({ adapter: orders, pageSize: 20 });
```

## The default protocol

Five requests cover the whole adapter. Bodies are sent as JSON with `Content-Type: application/json`, and every request asks for JSON with `Accept: application/json`.

| Request | Operation | Answer |
| --- | --- | --- |
| `GET url` | Loads rows. The query carries the paging, the sorting and the filter (below). | The rows: an array, or an object such as `{ "rows": [...], "total": 123 }`. |
| `GET url/key` | Finds one row (`byKey`). `select` and `expand` go as comma-joined query parameters. | The row as JSON. A `404` resolves to `undefined`. |
| `POST url` | Inserts a row. The body is the new row as JSON. | The saved row, or only the fields the server adds (the new key); an empty answer keeps the sent values. |
| `PATCH url/key` | Updates a row. The body holds only the changed fields. `updateMethod` picks another method. | Read in the same way as the answer to an insert. |
| `DELETE url/key` | Removes a row. | Any success status; the body is ignored. |

A load writes its query with these parameters; the query string encodes spaces as `%20` and leaves `$`, `,`, `/`, `:` and `@` readable.

| Parameter | Description |
| --- | --- |
| `skip` | Rows to skip, a plain number; sent only when a page is asked for. |
| `take` | Rows to take, a plain number; sent only when a page is asked for. |
| `count=true` | Sent when the caller asks for the number of matching rows. The answer must then carry the total. |
| `sort=name,-date` | The sort fields, comma-joined, `-` before a descending one; sent only when there is a sort. |
| `filter` | The [filter expression](datalayer-queries.md) as JSON: `{"field":"city","op":"=","value":"İzmir"}`. |
| `select` | The fields to return, comma-joined. |
| `expand` | Related data to include, comma-joined; meant for backends that take it. |
| `…params` | Every entry of the operation's `params` option is appended as it is, and overrides a parameter of the same name. |

```tsx
GET /api/orders?skip=5&take=5&count=true&sort=-amount&filter={"field":"city","op":"=","value":"İzmir"}
```

A load's answer is read by `defaultReadRows`. An array is taken as the rows themselves; when a count was asked for and no page was, its length serves as the total. Any other answer is read as an object: the rows are its first array among `rows`, `items`, `data` and `value`, the total its first number among `total`, `totalCount`, `count` and `@odata.count`. When `count=true` was sent, the answer must carry the total; a load without one fails with `MJD104`. A total that stands in a header instead is read with `readRows` ([below](#custom)).

An insert or update may answer with the whole saved row, with only the fields the server adds or changes, or with nothing. An answer that holds every sent field replaces them, a smaller one is merged over the sent values, and an empty one keeps them; `insert` resolves to the saved row either way, so a key the server assigns reaches the caller.

```tsx
/** An order, as the service in the page stores it. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  amount: number;
}

const CUSTOMERS = ['Aylin Demir', 'Jonas Weber', 'Mia Novak', 'Elif Aksoy', 'Leo Fischer', 'Sara Lund'];
const CITIES = ['Ankara', 'İzmir', 'Vienna', 'Ljubljana', 'Oslo'];

/** `n` invented orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 3) % CITIES.length],
    amount: (((i + 7) * 7919) % 48_000) / 100,
  }));
}
```

The service above runs in the page: the adapter's `fetch` option answers the default protocol from orders in memory, computing each load with `queryArray`, the data layer's memory engine. The log lists every request as it was sent, the URL decoded. Adding, changing or deleting a row sends one request and no reload: the data source applies the saved change to the rows it holds, as [DataSource](datalayer-source.md#keys) describes.

## Writing the server

A backend that answers the default protocol needs no adapter options at all. What it must do:

- Answer JSON with a JSON `Content-Type`. A body of another type is kept as text, and a load then finds no rows.

- Apply the query in order: `filter`, then `sort`, then `skip` and `take`. With `count=true`, return the number of rows the filter leaves, not the length of the page.

- Answer an insert with the saved row, or at least with the fields the server assigned, the new key first of all. An update may answer the row or nothing; a remove's answer is ignored. A `204` and an empty body are both read as no body.

- Answer `404` for a key that does not exist: `byKey` then resolves to `undefined`, and an update or remove fails as `MJD204`.

- Reject invalid values with `400` or `422` and say why: a message in `message`, `error`, `error.message` or `title`, and messages by field in `errors`, an object whose keys are field names, as an HTTP problem-details answer writes them. They surface as the `fields` of a `DataError` with code `MJD202`.

- Use `409` for a key that exists, `412` for a row changed since it was read, and `428` for a save that needs the row as it was read; [Requests](#requests) maps every status to its error code.

## Changing the protocol

`itemUrl` names the address of one row where it is not `url/key`. `updateMethod` picks the method of an update, `'PUT'` for a service that replaces rows. `loadQuery` writes a load's query as an object of parameters; entries that are `null` or `undefined` are left out. `readRows` reads a load's answer into `{ rows, total }` and also gets the response, so a total that stands in a header is read too. `readSaved` reads what an insert or update answers.

```tsx
const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  itemUrl: (key) => `/api/orders(${key})`,
  updateMethod: 'PUT',
  loadQuery: (o) => ({ ...data.defaultLoadQuery(o), take: undefined, limit: o.take }),
  readRows: (body, options, response) => ({
    rows: body as Order[],
    total: Number(response.headers.get('X-Total-Count')),
  }),
});
```

The defaults are exported as `defaultLoadQuery`, `defaultReadRows` and `defaultReadSaved`, so a replacement can build on them instead of starting over, as `loadQuery` does above.

## Batches

A save that carries several changes sends them one by one, unless `batch` names an endpoint that takes them in one request. The changes go to `batch.url` (`POST` by default) with the body `batch.write(changes)` writes; each change is `{ type: 'insert', data }`, `{ type: 'update', key, data, original? }` or `{ type: 'remove', key, original? }`. `batch.read(body, changes)` reads the answer into one result per change, in order: `{ ok: true, row? }`, the row read as a single save's answer is, or `{ ok: false, error }`. A change the answer misses fails with `MJD104`; a failed change does not stop the others, and `save` resolves with one outcome per change. When several changes travel together is decided by the caller: [Tracking and saving changes](datalayer-changes.md) explains the save modes.

```tsx
batch: {
  url: '/api/orders/batch',
  write: (changes) => changes,
  read: (body, changes) =>
    (body as { ok: boolean; row?: Order; message?: string }[]).map((r) =>
      r.ok ? { ok: true, row: r.row } : { ok: false, error: new Error(r.message) },
    ),
},
```

## What the endpoint cannot do

A REST endpoint is taken to filter, sort, page, count and select, and to insert, update and remove; grouping and summaries always run in memory over the rows it answers, and pivots need `pivot`. When a service does less, `capabilities` turns features off, `capabilities: { filter: false }` for example: the adapter stops sending that part of a query, loads the rows without it and runs the rest in memory, moving paging and counting there too where filtering or sorting in memory needs every matching row first. The [overview](datalayer.md#capabilities) explains what runs where.

## Requests

`RestAdapter` extends `HttpAdapter`, as `ODataAdapter` and `SoapAdapter` do; the options and events of this section are shared by all three. Every request starts as an `HttpRequest`: the operation, the method, the URL without its query, the query as `URLSearchParams`, the headers, the body and the caller's signal. `Accept: application/json` is set first, then the `headers` option writes over it: fixed headers, or a function called for every request, asynchronous if need be. `onRequesting` fires next and `beforeSend` runs after it; both may change any part of the request or set `cancel`, which fails the operation with `MJD106` before anything is sent.

The request is sent with the `fetch` option, the global `fetch` by default. `timeoutMs` fails a try that has no answer in time (`MJD102`). `retry` retries with the core's `RetryOptions`, and only transient failures by default: no answer, a timeout, or status 408, 429 or 5xx; each try gets the whole `timeoutMs` again. `resilience` replaces `retry` with a whole core policy, a circuit breaker, a bulkhead or a rate limiter among them; a request such a policy holds back fails as `MJD107`, `MJD108` or `MJD109`.

`afterReceive` sees every answer, error statuses too, before the adapter reads it, and may change `status` or `body`, or throw; `onResponded` fires after it, with `durationMs`. Both run per try, so a retried request reports each answer. A status outside 200–299 then becomes a `DataError`: `readError` reads the backend's own error format first (return nothing to fall back), the body is read for a message (`message`, `error`, `error.message` or `title`) and for messages by field (`errors` as an object, or `error.details` as `[{ target, message }]`), and the status picks the code. The [API reference](datalayer-api.md#errors) describes every code.

| Code | Kind | When |
| --- | --- | --- |
| `MJD101` | `network` | No answer: the request itself failed. |
| `MJD102` | `timeout` | No answer within `timeoutMs`. |
| `MJD103` | `http` | An error status no other code claims; `status` holds it, and the message is read from the body. |
| `MJD104` | `parse` | The answer could not be read: a body that is not valid JSON, or rows or a total missing where they are required. |
| `MJD105` | `abort` | The caller's `signal` cancelled the request. |
| `MJD106` | `abort` | An `onRequesting` listener or `beforeSend` set `cancel`. |
| `MJD107 MJD108 MJD109` | `held` | A `resilience` policy held the request back: the circuit is open, too many requests are waiting, or the rate limit is reached. |
| `MJD202` | `validation` | A `400` or `422` with a message or messages by field; `fields` holds them. Without either text the status falls to `MJD103`. |
| `MJD203` | `conflict` | A `409`: a row with this key exists. |
| `MJD204` | `not-found` | A `404` on `byKey` (which resolves to `undefined` instead of failing), update or remove. |
| `MJD205` | `conflict` | A `412`: the row was changed elsewhere since it was read. |
| `MJD305` | `invalid` | A `428`: the backend needs the row as it was read (`original`) to save this change. |

```tsx
/** An order, as the service in the page stores it. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  amount: number;
}

const CUSTOMERS = ['Aylin Demir', 'Jonas Weber', 'Mia Novak', 'Elif Aksoy', 'Leo Fischer', 'Sara Lund'];
const CITIES = ['Ankara', 'İzmir', 'Vienna', 'Ljubljana', 'Oslo'];

/** `n` invented orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 3) % CITIES.length],
    amount: (((i + 7) * 7919) % 48_000) / 100,
  }));
}
```

Above, a `headers` function stamps a fresh token on every request, `readRows` unwraps an envelope of the service's own, and a rejected save surfaces as a `DataError` with code `MJD202` and its messages by field. The common envelopes, `rows`, `items`, `data` or `value` with their totals, need no `readRows`: the default reads them.

## Pivots

`pivot: { url }` names an endpoint that computes pivots: a pivot's options go to it as a JSON body (`POST` by default), and the same endpoint answers the parts a view loads as it scrolls, each body marked with `kind`. Without `pivot`, the matching rows are loaded and the pivot is grouped in memory. The bodies, the answers and the options (`method`, `write`, `read`, `window`, `blocks`) are described in [Pivots and loading in parts](datalayer-pivot.md#rest).

## API reference

`RestAdapterOptions` extends `HttpAdapterOptions` below and the shared `DataAdapterOptions` (`key`, `fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](datalayer-api.md).

| Option | Default | Description |
| --- | --- | --- |
| `url` | — | The address of the collection: loads and inserts go to it, and `url/key` names one row. |
| `itemUrl` | `url/key` | The address of one row, `(key) => string`. The default appends the key to `url`; a composite key writes one segment per key field, each URI-encoded. |
| `updateMethod` | `'PATCH'` | The HTTP method of an update. |
| `loadQuery` | `defaultLoadQuery` | Writes the query parameters of a load from the [load options](datalayer-api.md); entries that are `null` or `undefined` are left out. |
| `readRows` | `defaultReadRows` | Reads a load's answer into `{ rows, total }`. It also gets the `HttpResponse`, for a total that stands in a header. |
| `readSaved` | `defaultReadSaved` | Reads what an insert or update answers: the body when it is an object, else nothing. |
| `batch` | — | An endpoint that takes many changes in one request ([Batches](#batch)). |
| `pivot` | — | An endpoint that computes pivots ([Pivots](datalayer-pivot.md#rest)); without it a pivot is grouped in memory. |

### HttpAdapterOptions

| Option | Default | Description |
| --- | --- | --- |
| `fetch` | the global `fetch` | Sends the requests: give a wrapped `fetch`, or a function that answers in the page, as the examples here do. |
| `headers` | — | Fixed headers, or a function called for every request (the current token, for example); it may answer asynchronously. |
| `credentials` | — | The `credentials` of every request (`'include'` sends cookies to another origin). |
| `beforeSend` | — | Runs before a request is sent and may change any part of it or set `cancel`; it may be async. |
| `afterReceive` | — | Sees every answer (error statuses too) before the adapter reads it; it may change `status` or `body`, or throw. |
| `timeoutMs` | — | Fails a try that has no answer in this many milliseconds (`MJD102`); without it, a request waits as long as the browser does. |
| `retry` | — | The core's `RetryOptions` (`retries`, `delay`, `backoff`, `jitter`, `onRetry`); only transient failures are retried by default. |
| `resilience` | — | A whole core resilience policy, used instead of `retry`. |
| `readError` | — | Reads an error answer in the backend's own format into a `DataError`; return nothing for the built-in reader. |
| `errorTextLength` | `300` | An error answer that is plain text becomes the message up to this many characters. |

Every HTTP adapter also has two events:

| Event | Description |
| --- | --- |
| `onRequesting` | Occurs for every request before it is sent, with the `HttpRequest`; listeners may change it or set `cancel`. |
| `onResponded` | Occurs for every answer, with the `HttpResponse`; a retried request reports each try. |

### HttpRequest

| Member | Description |
| --- | --- |
| `operation` | What the request does: `'load'`, `'count'`, `'byKey'`, `'insert'`, `'update'`, `'remove'` or `'save'`. Read-only. |
| `method` | The HTTP method. |
| `url` | The address without its query parameters; those stand in `query`. |
| `query` | The query parameters, a `URLSearchParams`. |
| `headers` | The headers, a `Headers`; `Accept: application/json` is already set. |
| `data` | The body as a value, sent as JSON with `Content-Type: application/json` unless `body` is set. |
| `body` | The raw body (`BodyInit`); set, it is sent as it is and `data` is left alone. |
| `credentials` | The request's `credentials`. |
| `signal` | The caller's `AbortSignal`, when one was given. Read-only. |
| `cancel` | Set it `true` to cancel: nothing is sent and the operation fails with `MJD106`. |

### HttpResponse

| Member | Description |
| --- | --- |
| `request` | The request this is the answer to. |
| `status` | The HTTP status; `afterReceive` may change it. |
| `statusText` | The status text. |
| `headers` | The answer's headers. |
| `body` | The parsed JSON, the text when the answer is not JSON, or `null` when it is empty; `afterReceive` may change it. |
| `durationMs` | How long the try took, in milliseconds. |

### RestBatch

| Member | Default | Description |
| --- | --- | --- |
| `url` | — | The address the changes are sent to. |
| `method` | `'POST'` | The HTTP method. |
| `write` | — | Writes the body from the changes; it is sent as JSON. |
| `read` | — | Reads the answer into one result per change, in order: `{ ok: true, row? }` or `{ ok: false, error }`. |

## Feedback

Loading issues…

## Example files

`Protocol.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';
import { ordersService, type ServiceCall } from './orders-service';

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 70 },
  { field: 'customer', title: 'Customer', flex: 1 },
  { field: 'city', title: 'City', width: 110 },
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },
];

/** Every request of the default protocol, answered by the service in the page and listed as it is sent. */
export default function Protocol() {
  const s = reactive({ log: [] as ServiceCall[], filtered: false, sorted: false, note: '' });
  const adapter = new data.RestAdapter<Order, number>({
    url: '/api/orders',
    key: 'id',
    fetch: ordersService(makeOrders(23), (call) => {
      s.log.unshift(call);
      if (s.log.length > 12) s.log.pop();
    }),
  });
  const orders = new data.DataSource<Order, number>({ adapter, loadMode: 'page', pageSize: 5 });
  const first = () => orders.rows[0];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button
          text="Filter: İzmir"
          variant={() => (s.filtered ? 'solid' : 'outline')}
          onclick={() => {
            s.filtered = !s.filtered;
            void orders.setFilter(s.filtered ? data.where('city', '=', 'İzmir') : null);
          }}
        />
        <Button
          text="Sort by amount"
          variant={() => (s.sorted ? 'solid' : 'outline')}
          onclick={() => {
            s.sorted = !s.sorted;
            void orders.setSort(s.sorted ? [{ field: 'amount', dir: 'desc' }] : []);
          }}
        />
        <Button text="Next page" variant="outline" onclick={() => void orders.setPage((orders.pageIndex + 1) % (orders.pageCount || 1))} />
        <Button text="Find order 7" variant="outline" onclick={() => void adapter.byKey(7).then((row) => (s.note = row ? `Order 7: ${row.customer}, ${row.amount}` : 'No order 7.'))} />
        <Button text="Add" variant="outline" onclick={() => void adapter.insert({ customer: 'Mia Novak', city: 'Vienna', amount: 180 })} />
        <Button
          text="Change the first row"
          variant="outline"
          onclick={() => {
            const row = first();
            if (row) void adapter.update(row.id, { amount: Math.round(row.amount) + 5 });
          }}
        />
        <Button
          text="Delete the first row"
          variant="outline"
          onclick={() => {
            const row = first();
            if (row) void adapter.remove(row.id);
          }}
        />
      </Stack>
      <Stack>
        <DataGrid
          class="rest-protocol-grid"
          style="block-size: 17rem"
          dataSource={orders}
          columns={columns}
          label="Orders from the service in the page"
          locale="en"
        />
        <div role="log" aria-label="Requests" tabindex="0" style="max-block-size: 12rem; overflow: auto; font-size: 0.85em">
          {s.log.map((c) => (
            <div key={c.id} style="margin-block-end: 0.4rem">
              <div>
                <code>{`${c.method} ${c.url}`}</code> <span>{`→ ${c.status}`}</span>
              </div>
              {c.body ? (
                <div>
                  <code>{c.body}</code>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Stack>
      <output>{() => s.note}</output>
    </>
  );
}
```

`orders-service.ts`

```tsx
import { data } from '@motifx-community/data';
import type { Order } from './orders';

/** One request as the service saw it: the method, the URL decoded, the body, and the status it answered. */
export interface ServiceCall {
  id: number;
  method: string;
  url: string;
  body?: string;
  status: number;
}

let callId = 0;

/**
 * A REST service in the page at `/api/orders`: it answers the default protocol from orders in memory,
 * computing each load with the data layer's memory engine, and reports every call. Nothing leaves the page.
 */
export function ordersService(rows: Order[], report: (call: ServiceCall) => void) {
  let nextId = rows.length + 1;
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  return async (input: string, init: RequestInit): Promise<Response> => {
    const url = new URL(input, location.origin);
    const answer = (response: Response) => {
      report({ id: ++callId, method: init.method ?? 'GET', url: decodeURIComponent(input), body: init.body ? String(init.body) : undefined, status: response.status });
      return response;
    };

    if (url.pathname === '/api/orders' && init.method === 'GET') {
      const q = url.searchParams;
      const sort = q
        .get('sort')
        ?.split(',')
        .map((s): data.SortItem => (s.startsWith('-') ? { field: s.slice(1), dir: 'desc' } : { field: s, dir: 'asc' }));
      const result = data.queryArray(rows, {
        filter: q.has('filter') ? JSON.parse(q.get('filter')!) : undefined,
        sort,
        skip: q.has('skip') ? Number(q.get('skip')) : undefined,
        take: q.has('take') ? Number(q.get('take')) : undefined,
        count: q.get('count') === 'true',
      });
      return answer(json({ rows: result.rows, total: result.total }));
    }
    if (url.pathname === '/api/orders' && init.method === 'POST') {
      const row = { ...(JSON.parse(String(init.body)) as Order), id: nextId++ };
      rows.push(row);
      return answer(json(row, 201));
    }

    const id = Number(url.pathname.slice('/api/orders/'.length));
    const row = rows.find((r) => r.id === id);
    if (!row) return answer(json({ message: `No order ${id}.` }, 404));
    if (init.method === 'GET') return answer(json(row));
    if (init.method === 'PATCH') return answer(json(Object.assign(row, JSON.parse(String(init.body)))));
    rows.splice(rows.indexOf(row), 1);
    return answer(new Response(null, { status: 204 }));
  };
}
```

`orders.ts`

```tsx
/** An order, as the service in the page stores it. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  amount: number;
}

const CUSTOMERS = ['Aylin Demir', 'Jonas Weber', 'Mia Novak', 'Elif Aksoy', 'Leo Fischer', 'Sara Lund'];
const CITIES = ['Ankara', 'İzmir', 'Vienna', 'Ljubljana', 'Oslo'];

/** `n` invented orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 3) % CITIES.length],
    amount: (((i + 7) * 7919) % 48_000) / 100,
  }));
}
```

`Requests.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack } from '@motifx-community/ui';
import type { Order } from './orders';

const ROWS: Order[] = [
  { id: 1, customer: 'Aylin Demir', city: 'İzmir', amount: 420 },
  { id: 2, customer: 'Jonas Weber', city: 'Vienna', amount: 310 },
  { id: 3, customer: 'Mia Novak', city: 'Ljubljana', amount: 150 },
];

/** A service in the page that wraps loads in an envelope of its own and rejects every save with field messages. */
function envelopeService(report: (line: string) => void) {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  return async (input: string, init: RequestInit): Promise<Response> => {
    report(`${init.method} ${decodeURIComponent(input)} · authorization: ${new Headers(init.headers).get('authorization') ?? ''}`);
    if (init.method === 'GET') return json({ result: { items: ROWS }, meta: { matches: ROWS.length } });
    return json({ title: 'The order is not valid.', errors: { amount: ['Must be more than zero.'] } }, 422);
  };
}

/** A token header on every request, an envelope read with `readRows`, and an error answer become a `DataError`. */
export default function Requests() {
  const s = reactive({ lines: [] as { id: number; text: string }[] });
  let lineId = 0;
  let tokenNo = 0;
  const say = (text: string) => s.lines.unshift({ id: ++lineId, text });

  const adapter = new data.RestAdapter<Order, number>({
    url: '/api/orders',
    key: 'id',
    fetch: envelopeService(say),
    headers: () => ({ Authorization: `Bearer token-${++tokenNo}` }),
    readRows: (body) => {
      const b = body as { result: { items: Order[] }; meta: { matches: number } };
      return { rows: b.result.items, total: b.meta.matches };
    },
  });
  adapter.onResponded((r) => say(`→ ${r.status} ${r.statusText} in ${r.durationMs} ms`));

  const load = async () => {
    const result = await adapter.load({ count: true });
    say(`→ ${result.rows.length} rows, total ${result.total}`);
  };
  const save = async () => {
    try {
      await adapter.insert({ customer: 'New customer', amount: 0 });
    } catch (error) {
      const e = error as data.DataError;
      say(`→ ${e.code} (${e.kind}): ${e.plainMessage} · fields: ${JSON.stringify(e.fields)}`);
    }
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Load" variant="outline" onclick={() => void load()} />
        <Button text="Save an invalid order" variant="outline" onclick={() => void save()} />
      </Stack>
      <div role="log" aria-label="Requests" style="font-size: 0.85em">
        {s.lines.map((l) => (
          <div key={l.id}>
            <code>{l.text}</code>
          </div>
        ))}
      </div>
    </>
  );
}
```
