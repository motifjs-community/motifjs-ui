import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { sources } from '../../../shared/sources';
import Protocol from './examples/Protocol';
import Requests from './examples/Requests';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROTOCOL = [
  ['GET url', 'Loads rows. The query carries the paging, the sorting and the filter (below).', 'The rows: an array, or an object such as `{ "rows": [...], "total": 123 }`.'],
  ['GET url/key', 'Finds one row (`byKey`). `select` and `expand` go as comma-joined query parameters.', 'The row as JSON. A `404` resolves to `undefined`.'],
  ['POST url', 'Inserts a row. The body is the new row as JSON.', 'The saved row, or only the fields the server adds (the new key); an empty answer keeps the sent values.'],
  ['PATCH url/key', 'Updates a row. The body holds only the changed fields. `updateMethod` picks another method.', 'Read in the same way as the answer to an insert.'],
  ['DELETE url/key', 'Removes a row.', 'Any success status; the body is ignored.'],
];

const QUERY = [
  ['skip', 'Rows to skip, a plain number; sent only when a page is asked for.'],
  ['take', 'Rows to take, a plain number; sent only when a page is asked for.'],
  ['count=true', 'Sent when the caller asks for the number of matching rows. The answer must then carry the total.'],
  ['sort=name,-date', 'The sort fields, comma-joined, `-` before a descending one; sent only when there is a sort.'],
  ['filter', 'The [filter expression](/data-layer/queries) as JSON: `{"field":"city","op":"=","value":"İzmir"}`.'],
  ['select', 'The fields to return, comma-joined.'],
  ['expand', 'Related data to include, comma-joined; meant for backends that take it.'],
  ['…params', 'Every entry of the operation\'s `params` option is appended as it is, and overrides a parameter of the same name.'],
];

const ERRORS = [
  ['MJD101', '`network`', 'No answer: the request itself failed.'],
  ['MJD102', '`timeout`', 'No answer within `timeoutMs`.'],
  ['MJD103', '`http`', 'An error status no other code claims; `status` holds it, and the message is read from the body.'],
  ['MJD104', '`parse`', 'The answer could not be read: a body that is not valid JSON, or rows or a total missing where they are required.'],
  ['MJD105', '`abort`', 'The caller\'s `signal` cancelled the request.'],
  ['MJD106', '`abort`', 'An `onRequesting` listener or `beforeSend` set `cancel`.'],
  ['MJD107 MJD108 MJD109', '`held`', 'A `resilience` policy held the request back: the circuit is open, too many requests are waiting, or the rate limit is reached.'],
  ['MJD202', '`validation`', 'A `400` or `422` with a message or messages by field; `fields` holds them. Without either text the status falls to `MJD103`.'],
  ['MJD203', '`conflict`', 'A `409`: a row with this key exists.'],
  ['MJD204', '`not-found`', 'A `404` on `byKey` (which resolves to `undefined` instead of failing), update or remove.'],
  ['MJD205', '`conflict`', 'A `412`: the row was changed elsewhere since it was read.'],
  ['MJD305', '`invalid`', 'A `428`: the backend needs the row as it was read (`original`) to save this change.'],
];

const REST_OPTIONS = [
  ['url', '—', 'The address of the collection: loads and inserts go to it, and `url/key` names one row.'],
  ['itemUrl', '`url/key`', 'The address of one row, `(key) => string`. The default appends the key to `url`; a composite key writes one segment per key field, each URI-encoded.'],
  ['updateMethod', "`'PATCH'`", 'The HTTP method of an update.'],
  ['loadQuery', '`defaultLoadQuery`', 'Writes the query parameters of a load from the [load options](/data-layer/api); entries that are `null` or `undefined` are left out.'],
  ['readRows', '`defaultReadRows`', 'Reads a load\'s answer into `{ rows, total }`. It also gets the `HttpResponse`, for a total that stands in a header.'],
  ['readSaved', '`defaultReadSaved`', 'Reads what an insert or update answers: the body when it is an object, else nothing.'],
  ['batch', '—', 'An endpoint that takes many changes in one request ([Batches](#batch)).'],
  ['pivot', '—', 'An endpoint that computes pivots ([Pivots](/data-layer/pivot#rest)); without it a pivot is grouped in memory.'],
];

const HTTP_OPTIONS = [
  ['fetch', 'the global `fetch`', 'Sends the requests: give a wrapped `fetch`, or a function that answers in the page, as the examples here do.'],
  ['headers', '—', 'Fixed headers, or a function called for every request (the current token, for example); it may answer asynchronously.'],
  ['credentials', '—', "The `credentials` of every request (`'include'` sends cookies to another origin)."],
  ['beforeSend', '—', 'Runs before a request is sent and may change any part of it or set `cancel`; it may be async.'],
  ['afterReceive', '—', 'Sees every answer (error statuses too) before the adapter reads it; it may change `status` or `body`, or throw.'],
  ['timeoutMs', '—', 'Fails a try that has no answer in this many milliseconds (`MJD102`); without it, a request waits as long as the browser does.'],
  ['retry', '—', "The core's `RetryOptions` (`retries`, `delay`, `backoff`, `jitter`, `onRetry`); only transient failures are retried by default."],
  ['resilience', '—', 'A whole core resilience policy, used instead of `retry`.'],
  ['readError', '—', 'Reads an error answer in the backend\'s own format into a `DataError`; return nothing for the built-in reader.'],
  ['errorTextLength', '`300`', 'An error answer that is plain text becomes the message up to this many characters.'],
];

const HTTP_EVENTS = [
  ['onRequesting', 'Occurs for every request before it is sent, with the `HttpRequest`; listeners may change it or set `cancel`.'],
  ['onResponded', 'Occurs for every answer, with the `HttpResponse`; a retried request reports each try.'],
];

const REQUEST_MEMBERS = [
  ['operation', "What the request does: `'load'`, `'count'`, `'byKey'`, `'insert'`, `'update'`, `'remove'` or `'save'`. Read-only."],
  ['method', 'The HTTP method.'],
  ['url', 'The address without its query parameters; those stand in `query`.'],
  ['query', 'The query parameters, a `URLSearchParams`.'],
  ['headers', 'The headers, a `Headers`; `Accept: application/json` is already set.'],
  ['data', 'The body as a value, sent as JSON with `Content-Type: application/json` unless `body` is set.'],
  ['body', 'The raw body (`BodyInit`); set, it is sent as it is and `data` is left alone.'],
  ['credentials', "The request's `credentials`."],
  ['signal', "The caller's `AbortSignal`, when one was given. Read-only."],
  ['cancel', 'Set it `true` to cancel: nothing is sent and the operation fails with `MJD106`.'],
];

const RESPONSE_MEMBERS = [
  ['request', 'The request this is the answer to.'],
  ['status', 'The HTTP status; `afterReceive` may change it.'],
  ['statusText', 'The status text.'],
  ['headers', "The answer's headers."],
  ['body', 'The parsed JSON, the text when the answer is not JSON, or `null` when it is empty; `afterReceive` may change it.'],
  ['durationMs', 'How long the try took, in milliseconds.'],
];

const BATCH_MEMBERS = [
  ['url', '—', 'The address the changes are sent to.'],
  ["method", "`'POST'`", 'The HTTP method.'],
  ['write', '—', 'Writes the body from the changes; it is sent as JSON.'],
  ['read', '—', 'Reads the answer into one result per change, in order: `{ ok: true, row? }` or `{ ok: false, error }`.'],
];

export default function DataLayerRestPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`RestAdapter` connects a data source to a REST endpoint: one URL loads, finds, inserts, updates and removes rows over HTTP and JSON. The protocol has a plain default, and every part of it can be replaced to match an existing service." />
      </p>

      <Section anchor="adapter" title="Creating a REST adapter">
        <p>
          <Rich text="`url` names the collection and `key` the key field; several field names make a composite key (the key is then an object of those fields), and a function reads the key from a row. The adapter also takes the options every adapter shares (`fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](/data-layer/api), and the HTTP options of [Requests](#requests)." />
        </p>
        <Code
          code={`
import { data } from '@motifx-community/data';

const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  timeoutMs: 15_000,
  retry: { retries: 2 },
});

const source = new data.DataSource<Order, number>({ adapter: orders, pageSize: 20 });
`}
        />
      </Section>

      <Section anchor="protocol" title="The default protocol">
        <p>
          <Rich text="Five requests cover the whole adapter. Bodies are sent as JSON with `Content-Type: application/json`, and every request asks for JSON with `Accept: application/json`." />
        </p>
        <ApiTable head={['Request', 'Operation', 'Answer']} rows={PROTOCOL} />
        <p>
          <Rich text="A load writes its query with these parameters; the query string encodes spaces as `%20` and leaves `$`, `,`, `/`, `:` and `@` readable." />
        </p>
        <ApiTable head={['Parameter', 'Description']} rows={QUERY} />
        <Code code={`GET /api/orders?skip=5&take=5&count=true&sort=-amount&filter={"field":"city","op":"=","value":"İzmir"}`} />
        <p>
          <Rich text="A load's answer is read by `defaultReadRows`. An array is taken as the rows themselves; when a count was asked for and no page was, its length serves as the total. Any other answer is read as an object: the rows are its first array among `rows`, `items`, `data` and `value`, the total its first number among `total`, `totalCount`, `count` and `@odata.count`. When `count=true` was sent, the answer must carry the total; a load without one fails with `MJD104`. A total that stands in a header instead is read with `readRows` ([below](#custom))." />
        </p>
        <p>
          <Rich text="An insert or update may answer with the whole saved row, with only the fields the server adds or changes, or with nothing. An answer that holds every sent field replaces them, a smaller one is merged over the sent values, and an empty one keeps them; `insert` resolves to the saved row either way, so a key the server assigns reaches the caller." />
        </p>
        <Example title="The default protocol, live" files={code('Protocol.tsx', 'orders-service.ts', 'orders.ts')} stack>
          <Protocol />
        </Example>
        <p>
          <Rich text="The service above runs in the page: the adapter's `fetch` option answers the default protocol from orders in memory, computing each load with `queryArray`, the data layer's memory engine. The log lists every request as it was sent, the URL decoded. Adding, changing or deleting a row sends one request and no reload: the data source applies the saved change to the rows it holds, as [DataSource](/data-layer/data-source#keys) describes." />
        </p>
      </Section>

      <Section anchor="server" title="Writing the server">
        <p>
          <Rich text="A backend that answers the default protocol needs no adapter options at all. What it must do:" />
        </p>
        <ul>
          <li>
            <Rich text="Answer JSON with a JSON `Content-Type`. A body of another type is kept as text, and a load then finds no rows." />
          </li>
          <li>
            <Rich text="Apply the query in order: `filter`, then `sort`, then `skip` and `take`. With `count=true`, return the number of rows the filter leaves, not the length of the page." />
          </li>
          <li>
            <Rich text="Answer an insert with the saved row, or at least with the fields the server assigned, the new key first of all. An update may answer the row or nothing; a remove's answer is ignored. A `204` and an empty body are both read as no body." />
          </li>
          <li>
            <Rich text="Answer `404` for a key that does not exist: `byKey` then resolves to `undefined`, and an update or remove fails as `MJD204`." />
          </li>
          <li>
            <Rich text="Reject invalid values with `400` or `422` and say why: a message in `message`, `error`, `error.message` or `title`, and messages by field in `errors`, an object whose keys are field names, as an HTTP problem-details answer writes them. They surface as the `fields` of a `DataError` with code `MJD202`." />
          </li>
          <li>
            <Rich text="Use `409` for a key that exists, `412` for a row changed since it was read, and `428` for a save that needs the row as it was read; [Requests](#requests) maps every status to its error code." />
          </li>
        </ul>
      </Section>

      <Section anchor="custom" title="Changing the protocol">
        <p>
          <Rich text="`itemUrl` names the address of one row where it is not `url/key`. `updateMethod` picks the method of an update, `'PUT'` for a service that replaces rows. `loadQuery` writes a load's query as an object of parameters; entries that are `null` or `undefined` are left out. `readRows` reads a load's answer into `{ rows, total }` and also gets the response, so a total that stands in a header is read too. `readSaved` reads what an insert or update answers." />
        </p>
        <Code
          code={`
const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  itemUrl: (key) => \`/api/orders(\${key})\`,
  updateMethod: 'PUT',
  loadQuery: (o) => ({ ...data.defaultLoadQuery(o), take: undefined, limit: o.take }),
  readRows: (body, options, response) => ({
    rows: body as Order[],
    total: Number(response.headers.get('X-Total-Count')),
  }),
});
`}
        />
        <p>
          <Rich text="The defaults are exported as `defaultLoadQuery`, `defaultReadRows` and `defaultReadSaved`, so a replacement can build on them instead of starting over, as `loadQuery` does above." />
        </p>
      </Section>

      <Section anchor="batch" title="Batches">
        <p>
          <Rich text="A save that carries several changes sends them one by one, unless `batch` names an endpoint that takes them in one request. The changes go to `batch.url` (`POST` by default) with the body `batch.write(changes)` writes; each change is `{ type: 'insert', data }`, `{ type: 'update', key, data, original? }` or `{ type: 'remove', key, original? }`. `batch.read(body, changes)` reads the answer into one result per change, in order: `{ ok: true, row? }`, the row read as a single save's answer is, or `{ ok: false, error }`. A change the answer misses fails with `MJD104`; a failed change does not stop the others, and `save` resolves with one outcome per change. When several changes travel together is decided by the caller: [Tracking and saving changes](/data-layer/changes) explains the save modes." />
        </p>
        <Code
          code={`
batch: {
  url: '/api/orders/batch',
  write: (changes) => changes,
  read: (body, changes) =>
    (body as { ok: boolean; row?: Order; message?: string }[]).map((r) =>
      r.ok ? { ok: true, row: r.row } : { ok: false, error: new Error(r.message) },
    ),
},
`}
        />
      </Section>

      <Section anchor="capabilities" title="What the endpoint cannot do">
        <p>
          <Rich text="A REST endpoint is taken to filter, sort, page, count and select, and to insert, update and remove; grouping and summaries always run in memory over the rows it answers, and pivots need `pivot`. When a service does less, `capabilities` turns features off, `capabilities: { filter: false }` for example: the adapter stops sending that part of a query, loads the rows without it and runs the rest in memory, moving paging and counting there too where filtering or sorting in memory needs every matching row first. The [overview](/data-layer#capabilities) explains what runs where." />
        </p>
      </Section>

      <Section anchor="requests" title="Requests">
        <p>
          <Rich text="`RestAdapter` extends `HttpAdapter`, as `ODataAdapter` and `SoapAdapter` do; the options and events of this section are shared by all three. Every request starts as an `HttpRequest`: the operation, the method, the URL without its query, the query as `URLSearchParams`, the headers, the body and the caller's signal. `Accept: application/json` is set first, then the `headers` option writes over it: fixed headers, or a function called for every request, asynchronous if need be. `onRequesting` fires next and `beforeSend` runs after it; both may change any part of the request or set `cancel`, which fails the operation with `MJD106` before anything is sent." />
        </p>
        <p>
          <Rich text="The request is sent with the `fetch` option, the global `fetch` by default. `timeoutMs` fails a try that has no answer in time (`MJD102`). `retry` retries with the core's `RetryOptions`, and only transient failures by default: no answer, a timeout, or status 408, 429 or 5xx; each try gets the whole `timeoutMs` again. `resilience` replaces `retry` with a whole core policy, a circuit breaker, a bulkhead or a rate limiter among them; a request such a policy holds back fails as `MJD107`, `MJD108` or `MJD109`." />
        </p>
        <p>
          <Rich text="`afterReceive` sees every answer, error statuses too, before the adapter reads it, and may change `status` or `body`, or throw; `onResponded` fires after it, with `durationMs`. Both run per try, so a retried request reports each answer. A status outside 200–299 then becomes a `DataError`: `readError` reads the backend's own error format first (return nothing to fall back), the body is read for a message (`message`, `error`, `error.message` or `title`) and for messages by field (`errors` as an object, or `error.details` as `[{ target, message }]`), and the status picks the code. The [API reference](/data-layer/api#errors) describes every code." />
        </p>
        <ApiTable head={['Code', 'Kind', 'When']} rows={ERRORS} />
        <Example title="Changing requests" files={code('Requests.tsx', 'orders.ts')} stack>
          <Requests />
        </Example>
        <p>
          <Rich text="Above, a `headers` function stamps a fresh token on every request, `readRows` unwraps an envelope of the service's own, and a rejected save surfaces as a `DataError` with code `MJD202` and its messages by field. The common envelopes, `rows`, `items`, `data` or `value` with their totals, need no `readRows`: the default reads them." />
        </p>
      </Section>

      <Section anchor="pivot" title="Pivots">
        <p>
          <Rich text="`pivot: { url }` names an endpoint that computes pivots: a pivot's options go to it as a JSON body (`POST` by default), and the same endpoint answers the parts a view loads as it scrolls, each body marked with `kind`. Without `pivot`, the matching rows are loaded and the pivot is grouped in memory. The bodies, the answers and the options (`method`, `write`, `read`, `window`, `blocks`) are described in [Pivots and loading in parts](/data-layer/pivot#rest)." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <p>
          <Rich text="`RestAdapterOptions` extends `HttpAdapterOptions` below and the shared `DataAdapterOptions` (`key`, `fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](/data-layer/api)." />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={REST_OPTIONS} />
        <h3>
          <Rich text="HttpAdapterOptions" />
        </h3>
        <ApiTable head={['Option', 'Default', 'Description']} rows={HTTP_OPTIONS} />
        <p>
          <Rich text="Every HTTP adapter also has two events:" />
        </p>
        <ApiTable head={['Event', 'Description']} rows={HTTP_EVENTS} />
        <h3>
          <Rich text="HttpRequest" />
        </h3>
        <ApiTable head={['Member', 'Description']} rows={REQUEST_MEMBERS} />
        <h3>
          <Rich text="HttpResponse" />
        </h3>
        <ApiTable head={['Member', 'Description']} rows={RESPONSE_MEMBERS} />
        <h3>
          <Rich text="RestBatch" />
        </h3>
        <ApiTable head={['Member', 'Default', 'Description']} rows={BATCH_MEMBERS} />
      </Section>
    </>
  );
}
