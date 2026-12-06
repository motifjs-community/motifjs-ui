# Data layer: OData

> Data layer · @motifx-community/data 0.1.0-beta.3

`ODataAdapter` reads and writes an OData v4 entity set. Filtering, sorting, paging, counting, `$select` and `$expand` run on the service, summaries and pivots too where it supports `$apply`, and writes carry the row's `@odata.etag`, so a change made elsewhere is detected rather than overwritten.

## Creating an OData adapter

```tsx
import { data } from '@motifx-community/data';

const orders = new data.ODataAdapter<Order, number>({
  url: 'https://host/odata/Orders',
  key: 'OrderId',
  fields: { OrderedOn: 'datetime', ShippedOn: 'date', RowGuid: 'guid' },
  collections: ['Tags'],
});

const page = await orders.load({
  filter: data.where('ShipCity', 'contains', 'ber'),
  sort: [{ field: 'OrderedOn', dir: 'desc' }],
  take: 50,
  count: true,
  expand: ['Customer', 'Lines.Product'],
});
```

`url` names the entity set: loads read it with `GET`, inserts post to it, and the address up to the set's name is the service root, used for `$batch` and relative next links. `key` names the key field or fields; `byKey`, `update` and `remove` address one row as `url(5)`, `url('4-B')` or `url(OrderId=7,Line=2)`, the literals written by the key fields' types. A key the default cannot write, or a `key` given as a function, takes `itemUrl`, a function from the key to the row's address.

`fields` declares the field types, which decide how values are written in `$filter` and in key addresses:

| Type | Literal | Notes |
| --- | --- | --- |
| `string` | `'O''Brien'` | Text in single quotes; a quote in the value is doubled. |
| `number` | `12.5` | `Infinity` is written as `INF`, `-Infinity` as `-INF`. |
| `boolean` | `true` | Written as `true` or `false`. |
| `date` | `2024-03-05` | A calendar day: a `Date` value is written as its local day, the way `date` fields compare in memory. |
| `datetime` | `2024-03-05T10:00:00.000Z` | A moment, in ISO form. |
| `guid` | `0f8fad5b-d9cb-469f-a165-70867728950e` | Without quotes; a value that is not a GUID is refused. |

A value a declared type cannot hold, such as text in a `number` field or a malformed GUID, rejects the operation with `MJD302` before any request is sent. `collections` names the fields that hold a list of values; [conditions on them](#filters) are written with `any()`. `readRow` changes each row read from the service, such as date strings into `Date` values.

The adapter extends the HTTP options every HTTP adapter shares, `fetch`, `headers`, `beforeSend`, `timeoutMs`, `retry` and the rest: see [Requests](datalayer-rest.md#requests). The shared adapter contract, its options and its events are on [Custom adapters and API](datalayer-api.md).

## Queries on the service

`load` turns its [load options](datalayer-queries.md) into OData system query options and reads the rows from the `value` array of the answer, with `@odata.count` as `total` when it asked for one:

| Load option | Query option | What is sent |
| --- | --- | --- |
| `filter` | `$filter` | The text of [How filters are written](#filters). A filter that keeps every row sends no `$filter` at all; one that keeps none is sent as `$filter=false`. |
| `sort` | `$orderby` | The fields joined with commas, `desc` after a descending one: `Freight desc,Customer/Name`. A dotted path is written with slashes. |
| `skip` | `$skip` | Left off at 0. |
| `take` | `$top` | `take: 0` together with `count` asks for the total alone, which is how `count()` counts. |
| `count` | `$count=true` | The service answers the number of matching rows in `@odata.count`, returned as `total`. |
| `select` | `$select` | The field paths, joined with commas, dots written as slashes. |
| `expand` | `$expand` | Related data. A nested path becomes a nested expand: `Lines.Product` is sent as `Lines($expand=Product)`. A path that already holds `(` is used as written. |
| `params` | — | Sent as they are: query parameters of the service's own, such as `$search`. |

`byKey` sends `$select` and `$expand` the same way, to the row's address. A load with `group` is not translated: OData has no grouped row answer, so the rows the filter leaves are loaded whole and grouped, sorted, paged and counted in memory ([Filtering, sorting and grouping](datalayer-queries.md)).

The example builds a query from its controls and sends it through the adapter. The service runs in the page, over twelve invented orders, and reads nothing but the URL it is asked, so the rows can never contradict the request; the URL is shown decoded. An emptied city box drops its condition from the `$filter`, and with every filter control cleared no `$filter` is sent at all.

```tsx
// Invented rows behind the in-page OData service: orders with a customer, lines with a product, and tags.
export interface Customer {
  id: number;
  name: string;
  city: string;
}

export interface Product {
  id: number;
  name: string;
}

export interface OrderLine {
  id: number;
  order: number;
  product: number;
  units: number;
}

export interface Order {
  id: number;
  customerId: number;
  city: string;
  /** A calendar day, as an OData date property answers. */
  orderedOn: string;
  freight: number;
  tags: string[];
}

export const customers: Customer[] = [
  { id: 1, name: 'Elif Demir', city: 'Oslo' },
  { id: 2, name: 'Can Yılmaz', city: 'Berlin' },
  { id: 3, name: 'Zeynep Kaya', city: 'İzmir' },
  { id: 4, name: 'Mert Şahin', city: 'Lisbon' },
];

export const products: Product[] = [
  { id: 1, name: 'Walnut desk' },
  { id: 2, name: 'Brass lamp' },
  { id: 3, name: 'Wool rug' },
  { id: 4, name: 'Oak shelf' },
  { id: 5, name: 'Glass vase' },
];

export const orders: Order[] = [
  { id: 1, customerId: 1, city: 'Oslo', orderedOn: '2026-01-12', freight: 42.5, tags: ['express'] },
  { id: 2, customerId: 2, city: 'Berlin', orderedOn: '2026-02-03', freight: 18, tags: ['gift'] },
  { id: 3, customerId: 3, city: 'İzmir', orderedOn: '2026-02-21', freight: 96.2, tags: ['fragile', 'express'] },
  { id: 4, customerId: 1, city: 'Bergen', orderedOn: '2026-03-15', freight: 7.75, tags: [] },
  { id: 5, customerId: 4, city: 'Lisbon', orderedOn: '2026-04-02', freight: 130, tags: ['fragile'] },
  { id: 6, customerId: 2, city: 'Hamburg', orderedOn: '2026-05-19', freight: 55.4, tags: ['express', 'gift'] },
  { id: 7, customerId: 3, city: 'Ankara', orderedOn: '2026-06-08', freight: 23.9, tags: [] },
  { id: 8, customerId: 1, city: 'Oslo', orderedOn: '2026-07-27', freight: 61, tags: ['gift'] },
  { id: 9, customerId: 4, city: 'Porto', orderedOn: '2026-08-14', freight: 12.3, tags: ['express'] },
  { id: 10, customerId: 2, city: 'Berlin', orderedOn: '2026-09-05', freight: 88.8, tags: ['fragile'] },
  { id: 11, customerId: 3, city: 'İzmir', orderedOn: '2026-10-22', freight: 34, tags: ['gift', 'express'] },
  { id: 12, customerId: 1, city: 'Bodø', orderedOn: '2026-11-10', freight: 150.25, tags: [] },
];

export const orderLines: OrderLine[] = [
  { id: 1, order: 1, product: 1, units: 2 },
  { id: 2, order: 1, product: 3, units: 1 },
  { id: 3, order: 2, product: 2, units: 4 },
  { id: 4, order: 3, product: 5, units: 6 },
  { id: 5, order: 4, product: 4, units: 1 },
  { id: 6, order: 5, product: 5, units: 12 },
  { id: 7, order: 6, product: 2, units: 2 },
  { id: 8, order: 6, product: 1, units: 1 },
  { id: 9, order: 7, product: 3, units: 3 },
  { id: 10, order: 8, product: 4, units: 5 },
  { id: 11, order: 9, product: 2, units: 1 },
  { id: 12, order: 10, product: 5, units: 8 },
  { id: 13, order: 11, product: 1, units: 1 },
  { id: 14, order: 12, product: 3, units: 2 },
];
```

## How filters are written

The `$filter` keeps exactly the rows the same [filter](datalayer-queries.md) keeps in memory. Text compares without case through `tolower()`, the value lowered in the adapter's `locale`; `ignoreCase: false`, or `caseSensitive` on one condition, compares as written. Blank means `null`, and for a declared `string` field also empty or only spaces.

| Operator | What is written | Empty values |
| --- | --- | --- |
| `=` | `tolower(City) eq 'oslo'` | An empty value becomes the blank test of `isblank`. |
| `<>` | `tolower(City) ne 'oslo'` | Rows without a value are kept; an empty value becomes the test of `isnotblank`. |
| `<  <=  >  >=` | `Freight gt 5` | An empty value keeps no rows. |
| `between` | `(Freight ge 10 and Freight le 20)` | A `null` end is left off; with both ends open, the rows with a value are kept. |
| `in` | `(Freight eq 1 or Freight eq 2)` | An empty value in the list compares with `null`; an empty list keeps no rows. |
| `notin` | `(tolower(City) ne 'oslo' and City ne null)` | Rows without a value are kept; an empty list keeps every row. |
| `contains  startswith  endswith` | `contains(tolower(City),'os')` | An empty text value filters nothing out, like an empty filter box. |
| `notcontains` | `(City eq null or not contains(tolower(City),'os'))` | Rows without a value are kept; an empty text value filters nothing out. |
| `isblank` | `(City eq null or trim(City) eq '')` | For a field not declared `string`, only `City eq null`. |
| `isnotblank` | `(City ne null and trim(City) ne '')` | For a field not declared `string`, only `City ne null`. |

A condition that keeps every row drops out of an `and`, and one that keeps no rows decides it; in an `or` the roles turn around. A filter reduced to keeping every row sends no `$filter`; one reduced to keeping none is sent as `$filter=false`.

A condition on a field named in `collections` holds when one of the row's values passes it: `where('Tags', '=', 'gift')` is written as `Tags/any(x: tolower(x) eq 'gift')`. With `<>`, `notin` and `notcontains` it holds when none does, `not Tags/any(…)`, and a list is blank when none of its values is not blank, an empty list too: `isblank` becomes `not Tags/any(x: x ne null)`.

A condition with `interval` compares the field through OData's date functions: `year(OrderedOn) eq 2024`, months with `month()`, days of the month with `day()`, calendar days with `date()`, quarters as `(month(OrderedOn) add 2) div 3`, and a number interval as `floor(Freight div 100.0) mul 100`. No OData function reads the day of the week: `canFilter` returns `false` for such a filter, and a caller that can split its filter keeps that condition in memory and sends the rest, as the kit's pivot drill-down does. A `load` given a filter the service cannot write is refused with `MJD302`.

`toODataFilter` writes the same text for requests of your own, and `odataLiteral` writes one value:

```tsx
import { data } from '@motifx-community/data';

const text = data.toODataFilter(
  data.and(data.where('City', 'contains', 'ber'), data.where('OrderedOn', '>=', new Date(2026, 0, 1)))!,
  { fields: { OrderedOn: 'date' }, locale: 'en-US' },
); // contains(tolower(City),'ber') and OrderedOn ge 2026-01-01

const name = data.odataLiteral("O'Brien", 'string'); // 'O''Brien'
```

## Paging by the service

A service may answer fewer rows than asked and point to the rest with `@odata.nextLink`. The adapter follows the link until the rows asked for are there, so one `load` resolves to the whole page it was asked, whatever the service's own page size; past `take` rows it stops following and cuts the extra rows of the last answer. A relative link is resolved against the service root. Answers to `$apply` reads are followed the same way, or the groups past the first answer would be missing. `followNextLink: false` keeps each first answer as it is.

## Aggregation

With `aggregation: true` the service computes summaries: a load with `summary` sends one `$apply` read beside the row read, and a load that asks only for summaries (`take: 0`, no `count`) sends the `$apply` read alone. The summary types map to the OData aggregation methods, `avg` to `average` and `countDistinct` to `countdistinct`. Without `aggregation`, the matching rows are loaded and summed in memory.

```tsx
GET https://host/odata/Orders?$apply=filter(Freight gt 5)/aggregate(Freight with sum as s0,$count as s1)
```

Pivots are computed on the service the same way: one `$apply` per pair of depths of the axes, the rows filtered, grouped and aggregated in one expression, and the parts a view reads as it scrolls, the members of a level paged with `$orderby`, `$skip`, `$top` and `$count`. A service orders empty values its own way, so the empty member never reaches `$orderby`: it is read apart and placed here. [Pivots and loading in parts](datalayer-pivot.md#odata) describes the requests, the orders by a measure and what a server answers.

```tsx
GET https://host/odata/Orders?$apply=filter(Freight gt 5)/groupby((ShipCountry,ShipCity),aggregate($count as _n,Freight with sum as _m0))
```

The object form of `aggregation` says what the service does beyond `aggregate` and `groupby`. A pivot level with an interval needs `compute: true`, a service that computes values (`year()`, `month()`, `day()`, `date()`, `floor()`); without it such a pivot is grouped in memory, and one by the day of the week always is. `conditional: true` says the service takes `case` in `compute` (OData 4.01), which lets members ordered by a measure in a member of the other axis be counted and paged there. `pageSize` asks long ordered reads in pages of that many rows, and `batch: true` sends a pivot's reads in one `$batch` request. A `keep` of expanded members becomes a plain `filter(…)` with the same date functions and needs no `compute`.

## Writing

`insert` posts the values to the entity set, `update` sends `PATCH` to the row's address with the changed fields only (`updateMethod: 'PUT'` changes the method for a service that replaces the row), and `remove` sends `DELETE`. Values of `date` fields go as days, and `@odata.` annotations stay out of the body. [ChangeTracker](datalayer-changes.md) builds these calls from edits and passes `original` by itself.

`update` and `remove` send the `@odata.etag` of the row given as `original` as `If-Match`, so the service saves only over the version that was read. A row changed elsewhere answers 412, and the save rejects with `MJD205`; a service that needs the version and did not get one answers 428, which becomes `MJD305`. Writes ask for the saved row back with `Prefer: return=representation` and resolve to it, the service's computed fields and new `@odata.etag` included; an answer without a body still carries the new version in its `ETag` header. `returnSavedRow: false` turns the preference off.

With `batch: true`, `save` sends all changes as one `$batch` request, a `multipart/mixed` `POST` to the service root plus `$batch`. Every change is one part with its own method, address and headers, addressed in full, and `Prefer: odata.continue-on-error` asks the service to try them all, as `save` promises; the answers are matched to the changes by `Content-ID`, one outcome each. `batch: { allOrNothing: true }` puts the changes in one change set instead: the service saves all of them or none, no `Prefer` is sent, and a failed change set answers one error, which every change of the save gets.

```tsx
POST https://host/odata/$batch
OData-Version: 4.0
Content-Type: multipart/mixed; boundary=batch_1
Prefer: odata.continue-on-error

--batch_1
Content-Type: application/http
Content-ID: 1

PATCH https://host/odata/Orders(1) HTTP/1.1
Content-Type: application/json
If-Match: W/"3"
Prefer: return=representation

{"Freight":12}
--batch_1
Content-Type: application/http
Content-ID: 2

DELETE https://host/odata/Orders(2) HTTP/1.1
If-Match: W/"5"

--batch_1--
```

An error answer is read the OData way: `error.message` becomes the message and `error.details` the messages by field, so a validation answer rejects with `MJD202` and its `fields` filled. The [REST page](datalayer-rest.md#requests) lists how every status maps to an error code.

The service of the example runs in the page and holds two orders with their versions. Saving shows the `If-Match` header; after the row is changed elsewhere the same save answers 412 and rejects with `MJD205`, and reading the row again saves over the fresh version. Saving without `original` sends no `If-Match`, which this service answers with 428: `MJD305`. The batch button saves both freights in one `$batch`, whose exact body the request pane shows; with a stale version, `allOrNothing` fails both changes, and without it only the stale one.

```tsx
// An OData v4 service with two orders, running in the page: writes save only over the version named in
// If-Match, and a $batch body is read part by part, a change set as one unit.

interface Stored {
  id: number;
  customer: string;
  freight: number;
  version: number;
}

interface Answer {
  status: number;
  statusText: string;
  headers?: Record<string, string>;
  body?: unknown;
}

interface BatchPart {
  contentId: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

const fail = (status: number, statusText: string, message: string): Answer => ({ status, statusText, body: { error: { code: '', message } } });
const splitOnce = (text: string, mark: string): [string, string] => {
  const at = text.indexOf(mark);
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + mark.length)];
};
const boundaryOf = (contentType: string) => /boundary="?([^";\s]+)"?/i.exec(contentType)?.[1] ?? '';

export class WriteService {
  private readonly rows = new Map<number, Stored>([
    [1, { id: 1, customer: 'Elif Demir', freight: 42.5, version: 1 }],
    [2, { id: 2, customer: 'Can Yılmaz', freight: 18, version: 1 }],
  ]);

  constructor(private readonly asked: (method: string, url: string, headers: Headers, body: string | undefined) => void) {}

  /** Another session saves the row: its version moves on. */
  changeElsewhere(id: number): void {
    const row = this.rows.get(id)!;
    row.freight = Math.round((row.freight + 2.5) * 100) / 100;
    row.version++;
  }

  row(id: number): Record<string, unknown> {
    return this.entity(this.rows.get(id)!);
  }

  readonly fetch = async (input: string, init: RequestInit): Promise<Response> => {
    const headers = new Headers(init.headers);
    const body = init.body === undefined || init.body === null ? undefined : String(init.body);
    this.asked(init.method ?? 'GET', input, headers, body);
    if (new URL(input).pathname.endsWith('/$batch')) return this.batch(body ?? '', headers.get('content-type') ?? '');
    const record: Record<string, string> = {};
    headers.forEach((value, name) => (record[name] = value));
    const a = this.answer(init.method ?? 'GET', input, record, body);
    const head = { ...(a.body === undefined ? {} : { 'content-type': 'application/json' }), ...a.headers };
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status, statusText: a.statusText, headers: head });
  };

  private entity(row: Stored): Record<string, unknown> {
    return { '@odata.etag': `W/"${row.version}"`, id: row.id, customer: row.customer, freight: row.freight };
  }

  // What would stop this request; null when it saves.
  private trouble(method: string, row: Stored | undefined, headers: Record<string, string>): Answer | null {
    if (!row) return fail(404, 'Not Found', 'No order with this key.');
    if (method !== 'PATCH' && method !== 'GET') return fail(405, 'Method Not Allowed', `This service does not take ${method}.`);
    if (method === 'GET') return null;
    const ifMatch = headers['if-match'];
    if (!ifMatch) return fail(428, 'Precondition Required', 'This service saves only over a version: send If-Match.');
    if (ifMatch !== `W/"${row.version}"`) return fail(412, 'Precondition Failed', 'The order was changed by someone else.');
    return null;
  }

  private answer(method: string, url: string, headers: Record<string, string>, body: string | undefined): Answer {
    const id = Number(/\((\d+)\)/.exec(new URL(url).pathname)?.[1]);
    const row = this.rows.get(id);
    const stopped = this.trouble(method, row, headers);
    if (stopped || !row) return stopped ?? fail(404, 'Not Found', 'No order with this key.');
    if (method === 'GET') return { status: 200, statusText: 'OK', body: this.entity(row) };
    const changes = JSON.parse(body ?? '{}') as Partial<Stored>;
    if (typeof changes.freight === 'number') row.freight = changes.freight;
    if (typeof changes.customer === 'string') row.customer = changes.customer;
    row.version++;
    if ((headers.prefer ?? '').includes('return=representation')) return { status: 200, statusText: 'OK', body: this.entity(row) };
    return { status: 204, statusText: 'No Content', headers: { ETag: `W/"${row.version}"` } };
  }

  private parts(body: string, boundary: string): string[] {
    return body
      .split(`--${boundary}`)
      .slice(1)
      .filter((part) => !part.startsWith('--'));
  }

  private request(part: string): BatchPart {
    const [outerHead, rest] = splitOnce(part.replace(/^\r\n/, ''), '\r\n\r\n');
    const contentId = /content-id:\s*(\S+)/i.exec(outerHead)?.[1] ?? '';
    const [head, reqBody] = splitOnce(rest, '\r\n\r\n');
    const lines = head.split('\r\n');
    const [method, url] = lines[0].split(' ');
    const headers: Record<string, string> = {};
    for (const line of lines.slice(1)) {
      const colon = line.indexOf(':');
      if (colon > 0) headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
    }
    return { contentId, method, url, headers, body: reqBody.trim() || undefined };
  }

  private httpPart(a: Answer, contentId: string): string {
    const head = { ...(a.body === undefined ? {} : { 'Content-Type': 'application/json' }), ...a.headers };
    const lines = ['Content-Type: application/http', `Content-ID: ${contentId}`, '', `HTTP/1.1 ${a.status} ${a.statusText}`];
    for (const [name, value] of Object.entries(head)) lines.push(`${name}: ${value}`);
    return [...lines, '', a.body === undefined ? '' : JSON.stringify(a.body)].join('\r\n');
  }

  private multipart(parts: string[], boundary: string): string {
    return parts.map((part) => `--${boundary}\r\n${part}\r\n`).join('') + `--${boundary}--\r\n`;
  }

  private batch(body: string, contentType: string): Response {
    const outer = this.parts(body, boundaryOf(contentType));
    const changeset = outer.length === 1 && /multipart\/mixed/i.test(splitOnce(outer[0], '\r\n\r\n')[0]);
    const requests = changeset ? this.parts(splitOnce(outer[0], '\r\n\r\n')[1], boundaryOf(splitOnce(outer[0], '\r\n\r\n')[0])).map((p) => this.request(p)) : outer.map((p) => this.request(p));
    let answered: string;
    const stopped = changeset ? requests.map((r) => this.trouble(r.method, this.rows.get(Number(/\((\d+)\)/.exec(r.url)?.[1])), r.headers)).find((a) => a !== null) : null;
    if (stopped) {
      // A failed change set answers once for all of its changes.
      answered = this.multipart([this.httpPart(stopped, '1')], 'response_1');
    } else {
      const parts = requests.map((r) => this.httpPart(this.answer(r.method, r.url, r.headers, r.body), r.contentId));
      answered = changeset ? this.multipart([`Content-Type: multipart/mixed; boundary=cs_1\r\n\r\n${this.multipart(parts, 'cs_1').trimEnd()}`], 'response_1') : this.multipart(parts, 'response_1');
    }
    return new Response(answered, { status: 200, statusText: 'OK', headers: { 'content-type': 'multipart/mixed; boundary=response_1' } });
  }
}
```

## CORS

Reads carry no custom header, only `Accept: application/json`: a browser sends them without a CORS preflight, so a service that is only read needs nothing beyond `Access-Control-Allow-Origin`. Writes and `$batch` requests carry `OData-Version: 4.0`, `OData-MaxVersion: 4.0` and their content type: the browser preflights them, and the service must allow those headers and the methods used.

## API reference

`ODataAdapterOptions` extends the [HTTP options](datalayer-rest.md#requests) and the [shared adapter options](datalayer-api.md) `key`, `fields`, `locale` and `capabilities` with:

| Option | Default | Description |
| --- | --- | --- |
| `url` | — | The entity set, such as `https://host/odata/Orders`. Trailing slashes are removed, and the address up to the set's name is the service root, used for `$batch` and relative next links. |
| `itemUrl` | from the key | The address of one row. The default appends the key in parentheses, `url(5)`, `url('4-B')`, `url(OrderId=7,Line=2)`, the literals written by the key fields' types; a `key` given as a function needs this option. |
| `updateMethod` | `'PATCH'` | The method of `update`; `'PUT'` for a service that replaces the row. |
| `ignoreCase` | `true` | Text filters compare without case through `tolower()`, the value lowered in `locale`. A condition with `caseSensitive` compares as written either way. |
| `collections` | — | The fields that hold a list of values, such as `Tags`; [conditions on them](#filters) are written with `any()`. |
| `returnSavedRow` | `true` | Asks for the saved row back with `Prefer: return=representation` ([Writing](#writing)). |
| `followNextLink` | `true` | Follows `@odata.nextLink` when the service answers in pages ([Paging by the service](#paging)). |
| `readRow` | — | Changes each row read from the service, such as date strings into `Date` values; it runs for loads, `byKey` and saved rows. |
| `aggregation` | `false` | The service supports `$apply` (OData Data Aggregation): summaries and pivots are computed there ([Aggregation](#aggregation)). `true`, or an `ODataAggregationOptions` object. |
| `batch` | — | Saves many changes in one `$batch` request ([Writing](#writing)): `true`, or an `ODataBatchOptions` object. |

`ODataAggregationOptions`, the object form of `aggregation`:

| Option | Default | Description |
| --- | --- | --- |
| `compute` | `false` | The service takes `compute`: pivot levels with an interval are computed there (`year()`, `month()`, `day()`, `date()`, `floor()`), by the service's clock. Without it such a pivot is grouped in memory; `'dayOfWeek'` has no OData function and always is. |
| `conditional` | `false` | The service takes `case` in `compute` (OData 4.01): pivot members ordered by a measure in a member of the other axis are counted and paged there. Without it every member of the parent is read and ordered in memory. |
| `pageSize` | — | The rows one answer to `$apply` may hold: a read of every group in an order is asked for in pages of that many rows, with `$skip` and `$top`. Without it such a read is one request, and the pages the service itself cuts it into are followed. |
| `batch` | `false` | A pivot sends its requests, one per pair of depths of its axes, in one `$batch` request, to the `batch` option's `url` when it gives one. Without it they go one request each, all at once. |

`ODataBatchOptions`, the object form of `batch`:

| Option | Default | Description |
| --- | --- | --- |
| `url` | the service root plus `$batch` | The address the `$batch` request is posted to. |
| `allOrNothing` | `false` | Sends the changes as one change set: the service saves all of them or none. |

`ODataFilterOptions`, the options of `toODataFilter`:

| Option | Default | Description |
| --- | --- | --- |
| `fields` | — | The field types, which decide the literals ([Creating an OData adapter](#adapter)). |
| `locale` | — | The locale text values are lowered in for comparisons without case. |
| `ignoreCase` | `true` | Text compares without case through `tolower()`. |
| `collections` | — | The fields that hold a list of values; their conditions are written with `any()`. |

| Function | Description |
| --- | --- |
| `toODataFilter(filter, options?)` | Returns the filter as an OData v4 `$filter` that keeps the rows it keeps in memory, or `'true'` when it keeps every row. Throws a `TypeError` for a value its field type cannot hold, and for a condition OData cannot write. |
| `odataLiteral(value, type)` | Returns a value as an OData v4 literal: `'O''Brien'`, `12.5`, `true`, `2024-03-05`, a GUID without quotes. Throws a `TypeError` for a value the type cannot hold. |

## Feedback

Loading issues…

## Example files

`Inspector.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, DateBox, DropDown, NumberBox, Stack, TextBox } from '@motifx-community/ui';
import type { Customer, Product } from './orders';
import { ordersService } from './orders-service';

type Row = Record<string, unknown>;
type Line = { units: number; product: Product };

const TAGS = ['express', 'fragile', 'gift'];
const SORTS = ['orderedOn', 'freight', 'city', 'id'];
const PAGE = 4;

const customerOf = (r: Row) => (r.customer ? (r.customer as Customer).name : '');
const linesOf = (r: Row) => ((r.lines as Line[] | undefined) ?? []).map((l) => `${l.units} × ${l.product.name}`).join(', ');

/** Builds a query from the controls, sends it through the adapter, and shows the URL and the answer. */
export default function Inspector() {
  const s = reactive({
    city: 'ber',
    tag: null as string | null,
    after: null as Date | null,
    sort: 'orderedOn',
    desc: false,
    page: 1 as number | null,
    customer: false,
    lines: false,
    url: '',
    total: 0,
    rows: [] as Row[],
    problem: '',
  });
  const adapter = new data.ODataAdapter<Row, number>({
    url: 'https://host/odata/Orders',
    key: 'id',
    locale: 'en-US',
    fields: { orderedOn: 'date' },
    collections: ['tags'],
    fetch: ordersService((url) => (s.url = decodeURIComponent(url))),
  });

  const send = async () => {
    try {
      const result = await adapter.load({
        filter: data.and(
          data.where('city', 'contains', s.city),
          s.tag === null ? null : data.where('tags', '=', s.tag),
          s.after === null ? null : data.where('orderedOn', '>=', s.after),
        ),
        sort: [{ field: s.sort, dir: s.desc ? 'desc' : 'asc' }],
        skip: ((s.page ?? 1) - 1) * PAGE,
        take: PAGE,
        count: true,
        expand: [...(s.customer ? ['customer'] : []), ...(s.lines ? ['lines.product'] : [])],
      });
      s.rows = result.rows;
      s.total = result.total ?? 0;
      s.problem = '';
    } catch (error) {
      s.rows = [];
      s.total = 0;
      s.problem = (error as Error).message;
    }
  };
  void send();

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <TextBox label="City contains" clearButton x-model={() => s.city} onValueChanged={send} style="inline-size: 9rem" />
        <DropDown label="Has the tag" items={TAGS} clearButton placeholder="any" x-model={() => s.tag} onValueChanged={send} style="inline-size: 9rem" />
        <DateBox label="Ordered on or after" clearButton x-model={() => s.after} onValueChanged={send} style="inline-size: 11rem" />
        <DropDown label="Sort by" items={SORTS} x-model={() => s.sort} onValueChanged={send} style="inline-size: 8.5rem" />
        <NumberBox label="Page" min={1} max={9} x-model={() => s.page} onValueChanged={send} style="inline-size: 6rem" />
        <CheckBox label="Descending" x-model={() => s.desc} onValueChanged={send} />
        <CheckBox label="Expand customer" x-model={() => s.customer} onValueChanged={send} />
        <CheckBox label="Expand lines.product" x-model={() => s.lines} onValueChanged={send} />
      </Stack>
      <pre class="od-url" style="white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box">{() => s.url}</pre>
      <output class="od-problem" style="color: var(--mx-color-danger-fg)" x-wait={() => !s.problem}>
        {() => s.problem}
      </output>
      <div class="table-scroll" style="inline-size: 100%">
        <table class="token-table">
          <thead>
            <tr>
              <th>id</th>
              <th>city</th>
              <th>orderedOn</th>
              <th>freight</th>
              <th>tags</th>
              <th>customer</th>
              <th>lines</th>
            </tr>
          </thead>
          <tbody>
            {() =>
              s.rows.map((r) => (
                <tr key={r.id as number}>
                  <td>{String(r.id)}</td>
                  <td>{String(r.city)}</td>
                  <td>{String(r.orderedOn)}</td>
                  <td>{String(r.freight)}</td>
                  <td>{(r.tags as string[]).join(', ')}</td>
                  <td>{customerOf(r)}</td>
                  <td>{linesOf(r)}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <output class="od-total">{() => `@odata.count: ${s.total} matching rows · the page shows ${s.rows.length}`}</output>
    </>
  );
}
```

`orders-service.ts`

```tsx
import { customers, orderLines, orders, products, type Order } from './orders';

// An OData v4 service over the orders, running in the page. It reads only the URL it is given, so the
// answer can never contradict the request: the small $filter subset the inspector writes is parsed and
// evaluated here, and a condition outside it answers 400.

/** Splits a `$filter` on its top-level ` and `, leaving quoted text alone. */
function conditions(filter: string): string[] {
  const out: string[] = [];
  let part = '';
  let quoted = false;
  for (let i = 0; i < filter.length; i++) {
    if (filter[i] === "'") quoted = !quoted;
    if (!quoted && filter.startsWith(' and ', i)) {
      out.push(part);
      part = '';
      i += 4;
      continue;
    }
    part += filter[i];
  }
  return [...out, part];
}

const unquote = (text: string) => text.replace(/''/g, "'");

function test(condition: string): (o: Order) => boolean {
  let m = /^contains\(tolower\(city\),'(.*)'\)$/.exec(condition);
  if (m) {
    const value = unquote(m[1]);
    return (o) => o.city.toLowerCase().includes(value);
  }
  m = /^tags\/any\(x: tolower\(x\) eq '(.*)'\)$/.exec(condition);
  if (m) {
    const value = unquote(m[1]);
    return (o) => o.tags.some((tag) => tag.toLowerCase() === value);
  }
  m = /^orderedOn ge (\d{4}-\d{2}-\d{2})$/.exec(condition);
  if (m) {
    const day = m[1];
    return (o) => o.orderedOn >= day;
  }
  throw new Error(`The sample service does not read "${condition}".`);
}

function sorted(rows: Order[], orderby: string): Order[] {
  const m = /^(\w+)( desc)?$/.exec(orderby);
  if (!m) throw new Error(`The sample service does not read "$orderby=${orderby}".`);
  const field = m[1] as keyof Order;
  const sign = m[2] ? -1 : 1;
  return [...rows].sort((a, b) => {
    const [x, y] = [a[field], b[field]];
    return sign * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x) < String(y) ? -1 : x === y ? 0 : 1);
  });
}

function expanded(order: Order, expand: string): Record<string, unknown> {
  const row: Record<string, unknown> = { ...order };
  for (const path of expand ? expand.split(',') : []) {
    if (path === 'customer') {
      row.customer = customers.find((c) => c.id === order.customerId);
    } else if (path === 'lines' || path === 'lines($expand=product)') {
      row.lines = orderLines
        .filter((line) => line.order === order.id)
        .map((line) => (path === 'lines' ? { ...line } : { ...line, product: products.find((p) => p.id === line.product) }));
    } else {
      throw new Error(`The sample service does not read "$expand=${path}".`);
    }
  }
  return row;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** The `fetch` the adapter is given: `asked` sees every URL before it is answered. */
export function ordersService(asked: (url: string) => void) {
  return async (input: string, _init: RequestInit): Promise<Response> => {
    asked(input);
    try {
      const query = new URL(input).searchParams;
      const filter = query.get('$filter');
      let rows = filter ? orders.filter((o) => conditions(filter).every((c) => test(c)(o))) : [...orders];
      const orderby = query.get('$orderby');
      if (orderby) rows = sorted(rows, orderby);
      const total = rows.length;
      const skip = Number(query.get('$skip') ?? 0);
      const top = query.get('$top');
      rows = rows.slice(skip, top === null ? undefined : skip + Number(top));
      const expand = query.get('$expand') ?? '';
      return json({
        '@odata.context': 'https://host/odata/$metadata#Orders',
        ...(query.get('$count') === 'true' ? { '@odata.count': total } : {}),
        value: rows.map((o) => expanded(o, expand)),
      });
    } catch (error) {
      return json({ error: { code: 'NotSupported', message: (error as Error).message } }, 400);
    }
  };
}
```

`orders.ts`

```tsx
// Invented rows behind the in-page OData service: orders with a customer, lines with a product, and tags.
export interface Customer {
  id: number;
  name: string;
  city: string;
}

export interface Product {
  id: number;
  name: string;
}

export interface OrderLine {
  id: number;
  order: number;
  product: number;
  units: number;
}

export interface Order {
  id: number;
  customerId: number;
  city: string;
  /** A calendar day, as an OData date property answers. */
  orderedOn: string;
  freight: number;
  tags: string[];
}

export const customers: Customer[] = [
  { id: 1, name: 'Elif Demir', city: 'Oslo' },
  { id: 2, name: 'Can Yılmaz', city: 'Berlin' },
  { id: 3, name: 'Zeynep Kaya', city: 'İzmir' },
  { id: 4, name: 'Mert Şahin', city: 'Lisbon' },
];

export const products: Product[] = [
  { id: 1, name: 'Walnut desk' },
  { id: 2, name: 'Brass lamp' },
  { id: 3, name: 'Wool rug' },
  { id: 4, name: 'Oak shelf' },
  { id: 5, name: 'Glass vase' },
];

export const orders: Order[] = [
  { id: 1, customerId: 1, city: 'Oslo', orderedOn: '2026-01-12', freight: 42.5, tags: ['express'] },
  { id: 2, customerId: 2, city: 'Berlin', orderedOn: '2026-02-03', freight: 18, tags: ['gift'] },
  { id: 3, customerId: 3, city: 'İzmir', orderedOn: '2026-02-21', freight: 96.2, tags: ['fragile', 'express'] },
  { id: 4, customerId: 1, city: 'Bergen', orderedOn: '2026-03-15', freight: 7.75, tags: [] },
  { id: 5, customerId: 4, city: 'Lisbon', orderedOn: '2026-04-02', freight: 130, tags: ['fragile'] },
  { id: 6, customerId: 2, city: 'Hamburg', orderedOn: '2026-05-19', freight: 55.4, tags: ['express', 'gift'] },
  { id: 7, customerId: 3, city: 'Ankara', orderedOn: '2026-06-08', freight: 23.9, tags: [] },
  { id: 8, customerId: 1, city: 'Oslo', orderedOn: '2026-07-27', freight: 61, tags: ['gift'] },
  { id: 9, customerId: 4, city: 'Porto', orderedOn: '2026-08-14', freight: 12.3, tags: ['express'] },
  { id: 10, customerId: 2, city: 'Berlin', orderedOn: '2026-09-05', freight: 88.8, tags: ['fragile'] },
  { id: 11, customerId: 3, city: 'İzmir', orderedOn: '2026-10-22', freight: 34, tags: ['gift', 'express'] },
  { id: 12, customerId: 1, city: 'Bodø', orderedOn: '2026-11-10', freight: 150.25, tags: [] },
];

export const orderLines: OrderLine[] = [
  { id: 1, order: 1, product: 1, units: 2 },
  { id: 2, order: 1, product: 3, units: 1 },
  { id: 3, order: 2, product: 2, units: 4 },
  { id: 4, order: 3, product: 5, units: 6 },
  { id: 5, order: 4, product: 4, units: 1 },
  { id: 6, order: 5, product: 5, units: 12 },
  { id: 7, order: 6, product: 2, units: 2 },
  { id: 8, order: 6, product: 1, units: 1 },
  { id: 9, order: 7, product: 3, units: 3 },
  { id: 10, order: 8, product: 4, units: 5 },
  { id: 11, order: 9, product: 2, units: 1 },
  { id: 12, order: 10, product: 5, units: 8 },
  { id: 13, order: 11, product: 1, units: 1 },
  { id: 14, order: 12, product: 3, units: 2 },
];
```

`Writing.tsx`

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, CheckBox, NumberBox, Stack } from '@motifx-community/ui';
import { WriteService } from './write-service';

type Row = Record<string, unknown>;

// The headers worth showing, as the adapter writes them.
const SHOWN = ['If-Match', 'Prefer', 'OData-Version', 'OData-MaxVersion', 'Content-Type'];
const PRE = 'white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box; max-block-size: 16rem';

/** An update with its If-Match, a conflict becoming MJD205, and a save in one $batch. */
export default function Writing() {
  const s = reactive({
    freight1: 50 as number | null,
    freight2: 25 as number | null,
    allOrNothing: true,
    row1: {} as Row,
    row2: {} as Row,
    request: '',
    outcome: 'Nothing saved yet.',
  });
  const service = new WriteService((method, url, headers, body) => {
    const lines = [`${method} ${url}`];
    for (const name of SHOWN) {
      const value = headers.get(name);
      if (value) lines.push(`${name}: ${value}`);
    }
    if (body) lines.push('', body);
    s.request = lines.join('\n');
  });
  s.row1 = service.row(1);
  s.row2 = service.row(2);

  const options = { url: 'https://host/odata/Orders', key: 'id', fetch: service.fetch };
  const adapter = new data.ODataAdapter<Row, number>(options);
  const batchedEach = new data.ODataAdapter<Row, number>({ ...options, batch: true });
  const batchedAll = new data.ODataAdapter<Row, number>({ ...options, batch: { allOrNothing: true } });

  const failed = (error: unknown) => {
    const e = error as data.DataError;
    s.outcome = `${e.code} (${e.kind}): ${e.plainMessage}`;
  };
  const save = async () => {
    try {
      const saved = await adapter.update(1, { freight: s.freight1 ?? 0 }, { original: s.row1 });
      s.row1 = { ...s.row1, ...saved };
      s.outcome = `Saved: the etag of order 1 is now ${String(s.row1['@odata.etag'])}.`;
    } catch (error) {
      failed(error);
    }
  };
  const withoutOriginal = async () => {
    try {
      await adapter.update(1, { freight: s.freight1 ?? 0 }, {});
      s.outcome = 'Saved without a version.';
    } catch (error) {
      failed(error);
    }
  };
  const read = async () => {
    s.row1 = (await adapter.byKey(1)) ?? s.row1;
    s.outcome = 'Order 1 read again: its etag is fresh.';
  };
  const saveBatch = async () => {
    try {
      const outcomes = await (s.allOrNothing ? batchedAll : batchedEach).save([
        { type: 'update', key: 1, data: { freight: s.freight1 ?? 0 }, original: s.row1 },
        { type: 'update', key: 2, data: { freight: s.freight2 ?? 0 }, original: s.row2 },
      ]);
      outcomes.forEach((outcome, i) => {
        if (!outcome.ok || !outcome.row) return;
        if (i === 0) s.row1 = { ...s.row1, ...outcome.row };
        else s.row2 = { ...s.row2, ...outcome.row };
      });
      s.outcome = outcomes.map((o, i) => `order ${i + 1}: ${o.ok ? 'saved' : `${o.error.code}: ${o.error.plainMessage}`}`).join(' | ');
    } catch (error) {
      failed(error);
    }
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <NumberBox label="Freight of order 1" min={0} x-model={() => s.freight1} style="inline-size: 9rem" />
        <Button text="Save the change" onclick={save} />
        <Button
          text="Change it elsewhere"
          variant="outline"
          onclick={() => {
            service.changeElsewhere(1);
            s.outcome = 'Another session saved order 1: the service holds a newer version now.';
          }}
        />
        <Button text="Read it again" variant="outline" onclick={read} />
        <Button text="Save without original" variant="outline" onclick={withoutOriginal} />
      </Stack>
      <Stack orientation="horizontal" wrap align="control">
        <NumberBox label="Freight of order 2" min={0} x-model={() => s.freight2} style="inline-size: 9rem" />
        <CheckBox label="allOrNothing: one change set" x-model={() => s.allOrNothing} />
        <Button text="Save both in one $batch" onclick={saveBatch} />
      </Stack>
      <output class="od-row1">{() => `order 1 as read: ${JSON.stringify(s.row1)}`}</output>
      <output class="od-row2">{() => `order 2 as read: ${JSON.stringify(s.row2)}`}</output>
      <output class="od-outcome">{() => s.outcome}</output>
      <pre class="od-request" style={PRE}>{() => (s.request ? s.request : 'No request sent yet.')}</pre>
    </>
  );
}
```

`write-service.ts`

```tsx
// An OData v4 service with two orders, running in the page: writes save only over the version named in
// If-Match, and a $batch body is read part by part, a change set as one unit.

interface Stored {
  id: number;
  customer: string;
  freight: number;
  version: number;
}

interface Answer {
  status: number;
  statusText: string;
  headers?: Record<string, string>;
  body?: unknown;
}

interface BatchPart {
  contentId: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

const fail = (status: number, statusText: string, message: string): Answer => ({ status, statusText, body: { error: { code: '', message } } });
const splitOnce = (text: string, mark: string): [string, string] => {
  const at = text.indexOf(mark);
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + mark.length)];
};
const boundaryOf = (contentType: string) => /boundary="?([^";\s]+)"?/i.exec(contentType)?.[1] ?? '';

export class WriteService {
  private readonly rows = new Map<number, Stored>([
    [1, { id: 1, customer: 'Elif Demir', freight: 42.5, version: 1 }],
    [2, { id: 2, customer: 'Can Yılmaz', freight: 18, version: 1 }],
  ]);

  constructor(private readonly asked: (method: string, url: string, headers: Headers, body: string | undefined) => void) {}

  /** Another session saves the row: its version moves on. */
  changeElsewhere(id: number): void {
    const row = this.rows.get(id)!;
    row.freight = Math.round((row.freight + 2.5) * 100) / 100;
    row.version++;
  }

  row(id: number): Record<string, unknown> {
    return this.entity(this.rows.get(id)!);
  }

  readonly fetch = async (input: string, init: RequestInit): Promise<Response> => {
    const headers = new Headers(init.headers);
    const body = init.body === undefined || init.body === null ? undefined : String(init.body);
    this.asked(init.method ?? 'GET', input, headers, body);
    if (new URL(input).pathname.endsWith('/$batch')) return this.batch(body ?? '', headers.get('content-type') ?? '');
    const record: Record<string, string> = {};
    headers.forEach((value, name) => (record[name] = value));
    const a = this.answer(init.method ?? 'GET', input, record, body);
    const head = { ...(a.body === undefined ? {} : { 'content-type': 'application/json' }), ...a.headers };
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status, statusText: a.statusText, headers: head });
  };

  private entity(row: Stored): Record<string, unknown> {
    return { '@odata.etag': `W/"${row.version}"`, id: row.id, customer: row.customer, freight: row.freight };
  }

  // What would stop this request; null when it saves.
  private trouble(method: string, row: Stored | undefined, headers: Record<string, string>): Answer | null {
    if (!row) return fail(404, 'Not Found', 'No order with this key.');
    if (method !== 'PATCH' && method !== 'GET') return fail(405, 'Method Not Allowed', `This service does not take ${method}.`);
    if (method === 'GET') return null;
    const ifMatch = headers['if-match'];
    if (!ifMatch) return fail(428, 'Precondition Required', 'This service saves only over a version: send If-Match.');
    if (ifMatch !== `W/"${row.version}"`) return fail(412, 'Precondition Failed', 'The order was changed by someone else.');
    return null;
  }

  private answer(method: string, url: string, headers: Record<string, string>, body: string | undefined): Answer {
    const id = Number(/\((\d+)\)/.exec(new URL(url).pathname)?.[1]);
    const row = this.rows.get(id);
    const stopped = this.trouble(method, row, headers);
    if (stopped || !row) return stopped ?? fail(404, 'Not Found', 'No order with this key.');
    if (method === 'GET') return { status: 200, statusText: 'OK', body: this.entity(row) };
    const changes = JSON.parse(body ?? '{}') as Partial<Stored>;
    if (typeof changes.freight === 'number') row.freight = changes.freight;
    if (typeof changes.customer === 'string') row.customer = changes.customer;
    row.version++;
    if ((headers.prefer ?? '').includes('return=representation')) return { status: 200, statusText: 'OK', body: this.entity(row) };
    return { status: 204, statusText: 'No Content', headers: { ETag: `W/"${row.version}"` } };
  }

  private parts(body: string, boundary: string): string[] {
    return body
      .split(`--${boundary}`)
      .slice(1)
      .filter((part) => !part.startsWith('--'));
  }

  private request(part: string): BatchPart {
    const [outerHead, rest] = splitOnce(part.replace(/^\r\n/, ''), '\r\n\r\n');
    const contentId = /content-id:\s*(\S+)/i.exec(outerHead)?.[1] ?? '';
    const [head, reqBody] = splitOnce(rest, '\r\n\r\n');
    const lines = head.split('\r\n');
    const [method, url] = lines[0].split(' ');
    const headers: Record<string, string> = {};
    for (const line of lines.slice(1)) {
      const colon = line.indexOf(':');
      if (colon > 0) headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
    }
    return { contentId, method, url, headers, body: reqBody.trim() || undefined };
  }

  private httpPart(a: Answer, contentId: string): string {
    const head = { ...(a.body === undefined ? {} : { 'Content-Type': 'application/json' }), ...a.headers };
    const lines = ['Content-Type: application/http', `Content-ID: ${contentId}`, '', `HTTP/1.1 ${a.status} ${a.statusText}`];
    for (const [name, value] of Object.entries(head)) lines.push(`${name}: ${value}`);
    return [...lines, '', a.body === undefined ? '' : JSON.stringify(a.body)].join('\r\n');
  }

  private multipart(parts: string[], boundary: string): string {
    return parts.map((part) => `--${boundary}\r\n${part}\r\n`).join('') + `--${boundary}--\r\n`;
  }

  private batch(body: string, contentType: string): Response {
    const outer = this.parts(body, boundaryOf(contentType));
    const changeset = outer.length === 1 && /multipart\/mixed/i.test(splitOnce(outer[0], '\r\n\r\n')[0]);
    const requests = changeset ? this.parts(splitOnce(outer[0], '\r\n\r\n')[1], boundaryOf(splitOnce(outer[0], '\r\n\r\n')[0])).map((p) => this.request(p)) : outer.map((p) => this.request(p));
    let answered: string;
    const stopped = changeset ? requests.map((r) => this.trouble(r.method, this.rows.get(Number(/\((\d+)\)/.exec(r.url)?.[1])), r.headers)).find((a) => a !== null) : null;
    if (stopped) {
      // A failed change set answers once for all of its changes.
      answered = this.multipart([this.httpPart(stopped, '1')], 'response_1');
    } else {
      const parts = requests.map((r) => this.httpPart(this.answer(r.method, r.url, r.headers, r.body), r.contentId));
      answered = changeset ? this.multipart([`Content-Type: multipart/mixed; boundary=cs_1\r\n\r\n${this.multipart(parts, 'cs_1').trimEnd()}`], 'response_1') : this.multipart(parts, 'response_1');
    }
    return new Response(answered, { status: 200, statusText: 'OK', headers: { 'content-type': 'multipart/mixed; boundary=response_1' } });
  }
}
```
