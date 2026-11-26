import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { sources } from '../../../shared/sources';
import Inspector from './examples/Inspector';
import Writing from './examples/Writing';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const CREATE = `import { data } from '@motifx-community/data';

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
});`;

const OWN_FILTER = `import { data } from '@motifx-community/data';

const text = data.toODataFilter(
  data.and(data.where('City', 'contains', 'ber'), data.where('OrderedOn', '>=', new Date(2026, 0, 1)))!,
  { fields: { OrderedOn: 'date' }, locale: 'en-US' },
); // contains(tolower(City),'ber') and OrderedOn ge 2026-01-01

const name = data.odataLiteral("O'Brien", 'string'); // 'O''Brien'`;

const SUMMARY_APPLY = `GET https://host/odata/Orders?$apply=filter(Freight gt 5)/aggregate(Freight with sum as s0,$count as s1)`;

const PIVOT_APPLY = `GET https://host/odata/Orders?$apply=filter(Freight gt 5)/groupby((ShipCountry,ShipCity),aggregate($count as _n,Freight with sum as _m0))`;

const BATCH_BODY = `POST https://host/odata/$batch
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

--batch_1--`;

const LITERALS = [
  ['string', "`'O''Brien'`", 'Text in single quotes; a quote in the value is doubled.'],
  ['number', '`12.5`', '`Infinity` is written as `INF`, `-Infinity` as `-INF`.'],
  ['boolean', '`true`', 'Written as `true` or `false`.'],
  ['date', '`2024-03-05`', 'A calendar day: a `Date` value is written as its local day, the way `date` fields compare in memory.'],
  ['datetime', '`2024-03-05T10:00:00.000Z`', 'A moment, in ISO form.'],
  ['guid', '`0f8fad5b-d9cb-469f-a165-70867728950e`', 'Without quotes; a value that is not a GUID is refused.'],
];

const QUERY = [
  ['filter', '`$filter`', 'The text of [How filters are written](#filters). A filter that keeps every row sends no `$filter` at all; one that keeps none is sent as `$filter=false`.'],
  ['sort', '`$orderby`', 'The fields joined with commas, `desc` after a descending one: `Freight desc,Customer/Name`. A dotted path is written with slashes.'],
  ['skip', '`$skip`', 'Left off at 0.'],
  ['take', '`$top`', '`take: 0` together with `count` asks for the total alone, which is how `count()` counts.'],
  ['count', '`$count=true`', 'The service answers the number of matching rows in `@odata.count`, returned as `total`.'],
  ['select', '`$select`', 'The field paths, joined with commas, dots written as slashes.'],
  ['expand', '`$expand`', 'Related data. A nested path becomes a nested expand: `Lines.Product` is sent as `Lines($expand=Product)`. A path that already holds `(` is used as written.'],
  ['params', '—', "Sent as they are: query parameters of the service's own, such as `$search`."],
];

const OPERATORS = [
  ['=', "`tolower(City) eq 'oslo'`", 'An empty value becomes the blank test of `isblank`.'],
  ['<>', "`tolower(City) ne 'oslo'`", 'Rows without a value are kept; an empty value becomes the test of `isnotblank`.'],
  ['<  <=  >  >=', '`Freight gt 5`', 'An empty value keeps no rows.'],
  ['between', '`(Freight ge 10 and Freight le 20)`', 'A `null` end is left off; with both ends open, the rows with a value are kept.'],
  ['in', '`(Freight eq 1 or Freight eq 2)`', 'An empty value in the list compares with `null`; an empty list keeps no rows.'],
  ['notin', "`(tolower(City) ne 'oslo' and City ne null)`", 'Rows without a value are kept; an empty list keeps every row.'],
  ['contains  startswith  endswith', "`contains(tolower(City),'os')`", 'An empty text value filters nothing out, like an empty filter box.'],
  ['notcontains', "`(City eq null or not contains(tolower(City),'os'))`", 'Rows without a value are kept; an empty text value filters nothing out.'],
  ['isblank', "`(City eq null or trim(City) eq '')`", 'For a field not declared `string`, only `City eq null`.'],
  ['isnotblank', "`(City ne null and trim(City) ne '')`", 'For a field not declared `string`, only `City ne null`.'],
];

const ADAPTER_OPTIONS = [
  ['url', '—', "The entity set, such as `https://host/odata/Orders`. Trailing slashes are removed, and the address up to the set's name is the service root, used for `$batch` and relative next links."],
  [
    'itemUrl',
    'from the key',
    "The address of one row. The default appends the key in parentheses, `url(5)`, `url('4-B')`, `url(OrderId=7,Line=2)`, the literals written by the key fields' types; a `key` given as a function needs this option.",
  ],
  ['updateMethod', "`'PATCH'`", "The method of `update`; `'PUT'` for a service that replaces the row."],
  ['ignoreCase', '`true`', 'Text filters compare without case through `tolower()`, the value lowered in `locale`. A condition with `caseSensitive` compares as written either way.'],
  ['collections', '—', 'The fields that hold a list of values, such as `Tags`; [conditions on them](#filters) are written with `any()`.'],
  ['returnSavedRow', '`true`', 'Asks for the saved row back with `Prefer: return=representation` ([Writing](#writing)).'],
  ['followNextLink', '`true`', 'Follows `@odata.nextLink` when the service answers in pages ([Paging by the service](#paging)).'],
  ['readRow', '—', 'Changes each row read from the service, such as date strings into `Date` values; it runs for loads, `byKey` and saved rows.'],
  ['aggregation', '`false`', 'The service supports `$apply` (OData Data Aggregation): summaries and pivots are computed there ([Aggregation](#aggregation)). `true`, or an `ODataAggregationOptions` object.'],
  ['batch', '—', 'Saves many changes in one `$batch` request ([Writing](#writing)): `true`, or an `ODataBatchOptions` object.'],
];

const AGGREGATION_OPTIONS = [
  [
    'compute',
    '`false`',
    "The service takes `compute`: pivot levels with an interval are computed there (`year()`, `month()`, `day()`, `date()`, `floor()`), by the service's clock. Without it such a pivot is grouped in memory; `'dayOfWeek'` has no OData function and always is.",
  ],
  [
    'conditional',
    '`false`',
    'The service takes `case` in `compute` (OData 4.01): pivot members ordered by a measure in a member of the other axis are counted and paged there. Without it every member of the parent is read and ordered in memory.',
  ],
  [
    'pageSize',
    '—',
    'The rows one answer to `$apply` may hold: a read of every group in an order is asked for in pages of that many rows, with `$skip` and `$top`. Without it such a read is one request, and the pages the service itself cuts it into are followed.',
  ],
  ['batch', '`false`', "A pivot sends its requests, one per pair of depths of its axes, in one `$batch` request, to the `batch` option's `url` when it gives one. Without it they go one request each, all at once."],
];

const BATCH_OPTIONS = [
  ['url', 'the service root plus `$batch`', 'The address the `$batch` request is posted to.'],
  ['allOrNothing', '`false`', 'Sends the changes as one change set: the service saves all of them or none.'],
];

const FILTER_OPTIONS = [
  ['fields', '—', 'The field types, which decide the literals ([Creating an OData adapter](#adapter)).'],
  ['locale', '—', 'The locale text values are lowered in for comparisons without case.'],
  ['ignoreCase', '`true`', 'Text compares without case through `tolower()`.'],
  ['collections', '—', 'The fields that hold a list of values; their conditions are written with `any()`.'],
];

const FUNCTIONS = [
  [
    'toODataFilter(filter, options?)',
    "Returns the filter as an OData v4 `$filter` that keeps the rows it keeps in memory, or `'true'` when it keeps every row. Throws a `TypeError` for a value its field type cannot hold, and for a condition OData cannot write.",
  ],
  [
    'odataLiteral(value, type)',
    "Returns a value as an OData v4 literal: `'O''Brien'`, `12.5`, `true`, `2024-03-05`, a GUID without quotes. Throws a `TypeError` for a value the type cannot hold.",
  ],
];

export default function DataLayerODataPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`ODataAdapter` reads and writes an OData v4 entity set. Filtering, sorting, paging, counting, `$select` and `$expand` run on the service, summaries and pivots too where it supports `$apply`, and writes carry the row's `@odata.etag`, so a change made elsewhere is detected rather than overwritten." />
      </p>

      <Section anchor="adapter" title="Creating an OData adapter">
        <Code code={CREATE} />
        <p>
          <Rich text="`url` names the entity set: loads read it with `GET`, inserts post to it, and the address up to the set's name is the service root, used for `$batch` and relative next links. `key` names the key field or fields; `byKey`, `update` and `remove` address one row as `url(5)`, `url('4-B')` or `url(OrderId=7,Line=2)`, the literals written by the key fields' types. A key the default cannot write, or a `key` given as a function, takes `itemUrl`, a function from the key to the row's address." />
        </p>
        <p>
          <Rich text="`fields` declares the field types, which decide how values are written in `$filter` and in key addresses:" />
        </p>
        <ApiTable head={['Type', 'Literal', 'Notes']} rows={LITERALS} />
        <p>
          <Rich text="A value a declared type cannot hold, such as text in a `number` field or a malformed GUID, rejects the operation with `MJD302` before any request is sent. `collections` names the fields that hold a list of values; [conditions on them](#filters) are written with `any()`. `readRow` changes each row read from the service, such as date strings into `Date` values." />
        </p>
        <p>
          <Rich text="The adapter extends the HTTP options every HTTP adapter shares, `fetch`, `headers`, `beforeSend`, `timeoutMs`, `retry` and the rest: see [Requests](/data-layer/rest#requests). The shared adapter contract, its options and its events are on [Custom adapters and API](/data-layer/api)." />
        </p>
      </Section>

      <Section anchor="queries" title="Queries on the service">
        <p>
          <Rich text="`load` turns its [load options](/data-layer/queries) into OData system query options and reads the rows from the `value` array of the answer, with `@odata.count` as `total` when it asked for one:" />
        </p>
        <ApiTable head={['Load option', 'Query option', 'What is sent']} rows={QUERY} />
        <p>
          <Rich text="`byKey` sends `$select` and `$expand` the same way, to the row's address. A load with `group` is not translated: OData has no grouped row answer, so the rows the filter leaves are loaded whole and grouped, sorted, paged and counted in memory ([Filtering, sorting and grouping](/data-layer/queries))." />
        </p>
        <p>
          <Rich text="The example builds a query from its controls and sends it through the adapter. The service runs in the page, over twelve invented orders, and reads nothing but the URL it is asked, so the rows can never contradict the request; the URL is shown decoded. An emptied city box drops its condition from the `$filter`, and with every filter control cleared no `$filter` is sent at all." />
        </p>
        <Example title="What a query sends" files={code('Inspector.tsx', 'orders-service.ts', 'orders.ts')} stack>
          <Inspector />
        </Example>
      </Section>

      <Section anchor="filters" title="How filters are written">
        <p>
          <Rich text="The `$filter` keeps exactly the rows the same [filter](/data-layer/queries) keeps in memory. Text compares without case through `tolower()`, the value lowered in the adapter's `locale`; `ignoreCase: false`, or `caseSensitive` on one condition, compares as written. Blank means `null`, and for a declared `string` field also empty or only spaces." />
        </p>
        <ApiTable head={['Operator', 'What is written', 'Empty values']} rows={OPERATORS} />
        <p>
          <Rich text="A condition that keeps every row drops out of an `and`, and one that keeps no rows decides it; in an `or` the roles turn around. A filter reduced to keeping every row sends no `$filter`; one reduced to keeping none is sent as `$filter=false`." />
        </p>
        <p>
          <Rich text="A condition on a field named in `collections` holds when one of the row's values passes it: `where('Tags', '=', 'gift')` is written as `Tags/any(x: tolower(x) eq 'gift')`. With `<>`, `notin` and `notcontains` it holds when none does, `not Tags/any(…)`, and a list is blank when none of its values is not blank, an empty list too: `isblank` becomes `not Tags/any(x: x ne null)`." />
        </p>
        <p>
          <Rich text="A condition with `interval` compares the field through OData's date functions: `year(OrderedOn) eq 2024`, months with `month()`, days of the month with `day()`, calendar days with `date()`, quarters as `(month(OrderedOn) add 2) div 3`, and a number interval as `floor(Freight div 100.0) mul 100`. No OData function reads the day of the week: `canFilter` returns `false` for such a filter, and a caller that can split its filter keeps that condition in memory and sends the rest, as the kit's pivot drill-down does. A `load` given a filter the service cannot write is refused with `MJD302`." />
        </p>
        <p>
          <Rich text="`toODataFilter` writes the same text for requests of your own, and `odataLiteral` writes one value:" />
        </p>
        <Code code={OWN_FILTER} />
      </Section>

      <Section anchor="paging" title="Paging by the service">
        <p>
          <Rich text="A service may answer fewer rows than asked and point to the rest with `@odata.nextLink`. The adapter follows the link until the rows asked for are there, so one `load` resolves to the whole page it was asked, whatever the service's own page size; past `take` rows it stops following and cuts the extra rows of the last answer. A relative link is resolved against the service root. Answers to `$apply` reads are followed the same way, or the groups past the first answer would be missing. `followNextLink: false` keeps each first answer as it is." />
        </p>
      </Section>

      <Section anchor="aggregation" title="Aggregation">
        <p>
          <Rich text="With `aggregation: true` the service computes summaries: a load with `summary` sends one `$apply` read beside the row read, and a load that asks only for summaries (`take: 0`, no `count`) sends the `$apply` read alone. The summary types map to the OData aggregation methods, `avg` to `average` and `countDistinct` to `countdistinct`. Without `aggregation`, the matching rows are loaded and summed in memory." />
        </p>
        <Code code={SUMMARY_APPLY} lang="bash" />
        <p>
          <Rich text="Pivots are computed on the service the same way: one `$apply` per pair of depths of the axes, the rows filtered, grouped and aggregated in one expression, and the parts a view reads as it scrolls, the members of a level paged with `$orderby`, `$skip`, `$top` and `$count`. A service orders empty values its own way, so the empty member never reaches `$orderby`: it is read apart and placed here. [Pivots and loading in parts](/data-layer/pivot#odata) describes the requests, the orders by a measure and what a server answers." />
        </p>
        <Code code={PIVOT_APPLY} lang="bash" />
        <p>
          <Rich text="The object form of `aggregation` says what the service does beyond `aggregate` and `groupby`. A pivot level with an interval needs `compute: true`, a service that computes values (`year()`, `month()`, `day()`, `date()`, `floor()`); without it such a pivot is grouped in memory, and one by the day of the week always is. `conditional: true` says the service takes `case` in `compute` (OData 4.01), which lets members ordered by a measure in a member of the other axis be counted and paged there. `pageSize` asks long ordered reads in pages of that many rows, and `batch: true` sends a pivot's reads in one `$batch` request. A `keep` of expanded members becomes a plain `filter(…)` with the same date functions and needs no `compute`." />
        </p>
      </Section>

      <Section anchor="writing" title="Writing">
        <p>
          <Rich text="`insert` posts the values to the entity set, `update` sends `PATCH` to the row's address with the changed fields only (`updateMethod: 'PUT'` changes the method for a service that replaces the row), and `remove` sends `DELETE`. Values of `date` fields go as days, and `@odata.` annotations stay out of the body. [ChangeTracker](/data-layer/changes) builds these calls from edits and passes `original` by itself." />
        </p>
        <p>
          <Rich text="`update` and `remove` send the `@odata.etag` of the row given as `original` as `If-Match`, so the service saves only over the version that was read. A row changed elsewhere answers 412, and the save rejects with `MJD205`; a service that needs the version and did not get one answers 428, which becomes `MJD305`. Writes ask for the saved row back with `Prefer: return=representation` and resolve to it, the service's computed fields and new `@odata.etag` included; an answer without a body still carries the new version in its `ETag` header. `returnSavedRow: false` turns the preference off." />
        </p>
        <p>
          <Rich text="With `batch: true`, `save` sends all changes as one `$batch` request, a `multipart/mixed` `POST` to the service root plus `$batch`. Every change is one part with its own method, address and headers, addressed in full, and `Prefer: odata.continue-on-error` asks the service to try them all, as `save` promises; the answers are matched to the changes by `Content-ID`, one outcome each. `batch: { allOrNothing: true }` puts the changes in one change set instead: the service saves all of them or none, no `Prefer` is sent, and a failed change set answers one error, which every change of the save gets." />
        </p>
        <Code code={BATCH_BODY} lang="bash" />
        <p>
          <Rich text="An error answer is read the OData way: `error.message` becomes the message and `error.details` the messages by field, so a validation answer rejects with `MJD202` and its `fields` filled. The [REST page](/data-layer/rest#requests) lists how every status maps to an error code." />
        </p>
        <p>
          <Rich text="The service of the example runs in the page and holds two orders with their versions. Saving shows the `If-Match` header; after the row is changed elsewhere the same save answers 412 and rejects with `MJD205`, and reading the row again saves over the fresh version. Saving without `original` sends no `If-Match`, which this service answers with 428: `MJD305`. The batch button saves both freights in one `$batch`, whose exact body the request pane shows; with a stale version, `allOrNothing` fails both changes, and without it only the stale one." />
        </p>
        <Example title="Writes, versions and $batch" files={code('Writing.tsx', 'write-service.ts')} stack>
          <Writing />
        </Example>
      </Section>

      <Section anchor="cors" title="CORS">
        <p>
          <Rich text="Reads carry no custom header, only `Accept: application/json`: a browser sends them without a CORS preflight, so a service that is only read needs nothing beyond `Access-Control-Allow-Origin`. Writes and `$batch` requests carry `OData-Version: 4.0`, `OData-MaxVersion: 4.0` and their content type: the browser preflights them, and the service must allow those headers and the methods used." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <p>
          <Rich text="`ODataAdapterOptions` extends the [HTTP options](/data-layer/rest#requests) and the [shared adapter options](/data-layer/api) `key`, `fields`, `locale` and `capabilities` with:" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={ADAPTER_OPTIONS} />
        <p>
          <Rich text="`ODataAggregationOptions`, the object form of `aggregation`:" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={AGGREGATION_OPTIONS} />
        <p>
          <Rich text="`ODataBatchOptions`, the object form of `batch`:" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={BATCH_OPTIONS} />
        <p>
          <Rich text="`ODataFilterOptions`, the options of `toODataFilter`:" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={FILTER_OPTIONS} />
        <ApiTable head={['Function', 'Description']} rows={FUNCTIONS} />
      </Section>
    </>
  );
}
