import{er as e,n as t,nr as n,rr as r,tr as i}from"./next-id-CYBuPU0a.js";import{t as a}from"./TextBox-B6d7I4pk.js";import{t as o}from"./CheckBox-DZUXAL_t.js";import{t as s}from"./NumberBox-DGcaVnVi.js";import{t as c}from"./dist-C-KRM8ZE.js";import{t as l}from"./DropDown-CCdO3BwL.js";import{t as u}from"./DateBox-CWn0Atsi.js";import{t as d}from"./Stack-B4tMrwbN.js";import{i as f,n as p,o as m,r as h,t as g}from"./docs-DzjEcYzO.js";import{t as _}from"./sources-BXVvOiIY.js";var v=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { CheckBox, DateBox, DropDown, NumberBox, Stack, TextBox } from '@motifx-community/ui';\r
import type { Customer, Product } from './orders';\r
import { ordersService } from './orders-service';\r
\r
type Row = Record<string, unknown>;\r
type Line = { units: number; product: Product };\r
\r
const TAGS = ['express', 'fragile', 'gift'];\r
const SORTS = ['orderedOn', 'freight', 'city', 'id'];\r
const PAGE = 4;\r
\r
const customerOf = (r: Row) => (r.customer ? (r.customer as Customer).name : '');\r
const linesOf = (r: Row) => ((r.lines as Line[] | undefined) ?? []).map((l) => \`\${l.units} × \${l.product.name}\`).join(', ');\r
\r
/** Builds a query from the controls, sends it through the adapter, and shows the URL and the answer. */\r
export default function Inspector() {\r
  const s = reactive({\r
    city: 'ber',\r
    tag: null as string | null,\r
    after: null as Date | null,\r
    sort: 'orderedOn',\r
    desc: false,\r
    page: 1 as number | null,\r
    customer: false,\r
    lines: false,\r
    url: '',\r
    total: 0,\r
    rows: [] as Row[],\r
    problem: '',\r
  });\r
  const adapter = new data.ODataAdapter<Row, number>({\r
    url: 'https://host/odata/Orders',\r
    key: 'id',\r
    locale: 'en-US',\r
    fields: { orderedOn: 'date' },\r
    collections: ['tags'],\r
    fetch: ordersService((url) => (s.url = decodeURIComponent(url))),\r
  });\r
\r
  const send = async () => {\r
    try {\r
      const result = await adapter.load({\r
        filter: data.and(\r
          data.where('city', 'contains', s.city),\r
          s.tag === null ? null : data.where('tags', '=', s.tag),\r
          s.after === null ? null : data.where('orderedOn', '>=', s.after),\r
        ),\r
        sort: [{ field: s.sort, dir: s.desc ? 'desc' : 'asc' }],\r
        skip: ((s.page ?? 1) - 1) * PAGE,\r
        take: PAGE,\r
        count: true,\r
        expand: [...(s.customer ? ['customer'] : []), ...(s.lines ? ['lines.product'] : [])],\r
      });\r
      s.rows = result.rows;\r
      s.total = result.total ?? 0;\r
      s.problem = '';\r
    } catch (error) {\r
      s.rows = [];\r
      s.total = 0;\r
      s.problem = (error as Error).message;\r
    }\r
  };\r
  void send();\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <TextBox label="City contains" clearButton x-model={() => s.city} onValueChanged={send} style="inline-size: 9rem" />\r
        <DropDown label="Has the tag" items={TAGS} clearButton placeholder="any" x-model={() => s.tag} onValueChanged={send} style="inline-size: 9rem" />\r
        <DateBox label="Ordered on or after" clearButton x-model={() => s.after} onValueChanged={send} style="inline-size: 11rem" />\r
        <DropDown label="Sort by" items={SORTS} x-model={() => s.sort} onValueChanged={send} style="inline-size: 8.5rem" />\r
        <NumberBox label="Page" min={1} max={9} x-model={() => s.page} onValueChanged={send} style="inline-size: 6rem" />\r
        <CheckBox label="Descending" x-model={() => s.desc} onValueChanged={send} />\r
        <CheckBox label="Expand customer" x-model={() => s.customer} onValueChanged={send} />\r
        <CheckBox label="Expand lines.product" x-model={() => s.lines} onValueChanged={send} />\r
      </Stack>\r
      <pre class="od-url" style="white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box">{() => s.url}</pre>\r
      <output class="od-problem" style="color: var(--mx-color-danger-fg)" x-wait={() => !s.problem}>\r
        {() => s.problem}\r
      </output>\r
      <div class="table-scroll" style="inline-size: 100%">\r
        <table class="token-table">\r
          <thead>\r
            <tr>\r
              <th>id</th>\r
              <th>city</th>\r
              <th>orderedOn</th>\r
              <th>freight</th>\r
              <th>tags</th>\r
              <th>customer</th>\r
              <th>lines</th>\r
            </tr>\r
          </thead>\r
          <tbody>\r
            {() =>\r
              s.rows.map((r) => (\r
                <tr key={r.id as number}>\r
                  <td>{String(r.id)}</td>\r
                  <td>{String(r.city)}</td>\r
                  <td>{String(r.orderedOn)}</td>\r
                  <td>{String(r.freight)}</td>\r
                  <td>{(r.tags as string[]).join(', ')}</td>\r
                  <td>{customerOf(r)}</td>\r
                  <td>{linesOf(r)}</td>\r
                </tr>\r
              ))\r
            }\r
          </tbody>\r
        </table>\r
      </div>\r
      <output class="od-total">{() => \`@odata.count: \${s.total} matching rows · the page shows \${s.rows.length}\`}</output>\r
    </>\r
  );\r
}\r
`,y=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, CheckBox, NumberBox, Stack } from '@motifx-community/ui';\r
import { WriteService } from './write-service';\r
\r
type Row = Record<string, unknown>;\r
\r
// The headers worth showing, as the adapter writes them.\r
const SHOWN = ['If-Match', 'Prefer', 'OData-Version', 'OData-MaxVersion', 'Content-Type'];\r
const PRE = 'white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box; max-block-size: 16rem';\r
\r
/** An update with its If-Match, a conflict becoming MJD205, and a save in one $batch. */\r
export default function Writing() {\r
  const s = reactive({\r
    freight1: 50 as number | null,\r
    freight2: 25 as number | null,\r
    allOrNothing: true,\r
    row1: {} as Row,\r
    row2: {} as Row,\r
    request: '',\r
    outcome: 'Nothing saved yet.',\r
  });\r
  const service = new WriteService((method, url, headers, body) => {\r
    const lines = [\`\${method} \${url}\`];\r
    for (const name of SHOWN) {\r
      const value = headers.get(name);\r
      if (value) lines.push(\`\${name}: \${value}\`);\r
    }\r
    if (body) lines.push('', body);\r
    s.request = lines.join('\\n');\r
  });\r
  s.row1 = service.row(1);\r
  s.row2 = service.row(2);\r
\r
  const options = { url: 'https://host/odata/Orders', key: 'id', fetch: service.fetch };\r
  const adapter = new data.ODataAdapter<Row, number>(options);\r
  const batchedEach = new data.ODataAdapter<Row, number>({ ...options, batch: true });\r
  const batchedAll = new data.ODataAdapter<Row, number>({ ...options, batch: { allOrNothing: true } });\r
\r
  const failed = (error: unknown) => {\r
    const e = error as data.DataError;\r
    s.outcome = \`\${e.code} (\${e.kind}): \${e.plainMessage}\`;\r
  };\r
  const save = async () => {\r
    try {\r
      const saved = await adapter.update(1, { freight: s.freight1 ?? 0 }, { original: s.row1 });\r
      s.row1 = { ...s.row1, ...saved };\r
      s.outcome = \`Saved: the etag of order 1 is now \${String(s.row1['@odata.etag'])}.\`;\r
    } catch (error) {\r
      failed(error);\r
    }\r
  };\r
  const withoutOriginal = async () => {\r
    try {\r
      await adapter.update(1, { freight: s.freight1 ?? 0 }, {});\r
      s.outcome = 'Saved without a version.';\r
    } catch (error) {\r
      failed(error);\r
    }\r
  };\r
  const read = async () => {\r
    s.row1 = (await adapter.byKey(1)) ?? s.row1;\r
    s.outcome = 'Order 1 read again: its etag is fresh.';\r
  };\r
  const saveBatch = async () => {\r
    try {\r
      const outcomes = await (s.allOrNothing ? batchedAll : batchedEach).save([\r
        { type: 'update', key: 1, data: { freight: s.freight1 ?? 0 }, original: s.row1 },\r
        { type: 'update', key: 2, data: { freight: s.freight2 ?? 0 }, original: s.row2 },\r
      ]);\r
      outcomes.forEach((outcome, i) => {\r
        if (!outcome.ok || !outcome.row) return;\r
        if (i === 0) s.row1 = { ...s.row1, ...outcome.row };\r
        else s.row2 = { ...s.row2, ...outcome.row };\r
      });\r
      s.outcome = outcomes.map((o, i) => \`order \${i + 1}: \${o.ok ? 'saved' : \`\${o.error.code}: \${o.error.plainMessage}\`}\`).join(' | ');\r
    } catch (error) {\r
      failed(error);\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Freight of order 1" min={0} x-model={() => s.freight1} style="inline-size: 9rem" />\r
        <Button text="Save the change" onclick={save} />\r
        <Button\r
          text="Change it elsewhere"\r
          variant="outline"\r
          onclick={() => {\r
            service.changeElsewhere(1);\r
            s.outcome = 'Another session saved order 1: the service holds a newer version now.';\r
          }}\r
        />\r
        <Button text="Read it again" variant="outline" onclick={read} />\r
        <Button text="Save without original" variant="outline" onclick={withoutOriginal} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Freight of order 2" min={0} x-model={() => s.freight2} style="inline-size: 9rem" />\r
        <CheckBox label="allOrNothing: one change set" x-model={() => s.allOrNothing} />\r
        <Button text="Save both in one $batch" onclick={saveBatch} />\r
      </Stack>\r
      <output class="od-row1">{() => \`order 1 as read: \${JSON.stringify(s.row1)}\`}</output>\r
      <output class="od-row2">{() => \`order 2 as read: \${JSON.stringify(s.row2)}\`}</output>\r
      <output class="od-outcome">{() => s.outcome}</output>\r
      <pre class="od-request" style={PRE}>{() => (s.request ? s.request : 'No request sent yet.')}</pre>\r
    </>\r
  );\r
}\r
`,ee=`import { customers, orderLines, orders, products, type Order } from './orders';\r
\r
// An OData v4 service over the orders, running in the page. It reads only the URL it is given, so the\r
// answer can never contradict the request: the small $filter subset the inspector writes is parsed and\r
// evaluated here, and a condition outside it answers 400.\r
\r
/** Splits a \`$filter\` on its top-level \` and \`, leaving quoted text alone. */\r
function conditions(filter: string): string[] {\r
  const out: string[] = [];\r
  let part = '';\r
  let quoted = false;\r
  for (let i = 0; i < filter.length; i++) {\r
    if (filter[i] === "'") quoted = !quoted;\r
    if (!quoted && filter.startsWith(' and ', i)) {\r
      out.push(part);\r
      part = '';\r
      i += 4;\r
      continue;\r
    }\r
    part += filter[i];\r
  }\r
  return [...out, part];\r
}\r
\r
const unquote = (text: string) => text.replace(/''/g, "'");\r
\r
function test(condition: string): (o: Order) => boolean {\r
  let m = /^contains\\(tolower\\(city\\),'(.*)'\\)$/.exec(condition);\r
  if (m) {\r
    const value = unquote(m[1]);\r
    return (o) => o.city.toLowerCase().includes(value);\r
  }\r
  m = /^tags\\/any\\(x: tolower\\(x\\) eq '(.*)'\\)$/.exec(condition);\r
  if (m) {\r
    const value = unquote(m[1]);\r
    return (o) => o.tags.some((tag) => tag.toLowerCase() === value);\r
  }\r
  m = /^orderedOn ge (\\d{4}-\\d{2}-\\d{2})$/.exec(condition);\r
  if (m) {\r
    const day = m[1];\r
    return (o) => o.orderedOn >= day;\r
  }\r
  throw new Error(\`The sample service does not read "\${condition}".\`);\r
}\r
\r
function sorted(rows: Order[], orderby: string): Order[] {\r
  const m = /^(\\w+)( desc)?$/.exec(orderby);\r
  if (!m) throw new Error(\`The sample service does not read "$orderby=\${orderby}".\`);\r
  const field = m[1] as keyof Order;\r
  const sign = m[2] ? -1 : 1;\r
  return [...rows].sort((a, b) => {\r
    const [x, y] = [a[field], b[field]];\r
    return sign * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x) < String(y) ? -1 : x === y ? 0 : 1);\r
  });\r
}\r
\r
function expanded(order: Order, expand: string): Record<string, unknown> {\r
  const row: Record<string, unknown> = { ...order };\r
  for (const path of expand ? expand.split(',') : []) {\r
    if (path === 'customer') {\r
      row.customer = customers.find((c) => c.id === order.customerId);\r
    } else if (path === 'lines' || path === 'lines($expand=product)') {\r
      row.lines = orderLines\r
        .filter((line) => line.order === order.id)\r
        .map((line) => (path === 'lines' ? { ...line } : { ...line, product: products.find((p) => p.id === line.product) }));\r
    } else {\r
      throw new Error(\`The sample service does not read "$expand=\${path}".\`);\r
    }\r
  }\r
  return row;\r
}\r
\r
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });\r
\r
/** The \`fetch\` the adapter is given: \`asked\` sees every URL before it is answered. */\r
export function ordersService(asked: (url: string) => void) {\r
  return async (input: string, _init: RequestInit): Promise<Response> => {\r
    asked(input);\r
    try {\r
      const query = new URL(input).searchParams;\r
      const filter = query.get('$filter');\r
      let rows = filter ? orders.filter((o) => conditions(filter).every((c) => test(c)(o))) : [...orders];\r
      const orderby = query.get('$orderby');\r
      if (orderby) rows = sorted(rows, orderby);\r
      const total = rows.length;\r
      const skip = Number(query.get('$skip') ?? 0);\r
      const top = query.get('$top');\r
      rows = rows.slice(skip, top === null ? undefined : skip + Number(top));\r
      const expand = query.get('$expand') ?? '';\r
      return json({\r
        '@odata.context': 'https://host/odata/$metadata#Orders',\r
        ...(query.get('$count') === 'true' ? { '@odata.count': total } : {}),\r
        value: rows.map((o) => expanded(o, expand)),\r
      });\r
    } catch (error) {\r
      return json({ error: { code: 'NotSupported', message: (error as Error).message } }, 400);\r
    }\r
  };\r
}\r
`,b=`// Invented rows behind the in-page OData service: orders with a customer, lines with a product, and tags.\r
export interface Customer {\r
  id: number;\r
  name: string;\r
  city: string;\r
}\r
\r
export interface Product {\r
  id: number;\r
  name: string;\r
}\r
\r
export interface OrderLine {\r
  id: number;\r
  order: number;\r
  product: number;\r
  units: number;\r
}\r
\r
export interface Order {\r
  id: number;\r
  customerId: number;\r
  city: string;\r
  /** A calendar day, as an OData date property answers. */\r
  orderedOn: string;\r
  freight: number;\r
  tags: string[];\r
}\r
\r
export const customers: Customer[] = [\r
  { id: 1, name: 'Elif Demir', city: 'Oslo' },\r
  { id: 2, name: 'Can Yılmaz', city: 'Berlin' },\r
  { id: 3, name: 'Zeynep Kaya', city: 'İzmir' },\r
  { id: 4, name: 'Mert Şahin', city: 'Lisbon' },\r
];\r
\r
export const products: Product[] = [\r
  { id: 1, name: 'Walnut desk' },\r
  { id: 2, name: 'Brass lamp' },\r
  { id: 3, name: 'Wool rug' },\r
  { id: 4, name: 'Oak shelf' },\r
  { id: 5, name: 'Glass vase' },\r
];\r
\r
export const orders: Order[] = [\r
  { id: 1, customerId: 1, city: 'Oslo', orderedOn: '2026-01-12', freight: 42.5, tags: ['express'] },\r
  { id: 2, customerId: 2, city: 'Berlin', orderedOn: '2026-02-03', freight: 18, tags: ['gift'] },\r
  { id: 3, customerId: 3, city: 'İzmir', orderedOn: '2026-02-21', freight: 96.2, tags: ['fragile', 'express'] },\r
  { id: 4, customerId: 1, city: 'Bergen', orderedOn: '2026-03-15', freight: 7.75, tags: [] },\r
  { id: 5, customerId: 4, city: 'Lisbon', orderedOn: '2026-04-02', freight: 130, tags: ['fragile'] },\r
  { id: 6, customerId: 2, city: 'Hamburg', orderedOn: '2026-05-19', freight: 55.4, tags: ['express', 'gift'] },\r
  { id: 7, customerId: 3, city: 'Ankara', orderedOn: '2026-06-08', freight: 23.9, tags: [] },\r
  { id: 8, customerId: 1, city: 'Oslo', orderedOn: '2026-07-27', freight: 61, tags: ['gift'] },\r
  { id: 9, customerId: 4, city: 'Porto', orderedOn: '2026-08-14', freight: 12.3, tags: ['express'] },\r
  { id: 10, customerId: 2, city: 'Berlin', orderedOn: '2026-09-05', freight: 88.8, tags: ['fragile'] },\r
  { id: 11, customerId: 3, city: 'İzmir', orderedOn: '2026-10-22', freight: 34, tags: ['gift', 'express'] },\r
  { id: 12, customerId: 1, city: 'Bodø', orderedOn: '2026-11-10', freight: 150.25, tags: [] },\r
];\r
\r
export const orderLines: OrderLine[] = [\r
  { id: 1, order: 1, product: 1, units: 2 },\r
  { id: 2, order: 1, product: 3, units: 1 },\r
  { id: 3, order: 2, product: 2, units: 4 },\r
  { id: 4, order: 3, product: 5, units: 6 },\r
  { id: 5, order: 4, product: 4, units: 1 },\r
  { id: 6, order: 5, product: 5, units: 12 },\r
  { id: 7, order: 6, product: 2, units: 2 },\r
  { id: 8, order: 6, product: 1, units: 1 },\r
  { id: 9, order: 7, product: 3, units: 3 },\r
  { id: 10, order: 8, product: 4, units: 5 },\r
  { id: 11, order: 9, product: 2, units: 1 },\r
  { id: 12, order: 10, product: 5, units: 8 },\r
  { id: 13, order: 11, product: 1, units: 1 },\r
  { id: 14, order: 12, product: 3, units: 2 },\r
];\r
`,x=`// An OData v4 service with two orders, running in the page: writes save only over the version named in\r
// If-Match, and a $batch body is read part by part, a change set as one unit.\r
\r
interface Stored {\r
  id: number;\r
  customer: string;\r
  freight: number;\r
  version: number;\r
}\r
\r
interface Answer {\r
  status: number;\r
  statusText: string;\r
  headers?: Record<string, string>;\r
  body?: unknown;\r
}\r
\r
interface BatchPart {\r
  contentId: string;\r
  method: string;\r
  url: string;\r
  headers: Record<string, string>;\r
  body?: string;\r
}\r
\r
const fail = (status: number, statusText: string, message: string): Answer => ({ status, statusText, body: { error: { code: '', message } } });\r
const splitOnce = (text: string, mark: string): [string, string] => {\r
  const at = text.indexOf(mark);\r
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + mark.length)];\r
};\r
const boundaryOf = (contentType: string) => /boundary="?([^";\\s]+)"?/i.exec(contentType)?.[1] ?? '';\r
\r
export class WriteService {\r
  private readonly rows = new Map<number, Stored>([\r
    [1, { id: 1, customer: 'Elif Demir', freight: 42.5, version: 1 }],\r
    [2, { id: 2, customer: 'Can Yılmaz', freight: 18, version: 1 }],\r
  ]);\r
\r
  constructor(private readonly asked: (method: string, url: string, headers: Headers, body: string | undefined) => void) {}\r
\r
  /** Another session saves the row: its version moves on. */\r
  changeElsewhere(id: number): void {\r
    const row = this.rows.get(id)!;\r
    row.freight = Math.round((row.freight + 2.5) * 100) / 100;\r
    row.version++;\r
  }\r
\r
  row(id: number): Record<string, unknown> {\r
    return this.entity(this.rows.get(id)!);\r
  }\r
\r
  readonly fetch = async (input: string, init: RequestInit): Promise<Response> => {\r
    const headers = new Headers(init.headers);\r
    const body = init.body === undefined || init.body === null ? undefined : String(init.body);\r
    this.asked(init.method ?? 'GET', input, headers, body);\r
    if (new URL(input).pathname.endsWith('/$batch')) return this.batch(body ?? '', headers.get('content-type') ?? '');\r
    const record: Record<string, string> = {};\r
    headers.forEach((value, name) => (record[name] = value));\r
    const a = this.answer(init.method ?? 'GET', input, record, body);\r
    const head = { ...(a.body === undefined ? {} : { 'content-type': 'application/json' }), ...a.headers };\r
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status, statusText: a.statusText, headers: head });\r
  };\r
\r
  private entity(row: Stored): Record<string, unknown> {\r
    return { '@odata.etag': \`W/"\${row.version}"\`, id: row.id, customer: row.customer, freight: row.freight };\r
  }\r
\r
  // What would stop this request; null when it saves.\r
  private trouble(method: string, row: Stored | undefined, headers: Record<string, string>): Answer | null {\r
    if (!row) return fail(404, 'Not Found', 'No order with this key.');\r
    if (method !== 'PATCH' && method !== 'GET') return fail(405, 'Method Not Allowed', \`This service does not take \${method}.\`);\r
    if (method === 'GET') return null;\r
    const ifMatch = headers['if-match'];\r
    if (!ifMatch) return fail(428, 'Precondition Required', 'This service saves only over a version: send If-Match.');\r
    if (ifMatch !== \`W/"\${row.version}"\`) return fail(412, 'Precondition Failed', 'The order was changed by someone else.');\r
    return null;\r
  }\r
\r
  private answer(method: string, url: string, headers: Record<string, string>, body: string | undefined): Answer {\r
    const id = Number(/\\((\\d+)\\)/.exec(new URL(url).pathname)?.[1]);\r
    const row = this.rows.get(id);\r
    const stopped = this.trouble(method, row, headers);\r
    if (stopped || !row) return stopped ?? fail(404, 'Not Found', 'No order with this key.');\r
    if (method === 'GET') return { status: 200, statusText: 'OK', body: this.entity(row) };\r
    const changes = JSON.parse(body ?? '{}') as Partial<Stored>;\r
    if (typeof changes.freight === 'number') row.freight = changes.freight;\r
    if (typeof changes.customer === 'string') row.customer = changes.customer;\r
    row.version++;\r
    if ((headers.prefer ?? '').includes('return=representation')) return { status: 200, statusText: 'OK', body: this.entity(row) };\r
    return { status: 204, statusText: 'No Content', headers: { ETag: \`W/"\${row.version}"\` } };\r
  }\r
\r
  private parts(body: string, boundary: string): string[] {\r
    return body\r
      .split(\`--\${boundary}\`)\r
      .slice(1)\r
      .filter((part) => !part.startsWith('--'));\r
  }\r
\r
  private request(part: string): BatchPart {\r
    const [outerHead, rest] = splitOnce(part.replace(/^\\r\\n/, ''), '\\r\\n\\r\\n');\r
    const contentId = /content-id:\\s*(\\S+)/i.exec(outerHead)?.[1] ?? '';\r
    const [head, reqBody] = splitOnce(rest, '\\r\\n\\r\\n');\r
    const lines = head.split('\\r\\n');\r
    const [method, url] = lines[0].split(' ');\r
    const headers: Record<string, string> = {};\r
    for (const line of lines.slice(1)) {\r
      const colon = line.indexOf(':');\r
      if (colon > 0) headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();\r
    }\r
    return { contentId, method, url, headers, body: reqBody.trim() || undefined };\r
  }\r
\r
  private httpPart(a: Answer, contentId: string): string {\r
    const head = { ...(a.body === undefined ? {} : { 'Content-Type': 'application/json' }), ...a.headers };\r
    const lines = ['Content-Type: application/http', \`Content-ID: \${contentId}\`, '', \`HTTP/1.1 \${a.status} \${a.statusText}\`];\r
    for (const [name, value] of Object.entries(head)) lines.push(\`\${name}: \${value}\`);\r
    return [...lines, '', a.body === undefined ? '' : JSON.stringify(a.body)].join('\\r\\n');\r
  }\r
\r
  private multipart(parts: string[], boundary: string): string {\r
    return parts.map((part) => \`--\${boundary}\\r\\n\${part}\\r\\n\`).join('') + \`--\${boundary}--\\r\\n\`;\r
  }\r
\r
  private batch(body: string, contentType: string): Response {\r
    const outer = this.parts(body, boundaryOf(contentType));\r
    const changeset = outer.length === 1 && /multipart\\/mixed/i.test(splitOnce(outer[0], '\\r\\n\\r\\n')[0]);\r
    const requests = changeset ? this.parts(splitOnce(outer[0], '\\r\\n\\r\\n')[1], boundaryOf(splitOnce(outer[0], '\\r\\n\\r\\n')[0])).map((p) => this.request(p)) : outer.map((p) => this.request(p));\r
    let answered: string;\r
    const stopped = changeset ? requests.map((r) => this.trouble(r.method, this.rows.get(Number(/\\((\\d+)\\)/.exec(r.url)?.[1])), r.headers)).find((a) => a !== null) : null;\r
    if (stopped) {\r
      // A failed change set answers once for all of its changes.\r
      answered = this.multipart([this.httpPart(stopped, '1')], 'response_1');\r
    } else {\r
      const parts = requests.map((r) => this.httpPart(this.answer(r.method, r.url, r.headers, r.body), r.contentId));\r
      answered = changeset ? this.multipart([\`Content-Type: multipart/mixed; boundary=cs_1\\r\\n\\r\\n\${this.multipart(parts, 'cs_1').trimEnd()}\`], 'response_1') : this.multipart(parts, 'response_1');\r
    }\r
    return new Response(answered, { status: 200, statusText: 'OK', headers: { 'content-type': 'multipart/mixed; boundary=response_1' } });\r
  }\r
}\r
`,S=[{id:1,name:`Elif Demir`,city:`Oslo`},{id:2,name:`Can Yılmaz`,city:`Berlin`},{id:3,name:`Zeynep Kaya`,city:`İzmir`},{id:4,name:`Mert Şahin`,city:`Lisbon`}],C=[{id:1,name:`Walnut desk`},{id:2,name:`Brass lamp`},{id:3,name:`Wool rug`},{id:4,name:`Oak shelf`},{id:5,name:`Glass vase`}],w=[{id:1,customerId:1,city:`Oslo`,orderedOn:`2026-01-12`,freight:42.5,tags:[`express`]},{id:2,customerId:2,city:`Berlin`,orderedOn:`2026-02-03`,freight:18,tags:[`gift`]},{id:3,customerId:3,city:`İzmir`,orderedOn:`2026-02-21`,freight:96.2,tags:[`fragile`,`express`]},{id:4,customerId:1,city:`Bergen`,orderedOn:`2026-03-15`,freight:7.75,tags:[]},{id:5,customerId:4,city:`Lisbon`,orderedOn:`2026-04-02`,freight:130,tags:[`fragile`]},{id:6,customerId:2,city:`Hamburg`,orderedOn:`2026-05-19`,freight:55.4,tags:[`express`,`gift`]},{id:7,customerId:3,city:`Ankara`,orderedOn:`2026-06-08`,freight:23.9,tags:[]},{id:8,customerId:1,city:`Oslo`,orderedOn:`2026-07-27`,freight:61,tags:[`gift`]},{id:9,customerId:4,city:`Porto`,orderedOn:`2026-08-14`,freight:12.3,tags:[`express`]},{id:10,customerId:2,city:`Berlin`,orderedOn:`2026-09-05`,freight:88.8,tags:[`fragile`]},{id:11,customerId:3,city:`İzmir`,orderedOn:`2026-10-22`,freight:34,tags:[`gift`,`express`]},{id:12,customerId:1,city:`Bodø`,orderedOn:`2026-11-10`,freight:150.25,tags:[]}],T=[{id:1,order:1,product:1,units:2},{id:2,order:1,product:3,units:1},{id:3,order:2,product:2,units:4},{id:4,order:3,product:5,units:6},{id:5,order:4,product:4,units:1},{id:6,order:5,product:5,units:12},{id:7,order:6,product:2,units:2},{id:8,order:6,product:1,units:1},{id:9,order:7,product:3,units:3},{id:10,order:8,product:4,units:5},{id:11,order:9,product:2,units:1},{id:12,order:10,product:5,units:8},{id:13,order:11,product:1,units:1},{id:14,order:12,product:3,units:2}];function E(e){let t=[],n=``,r=!1;for(let i=0;i<e.length;i++){if(e[i]===`'`&&(r=!r),!r&&e.startsWith(` and `,i)){t.push(n),n=``,i+=4;continue}n+=e[i]}return[...t,n]}var D=e=>e.replace(/''/g,`'`);function O(e){let t=/^contains\(tolower\(city\),'(.*)'\)$/.exec(e);if(t){let e=D(t[1]);return t=>t.city.toLowerCase().includes(e)}if(t=/^tags\/any\(x: tolower\(x\) eq '(.*)'\)$/.exec(e),t){let e=D(t[1]);return t=>t.tags.some(t=>t.toLowerCase()===e)}if(t=/^orderedOn ge (\d{4}-\d{2}-\d{2})$/.exec(e),t){let e=t[1];return t=>t.orderedOn>=e}throw Error(`The sample service does not read "${e}".`)}function k(e,t){let n=/^(\w+)( desc)?$/.exec(t);if(!n)throw Error(`The sample service does not read "$orderby=${t}".`);let r=n[1],i=n[2]?-1:1;return[...e].sort((e,t)=>{let[n,a]=[e[r],t[r]];return i*(typeof n==`number`&&typeof a==`number`?n-a:String(n)<String(a)?-1:n===a?0:1)})}function A(e,t){let n={...e};for(let r of t?t.split(`,`):[])if(r===`customer`)n.customer=S.find(t=>t.id===e.customerId);else if(r===`lines`||r===`lines($expand=product)`)n.lines=T.filter(t=>t.order===e.id).map(e=>r===`lines`?{...e}:{...e,product:C.find(t=>t.id===e.product)});else throw Error(`The sample service does not read "$expand=${r}".`);return n}var j=(e,t=200)=>new Response(JSON.stringify(e),{status:t,headers:{"content-type":`application/json`}});function M(e){return async(t,n)=>{e(t);try{let e=new URL(t).searchParams,n=e.get(`$filter`),r=n?w.filter(e=>E(n).every(t=>O(t)(e))):[...w],i=e.get(`$orderby`);i&&(r=k(r,i));let a=r.length,o=Number(e.get(`$skip`)??0),s=e.get(`$top`);r=r.slice(o,s===null?void 0:o+Number(s));let c=e.get(`$expand`)??``;return j({"@odata.context":`https://host/odata/$metadata#Orders`,...e.get(`$count`)===`true`?{"@odata.count":a}:{},value:r.map(e=>A(e,c))})}catch(e){return j({error:{code:`NotSupported`,message:e.message}},400)}}}var N=[`express`,`fragile`,`gift`],P=[`orderedOn`,`freight`,`city`,`id`],F=4,I=e=>e.customer?e.customer.name:``,L=e=>(e.lines??[]).map(e=>`${e.units} × ${e.product.name}`).join(`, `);function R(){let t=r({city:`ber`,tag:null,after:null,sort:`orderedOn`,desc:!1,page:1,customer:!1,lines:!1,url:``,total:0,rows:[],problem:``}),f=new c.ODataAdapter({url:`https://host/odata/Orders`,key:`id`,locale:`en-US`,fields:{orderedOn:`date`},collections:[`tags`],fetch:M(e=>t.url=decodeURIComponent(e))}),p=async()=>{try{let e=await f.load({filter:c.and(c.where(`city`,`contains`,t.city),t.tag===null?null:c.where(`tags`,`=`,t.tag),t.after===null?null:c.where(`orderedOn`,`>=`,t.after)),sort:[{field:t.sort,dir:t.desc?`desc`:`asc`}],skip:((t.page??1)-1)*F,take:F,count:!0,expand:[...t.customer?[`customer`]:[],...t.lines?[`lines.product`]:[]]});t.rows=e.rows,t.total=e.total??0,t.problem=``}catch(e){t.rows=[],t.total=0,t.problem=e.message}};return p(),i({initializeComponent:r=>{{let i=e(d,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(a,{label:`City contains`,clearButton:!0,onValueChanged:p,style:`inline-size: 9rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.city,e=>{let n=t;n!=null&&typeof n.city!=`function`&&(n.city=e)})}},childs:[]}),e(l,{label:`Has the tag`,items:N,clearButton:!0,placeholder:`any`,onValueChanged:p,style:`inline-size: 9rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.tag,e=>{let n=t;n!=null&&typeof n.tag!=`function`&&(n.tag=e)})}},childs:[]}),e(u,{label:`Ordered on or after`,clearButton:!0,onValueChanged:p,style:`inline-size: 11rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.after,e=>{let n=t;n!=null&&typeof n.after!=`function`&&(n.after=e)})}},childs:[]}),e(l,{label:`Sort by`,items:P,onValueChanged:p,style:`inline-size: 8.5rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.sort,e=>{let n=t;n!=null&&typeof n.sort!=`function`&&(n.sort=e)})}},childs:[]}),e(s,{label:`Page`,min:1,max:9,onValueChanged:p,style:`inline-size: 6rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.page,e=>{let n=t;n!=null&&typeof n.page!=`function`&&(n.page=e)})}},childs:[]}),e(o,{label:`Descending`,onValueChanged:p,runover:{initializeComponent:e=>{e.bindings.model(()=>t.desc,e=>{let n=t;n!=null&&typeof n.desc!=`function`&&(n.desc=e)})}},childs:[]}),e(o,{label:`Expand customer`,onValueChanged:p,runover:{initializeComponent:e=>{e.bindings.model(()=>t.customer,e=>{let n=t;n!=null&&typeof n.customer!=`function`&&(n.customer=e)})}},childs:[]}),e(o,{label:`Expand lines.product`,onValueChanged:p,runover:{initializeComponent:e=>{e.bindings.model(()=>t.lines,e=>{let n=t;n!=null&&typeof n.lines!=`function`&&(n.lines=e)})}},childs:[]})]});r.controls.add(i);let c=e(`pre`,{initializeComponent:e=>{e.style(`white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box`),e.class.add(`od-url`),e.bindings.method(()=>t.url)}},1);r.controls.add(c);let f=e(`output`,{preconfig:e=>{e.bindings.wait(()=>!t.problem)},initializeComponent:e=>{e.style(`color: var(--mx-color-danger-fg)`),e.class.add(`od-problem`),e.bindings.method(()=>t.problem)}});r.controls.add(f);let m=e(`div`,{initializeComponent:r=>{r.style(`inline-size: 100%`),r.class.add(`table-scroll`);let i=e(`table`,{initializeComponent:r=>{r.class.add(`token-table`);let i=e(`thead`,{initializeComponent:t=>{let n=e(`tr`,{initializeComponent:t=>{let n=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`id`)}},1);t.controls.add(n)}},1);t.controls.add(n);let r=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`city`)}},1);t.controls.add(n)}},1);t.controls.add(r);let i=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`orderedOn`)}},1);t.controls.add(n)}},1);t.controls.add(i);let a=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`freight`)}},1);t.controls.add(n)}},1);t.controls.add(a);let o=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`tags`)}},1);t.controls.add(n)}},1);t.controls.add(o);let s=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`customer`)}},1);t.controls.add(n)}},1);t.controls.add(s);let c=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`lines`)}},1);t.controls.add(n)}},1);t.controls.add(c)}},1);t.controls.add(n)}},1);r.controls.add(i);let a=e(`tbody`,{initializeComponent:r=>{r.bindings.method(()=>t.rows.map(t=>e(`tr`,{indexkey:()=>t.id,initializeComponent:r=>{let i=e(`td`,{initializeComponent:e=>{let n=String(t.id);e.controls.add(n)}},1);r.controls.add(i);let a=e(`td`,{initializeComponent:e=>{let n=String(t.city);e.controls.add(n)}},1);r.controls.add(a);let o=e(`td`,{initializeComponent:e=>{let n=String(t.orderedOn);e.controls.add(n)}},1);r.controls.add(o);let s=e(`td`,{initializeComponent:e=>{let n=String(t.freight);e.controls.add(n)}},1);r.controls.add(s);let c=e(`td`,{initializeComponent:e=>{e.bindings.method(()=>{try{return t.tags.join(`, `)}catch(e){n(e);return}})}},1);r.controls.add(c);let l=e(`td`,{initializeComponent:e=>{let n=I(t);e.controls.add(n)}},1);r.controls.add(l);let u=e(`td`,{initializeComponent:e=>{let n=L(t);e.controls.add(n)}},1);r.controls.add(u)}})))}},1);r.controls.add(a)}},1);r.controls.add(i)}},1);r.controls.add(m);let h=e(`output`,{initializeComponent:e=>{e.class.add(`od-total`),e.bindings.method(()=>`@odata.count: ${t.total} matching rows · the page shows ${t.rows.length}`)}},1);r.controls.add(h)}}})}var z=(e,t,n)=>({status:e,statusText:t,body:{error:{code:``,message:n}}}),B=(e,t)=>{let n=e.indexOf(t);return n<0?[e,``]:[e.slice(0,n),e.slice(n+t.length)]},V=e=>/boundary="?([^";\s]+)"?/i.exec(e)?.[1]??``,H=class{asked;rows=new Map([[1,{id:1,customer:`Elif Demir`,freight:42.5,version:1}],[2,{id:2,customer:`Can Yılmaz`,freight:18,version:1}]]);constructor(e){this.asked=e}changeElsewhere(e){let t=this.rows.get(e);t.freight=Math.round((t.freight+2.5)*100)/100,t.version++}row(e){return this.entity(this.rows.get(e))}fetch=async(e,t)=>{let n=new Headers(t.headers),r=t.body===void 0||t.body===null?void 0:String(t.body);if(this.asked(t.method??`GET`,e,n,r),new URL(e).pathname.endsWith(`/$batch`))return this.batch(r??``,n.get(`content-type`)??``);let i={};n.forEach((e,t)=>i[t]=e);let a=this.answer(t.method??`GET`,e,i,r),o={...a.body===void 0?{}:{"content-type":`application/json`},...a.headers};return new Response(a.body===void 0?null:JSON.stringify(a.body),{status:a.status,statusText:a.statusText,headers:o})};entity(e){return{"@odata.etag":`W/"${e.version}"`,id:e.id,customer:e.customer,freight:e.freight}}trouble(e,t,n){if(!t)return z(404,`Not Found`,`No order with this key.`);if(e!==`PATCH`&&e!==`GET`)return z(405,`Method Not Allowed`,`This service does not take ${e}.`);if(e===`GET`)return null;let r=n[`if-match`];return r?r===`W/"${t.version}"`?null:z(412,`Precondition Failed`,`The order was changed by someone else.`):z(428,`Precondition Required`,`This service saves only over a version: send If-Match.`)}answer(e,t,n,r){let i=Number(/\((\d+)\)/.exec(new URL(t).pathname)?.[1]),a=this.rows.get(i),o=this.trouble(e,a,n);if(o||!a)return o??z(404,`Not Found`,`No order with this key.`);if(e===`GET`)return{status:200,statusText:`OK`,body:this.entity(a)};let s=JSON.parse(r??`{}`);return typeof s.freight==`number`&&(a.freight=s.freight),typeof s.customer==`string`&&(a.customer=s.customer),a.version++,(n.prefer??``).includes(`return=representation`)?{status:200,statusText:`OK`,body:this.entity(a)}:{status:204,statusText:`No Content`,headers:{ETag:`W/"${a.version}"`}}}parts(e,t){return e.split(`--${t}`).slice(1).filter(e=>!e.startsWith(`--`))}request(e){let[t,n]=B(e.replace(/^\r\n/,``),`\r
\r
`),r=/content-id:\s*(\S+)/i.exec(t)?.[1]??``,[i,a]=B(n,`\r
\r
`),o=i.split(`\r
`),[s,c]=o[0].split(` `),l={};for(let e of o.slice(1)){let t=e.indexOf(`:`);t>0&&(l[e.slice(0,t).trim().toLowerCase()]=e.slice(t+1).trim())}return{contentId:r,method:s,url:c,headers:l,body:a.trim()||void 0}}httpPart(e,t){let n={...e.body===void 0?{}:{"Content-Type":`application/json`},...e.headers},r=[`Content-Type: application/http`,`Content-ID: ${t}`,``,`HTTP/1.1 ${e.status} ${e.statusText}`];for(let[e,t]of Object.entries(n))r.push(`${e}: ${t}`);return[...r,``,e.body===void 0?``:JSON.stringify(e.body)].join(`\r
`)}multipart(e,t){return e.map(e=>`--${t}\r\n${e}\r\n`).join(``)+`--${t}--\r\n`}batch(e,t){let n=this.parts(e,V(t)),r=n.length===1&&/multipart\/mixed/i.test(B(n[0],`\r
\r
`)[0]),i=r?this.parts(B(n[0],`\r
\r
`)[1],V(B(n[0],`\r
\r
`)[0])).map(e=>this.request(e)):n.map(e=>this.request(e)),a,o=r?i.map(e=>this.trouble(e.method,this.rows.get(Number(/\((\d+)\)/.exec(e.url)?.[1])),e.headers)).find(e=>e!==null):null;if(o)a=this.multipart([this.httpPart(o,`1`)],`response_1`);else{let e=i.map(e=>this.httpPart(this.answer(e.method,e.url,e.headers,e.body),e.contentId));a=r?this.multipart([`Content-Type: multipart/mixed; boundary=cs_1\r\n\r\n${this.multipart(e,`cs_1`).trimEnd()}`],`response_1`):this.multipart(e,`response_1`)}return new Response(a,{status:200,statusText:`OK`,headers:{"content-type":`multipart/mixed; boundary=response_1`}})}},te=[`If-Match`,`Prefer`,`OData-Version`,`OData-MaxVersion`,`Content-Type`],U=`white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box; max-block-size: 16rem`;function W(){let n=r({freight1:50,freight2:25,allOrNothing:!0,row1:{},row2:{},request:``,outcome:`Nothing saved yet.`}),a=new H((e,t,r,i)=>{let a=[`${e} ${t}`];for(let e of te){let t=r.get(e);t&&a.push(`${e}: ${t}`)}i&&a.push(``,i),n.request=a.join(`
`)});n.row1=a.row(1),n.row2=a.row(2);let l={url:`https://host/odata/Orders`,key:`id`,fetch:a.fetch},u=new c.ODataAdapter(l),f=new c.ODataAdapter({...l,batch:!0}),p=new c.ODataAdapter({...l,batch:{allOrNothing:!0}}),m=e=>{let t=e;n.outcome=`${t.code} (${t.kind}): ${t.plainMessage}`},h=async()=>{try{let e=await u.update(1,{freight:n.freight1??0},{original:n.row1});n.row1={...n.row1,...e},n.outcome=`Saved: the etag of order 1 is now ${String(n.row1[`@odata.etag`])}.`}catch(e){m(e)}},g=async()=>{try{await u.update(1,{freight:n.freight1??0},{}),n.outcome=`Saved without a version.`}catch(e){m(e)}},_=async()=>{n.row1=await u.byKey(1)??n.row1,n.outcome=`Order 1 read again: its etag is fresh.`},v=async()=>{try{let e=await(n.allOrNothing?p:f).save([{type:`update`,key:1,data:{freight:n.freight1??0},original:n.row1},{type:`update`,key:2,data:{freight:n.freight2??0},original:n.row2}]);e.forEach((e,t)=>{e.ok&&e.row&&(t===0?n.row1={...n.row1,...e.row}:n.row2={...n.row2,...e.row})}),n.outcome=e.map((e,t)=>`order ${t+1}: ${e.ok?`saved`:`${e.error.code}: ${e.error.plainMessage}`}`).join(` | `)}catch(e){m(e)}};return i({initializeComponent:r=>{{let i=e(d,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(s,{label:`Freight of order 1`,min:0,style:`inline-size: 9rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.freight1,e=>{let t=n;t!=null&&typeof t.freight1!=`function`&&(t.freight1=e)})}},childs:[]}),e(t,{text:`Save the change`,runover:{initializeComponent:e=>{e.motif.on(`click`,h)}},childs:[]}),e(t,{text:`Change it elsewhere`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{a.changeElsewhere(1),n.outcome=`Another session saved order 1: the service holds a newer version now.`})}},childs:[]}),e(t,{text:`Read it again`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,_)}},childs:[]}),e(t,{text:`Save without original`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,g)}},childs:[]})]});r.controls.add(i);let c=e(d,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(s,{label:`Freight of order 2`,min:0,style:`inline-size: 9rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.freight2,e=>{let t=n;t!=null&&typeof t.freight2!=`function`&&(t.freight2=e)})}},childs:[]}),e(o,{label:`allOrNothing: one change set`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.allOrNothing,e=>{let t=n;t!=null&&typeof t.allOrNothing!=`function`&&(t.allOrNothing=e)})}},childs:[]}),e(t,{text:`Save both in one $batch`,runover:{initializeComponent:e=>{e.motif.on(`click`,v)}},childs:[]})]});r.controls.add(c);let l=e(`output`,{initializeComponent:e=>{e.class.add(`od-row1`),e.bindings.method(()=>`order 1 as read: ${JSON.stringify(n.row1)}`)}},1);r.controls.add(l);let u=e(`output`,{initializeComponent:e=>{e.class.add(`od-row2`),e.bindings.method(()=>`order 2 as read: ${JSON.stringify(n.row2)}`)}},1);r.controls.add(u);let f=e(`output`,{initializeComponent:e=>{e.class.add(`od-outcome`),e.bindings.method(()=>n.outcome)}},1);r.controls.add(f);let p=e(`pre`,{initializeComponent:t=>{t.style(U),t.class.add(`od-request`),t.bindings.ternary(()=>n.request,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,n,`request`)},__childExpr:()=>n.request}))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`No request sent yet.`)}},1))})}},1);r.controls.add(p)}}})}var G=_(Object.assign({"./examples/Inspector.tsx":v,"./examples/Writing.tsx":y,"./examples/orders-service.ts":ee,"./examples/orders.ts":b,"./examples/write-service.ts":x})),K=`import { data } from '@motifx-community/data';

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
});`,q=`import { data } from '@motifx-community/data';

const text = data.toODataFilter(
  data.and(data.where('City', 'contains', 'ber'), data.where('OrderedOn', '>=', new Date(2026, 0, 1)))!,
  { fields: { OrderedOn: 'date' }, locale: 'en-US' },
); // contains(tolower(City),'ber') and OrderedOn ge 2026-01-01

const name = data.odataLiteral("O'Brien", 'string'); // 'O''Brien'`,J=`GET https://host/odata/Orders?$apply=filter(Freight gt 5)/aggregate(Freight with sum as s0,$count as s1)`,Y=`GET https://host/odata/Orders?$apply=filter(Freight gt 5)/groupby((ShipCountry,ShipCity),aggregate($count as _n,Freight with sum as _m0))`,X=`POST https://host/odata/$batch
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

--batch_1--`,Z=[[`string`,"`'O''Brien'`",`Text in single quotes; a quote in the value is doubled.`],[`number`,"`12.5`","`Infinity` is written as `INF`, `-Infinity` as `-INF`."],[`boolean`,"`true`","Written as `true` or `false`."],[`date`,"`2024-03-05`","A calendar day: a `Date` value is written as its local day, the way `date` fields compare in memory."],[`datetime`,"`2024-03-05T10:00:00.000Z`",`A moment, in ISO form.`],[`guid`,"`0f8fad5b-d9cb-469f-a165-70867728950e`",`Without quotes; a value that is not a GUID is refused.`]],Q=[[`filter`,"`$filter`","The text of [How filters are written](#filters). A filter that keeps every row sends no `$filter` at all; one that keeps none is sent as `$filter=false`."],[`sort`,"`$orderby`","The fields joined with commas, `desc` after a descending one: `Freight desc,Customer/Name`. A dotted path is written with slashes."],[`skip`,"`$skip`",`Left off at 0.`],[`take`,"`$top`","`take: 0` together with `count` asks for the total alone, which is how `count()` counts."],[`count`,"`$count=true`","The service answers the number of matching rows in `@odata.count`, returned as `total`."],[`select`,"`$select`",`The field paths, joined with commas, dots written as slashes.`],[`expand`,"`$expand`","Related data. A nested path becomes a nested expand: `Lines.Product` is sent as `Lines($expand=Product)`. A path that already holds `(` is used as written."],[`params`,`—`,"Sent as they are: query parameters of the service's own, such as `$search`."]],$=[[`=`,"`tolower(City) eq 'oslo'`","An empty value becomes the blank test of `isblank`."],[`<>`,"`tolower(City) ne 'oslo'`","Rows without a value are kept; an empty value becomes the test of `isnotblank`."],[`<  <=  >  >=`,"`Freight gt 5`",`An empty value keeps no rows.`],[`between`,"`(Freight ge 10 and Freight le 20)`","A `null` end is left off; with both ends open, the rows with a value are kept."],[`in`,"`(Freight eq 1 or Freight eq 2)`","An empty value in the list compares with `null`; an empty list keeps no rows."],[`notin`,"`(tolower(City) ne 'oslo' and City ne null)`",`Rows without a value are kept; an empty list keeps every row.`],[`contains  startswith  endswith`,"`contains(tolower(City),'os')`",`An empty text value filters nothing out, like an empty filter box.`],[`notcontains`,"`(City eq null or not contains(tolower(City),'os'))`",`Rows without a value are kept; an empty text value filters nothing out.`],[`isblank`,"`(City eq null or trim(City) eq '')`","For a field not declared `string`, only `City eq null`."],[`isnotblank`,"`(City ne null and trim(City) ne '')`","For a field not declared `string`, only `City ne null`."]],ne=[[`url`,`—`,"The entity set, such as `https://host/odata/Orders`. Trailing slashes are removed, and the address up to the set's name is the service root, used for `$batch` and relative next links."],[`itemUrl`,`from the key`,"The address of one row. The default appends the key in parentheses, `url(5)`, `url('4-B')`, `url(OrderId=7,Line=2)`, the literals written by the key fields' types; a `key` given as a function needs this option."],[`updateMethod`,"`'PATCH'`","The method of `update`; `'PUT'` for a service that replaces the row."],[`ignoreCase`,"`true`","Text filters compare without case through `tolower()`, the value lowered in `locale`. A condition with `caseSensitive` compares as written either way."],[`collections`,`—`,"The fields that hold a list of values, such as `Tags`; [conditions on them](#filters) are written with `any()`."],[`returnSavedRow`,"`true`","Asks for the saved row back with `Prefer: return=representation` ([Writing](#writing))."],[`followNextLink`,"`true`","Follows `@odata.nextLink` when the service answers in pages ([Paging by the service](#paging))."],[`readRow`,`—`,"Changes each row read from the service, such as date strings into `Date` values; it runs for loads, `byKey` and saved rows."],[`aggregation`,"`false`","The service supports `$apply` (OData Data Aggregation): summaries and pivots are computed there ([Aggregation](#aggregation)). `true`, or an `ODataAggregationOptions` object."],[`batch`,`—`,"Saves many changes in one `$batch` request ([Writing](#writing)): `true`, or an `ODataBatchOptions` object."]],re=[[`compute`,"`false`","The service takes `compute`: pivot levels with an interval are computed there (`year()`, `month()`, `day()`, `date()`, `floor()`), by the service's clock. Without it such a pivot is grouped in memory; `'dayOfWeek'` has no OData function and always is."],[`conditional`,"`false`","The service takes `case` in `compute` (OData 4.01): pivot members ordered by a measure in a member of the other axis are counted and paged there. Without it every member of the parent is read and ordered in memory."],[`pageSize`,`—`,"The rows one answer to `$apply` may hold: a read of every group in an order is asked for in pages of that many rows, with `$skip` and `$top`. Without it such a read is one request, and the pages the service itself cuts it into are followed."],[`batch`,"`false`","A pivot sends its requests, one per pair of depths of its axes, in one `$batch` request, to the `batch` option's `url` when it gives one. Without it they go one request each, all at once."]],ie=[[`url`,"the service root plus `$batch`","The address the `$batch` request is posted to."],[`allOrNothing`,"`false`",`Sends the changes as one change set: the service saves all of them or none.`]],ae=[[`fields`,`—`,`The field types, which decide the literals ([Creating an OData adapter](#adapter)).`],[`locale`,`—`,`The locale text values are lowered in for comparisons without case.`],[`ignoreCase`,"`true`","Text compares without case through `tolower()`."],[`collections`,`—`,"The fields that hold a list of values; their conditions are written with `any()`."]],oe=[[`toODataFilter(filter, options?)`,"Returns the filter as an OData v4 `$filter` that keeps the rows it keeps in memory, or `'true'` when it keeps every row. Throws a `TypeError` for a value its field type cannot hold, and for a condition OData cannot write."],[`odataLiteral(value, type)`,"Returns a value as an OData v4 literal: `'O''Brien'`, `12.5`, `true`, `2024-03-05`, a GUID without quotes. Throws a `TypeError` for a value the type cannot hold."]];function se(){return i({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(h,{text:"`ODataAdapter` reads and writes an OData v4 entity set. Filtering, sorting, paging, counting, `$select` and `$expand` run on the service, summaries and pivots too where it supports `$apply`, and writes carry the row's `@odata.etag`, so a change made elsewhere is detected rather than overwritten.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(f,{anchor:`adapter`,title:`Creating an OData adapter`,runover:{},childs:[e(m,{code:K,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`url` names the entity set: loads read it with `GET`, inserts post to it, and the address up to the set's name is the service root, used for `$batch` and relative next links. `key` names the key field or fields; `byKey`, `update` and `remove` address one row as `url(5)`, `url('4-B')` or `url(OrderId=7,Line=2)`, the literals written by the key fields' types. A key the default cannot write, or a `key` given as a function, takes `itemUrl`, a function from the key to the row's address.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`fields` declares the field types, which decide how values are written in `$filter` and in key addresses:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Type`,`Literal`,`Notes`],rows:Z,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"A value a declared type cannot hold, such as text in a `number` field or a malformed GUID, rejects the operation with `MJD302` before any request is sent. `collections` names the fields that hold a list of values; [conditions on them](#filters) are written with `any()`. `readRow` changes each row read from the service, such as date strings into `Date` values.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"The adapter extends the HTTP options every HTTP adapter shares, `fetch`, `headers`, `beforeSend`, `timeoutMs`, `retry` and the rest: see [Requests](/data-layer/rest#requests). The shared adapter contract, its options and its events are on [Custom adapters and API](/data-layer/api).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(r);let i=e(f,{anchor:`queries`,title:`Queries on the service`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`load` turns its [load options](/data-layer/queries) into OData system query options and reads the rows from the `value` array of the answer, with `@odata.count` as `total` when it asked for one:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Load option`,`Query option`,`What is sent`],rows:Q,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`byKey` sends `$select` and `$expand` the same way, to the row's address. A load with `group` is not translated: OData has no grouped row answer, so the rows the filter leaves are loaded whole and grouped, sorted, paged and counted in memory ([Filtering, sorting and grouping](/data-layer/queries)).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"The example builds a query from its controls and sends it through the adapter. The service runs in the page, over twelve invented orders, and reads nothing but the URL it is asked, so the rows can never contradict the request; the URL is shown decoded. An emptied city box drops its condition from the `$filter`, and with every filter control cleared no `$filter` is sent at all.",runover:{},childs:[]});t.controls.add(n)}},1),e(p,{title:`What a query sends`,files:G(`Inspector.tsx`,`orders-service.ts`,`orders.ts`),stack:!0,runover:{},childs:[e(R,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(f,{anchor:`filters`,title:`How filters are written`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"The `$filter` keeps exactly the rows the same [filter](/data-layer/queries) keeps in memory. Text compares without case through `tolower()`, the value lowered in the adapter's `locale`; `ignoreCase: false`, or `caseSensitive` on one condition, compares as written. Blank means `null`, and for a declared `string` field also empty or only spaces.",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Operator`,`What is written`,`Empty values`],rows:$,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"A condition that keeps every row drops out of an `and`, and one that keeps no rows decides it; in an `or` the roles turn around. A filter reduced to keeping every row sends no `$filter`; one reduced to keeping none is sent as `$filter=false`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"A condition on a field named in `collections` holds when one of the row's values passes it: `where('Tags', '=', 'gift')` is written as `Tags/any(x: tolower(x) eq 'gift')`. With `<>`, `notin` and `notcontains` it holds when none does, `not Tags/any(…)`, and a list is blank when none of its values is not blank, an empty list too: `isblank` becomes `not Tags/any(x: x ne null)`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"A condition with `interval` compares the field through OData's date functions: `year(OrderedOn) eq 2024`, months with `month()`, days of the month with `day()`, calendar days with `date()`, quarters as `(month(OrderedOn) add 2) div 3`, and a number interval as `floor(Freight div 100.0) mul 100`. No OData function reads the day of the week: `canFilter` returns `false` for such a filter, and a caller that can split its filter keeps that condition in memory and sends the rest, as the kit's pivot drill-down does. A `load` given a filter the service cannot write is refused with `MJD302`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`toODataFilter` writes the same text for requests of your own, and `odataLiteral` writes one value:",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{code:q,runover:{},childs:[]})]});t.controls.add(a);let o=e(f,{anchor:`paging`,title:`Paging by the service`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"A service may answer fewer rows than asked and point to the rest with `@odata.nextLink`. The adapter follows the link until the rows asked for are there, so one `load` resolves to the whole page it was asked, whatever the service's own page size; past `take` rows it stops following and cuts the extra rows of the last answer. A relative link is resolved against the service root. Answers to `$apply` reads are followed the same way, or the groups past the first answer would be missing. `followNextLink: false` keeps each first answer as it is.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(o);let s=e(f,{anchor:`aggregation`,title:`Aggregation`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"With `aggregation: true` the service computes summaries: a load with `summary` sends one `$apply` read beside the row read, and a load that asks only for summaries (`take: 0`, no `count`) sends the `$apply` read alone. The summary types map to the OData aggregation methods, `avg` to `average` and `countDistinct` to `countdistinct`. Without `aggregation`, the matching rows are loaded and summed in memory.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{code:J,lang:`bash`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"Pivots are computed on the service the same way: one `$apply` per pair of depths of the axes, the rows filtered, grouped and aggregated in one expression, and the parts a view reads as it scrolls, the members of a level paged with `$orderby`, `$skip`, `$top` and `$count`. A service orders empty values its own way, so the empty member never reaches `$orderby`: it is read apart and placed here. [Pivots and loading in parts](/data-layer/pivot#odata) describes the requests, the orders by a measure and what a server answers.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{code:Y,lang:`bash`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"The object form of `aggregation` says what the service does beyond `aggregate` and `groupby`. A pivot level with an interval needs `compute: true`, a service that computes values (`year()`, `month()`, `day()`, `date()`, `floor()`); without it such a pivot is grouped in memory, and one by the day of the week always is. `conditional: true` says the service takes `case` in `compute` (OData 4.01), which lets members ordered by a measure in a member of the other axis be counted and paged there. `pageSize` asks long ordered reads in pages of that many rows, and `batch: true` sends a pivot's reads in one `$batch` request. A `keep` of expanded members becomes a plain `filter(…)` with the same date functions and needs no `compute`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(s);let c=e(f,{anchor:`writing`,title:`Writing`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`insert` posts the values to the entity set, `update` sends `PATCH` to the row's address with the changed fields only (`updateMethod: 'PUT'` changes the method for a service that replaces the row), and `remove` sends `DELETE`. Values of `date` fields go as days, and `@odata.` annotations stay out of the body. [ChangeTracker](/data-layer/changes) builds these calls from edits and passes `original` by itself.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`update` and `remove` send the `@odata.etag` of the row given as `original` as `If-Match`, so the service saves only over the version that was read. A row changed elsewhere answers 412, and the save rejects with `MJD205`; a service that needs the version and did not get one answers 428, which becomes `MJD305`. Writes ask for the saved row back with `Prefer: return=representation` and resolve to it, the service's computed fields and new `@odata.etag` included; an answer without a body still carries the new version in its `ETag` header. `returnSavedRow: false` turns the preference off.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"With `batch: true`, `save` sends all changes as one `$batch` request, a `multipart/mixed` `POST` to the service root plus `$batch`. Every change is one part with its own method, address and headers, addressed in full, and `Prefer: odata.continue-on-error` asks the service to try them all, as `save` promises; the answers are matched to the changes by `Content-ID`, one outcome each. `batch: { allOrNothing: true }` puts the changes in one change set instead: the service saves all of them or none, no `Prefer` is sent, and a failed change set answers one error, which every change of the save gets.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{code:X,lang:`bash`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"An error answer is read the OData way: `error.message` becomes the message and `error.details` the messages by field, so a validation answer rejects with `MJD202` and its `fields` filled. The [REST page](/data-layer/rest#requests) lists how every status maps to an error code.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"The service of the example runs in the page and holds two orders with their versions. Saving shows the `If-Match` header; after the row is changed elsewhere the same save answers 412 and rejects with `MJD205`, and reading the row again saves over the fresh version. Saving without `original` sends no `If-Match`, which this service answers with 428: `MJD305`. The batch button saves both freights in one `$batch`, whose exact body the request pane shows; with a stale version, `allOrNothing` fails both changes, and without it only the stale one.",runover:{},childs:[]});t.controls.add(n)}},1),e(p,{title:`Writes, versions and $batch`,files:G(`Writing.tsx`,`write-service.ts`),stack:!0,runover:{},childs:[e(W,{runover:{},childs:[]})]})]});t.controls.add(c);let l=e(f,{anchor:`cors`,title:`CORS`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"Reads carry no custom header, only `Accept: application/json`: a browser sends them without a CORS preflight, so a service that is only read needs nothing beyond `Access-Control-Allow-Origin`. Writes and `$batch` requests carry `OData-Version: 4.0`, `OData-MaxVersion: 4.0` and their content type: the browser preflights them, and the service must allow those headers and the methods used.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(l);let u=e(f,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`ODataAdapterOptions` extends the [HTTP options](/data-layer/rest#requests) and the [shared adapter options](/data-layer/api) `key`, `fields`, `locale` and `capabilities` with:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Option`,`Default`,`Description`],rows:ne,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`ODataAggregationOptions`, the object form of `aggregation`:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Option`,`Default`,`Description`],rows:re,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`ODataBatchOptions`, the object form of `batch`:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Option`,`Default`,`Description`],rows:ie,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(h,{text:"`ODataFilterOptions`, the options of `toODataFilter`:",runover:{},childs:[]});t.controls.add(n)}},1),e(g,{head:[`Option`,`Default`,`Description`],rows:ae,runover:{},childs:[]}),e(g,{head:[`Function`,`Description`],rows:oe,runover:{},childs:[]})]});t.controls.add(u)}}})}export{se as default};