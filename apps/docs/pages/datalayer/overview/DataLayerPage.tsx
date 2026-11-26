import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { sources } from '../../../shared/sources';
import Overview from './examples/Overview';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PARTS = [
  ['ArrayAdapter  RestAdapter  ODataAdapter  SoapAdapter', 'Adapters. Each one loads and saves the rows of one kind of backend through the same contract.'],
  ['DataSource', 'The rows a component shows: the query, the loaded rows, pages or blocks, groups, summaries and the loading status. See [DataSource](/data-layer/data-source).'],
  ['ChangeTracker', 'Unsaved edits, new rows and deletions over a data source, validated and saved row by row or in a batch. See [Tracking and saving changes](/data-layer/changes).'],
  ['where  and  or  not', 'Filters as plain data. Every adapter translates them for its backend or applies them in memory. See [Filtering, sorting and grouping](/data-layer/queries).'],
  ['loadPivot', 'Pivots, loaded whole or in parts, computed by the backend or in memory. See [Pivots and loading in parts](/data-layer/pivot).'],
  ['expression', 'An expression language for conditions, computed values and text templates, checked against a schema. See [Expression language](/expressions).'],
  ['jsonSchema', 'Validation and default values from a JSON Schema; forms built from a schema use it. See [FormLayout: From a schema](/formlayout/schema).'],
];

const ADAPTERS = [
  ['ArrayAdapter', 'Rows in memory: an array the application holds, or a function that returns one.', '[Rows in memory](#memory)'],
  ['RestAdapter', 'An HTTP endpoint with a JSON protocol. Every request and answer can be changed.', '[REST](/data-layer/rest)'],
  ['ODataAdapter', 'An OData v4 service: queries, aggregation with `$apply`, entity tags and `$batch`.', '[OData](/data-layer/odata)'],
  ['SoapAdapter', 'A SOAP 1.1 or 1.2 service, such as a WCF service, called through named operations.', '[SOAP and WCF](/data-layer/soap)'],
  ['DataAdapter  HttpAdapter', 'The base classes for an adapter of your own, for any other backend.', '[Custom adapters](/data-layer/api#custom)'],
];

const ERRORS = [
  ['MJD101–MJD109', 'The request: the backend cannot be reached, it does not answer in time, it answers with an HTTP error status or with content that cannot be read, the request is cancelled, or the resilience policy holds it back.'],
  ['MJD201–MJD205', 'The answer of the backend: a server error, a validation error with messages by field, a key that exists already, a row that does not exist, or a row changed elsewhere since it was read.'],
  ['MJD301–MJD305', 'The use of the adapter: an operation the adapter cannot perform, invalid options, a missing `key` setting, a new row without a key, or a change saved without the row as it was read.'],
];

const COMPONENTS = [
  ['DataGrid', 'Pages, scrolls, sorts, filters, groups and edits the rows of the source. See [DataGrid](/datagrid).'],
  ['PivotGrid', 'Loads a pivot of the source, whole or in parts as it scrolls. See [PivotGrid](/pivotgrid).'],
  ['ListBox  TagBox', 'Show and select items of the source; long lists load as they scroll. See [ListBox](/listbox) and [TagBox](/tagbox).'],
  ['DropDown  ComboBox  Lookup', 'Select a value from the source; the selected row is found by its key even when it is on no loaded page. See [Lookup](/lookup).'],
  ['Chart  Scheduler', 'Draw the rows of the source as series, or as appointments. See [Chart](/chart) and [Scheduler](/scheduler).'],
];

export default function DataLayerPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The data package, `@motifx-community/data`, loads and saves the rows of an application through one contract, whether they are held in memory or served by a REST endpoint, an OData service or a SOAP service. It filters, sorts, groups, summarizes and pivots rows on the backend where the backend supports it, and in memory where it does not." />
      </p>

      <Section anchor="install" title="Installation">
        <Code lang="bash" code="npm i @motifx/core @motifx-community/data" />
        <p>
          <Rich text="The package exports three namespace objects: `data` for adapters, data sources, change tracking, filters and pivots; `expression` for the expression language; and `jsonSchema` for schema validation. Because they are ES module namespaces, a bundler still removes the members an application does not use, and types are referenced through them as well, as in `data.LoadOptions`." />
        </p>
        <Code
          code={`
import { data } from '@motifx-community/data';

const orders = new data.ArrayAdapter<Order, number>({ data: rows, key: 'id' });
`}
        />
        <p>
          <Rich text="Without a bundler, the UMD build adds the same three objects to the global `motif` object of `@motifx/core`: `motif.data`, `motif.expression` and `motif.jsonSchema`." />
        </p>
        <Code
          lang="html"
          code={`
<script src="https://unpkg.com/@motifx/core/dist/index.umd.min.js"></script>
<script src="https://unpkg.com/@motifx-community/data/dist/index.umd.js"></script>
<script>
  const orders = new motif.data.ODataAdapter({ url: 'https://host/odata/Orders', key: 'OrderID' });
</script>
`}
        />
      </Section>

      <Section anchor="start" title="Quick start">
        <p>
          <Rich text="An adapter is created with the address of its backend and the key of its rows. `load` takes a query and resolves to a `LoadResult` that holds the rows and, when `count` is set, the total number of matching rows. `insert` resolves to the saved row, including the key the backend assigned." />
        </p>
        <Code
          code={`
import { data } from '@motifx-community/data';

const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  headers: () => ({ Authorization: \`Bearer \${session.token}\` }),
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
`}
        />
        <p>
          <Rich text="A component rarely calls the adapter itself. It reads a `DataSource`, which loads through the adapter, keeps the query and the loaded rows, and reports every change; see [DataSource](/data-layer/data-source)." />
        </p>
      </Section>

      <Section anchor="parts" title="Parts of the data layer">
        <ApiTable head={['Member', 'Purpose']} rows={PARTS} />
      </Section>

      <Section anchor="adapters" title="Choosing an adapter">
        <p>
          <Rich text="Every adapter provides the same operations: `load`, `count`, `byKey`, `insert`, `update`, `remove`, `save` for several changes with one outcome per change, and `push` for changes made elsewhere. Code written against one adapter therefore works against another, and a data source accepts any of them." />
        </p>
        <ApiTable head={['Adapter', 'Backend', 'Details']} rows={ADAPTERS} />
      </Section>

      <Section anchor="memory" title="Rows in memory">
        <p>
          <Rich text="`ArrayAdapter` serves rows the application already holds, with the same API as the adapters of remote backends. It keeps the row objects as they are: `insert(row)` adds that object to the array and resolves to the same object, and loads, `byKey`, `update`, `push` and the events return the same objects. Rows may be plain objects or reactive objects; the adapter stores them as it receives them." />
        </p>
        <p>
          <Rich text="A new row without a key receives one from `createKey`, which is written onto the object; without `createKey`, inserting such a row fails with `MJD304`. `adapter.rows` returns the current array. `setData(rows)`, or an assignment to `adapter.data`, replaces it with an array or with a function that is read on every operation; every data source over the adapter then loads the new rows from the first row." />
        </p>
        <Example files={code('Overview.tsx', 'orders.ts')} stack>
          <Overview />
        </Example>
        <p>
          <Rich text="The example above holds 1,000 orders in an `ArrayAdapter`. The data source searches the customer and city fields, and the grid shows its rows. An order added through the adapter appears in the grid at once, because changes saved through an adapter reach every data source over it. The list under the grid shows the adapter's events as they occur." />
        </p>
      </Section>

      <Section anchor="capabilities" title="Where the work runs">
        <p>
          <Rich text="An adapter describes what its backend does itself with `Capabilities`: filtering, sorting, paging, counting, field selection, grouping, summaries, pivots, inserts, updates and removals. A backend runs the parts of a query its capabilities include; the adapter runs the rest in memory over the rows the backend returns. The option `capabilities` turns off what a particular endpoint does not support:" />
        </p>
        <Code
          code={`
// The endpoint returns every row: filtering, sorting and paging run in memory.
const cities = new data.RestAdapter<City, string>({
  url: '/api/cities',
  key: 'code',
  capabilities: { filter: false, sort: false, paging: false },
});
`}
        />
        <p>
          <Rich text="In memory, text is compared without regard to case, using the case rules of the adapter's `locale`; with `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`. The option `fields` declares the type of a field (`string`, `number`, `boolean`, `date`, `datetime` or `guid`), which decides how its values are compared and how adapters such as OData write them in a request. [Filtering, sorting and grouping](/data-layer/queries) describes the per-field options `sortValue`, `compare` and `filterValue`, and [the API reference](/data-layer/api#capabilities) lists every capability." />
        </p>
      </Section>

      <Section anchor="events" title="Events">
        <p>
          <Rich text="`onLoading`, `onInserting`, `onUpdating` and `onRemoving` occur before the backend is called; a listener can change what is sent, or cancel the operation by setting `cancel` to `true`. `onLoaded`, `onInserted`, `onUpdated`, `onRemoved`, `onChanged` and `onError` occur after it. They are `@motifx/core` events: subscribing returns an `IDisposable`, which a component registers so that the subscription ends with the component." />
        </p>
        <Code
          code={`
class OrderList extends Component<HTMLDivElement> {
  onConfig() {
    this.motif.register(orders.onChanged(({ changes }) => this.apply(changes)));
  }
}
`}
        />
      </Section>

      <Section anchor="errors" title="Errors">
        <p>
          <Rich text="Every operation that fails rejects with a `DataError`, a `MotifError` whose message reads `[motifjs-data] MJD202: Must be positive`. Its `code` is stable, `kind` is the category to react to, `plainMessage` is the message without the prefix, and `fields` holds the messages of a validation error by field. The loads of a data source do not reject: a failed load sets its `status` to `'error'` and its `error` to the `DataError`, and `retry()` loads again." />
        </p>
        <ApiTable head={['Codes', 'Concern']} rows={ERRORS} />
        <p>
          <Rich text="[The API reference](/data-layer/api#errors) lists every code with its kind." />
        </p>
      </Section>

      <Section anchor="components" title="Components that take a data source">
        <p>
          <Rich text="The components of `@motifx-community/ui` that show rows accept a `DataSource` as `dataSource` and read it through its public API. A `FilterBuilder` produces the data layer's filter format, ready for a data source or an adapter." />
        </p>
        <ApiTable head={['Component', 'Use of the source']} rows={COMPONENTS} />
      </Section>
    </>
  );
}
