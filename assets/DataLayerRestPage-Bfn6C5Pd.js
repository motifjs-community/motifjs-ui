import{er as e,n as t,rr as n,tr as r}from"./next-id-CYBuPU0a.js";import{t as i}from"./dist-C-KRM8ZE.js";import{t as a}from"./DataGrid-CPT6bitf.js";import{t as o}from"./Stack-B4tMrwbN.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-DzjEcYzO.js";import{t as f}from"./sources-BXVvOiIY.js";var p=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, DataGrid, Stack, type GridColumn } from '@motifx-community/ui';\r
import { makeOrders, type Order } from './orders';\r
import { ordersService, type ServiceCall } from './orders-service';\r
\r
const columns: GridColumn<Order>[] = [\r
  { field: 'id', title: 'No', type: 'number', width: 70 },\r
  { field: 'customer', title: 'Customer', flex: 1 },\r
  { field: 'city', title: 'City', width: 110 },\r
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },\r
];\r
\r
/** Every request of the default protocol, answered by the service in the page and listed as it is sent. */\r
export default function Protocol() {\r
  const s = reactive({ log: [] as ServiceCall[], filtered: false, sorted: false, note: '' });\r
  const adapter = new data.RestAdapter<Order, number>({\r
    url: '/api/orders',\r
    key: 'id',\r
    fetch: ordersService(makeOrders(23), (call) => {\r
      s.log.unshift(call);\r
      if (s.log.length > 12) s.log.pop();\r
    }),\r
  });\r
  const orders = new data.DataSource<Order, number>({ adapter, loadMode: 'page', pageSize: 5 });\r
  const first = () => orders.rows[0];\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button\r
          text="Filter: İzmir"\r
          variant={() => (s.filtered ? 'solid' : 'outline')}\r
          onclick={() => {\r
            s.filtered = !s.filtered;\r
            void orders.setFilter(s.filtered ? data.where('city', '=', 'İzmir') : null);\r
          }}\r
        />\r
        <Button\r
          text="Sort by amount"\r
          variant={() => (s.sorted ? 'solid' : 'outline')}\r
          onclick={() => {\r
            s.sorted = !s.sorted;\r
            void orders.setSort(s.sorted ? [{ field: 'amount', dir: 'desc' }] : []);\r
          }}\r
        />\r
        <Button text="Next page" variant="outline" onclick={() => void orders.setPage((orders.pageIndex + 1) % (orders.pageCount || 1))} />\r
        <Button text="Find order 7" variant="outline" onclick={() => void adapter.byKey(7).then((row) => (s.note = row ? \`Order 7: \${row.customer}, \${row.amount}\` : 'No order 7.'))} />\r
        <Button text="Add" variant="outline" onclick={() => void adapter.insert({ customer: 'Mia Novak', city: 'Vienna', amount: 180 })} />\r
        <Button\r
          text="Change the first row"\r
          variant="outline"\r
          onclick={() => {\r
            const row = first();\r
            if (row) void adapter.update(row.id, { amount: Math.round(row.amount) + 5 });\r
          }}\r
        />\r
        <Button\r
          text="Delete the first row"\r
          variant="outline"\r
          onclick={() => {\r
            const row = first();\r
            if (row) void adapter.remove(row.id);\r
          }}\r
        />\r
      </Stack>\r
      <Stack>\r
        <DataGrid\r
          class="rest-protocol-grid"\r
          style="block-size: 17rem"\r
          dataSource={orders}\r
          columns={columns}\r
          label="Orders from the service in the page"\r
          locale="en"\r
        />\r
        <div role="log" aria-label="Requests" tabindex="0" style="max-block-size: 12rem; overflow: auto; font-size: 0.85em">\r
          {s.log.map((c) => (\r
            <div key={c.id} style="margin-block-end: 0.4rem">\r
              <div>\r
                <code>{\`\${c.method} \${c.url}\`}</code> <span>{\`→ \${c.status}\`}</span>\r
              </div>\r
              {c.body ? (\r
                <div>\r
                  <code>{c.body}</code>\r
                </div>\r
              ) : null}\r
            </div>\r
          ))}\r
        </div>\r
      </Stack>\r
      <output>{() => s.note}</output>\r
    </>\r
  );\r
}\r
`,m=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, Stack } from '@motifx-community/ui';\r
import type { Order } from './orders';\r
\r
const ROWS: Order[] = [\r
  { id: 1, customer: 'Aylin Demir', city: 'İzmir', amount: 420 },\r
  { id: 2, customer: 'Jonas Weber', city: 'Vienna', amount: 310 },\r
  { id: 3, customer: 'Mia Novak', city: 'Ljubljana', amount: 150 },\r
];\r
\r
/** A service in the page that wraps loads in an envelope of its own and rejects every save with field messages. */\r
function envelopeService(report: (line: string) => void) {\r
  const json = (body: unknown, status = 200) =>\r
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });\r
  return async (input: string, init: RequestInit): Promise<Response> => {\r
    report(\`\${init.method} \${decodeURIComponent(input)} · authorization: \${new Headers(init.headers).get('authorization') ?? ''}\`);\r
    if (init.method === 'GET') return json({ result: { items: ROWS }, meta: { matches: ROWS.length } });\r
    return json({ title: 'The order is not valid.', errors: { amount: ['Must be more than zero.'] } }, 422);\r
  };\r
}\r
\r
/** A token header on every request, an envelope read with \`readRows\`, and an error answer become a \`DataError\`. */\r
export default function Requests() {\r
  const s = reactive({ lines: [] as { id: number; text: string }[] });\r
  let lineId = 0;\r
  let tokenNo = 0;\r
  const say = (text: string) => s.lines.unshift({ id: ++lineId, text });\r
\r
  const adapter = new data.RestAdapter<Order, number>({\r
    url: '/api/orders',\r
    key: 'id',\r
    fetch: envelopeService(say),\r
    headers: () => ({ Authorization: \`Bearer token-\${++tokenNo}\` }),\r
    readRows: (body) => {\r
      const b = body as { result: { items: Order[] }; meta: { matches: number } };\r
      return { rows: b.result.items, total: b.meta.matches };\r
    },\r
  });\r
  adapter.onResponded((r) => say(\`→ \${r.status} \${r.statusText} in \${r.durationMs} ms\`));\r
\r
  const load = async () => {\r
    const result = await adapter.load({ count: true });\r
    say(\`→ \${result.rows.length} rows, total \${result.total}\`);\r
  };\r
  const save = async () => {\r
    try {\r
      await adapter.insert({ customer: 'New customer', amount: 0 });\r
    } catch (error) {\r
      const e = error as data.DataError;\r
      say(\`→ \${e.code} (\${e.kind}): \${e.plainMessage} · fields: \${JSON.stringify(e.fields)}\`);\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Load" variant="outline" onclick={() => void load()} />\r
        <Button text="Save an invalid order" variant="outline" onclick={() => void save()} />\r
      </Stack>\r
      <div role="log" aria-label="Requests" style="font-size: 0.85em">\r
        {s.lines.map((l) => (\r
          <div key={l.id}>\r
            <code>{l.text}</code>\r
          </div>\r
        ))}\r
      </div>\r
    </>\r
  );\r
}\r
`,h=`import { data } from '@motifx-community/data';\r
import type { Order } from './orders';\r
\r
/** One request as the service saw it: the method, the URL decoded, the body, and the status it answered. */\r
export interface ServiceCall {\r
  id: number;\r
  method: string;\r
  url: string;\r
  body?: string;\r
  status: number;\r
}\r
\r
let callId = 0;\r
\r
/**\r
 * A REST service in the page at \`/api/orders\`: it answers the default protocol from orders in memory,\r
 * computing each load with the data layer's memory engine, and reports every call. Nothing leaves the page.\r
 */\r
export function ordersService(rows: Order[], report: (call: ServiceCall) => void) {\r
  let nextId = rows.length + 1;\r
  const json = (body: unknown, status = 200) =>\r
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });\r
\r
  return async (input: string, init: RequestInit): Promise<Response> => {\r
    const url = new URL(input, location.origin);\r
    const answer = (response: Response) => {\r
      report({ id: ++callId, method: init.method ?? 'GET', url: decodeURIComponent(input), body: init.body ? String(init.body) : undefined, status: response.status });\r
      return response;\r
    };\r
\r
    if (url.pathname === '/api/orders' && init.method === 'GET') {\r
      const q = url.searchParams;\r
      const sort = q\r
        .get('sort')\r
        ?.split(',')\r
        .map((s): data.SortItem => (s.startsWith('-') ? { field: s.slice(1), dir: 'desc' } : { field: s, dir: 'asc' }));\r
      const result = data.queryArray(rows, {\r
        filter: q.has('filter') ? JSON.parse(q.get('filter')!) : undefined,\r
        sort,\r
        skip: q.has('skip') ? Number(q.get('skip')) : undefined,\r
        take: q.has('take') ? Number(q.get('take')) : undefined,\r
        count: q.get('count') === 'true',\r
      });\r
      return answer(json({ rows: result.rows, total: result.total }));\r
    }\r
    if (url.pathname === '/api/orders' && init.method === 'POST') {\r
      const row = { ...(JSON.parse(String(init.body)) as Order), id: nextId++ };\r
      rows.push(row);\r
      return answer(json(row, 201));\r
    }\r
\r
    const id = Number(url.pathname.slice('/api/orders/'.length));\r
    const row = rows.find((r) => r.id === id);\r
    if (!row) return answer(json({ message: \`No order \${id}.\` }, 404));\r
    if (init.method === 'GET') return answer(json(row));\r
    if (init.method === 'PATCH') return answer(json(Object.assign(row, JSON.parse(String(init.body)))));\r
    rows.splice(rows.indexOf(row), 1);\r
    return answer(new Response(null, { status: 204 }));\r
  };\r
}\r
`,g=`/** An order, as the service in the page stores it. */\r
export interface Order {\r
  id: number;\r
  customer: string;\r
  city: string;\r
  amount: number;\r
}\r
\r
const CUSTOMERS = ['Aylin Demir', 'Jonas Weber', 'Mia Novak', 'Elif Aksoy', 'Leo Fischer', 'Sara Lund'];\r
const CITIES = ['Ankara', 'İzmir', 'Vienna', 'Ljubljana', 'Oslo'];\r
\r
/** \`n\` invented orders, the same ones every time. */\r
export function makeOrders(n: number): Order[] {\r
  return Array.from({ length: n }, (_, i) => ({\r
    id: i + 1,\r
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],\r
    city: CITIES[(i * 3) % CITIES.length],\r
    amount: (((i + 7) * 7919) % 48_000) / 100,\r
  }));\r
}\r
`,_=[`Aylin Demir`,`Jonas Weber`,`Mia Novak`,`Elif Aksoy`,`Leo Fischer`,`Sara Lund`],v=[`Ankara`,`İzmir`,`Vienna`,`Ljubljana`,`Oslo`];function y(e){return Array.from({length:e},(e,t)=>({id:t+1,customer:_[t*5%_.length],city:v[t*3%v.length],amount:(t+7)*7919%48e3/100}))}var b=0;function x(e,t){let n=e.length+1,r=(e,t=200)=>new Response(JSON.stringify(e),{status:t,headers:{"content-type":`application/json`}});return async(a,o)=>{let s=new URL(a,location.origin),c=e=>(t({id:++b,method:o.method??`GET`,url:decodeURIComponent(a),body:o.body?String(o.body):void 0,status:e.status}),e);if(s.pathname===`/api/orders`&&o.method===`GET`){let t=s.searchParams,n=t.get(`sort`)?.split(`,`).map(e=>e.startsWith(`-`)?{field:e.slice(1),dir:`desc`}:{field:e,dir:`asc`}),a=i.queryArray(e,{filter:t.has(`filter`)?JSON.parse(t.get(`filter`)):void 0,sort:n,skip:t.has(`skip`)?Number(t.get(`skip`)):void 0,take:t.has(`take`)?Number(t.get(`take`)):void 0,count:t.get(`count`)===`true`});return c(r({rows:a.rows,total:a.total}))}if(s.pathname===`/api/orders`&&o.method===`POST`){let t={...JSON.parse(String(o.body)),id:n++};return e.push(t),c(r(t,201))}let l=Number(s.pathname.slice(12)),u=e.find(e=>e.id===l);return u?o.method===`GET`?c(r(u)):o.method===`PATCH`?c(r(Object.assign(u,JSON.parse(String(o.body))))):(e.splice(e.indexOf(u),1),c(new Response(null,{status:204}))):c(r({message:`No order ${l}.`},404))}}var S=[{field:`id`,title:`No`,type:`number`,width:70},{field:`customer`,title:`Customer`,flex:1},{field:`city`,title:`City`,width:110},{field:`amount`,title:`Amount`,type:`number`,width:110}];function C(){let s=n({log:[],filtered:!1,sorted:!1,note:``}),c=new i.RestAdapter({url:`/api/orders`,key:`id`,fetch:x(y(23),e=>{s.log.unshift(e),s.log.length>12&&s.log.pop()})}),l=new i.DataSource({adapter:c,loadMode:`page`,pageSize:5}),u=()=>l.rows[0];return r({initializeComponent:n=>{{let r=e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Filter: İzmir`,variant:()=>s.filtered?`solid`:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{s.filtered=!s.filtered,l.setFilter(s.filtered?i.where(`city`,`=`,`İzmir`):null)})}},childs:[]}),e(t,{text:`Sort by amount`,variant:()=>s.sorted?`solid`:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{s.sorted=!s.sorted,l.setSort(s.sorted?[{field:`amount`,dir:`desc`}]:[])})}},childs:[]}),e(t,{text:`Next page`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void l.setPage((l.pageIndex+1)%(l.pageCount||1)))}},childs:[]}),e(t,{text:`Find order 7`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void c.byKey(7).then(e=>s.note=e?`Order 7: ${e.customer}, ${e.amount}`:`No order 7.`))}},childs:[]}),e(t,{text:`Add`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void c.insert({customer:`Mia Novak`,city:`Vienna`,amount:180}))}},childs:[]}),e(t,{text:`Change the first row`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{let e=u();e&&c.update(e.id,{amount:Math.round(e.amount)+5})})}},childs:[]}),e(t,{text:`Delete the first row`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{let e=u();e&&c.remove(e.id)})}},childs:[]})]});n.controls.add(r);let d=e(o,{runover:{},childs:[e(a,{class:`rest-protocol-grid`,style:`block-size: 17rem`,dataSource:l,columns:S,label:`Orders from the service in the page`,locale:`en`,runover:{},childs:[]}),e(`div`,{initializeComponent:t=>{t.style(`max-block-size: 12rem; overflow: auto; font-size: 0.85em`),t.attr.add({role:`log`,"aria-label":`Requests`,tabindex:`0`});let n=e({initializeComponent:t=>{t.bindings.list(()=>s&&s.log!==null&&s.log!==void 0?s.log:[],t=>e(`div`,{indexkey:()=>t.id,initializeComponent:n=>{n.style(`margin-block-end: 0.4rem`);let r=e(`div`,{initializeComponent:n=>{let r=e(`code`,{initializeComponent:e=>{e.bindings.method(()=>`${t.method} ${t.url}`)}},1);n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.setText(` `)}},1);n.controls.add(i);let a=e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`→ ${t.status}`)}},1);n.controls.add(a)}},1);n.controls.add(r),n.bindings.ternary(()=>t.body,n=>{n.navigate(e(`div`,{initializeComponent:n=>{let r=e(`code`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`body`)},__childExpr:()=>t.body});n.controls.add(r)}},1);n.controls.add(r)}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{})}},1))})}}))}});t.controls.add(n)}},1)]});n.controls.add(d);let f=e(`output`,{initializeComponent:e=>{e.bindings.method(()=>s.note)}},1);n.controls.add(f)}}})}var w=[{id:1,customer:`Aylin Demir`,city:`İzmir`,amount:420},{id:2,customer:`Jonas Weber`,city:`Vienna`,amount:310},{id:3,customer:`Mia Novak`,city:`Ljubljana`,amount:150}];function T(e){let t=(e,t=200)=>new Response(JSON.stringify(e),{status:t,headers:{"content-type":`application/json`}});return async(n,r)=>(e(`${r.method} ${decodeURIComponent(n)} · authorization: ${new Headers(r.headers).get(`authorization`)??``}`),r.method===`GET`?t({result:{items:w},meta:{matches:w.length}}):t({title:`The order is not valid.`,errors:{amount:[`Must be more than zero.`]}},422))}function E(){let a=n({lines:[]}),s=0,c=0,l=e=>a.lines.unshift({id:++s,text:e}),u=new i.RestAdapter({url:`/api/orders`,key:`id`,fetch:T(l),headers:()=>({Authorization:`Bearer token-${++c}`}),readRows:e=>{let t=e;return{rows:t.result.items,total:t.meta.matches}}});u.onResponded(e=>l(`→ ${e.status} ${e.statusText} in ${e.durationMs} ms`));let d=async()=>{let e=await u.load({count:!0});l(`→ ${e.rows.length} rows, total ${e.total}`)},f=async()=>{try{await u.insert({customer:`New customer`,amount:0})}catch(e){let t=e;l(`→ ${t.code} (${t.kind}): ${t.plainMessage} · fields: ${JSON.stringify(t.fields)}`)}};return r({initializeComponent:n=>{{let r=e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Load`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void d())}},childs:[]}),e(t,{text:`Save an invalid order`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void f())}},childs:[]})]});n.controls.add(r);let i=e(`div`,{initializeComponent:t=>{t.style(`font-size: 0.85em`),t.attr.add({role:`log`,"aria-label":`Requests`});let n=e({initializeComponent:t=>{t.bindings.list(()=>a&&a.lines!==null&&a.lines!==void 0?a.lines:[],t=>e(`div`,{indexkey:()=>t.id,initializeComponent:n=>{let r=e(`code`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}},1);n.controls.add(r)}}))}});t.controls.add(n)}},1);n.controls.add(i)}}})}var D=f(Object.assign({"./examples/Protocol.tsx":p,"./examples/Requests.tsx":m,"./examples/orders-service.ts":h,"./examples/orders.ts":g})),O=[[`GET url`,`Loads rows. The query carries the paging, the sorting and the filter (below).`,'The rows: an array, or an object such as `{ "rows": [...], "total": 123 }`.'],[`GET url/key`,"Finds one row (`byKey`). `select` and `expand` go as comma-joined query parameters.","The row as JSON. A `404` resolves to `undefined`."],[`POST url`,`Inserts a row. The body is the new row as JSON.`,`The saved row, or only the fields the server adds (the new key); an empty answer keeps the sent values.`],[`PATCH url/key`,"Updates a row. The body holds only the changed fields. `updateMethod` picks another method.",`Read in the same way as the answer to an insert.`],[`DELETE url/key`,`Removes a row.`,`Any success status; the body is ignored.`]],k=[[`skip`,`Rows to skip, a plain number; sent only when a page is asked for.`],[`take`,`Rows to take, a plain number; sent only when a page is asked for.`],[`count=true`,`Sent when the caller asks for the number of matching rows. The answer must then carry the total.`],[`sort=name,-date`,"The sort fields, comma-joined, `-` before a descending one; sent only when there is a sort."],[`filter`,'The [filter expression](/data-layer/queries) as JSON: `{"field":"city","op":"=","value":"İzmir"}`.'],[`select`,`The fields to return, comma-joined.`],[`expand`,`Related data to include, comma-joined; meant for backends that take it.`],[`…params`,"Every entry of the operation's `params` option is appended as it is, and overrides a parameter of the same name."]],A=[[`MJD101`,"`network`",`No answer: the request itself failed.`],[`MJD102`,"`timeout`","No answer within `timeoutMs`."],[`MJD103`,"`http`","An error status no other code claims; `status` holds it, and the message is read from the body."],[`MJD104`,"`parse`",`The answer could not be read: a body that is not valid JSON, or rows or a total missing where they are required.`],[`MJD105`,"`abort`","The caller's `signal` cancelled the request."],[`MJD106`,"`abort`","An `onRequesting` listener or `beforeSend` set `cancel`."],[`MJD107 MJD108 MJD109`,"`held`","A `resilience` policy held the request back: the circuit is open, too many requests are waiting, or the rate limit is reached."],[`MJD202`,"`validation`","A `400` or `422` with a message or messages by field; `fields` holds them. Without either text the status falls to `MJD103`."],[`MJD203`,"`conflict`","A `409`: a row with this key exists."],[`MJD204`,"`not-found`","A `404` on `byKey` (which resolves to `undefined` instead of failing), update or remove."],[`MJD205`,"`conflict`","A `412`: the row was changed elsewhere since it was read."],[`MJD305`,"`invalid`","A `428`: the backend needs the row as it was read (`original`) to save this change."]],j=[[`url`,`—`,"The address of the collection: loads and inserts go to it, and `url/key` names one row."],[`itemUrl`,"`url/key`","The address of one row, `(key) => string`. The default appends the key to `url`; a composite key writes one segment per key field, each URI-encoded."],[`updateMethod`,"`'PATCH'`",`The HTTP method of an update.`],[`loadQuery`,"`defaultLoadQuery`","Writes the query parameters of a load from the [load options](/data-layer/api); entries that are `null` or `undefined` are left out."],[`readRows`,"`defaultReadRows`","Reads a load's answer into `{ rows, total }`. It also gets the `HttpResponse`, for a total that stands in a header."],[`readSaved`,"`defaultReadSaved`",`Reads what an insert or update answers: the body when it is an object, else nothing.`],[`batch`,`—`,`An endpoint that takes many changes in one request ([Batches](#batch)).`],[`pivot`,`—`,`An endpoint that computes pivots ([Pivots](/data-layer/pivot#rest)); without it a pivot is grouped in memory.`]],M=[[`fetch`,"the global `fetch`","Sends the requests: give a wrapped `fetch`, or a function that answers in the page, as the examples here do."],[`headers`,`—`,`Fixed headers, or a function called for every request (the current token, for example); it may answer asynchronously.`],[`credentials`,`—`,"The `credentials` of every request (`'include'` sends cookies to another origin)."],[`beforeSend`,`—`,"Runs before a request is sent and may change any part of it or set `cancel`; it may be async."],[`afterReceive`,`—`,"Sees every answer (error statuses too) before the adapter reads it; it may change `status` or `body`, or throw."],[`timeoutMs`,`—`,"Fails a try that has no answer in this many milliseconds (`MJD102`); without it, a request waits as long as the browser does."],[`retry`,`—`,"The core's `RetryOptions` (`retries`, `delay`, `backoff`, `jitter`, `onRetry`); only transient failures are retried by default."],[`resilience`,`—`,"A whole core resilience policy, used instead of `retry`."],[`readError`,`—`,"Reads an error answer in the backend's own format into a `DataError`; return nothing for the built-in reader."],[`errorTextLength`,"`300`",`An error answer that is plain text becomes the message up to this many characters.`]],N=[[`onRequesting`,"Occurs for every request before it is sent, with the `HttpRequest`; listeners may change it or set `cancel`."],[`onResponded`,"Occurs for every answer, with the `HttpResponse`; a retried request reports each try."]],P=[[`operation`,"What the request does: `'load'`, `'count'`, `'byKey'`, `'insert'`, `'update'`, `'remove'` or `'save'`. Read-only."],[`method`,`The HTTP method.`],[`url`,"The address without its query parameters; those stand in `query`."],[`query`,"The query parameters, a `URLSearchParams`."],[`headers`,"The headers, a `Headers`; `Accept: application/json` is already set."],[`data`,"The body as a value, sent as JSON with `Content-Type: application/json` unless `body` is set."],[`body`,"The raw body (`BodyInit`); set, it is sent as it is and `data` is left alone."],[`credentials`,"The request's `credentials`."],[`signal`,"The caller's `AbortSignal`, when one was given. Read-only."],[`cancel`,"Set it `true` to cancel: nothing is sent and the operation fails with `MJD106`."]],F=[[`request`,`The request this is the answer to.`],[`status`,"The HTTP status; `afterReceive` may change it."],[`statusText`,`The status text.`],[`headers`,`The answer's headers.`],[`body`,"The parsed JSON, the text when the answer is not JSON, or `null` when it is empty; `afterReceive` may change it."],[`durationMs`,`How long the try took, in milliseconds.`]],I=[[`url`,`—`,`The address the changes are sent to.`],[`method`,"`'POST'`",`The HTTP method.`],[`write`,`—`,`Writes the body from the changes; it is sent as JSON.`],[`read`,`—`,"Reads the answer into one result per change, in order: `{ ok: true, row? }` or `{ ok: false, error }`."]];function L(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(u,{text:"`RestAdapter` connects a data source to a REST endpoint: one URL loads, finds, inserts, updates and removes rows over HTTP and JSON. The protocol has a plain default, and every part of it can be replaced to match an existing service.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(s,{anchor:`adapter`,title:`Creating a REST adapter`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`url` names the collection and `key` the key field; several field names make a composite key (the key is then an object of those fields), and a function reads the key from a row. The adapter also takes the options every adapter shares (`fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](/data-layer/api), and the HTTP options of [Requests](#requests).",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:`
import { data } from '@motifx-community/data';

const orders = new data.RestAdapter<Order, number>({
  url: '/api/orders',
  key: 'id',
  timeoutMs: 15_000,
  retry: { retries: 2 },
});

const source = new data.DataSource<Order, number>({ adapter: orders, pageSize: 20 });
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(s,{anchor:`protocol`,title:`The default protocol`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Five requests cover the whole adapter. Bodies are sent as JSON with `Content-Type: application/json`, and every request asks for JSON with `Accept: application/json`.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Request`,`Operation`,`Answer`],rows:O,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A load writes its query with these parameters; the query string encodes spaces as `%20` and leaves `$`, `,`, `/`, `:` and `@` readable.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Parameter`,`Description`],rows:k,runover:{},childs:[]}),e(l,{code:`GET /api/orders?skip=5&take=5&count=true&sort=-amount&filter={"field":"city","op":"=","value":"İzmir"}`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A load's answer is read by `defaultReadRows`. An array is taken as the rows themselves; when a count was asked for and no page was, its length serves as the total. Any other answer is read as an object: the rows are its first array among `rows`, `items`, `data` and `value`, the total its first number among `total`, `totalCount`, `count` and `@odata.count`. When `count=true` was sent, the answer must carry the total; a load without one fails with `MJD104`. A total that stands in a header instead is read with `readRows` ([below](#custom)).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"An insert or update may answer with the whole saved row, with only the fields the server adds or changes, or with nothing. An answer that holds every sent field replaces them, a smaller one is merged over the sent values, and an empty one keeps them; `insert` resolves to the saved row either way, so a key the server assigns reaches the caller.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{title:`The default protocol, live`,files:D(`Protocol.tsx`,`orders-service.ts`,`orders.ts`),stack:!0,runover:{},childs:[e(C,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The service above runs in the page: the adapter's `fetch` option answers the default protocol from orders in memory, computing each load with `queryArray`, the data layer's memory engine. The log lists every request as it was sent, the URL decoded. Adding, changing or deleting a row sends one request and no reload: the data source applies the saved change to the rows it holds, as [DataSource](/data-layer/data-source#keys) describes.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(i);let a=e(s,{anchor:`server`,title:`Writing the server`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:`A backend that answers the default protocol needs no adapter options at all. What it must do:`,runover:{},childs:[]});t.controls.add(n)}},1),e(`ul`,{initializeComponent:t=>{let n=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Answer JSON with a JSON `Content-Type`. A body of another type is kept as text, and a load then finds no rows.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Apply the query in order: `filter`, then `sort`, then `skip` and `take`. With `count=true`, return the number of rows the filter leaves, not the length of the page.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(r);let i=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Answer an insert with the saved row, or at least with the fields the server assigned, the new key first of all. An update may answer the row or nothing; a remove's answer is ignored. A `204` and an empty body are both read as no body.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(i);let a=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Answer `404` for a key that does not exist: `byKey` then resolves to `undefined`, and an update or remove fails as `MJD204`.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(a);let o=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Reject invalid values with `400` or `422` and say why: a message in `message`, `error`, `error.message` or `title`, and messages by field in `errors`, an object whose keys are field names, as an HTTP problem-details answer writes them. They surface as the `fields` of a `DataError` with code `MJD202`.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(o);let s=e(`li`,{initializeComponent:t=>{let n=e(u,{text:"Use `409` for a key that exists, `412` for a row changed since it was read, and `428` for a save that needs the row as it was read; [Requests](#requests) maps every status to its error code.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(s)}},1)]});t.controls.add(a);let o=e(s,{anchor:`custom`,title:`Changing the protocol`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`itemUrl` names the address of one row where it is not `url/key`. `updateMethod` picks the method of an update, `'PUT'` for a service that replaces rows. `loadQuery` writes a load's query as an object of parameters; entries that are `null` or `undefined` are left out. `readRows` reads a load's answer into `{ rows, total }` and also gets the response, so a total that stands in a header is read too. `readSaved` reads what an insert or update answers.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:`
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
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The defaults are exported as `defaultLoadQuery`, `defaultReadRows` and `defaultReadSaved`, so a replacement can build on them instead of starting over, as `loadQuery` does above.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(o);let f=e(s,{anchor:`batch`,title:`Batches`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A save that carries several changes sends them one by one, unless `batch` names an endpoint that takes them in one request. The changes go to `batch.url` (`POST` by default) with the body `batch.write(changes)` writes; each change is `{ type: 'insert', data }`, `{ type: 'update', key, data, original? }` or `{ type: 'remove', key, original? }`. `batch.read(body, changes)` reads the answer into one result per change, in order: `{ ok: true, row? }`, the row read as a single save's answer is, or `{ ok: false, error }`. A change the answer misses fails with `MJD104`; a failed change does not stop the others, and `save` resolves with one outcome per change. When several changes travel together is decided by the caller: [Tracking and saving changes](/data-layer/changes) explains the save modes.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:`
batch: {
  url: '/api/orders/batch',
  write: (changes) => changes,
  read: (body, changes) =>
    (body as { ok: boolean; row?: Order; message?: string }[]).map((r) =>
      r.ok ? { ok: true, row: r.row } : { ok: false, error: new Error(r.message) },
    ),
},
`,runover:{},childs:[]})]});t.controls.add(f);let p=e(s,{anchor:`capabilities`,title:`What the endpoint cannot do`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A REST endpoint is taken to filter, sort, page, count and select, and to insert, update and remove; grouping and summaries always run in memory over the rows it answers, and pivots need `pivot`. When a service does less, `capabilities` turns features off, `capabilities: { filter: false }` for example: the adapter stops sending that part of a query, loads the rows without it and runs the rest in memory, moving paging and counting there too where filtering or sorting in memory needs every matching row first. The [overview](/data-layer#capabilities) explains what runs where.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(p);let m=e(s,{anchor:`requests`,title:`Requests`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`RestAdapter` extends `HttpAdapter`, as `ODataAdapter` and `SoapAdapter` do; the options and events of this section are shared by all three. Every request starts as an `HttpRequest`: the operation, the method, the URL without its query, the query as `URLSearchParams`, the headers, the body and the caller's signal. `Accept: application/json` is set first, then the `headers` option writes over it: fixed headers, or a function called for every request, asynchronous if need be. `onRequesting` fires next and `beforeSend` runs after it; both may change any part of the request or set `cancel`, which fails the operation with `MJD106` before anything is sent.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The request is sent with the `fetch` option, the global `fetch` by default. `timeoutMs` fails a try that has no answer in time (`MJD102`). `retry` retries with the core's `RetryOptions`, and only transient failures by default: no answer, a timeout, or status 408, 429 or 5xx; each try gets the whole `timeoutMs` again. `resilience` replaces `retry` with a whole core policy, a circuit breaker, a bulkhead or a rate limiter among them; a request such a policy holds back fails as `MJD107`, `MJD108` or `MJD109`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`afterReceive` sees every answer, error statuses too, before the adapter reads it, and may change `status` or `body`, or throw; `onResponded` fires after it, with `durationMs`. Both run per try, so a retried request reports each answer. A status outside 200–299 then becomes a `DataError`: `readError` reads the backend's own error format first (return nothing to fall back), the body is read for a message (`message`, `error`, `error.message` or `title`) and for messages by field (`errors` as an object, or `error.details` as `[{ target, message }]`), and the status picks the code. The [API reference](/data-layer/api#errors) describes every code.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Code`,`Kind`,`When`],rows:A,runover:{},childs:[]}),e(c,{title:`Changing requests`,files:D(`Requests.tsx`,`orders.ts`),stack:!0,runover:{},childs:[e(E,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Above, a `headers` function stamps a fresh token on every request, `readRows` unwraps an envelope of the service's own, and a rejected save surfaces as a `DataError` with code `MJD202` and its messages by field. The common envelopes, `rows`, `items`, `data` or `value` with their totals, need no `readRows`: the default reads them.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(m);let h=e(s,{anchor:`pivot`,title:`Pivots`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`pivot: { url }` names an endpoint that computes pivots: a pivot's options go to it as a JSON body (`POST` by default), and the same endpoint answers the parts a view loads as it scrolls, each body marked with `kind`. Without `pivot`, the matching rows are loaded and the pivot is grouped in memory. The bodies, the answers and the options (`method`, `write`, `read`, `window`, `blocks`) are described in [Pivots and loading in parts](/data-layer/pivot#rest).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(h);let g=e(s,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`RestAdapterOptions` extends `HttpAdapterOptions` below and the shared `DataAdapterOptions` (`key`, `fields`, `locale`, `capabilities`, `sortValue`, `filterValue`, `compare`), described in the [API reference](/data-layer/api).",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Option`,`Default`,`Description`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`HttpAdapterOptions`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Option`,`Default`,`Description`],rows:M,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:`Every HTTP adapter also has two events:`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Event`,`Description`],rows:N,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`HttpRequest`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Description`],rows:P,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`HttpResponse`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Description`],rows:F,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`RestBatch`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Default`,`Description`],rows:I,runover:{},childs:[]})]});t.controls.add(g)}}})}export{L as default};