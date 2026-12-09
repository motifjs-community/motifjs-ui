import{er as e,n as t,rr as n,tr as r}from"./next-id-CYBuPU0a.js";import{t as i}from"./TextBox-B6d7I4pk.js";import{t as a}from"./dist-C-KRM8ZE.js";import{t as o}from"./DataGrid-CPT6bitf.js";import{t as s}from"./Stack-B4tMrwbN.js";import{i as c,n as l,o as u,r as d,t as f}from"./docs-DzjEcYzO.js";import{t as p}from"./sources-BXVvOiIY.js";var m=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, DataGrid, Stack, TextBox, type GridColumn } from '@motifx-community/ui';\r
import { makeOrders, type Order } from './orders';\r
\r
const columns: GridColumn<Order>[] = [\r
  { field: 'id', title: 'No', type: 'number', width: 80 },\r
  { field: 'customer', title: 'Customer', width: 160, flex: 1 },\r
  { field: 'city', title: 'City', width: 120 },\r
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 130 },\r
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },\r
];\r
\r
/** Orders in memory behind an adapter, a data source that searches them for a grid, and the adapter's events. */\r
export default function Overview() {\r
  const s = reactive({ total: 0, events: [] as { id: number; text: string }[] });\r
  let seq = 0;\r
  const log = (text: string) => {\r
    s.events.unshift({ id: ++seq, text });\r
    if (s.events.length > 5) s.events.pop();\r
  };\r
\r
  const orders = new data.ArrayAdapter<Order, number>({\r
    data: makeOrders(1000),\r
    key: 'id',\r
    createKey: (_values, rows) => rows.length + 1,\r
  });\r
  orders.onLoading(({ options }) => log(\`onLoading: filter \${JSON.stringify(options.filter ?? null)}\`));\r
  orders.onLoaded(({ result }) => log(\`onLoaded: \${result.rows.length} rows\`));\r
  orders.onInserted(({ key }) => log(\`onInserted: order \${key}\`));\r
\r
  const source = new data.DataSource<Order, number>({\r
    adapter: orders,\r
    loadMode: 'all',\r
    sort: [{ field: 'id', dir: 'desc' }],\r
    searchFields: ['customer', 'city'],\r
  });\r
  source.onChanged(() => (s.total = source.total ?? source.rows.length));\r
\r
  const add = () => orders.insert({ customer: 'New customer', city: 'Ankara', orderedOn: '2026-11-26', amount: 0 });\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <TextBox label="Search" placeholder="Customer or city" updateOn="input" onValueChanged={(e) => source.search(String(e.value ?? ''))} />\r
        <Button text="Add an order" variant="outline" onclick={add} />\r
        <output>{() => \`\${s.total.toLocaleString('en')} orders\`}</output>\r
      </Stack>\r
      <DataGrid style="block-size: 22rem" dataSource={source} columns={columns} label="Orders in memory" locale="en" />\r
      <ol aria-label="Adapter events" aria-live="polite">\r
        {s.events.map((e) => (\r
          <li key={e.id}>{e.text}</li>\r
        ))}\r
      </ol>\r
    </>\r
  );\r
}\r
`,h=`/** An order of the examples on this page. */\r
export interface Order {\r
  id: number;\r
  customer: string;\r
  city: string;\r
  orderedOn: string;\r
  amount: number;\r
}\r
\r
const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];\r
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];\r
\r
/** \`n\` orders, the same ones every time. */\r
export function makeOrders(n: number): Order[] {\r
  const day = Date.UTC(2026, 0, 1);\r
  return Array.from({ length: n }, (_, i) => ({\r
    id: i + 1,\r
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],\r
    city: CITIES[(i * 7) % CITIES.length],\r
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),\r
    amount: ((i * 7919) % 50_000) / 100,\r
  }));\r
}\r
`,g=[`Elif Demir`,`Can Yılmaz`,`Zeynep Kaya`,`Mert Şahin`,`Ayşe Çelik`,`Deniz Arslan`,`Burak Koç`,`Selin Aydın`],_=[`Ankara`,`Bursa`,`İstanbul`,`İzmir`,`Konya`,`Trabzon`];function v(e){let t=Date.UTC(2026,0,1);return Array.from({length:e},(e,n)=>({id:n+1,customer:g[n*5%g.length],city:_[n*7%_.length],orderedOn:new Date(t+n*37%300*864e5).toISOString().slice(0,10),amount:n*7919%5e4/100}))}var y=[{field:`id`,title:`No`,type:`number`,width:80},{field:`customer`,title:`Customer`,width:160,flex:1},{field:`city`,title:`City`,width:120},{field:`orderedOn`,title:`Ordered on`,type:`date`,width:130},{field:`amount`,title:`Amount`,type:`number`,width:110}];function b(){let c=n({total:0,events:[]}),l=0,u=e=>{c.events.unshift({id:++l,text:e}),c.events.length>5&&c.events.pop()},d=new a.ArrayAdapter({data:v(1e3),key:`id`,createKey:(e,t)=>t.length+1});d.onLoading(({options:e})=>u(`onLoading: filter ${JSON.stringify(e.filter??null)}`)),d.onLoaded(({result:e})=>u(`onLoaded: ${e.rows.length} rows`)),d.onInserted(({key:e})=>u(`onInserted: order ${e}`));let f=new a.DataSource({adapter:d,loadMode:`all`,sort:[{field:`id`,dir:`desc`}],searchFields:[`customer`,`city`]});f.onChanged(()=>c.total=f.total??f.rows.length);let p=()=>d.insert({customer:`New customer`,city:`Ankara`,orderedOn:`2026-11-26`,amount:0});return r({initializeComponent:n=>{{let r=e(s,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(i,{label:`Search`,placeholder:`Customer or city`,updateOn:`input`,onValueChanged:e=>f.search(String(e.value??``)),runover:{},childs:[]}),e(t,{text:`Add an order`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,p)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.bindings.method(()=>`${c.total.toLocaleString(`en`)} orders`)}},1)]});n.controls.add(r);let a=e(o,{style:`block-size: 22rem`,dataSource:f,columns:y,label:`Orders in memory`,locale:`en`,runover:{},childs:[]});n.controls.add(a);let l=e(`ol`,{initializeComponent:t=>{t.attr.add({"aria-label":`Adapter events`,"aria-live":`polite`});let n=e({initializeComponent:t=>{t.bindings.list(()=>c&&c.events!==null&&c.events!==void 0?c.events:[],t=>e(`li`,{indexkey:()=>t.id,initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}}))}});t.controls.add(n)}},1);n.controls.add(l)}}})}var x=p(Object.assign({"./examples/Overview.tsx":m,"./examples/orders.ts":h})),S=[[`ArrayAdapter  RestAdapter  ODataAdapter  SoapAdapter`,`Adapters. Each one loads and saves the rows of one kind of backend through the same contract.`],[`DataSource`,`The rows a component shows: the query, the loaded rows, pages or blocks, groups, summaries and the loading status. See [DataSource](/data-layer/data-source).`],[`ChangeTracker`,`Unsaved edits, new rows and deletions over a data source, validated and saved row by row or in a batch. See [Tracking and saving changes](/data-layer/changes).`],[`where  and  or  not`,`Filters as plain data. Every adapter translates them for its backend or applies them in memory. See [Filtering, sorting and grouping](/data-layer/queries).`],[`loadPivot`,`Pivots, loaded whole or in parts, computed by the backend or in memory. See [Pivots and loading in parts](/data-layer/pivot).`],[`expression`,`An expression language for conditions, computed values and text templates, checked against a schema. See [Expression language](/expressions).`],[`jsonSchema`,`Validation and default values from a JSON Schema; forms built from a schema use it. See [FormLayout: From a schema](/formlayout/schema).`]],C=[[`ArrayAdapter`,`Rows in memory: an array the application holds, or a function that returns one.`,`[Rows in memory](#memory)`],[`RestAdapter`,`An HTTP endpoint with a JSON protocol. Every request and answer can be changed.`,`[REST](/data-layer/rest)`],[`ODataAdapter`,"An OData v4 service: queries, aggregation with `$apply`, entity tags and `$batch`.",`[OData](/data-layer/odata)`],[`SoapAdapter`,`A SOAP 1.1 or 1.2 service, such as a WCF service, called through named operations.`,`[SOAP and WCF](/data-layer/soap)`],[`DataAdapter  HttpAdapter`,`The base classes for an adapter of your own, for any other backend.`,`[Custom adapters](/data-layer/api#custom)`]],w=[[`MJD101–MJD109`,`The request: the backend cannot be reached, it does not answer in time, it answers with an HTTP error status or with content that cannot be read, the request is cancelled, or the resilience policy holds it back.`],[`MJD201–MJD205`,`The answer of the backend: a server error, a validation error with messages by field, a key that exists already, a row that does not exist, or a row changed elsewhere since it was read.`],[`MJD301–MJD305`,"The use of the adapter: an operation the adapter cannot perform, invalid options, a missing `key` setting, a new row without a key, or a change saved without the row as it was read."]],T=[[`DataGrid`,`Pages, scrolls, sorts, filters, groups and edits the rows of the source. See [DataGrid](/datagrid).`],[`PivotGrid`,`Loads a pivot of the source, whole or in parts as it scrolls. See [PivotGrid](/pivotgrid).`],[`ListBox  TagBox`,`Show and select items of the source; long lists load as they scroll. See [ListBox](/listbox) and [TagBox](/tagbox).`],[`DropDown  ComboBox  Lookup`,`Select a value from the source; the selected row is found by its key even when it is on no loaded page. See [Lookup](/lookup).`],[`Chart  Scheduler`,`Draw the rows of the source as series, or as appointments. See [Chart](/chart) and [Scheduler](/scheduler).`]];function E(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(d,{text:"The data package, `@motifx-community/data`, loads and saves the rows of an application through one contract, whether they are held in memory or served by a REST endpoint, an OData service or a SOAP service. It filters, sorts, groups, summarizes and pivots rows on the backend where the backend supports it, and in memory where it does not.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(c,{anchor:`install`,title:`Installation`,runover:{},childs:[e(u,{lang:`bash`,code:`npm i @motifx/core @motifx-community/data`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"The package exports three namespace objects: `data` for adapters, data sources, change tracking, filters and pivots; `expression` for the expression language; and `jsonSchema` for schema validation. Because they are ES module namespaces, a bundler still removes the members an application does not use, and types are referenced through them as well, as in `data.LoadOptions`.",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{code:`
import { data } from '@motifx-community/data';

const orders = new data.ArrayAdapter<Order, number>({ data: rows, key: 'id' });
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"Without a bundler, the UMD build adds the same three objects to the global `motif` object of `@motifx/core`: `motif.data`, `motif.expression` and `motif.jsonSchema`.",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{lang:`html`,code:`
<script src="https://unpkg.com/@motifx/core/dist/index.umd.min.js"><\/script>
<script src="https://unpkg.com/@motifx-community/data/dist/index.umd.js"><\/script>
<script>
  const orders = new motif.data.ODataAdapter({ url: 'https://host/odata/Orders', key: 'OrderID' });
<\/script>
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(c,{anchor:`start`,title:`Quick start`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"An adapter is created with the address of its backend and the key of its rows. `load` takes a query and resolves to a `LoadResult` that holds the rows and, when `count` is set, the total number of matching rows. `insert` resolves to the saved row, including the key the backend assigned.",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{code:`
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
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"A component rarely calls the adapter itself. It reads a `DataSource`, which loads through the adapter, keeps the query and the loaded rows, and reports every change; see [DataSource](/data-layer/data-source).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(i);let a=e(c,{anchor:`parts`,title:`Parts of the data layer`,runover:{},childs:[e(f,{head:[`Member`,`Purpose`],rows:S,runover:{},childs:[]})]});t.controls.add(a);let o=e(c,{anchor:`adapters`,title:`Choosing an adapter`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"Every adapter provides the same operations: `load`, `count`, `byKey`, `insert`, `update`, `remove`, `save` for several changes with one outcome per change, and `push` for changes made elsewhere. Code written against one adapter therefore works against another, and a data source accepts any of them.",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Adapter`,`Backend`,`Details`],rows:C,runover:{},childs:[]})]});t.controls.add(o);let s=e(c,{anchor:`memory`,title:`Rows in memory`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"`ArrayAdapter` serves rows the application already holds, with the same API as the adapters of remote backends. It keeps the row objects as they are: `insert(row)` adds that object to the array and resolves to the same object, and loads, `byKey`, `update`, `push` and the events return the same objects. Rows may be plain objects or reactive objects; the adapter stores them as it receives them.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"A new row without a key receives one from `createKey`, which is written onto the object; without `createKey`, inserting such a row fails with `MJD304`. `adapter.rows` returns the current array. `setData(rows)`, or an assignment to `adapter.data`, replaces it with an array or with a function that is read on every operation; every data source over the adapter then loads the new rows from the first row.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:x(`Overview.tsx`,`orders.ts`),stack:!0,runover:{},childs:[e(b,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"The example above holds 1,000 orders in an `ArrayAdapter`. The data source searches the customer and city fields, and the grid shows its rows. An order added through the adapter appears in the grid at once, because changes saved through an adapter reach every data source over it. The list under the grid shows the adapter's events as they occur.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(s);let p=e(c,{anchor:`capabilities`,title:`Where the work runs`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"An adapter describes what its backend does itself with `Capabilities`: filtering, sorting, paging, counting, field selection, grouping, summaries, pivots, inserts, updates and removals. A backend runs the parts of a query its capabilities include; the adapter runs the rest in memory over the rows the backend returns. The option `capabilities` turns off what a particular endpoint does not support:",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{code:`
// The endpoint returns every row: filtering, sorting and paging run in memory.
const cities = new data.RestAdapter<City, string>({
  url: '/api/cities',
  key: 'code',
  capabilities: { filter: false, sort: false, paging: false },
});
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:"In memory, text is compared without regard to case, using the case rules of the adapter's `locale`; with `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`. The option `fields` declares the type of a field (`string`, `number`, `boolean`, `date`, `datetime` or `guid`), which decides how its values are compared and how adapters such as OData write them in a request. [Filtering, sorting and grouping](/data-layer/queries) describes the per-field options `sortValue`, `compare` and `filterValue`, and [the API reference](/data-layer/api#capabilities) lists every capability.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(p);let m=e(c,{anchor:`events`,title:`Events`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"`onLoading`, `onInserting`, `onUpdating` and `onRemoving` occur before the backend is called; a listener can change what is sent, or cancel the operation by setting `cancel` to `true`. `onLoaded`, `onInserted`, `onUpdated`, `onRemoved`, `onChanged` and `onError` occur after it. They are `@motifx/core` events: subscribing returns an `IDisposable`, which a component registers so that the subscription ends with the component.",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{code:`
class OrderList extends Component<HTMLDivElement> {
  onConfig() {
    this.motif.register(orders.onChanged(({ changes }) => this.apply(changes)));
  }
}
`,runover:{},childs:[]})]});t.controls.add(m);let h=e(c,{anchor:`errors`,title:`Errors`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"Every operation that fails rejects with a `DataError`, a `MotifError` whose message reads `[motifjs-data] MJD202: Must be positive`. Its `code` is stable, `kind` is the category to react to, `plainMessage` is the message without the prefix, and `fields` holds the messages of a validation error by field. The loads of a data source do not reject: a failed load sets its `status` to `'error'` and its `error` to the `DataError`, and `retry()` loads again.",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Codes`,`Concern`],rows:w,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(d,{text:`[The API reference](/data-layer/api#errors) lists every code with its kind.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(h);let g=e(c,{anchor:`components`,title:`Components that take a data source`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"The components of `@motifx-community/ui` that show rows accept a `DataSource` as `dataSource` and read it through its public API. A `FilterBuilder` produces the data layer's filter format, ready for a data source or an adapter.",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Component`,`Use of the source`],rows:T,runover:{},childs:[]})]});t.controls.add(g)}}})}export{E as default};