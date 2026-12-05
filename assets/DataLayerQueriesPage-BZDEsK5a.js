import{er as e,rr as t,tr as n}from"./next-id-C6sniUmA.js";import{t as r}from"./TextBox-CIaVYMwp.js";import{t as i}from"./CheckBox-C7i5JC7Q.js";import{t as a}from"./dist-D8Eu2Jq1.js";import{t as o}from"./DropDown-jPl6puce.js";import{t as s}from"./DataGrid-Dl_q5RGI.js";import{t as c}from"./Pagination-BXI3NbjW.js";import{t as l}from"./Stack-DzzN6osM.js";import{i as u,n as d,o as f,r as p,t as m}from"./docs-BwZFy5Cc.js";import{t as h}from"./sources-BXVvOiIY.js";var g=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { CheckBox, Pagination, Stack } from '@motifx-community/ui';\r
import { makeOrders, type Order } from './orders';\r
\r
interface Line {\r
  key: string;\r
  depth: number;\r
  text: string;\r
}\r
\r
const GROUPS_A_PAGE = 3;\r
\r
/** The orders grouped by city, and inside each city by product, with group summaries and the query's own summary. */\r
export default function Groups() {\r
  const s = reactive({ second: true, page: 1, lines: [] as Line[], groupCount: 0, rowCount: 0, summary: '' });\r
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });\r
\r
  // One line per group, nested levels indented: the shape of \`groups\` as text.\r
  const lines = (groups: data.RowGroup<Order>[], depth: number, at: string): Line[] =>\r
    groups.flatMap((g) => {\r
      const key = \`\${at}/\${String(g.key)}\`;\r
      const sum = (g.summary?.[0] as number) ?? 0;\r
      const line = { key, depth, text: \`\${g.field}: \${JSON.stringify(g.key)} · count \${g.count} · summary [\${sum.toFixed(2)}]\` };\r
      return [line, ...(g.groups ? lines(g.groups, depth + 1, key) : [])];\r
    });\r
\r
  let last = 0;\r
  const run = async () => {\r
    const mine = ++last;\r
    const result = await orders.load({\r
      group: s.second ? [{ field: 'city' }, { field: 'product' }] : [{ field: 'city' }],\r
      groupSummary: [{ type: 'sum', field: 'amount' }],\r
      summary: [{ type: 'count' }, { type: 'sum', field: 'amount' }, { type: 'avg', field: 'amount' }],\r
      skip: (s.page - 1) * GROUPS_A_PAGE,\r
      take: GROUPS_A_PAGE,\r
      count: true,\r
    });\r
    if (mine !== last) return;\r
    s.lines = lines(result.groups ?? [], 0, '');\r
    s.groupCount = result.groupCount ?? 0;\r
    s.rowCount = result.rows.length;\r
    const [count, sum, avg] = result.summary as number[];\r
    s.summary = \`summary: [\${count}, \${sum.toFixed(2)}, \${avg.toFixed(2)}] (count, sum and avg of the amounts of all 240 orders)\`;\r
  };\r
\r
  return (\r
    <div class="dlq-groups" onConfig={(c) => c.bindings.watch(() => void run())}>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <CheckBox label="Group by product inside each city" x-model={() => s.second} />\r
        <output class="dlq-groups-rows">{() => \`rows holds the \${s.rowCount} rows of these groups, in group order\`}</output>\r
      </Stack>\r
      <ul class="dlq-groups-list" aria-label="The groups of the result">\r
        {s.lines.map((l) => (\r
          <li key={l.key} style={\`padding-inline-start: \${l.depth * 1.5}rem\`}>\r
            {l.text}\r
          </li>\r
        ))}\r
      </ul>\r
      <output class="dlq-groups-summary">{() => s.summary}</output>\r
      <Pagination label="Top-level groups" total={() => s.groupCount} pageSize={GROUPS_A_PAGE} x-model={() => s.page} />\r
    </div>\r
  );\r
}\r
`,_=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { DataGrid, DropDown, Pagination, Stack, TextBox, type GridColumn } from '@motifx-community/ui';\r
import { makeOrders, type Order } from './orders';\r
\r
const FIELDS = ['customer', 'city', 'product', 'orderedOn', 'amount'];\r
const OPS = ['=', '<>', '<', '<=', '>', '>=', 'contains', 'notcontains', 'startswith', 'endswith', 'isblank', 'isnotblank'];\r
const PAGE = 8;\r
\r
const columns: GridColumn<Order>[] = [\r
  { field: 'id', title: 'No', type: 'number', width: 70, sortable: false },\r
  { field: 'customer', title: 'Customer', width: 150, flex: 1, sortable: false },\r
  { field: 'city', title: 'City', width: 110, sortable: false },\r
  { field: 'product', title: 'Product', width: 110, sortable: false },\r
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 120, sortable: false },\r
  { field: 'amount', title: 'Amount', type: 'number', width: 100, sortable: false },\r
];\r
\r
/** One or two conditions, a sort and a page, run over 240 orders in an ArrayAdapter. */\r
export default function Playground() {\r
  const s = reactive({\r
    field: 'city', op: '=', text: 'Ankara',\r
    join: 'and', field2: 'amount', op2: '>=', text2: '250',\r
    sortField: 'amount', sortDir: 'desc' as 'asc' | 'desc',\r
    page: 1, total: 0, rows: [] as Order[],\r
  });\r
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });\r
\r
  // The value of a condition: none for the blank tests, a number for the amount field, otherwise the text.\r
  const valueOf = (field: string, op: string, text: string): unknown =>\r
    op === 'isblank' || op === 'isnotblank' ? undefined : field === 'amount' ? (text.trim() === '' ? null : Number(text)) : text;\r
  const condition = (field: string, op: string, text: string) => data.where(field, op as data.FilterOperator, valueOf(field, op, text));\r
  const filterOf = (): data.FilterExpression => {\r
    const first = condition(s.field, s.op, s.text);\r
    if (s.join === 'none') return first;\r
    const second = condition(s.field2, s.op2, s.text2);\r
    return (s.join === 'and' ? data.and(first, second) : data.or(first, second))!;\r
  };\r
\r
  const lit = (v: unknown) => (typeof v === 'string' ? \`'\${v}'\` : String(v));\r
  const whereCode = (field: string, op: string, text: string) => {\r
    const v = valueOf(field, op, text);\r
    return v === undefined ? \`data.where('\${field}', '\${op}')\` : \`data.where('\${field}', '\${op}', \${lit(v)})\`;\r
  };\r
  const codeText = () => {\r
    const first = whereCode(s.field, s.op, s.text);\r
    const filter = s.join === 'none' ? first : \`data.\${s.join}(\\n    \${first},\\n    \${whereCode(s.field2, s.op2, s.text2)},\\n  )\`;\r
    return \`await orders.load({\\n  filter: \${filter},\\n  sort: [{ field: '\${s.sortField}', dir: '\${s.sortDir}' }],\\n  skip: \${(s.page - 1) * PAGE}, take: \${PAGE}, count: true,\\n});\`;\r
  };\r
\r
  let last = 0;\r
  const run = async () => {\r
    const mine = ++last;\r
    const options: data.LoadOptions = {\r
      filter: filterOf(),\r
      sort: [{ field: s.sortField, dir: s.sortDir }],\r
      skip: (s.page - 1) * PAGE,\r
      take: PAGE,\r
      count: true,\r
    };\r
    const result = await orders.load(options);\r
    if (mine !== last) return;\r
    s.rows = result.rows;\r
    s.total = result.total ?? 0;\r
    if (!result.rows.length && s.page > 1) s.page = 1;\r
  };\r
\r
  return (\r
    <div class="dlq-playground" onConfig={(c) => c.bindings.watch(() => void run())}>\r
      <Stack orientation="horizontal" wrap align="end">\r
        <DropDown label="Field" items={FIELDS} x-model={() => s.field} />\r
        <DropDown label="Operator" items={OPS} x-model={() => s.op} />\r
        <TextBox label="Value" updateOn="input" x-model={() => s.text} enabled={() => s.op !== 'isblank' && s.op !== 'isnotblank'} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="end">\r
        <DropDown label="Join with" items={['none', 'and', 'or']} x-model={() => s.join} />\r
        <DropDown label="Field" items={FIELDS} x-model={() => s.field2} enabled={() => s.join !== 'none'} />\r
        <DropDown label="Operator" items={OPS} x-model={() => s.op2} enabled={() => s.join !== 'none'} />\r
        <TextBox label="Value" updateOn="input" x-model={() => s.text2} enabled={() => s.join !== 'none' && s.op2 !== 'isblank' && s.op2 !== 'isnotblank'} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="end">\r
        <DropDown label="Sort by" items={FIELDS} x-model={() => s.sortField} />\r
        <DropDown label="Direction" items={['asc', 'desc']} x-model={() => s.sortDir} />\r
        <output class="dlq-total">{() => \`\${s.total} matching orders\`}</output>\r
      </Stack>\r
      <pre class="dlq-code">{() => codeText()}</pre>\r
      <pre class="dlq-json">{() => JSON.stringify(filterOf(), null, 2)}</pre>\r
      <DataGrid class="dlq-grid" style="block-size: 19rem" rows={() => s.rows} rowKey="id" columns={columns} label="The page the load returns" locale="en" />\r
      <Pagination label="Pages of matching orders" total={() => s.total} pageSize={PAGE} x-model={() => s.page} />\r
    </div>\r
  );\r
}\r
`,v=`/** An order of the examples on this page. */\r
export interface Order {\r
  id: number;\r
  customer: string;\r
  city: string | null;\r
  product: string;\r
  orderedOn: string;\r
  amount: number;\r
}\r
\r
const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];\r
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];\r
const PRODUCTS = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];\r
\r
/** \`n\` orders, the same ones every time; every 19th has no city, so blank values can be tried. */\r
export function makeOrders(n = 240): Order[] {\r
  const day = Date.UTC(2026, 0, 1);\r
  return Array.from({ length: n }, (_, i) => ({\r
    id: i + 1,\r
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],\r
    city: i % 19 === 0 ? null : CITIES[(i * 7) % CITIES.length],\r
    product: PRODUCTS[Math.floor(i / 6) % PRODUCTS.length],\r
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),\r
    amount: 40 + ((i * 7919) % 90_000) / 100,\r
  }));\r
}\r
`,y=[`Elif Demir`,`Can Yılmaz`,`Zeynep Kaya`,`Mert Şahin`,`Ayşe Çelik`,`Deniz Arslan`,`Burak Koç`,`Selin Aydın`],b=[`Ankara`,`Bursa`,`İstanbul`,`İzmir`,`Konya`,`Trabzon`],x=[`Desk`,`Chair`,`Lamp`,`Shelf`,`Monitor`,`Keyboard`];function S(e=240){let t=Date.UTC(2026,0,1);return Array.from({length:e},(e,n)=>({id:n+1,customer:y[n*5%y.length],city:n%19==0?null:b[n*7%b.length],product:x[Math.floor(n/6)%x.length],orderedOn:new Date(t+n*37%300*864e5).toISOString().slice(0,10),amount:40+n*7919%9e4/100}))}var C=3;function w(){let n=t({second:!0,page:1,lines:[],groupCount:0,rowCount:0,summary:``}),r=new a.ArrayAdapter({data:S(240),key:`id`,fields:{orderedOn:`date`,amount:`number`}}),o=(e,t,n)=>e.flatMap(e=>{let r=`${n}/${String(e.key)}`,i=e.summary?.[0]??0;return[{key:r,depth:t,text:`${e.field}: ${JSON.stringify(e.key)} · count ${e.count} · summary [${i.toFixed(2)}]`},...e.groups?o(e.groups,t+1,r):[]]}),s=0,u=async()=>{let e=++s,t=await r.load({group:n.second?[{field:`city`},{field:`product`}]:[{field:`city`}],groupSummary:[{type:`sum`,field:`amount`}],summary:[{type:`count`},{type:`sum`,field:`amount`},{type:`avg`,field:`amount`}],skip:(n.page-1)*C,take:C,count:!0});if(e!==s)return;n.lines=o(t.groups??[],0,``),n.groupCount=t.groupCount??0,n.rowCount=t.rows.length;let[i,a,c]=t.summary;n.summary=`summary: [${i}, ${a.toFixed(2)}, ${c.toFixed(2)}] (count, sum and avg of the amounts of all 240 orders)`};return e(`div`,{onConfig:e=>e.bindings.watch(()=>void u()),initializeComponent:t=>{t.class.add(`dlq-groups`);let r=e(l,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(i,{label:`Group by product inside each city`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.second,e=>{let t=n;t!=null&&typeof t.second!=`function`&&(t.second=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`dlq-groups-rows`),e.bindings.method(()=>`rows holds the ${n.rowCount} rows of these groups, in group order`)}},1)]});t.controls.add(r);let a=e(`ul`,{initializeComponent:t=>{t.attr.add({"aria-label":`The groups of the result`}),t.class.add(`dlq-groups-list`);let r=e({initializeComponent:t=>{t.bindings.list(()=>n&&n.lines!==null&&n.lines!==void 0?n.lines:[],t=>e(`li`,{indexkey:()=>t.key,initializeComponent:n=>{n.style(()=>`padding-inline-start: ${t.depth*1.5}rem`);let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}}))}});t.controls.add(r)}},1);t.controls.add(a);let o=e(`output`,{initializeComponent:e=>{e.class.add(`dlq-groups-summary`),e.bindings.method(()=>n.summary)}},1);t.controls.add(o);let s=e(c,{label:`Top-level groups`,total:()=>n.groupCount,pageSize:C,runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]});t.controls.add(s)}})}var T=[`customer`,`city`,`product`,`orderedOn`,`amount`],E=[`=`,`<>`,`<`,`<=`,`>`,`>=`,`contains`,`notcontains`,`startswith`,`endswith`,`isblank`,`isnotblank`],D=8,O=[{field:`id`,title:`No`,type:`number`,width:70,sortable:!1},{field:`customer`,title:`Customer`,width:150,flex:1,sortable:!1},{field:`city`,title:`City`,width:110,sortable:!1},{field:`product`,title:`Product`,width:110,sortable:!1},{field:`orderedOn`,title:`Ordered on`,type:`date`,width:120,sortable:!1},{field:`amount`,title:`Amount`,type:`number`,width:100,sortable:!1}];function k(){let n=t({field:`city`,op:`=`,text:`Ankara`,join:`and`,field2:`amount`,op2:`>=`,text2:`250`,sortField:`amount`,sortDir:`desc`,page:1,total:0,rows:[]}),i=new a.ArrayAdapter({data:S(240),key:`id`,fields:{orderedOn:`date`,amount:`number`}}),u=(e,t,n)=>t===`isblank`||t===`isnotblank`?void 0:e===`amount`?n.trim()===``?null:Number(n):n,d=(e,t,n)=>a.where(e,t,u(e,t,n)),f=()=>{let e=d(n.field,n.op,n.text);if(n.join===`none`)return e;let t=d(n.field2,n.op2,n.text2);return n.join===`and`?a.and(e,t):a.or(e,t)},p=e=>typeof e==`string`?`'${e}'`:String(e),m=(e,t,n)=>{let r=u(e,t,n);return r===void 0?`data.where('${e}', '${t}')`:`data.where('${e}', '${t}', ${p(r)})`},h=()=>{let e=m(n.field,n.op,n.text);return`await orders.load({\n  filter: ${n.join===`none`?e:`data.${n.join}(\n    ${e},\n    ${m(n.field2,n.op2,n.text2)},\n  )`},\n  sort: [{ field: '${n.sortField}', dir: '${n.sortDir}' }],\n  skip: ${(n.page-1)*D}, take: ${D}, count: true,\n});`},g=0,_=async()=>{let e=++g,t={filter:f(),sort:[{field:n.sortField,dir:n.sortDir}],skip:(n.page-1)*D,take:D,count:!0},r=await i.load(t);e===g&&(n.rows=r.rows,n.total=r.total??0,!r.rows.length&&n.page>1&&(n.page=1))};return e(`div`,{onConfig:e=>e.bindings.watch(()=>void _()),initializeComponent:t=>{t.class.add(`dlq-playground`);let i=e(l,{orientation:`horizontal`,wrap:!0,align:`end`,runover:{},childs:[e(o,{label:`Field`,items:T,runover:{initializeComponent:e=>{e.bindings.model(()=>n.field,e=>{let t=n;t!=null&&typeof t.field!=`function`&&(t.field=e)})}},childs:[]}),e(o,{label:`Operator`,items:E,runover:{initializeComponent:e=>{e.bindings.model(()=>n.op,e=>{let t=n;t!=null&&typeof t.op!=`function`&&(t.op=e)})}},childs:[]}),e(r,{label:`Value`,updateOn:`input`,enabled:()=>n.op!==`isblank`&&n.op!==`isnotblank`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.text,e=>{let t=n;t!=null&&typeof t.text!=`function`&&(t.text=e)})}},childs:[]})]});t.controls.add(i);let a=e(l,{orientation:`horizontal`,wrap:!0,align:`end`,runover:{},childs:[e(o,{label:`Join with`,items:[`none`,`and`,`or`],runover:{initializeComponent:e=>{e.bindings.model(()=>n.join,e=>{let t=n;t!=null&&typeof t.join!=`function`&&(t.join=e)})}},childs:[]}),e(o,{label:`Field`,items:T,enabled:()=>n.join!==`none`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.field2,e=>{let t=n;t!=null&&typeof t.field2!=`function`&&(t.field2=e)})}},childs:[]}),e(o,{label:`Operator`,items:E,enabled:()=>n.join!==`none`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.op2,e=>{let t=n;t!=null&&typeof t.op2!=`function`&&(t.op2=e)})}},childs:[]}),e(r,{label:`Value`,updateOn:`input`,enabled:()=>n.join!==`none`&&n.op2!==`isblank`&&n.op2!==`isnotblank`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.text2,e=>{let t=n;t!=null&&typeof t.text2!=`function`&&(t.text2=e)})}},childs:[]})]});t.controls.add(a);let u=e(l,{orientation:`horizontal`,wrap:!0,align:`end`,runover:{},childs:[e(o,{label:`Sort by`,items:T,runover:{initializeComponent:e=>{e.bindings.model(()=>n.sortField,e=>{let t=n;t!=null&&typeof t.sortField!=`function`&&(t.sortField=e)})}},childs:[]}),e(o,{label:`Direction`,items:[`asc`,`desc`],runover:{initializeComponent:e=>{e.bindings.model(()=>n.sortDir,e=>{let t=n;t!=null&&typeof t.sortDir!=`function`&&(t.sortDir=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`dlq-total`),e.bindings.method(()=>`${n.total} matching orders`)}},1)]});t.controls.add(u);let d=e(`pre`,{initializeComponent:e=>{e.class.add(`dlq-code`),e.bindings.method(()=>h())}},1);t.controls.add(d);let p=e(`pre`,{initializeComponent:e=>{e.class.add(`dlq-json`),e.bindings.method(()=>JSON.stringify(f(),null,2))}},1);t.controls.add(p);let m=e(s,{class:`dlq-grid`,style:`block-size: 19rem`,rows:()=>n.rows,rowKey:`id`,columns:O,label:`The page the load returns`,locale:`en`,runover:{},childs:[]});t.controls.add(m);let g=e(c,{label:`Pages of matching orders`,total:()=>n.total,pageSize:D,runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]});t.controls.add(g)}})}var A=h(Object.assign({"./examples/Groups.tsx":g,"./examples/Playground.tsx":_,"./examples/orders.ts":v})),j=[[`=`,"Equal. With an empty value it matches the rows whose field is blank, as `isblank` does."],[`<>`,"Not equal. With an empty value it matches the rows whose field is not blank, as `isnotblank` does."],[`<  <=  >  >=`,`Order, by the field's type: numbers, dates by day or moment, text in the locale's collation. A blank row value never matches, and with an empty condition value nothing matches.`],[`contains`,`The value stands somewhere in the field's text. An empty value filters nothing out, like an empty filter box.`],[`notcontains`,`The value stands nowhere in the field's text. An empty value filters nothing out.`],[`startswith`,`The field's text starts with the value.`],[`endswith`,`The field's text ends with the value.`],[`between`,"The field is inside `[from, to]`, both ends included; a `null` end leaves that side open."],[`in`,`The field equals one of the values of an array; an empty value among them matches blank rows.`],[`notin`,`The field equals none of the values of an array.`],[`isblank`,`The field is blank (see below); the condition takes no value.`],[`isnotblank`,`The field is not blank; the condition takes no value.`]],M=[[`data.where(field, op, value?, options?)`,"`FilterCondition`","One condition. `options` compares text with case (`{ caseSensitive: true }`, or `true` alone) or compares the field through an `interval`."],[`data.and(...filters)  data.or(...filters)`,"`FilterExpression | null`","Joins filters. Arguments that are `null` or `undefined` are left out, a single remaining argument is returned as it is, and nothing left gives `null`, so optional conditions join without checks."],[`data.not(filter)`,"`FilterExpression`",`The rows the filter does not match.`],[`data.none()`,"`FilterExpression`","A filter no row passes (an `or` of nothing): a search that matched no field."],[`data.isCondition(filter)`,"`boolean`",`Whether a filter expression is a single condition; a type guard for code that walks an expression.`],[`data.isFilterExpression(value)`,"`boolean`","Whether a value is a filter expression: a condition with a known operator, or `and`, `or`, `not` of them."],[`data.fieldsInFilter(filter)`,"`Set<string>`",`The names of the fields the filter reads.`],[`data.validateFilter(value)`,"`void`","Throws a `TypeError` that names the place and the problem when the value is not a filter expression. Adapters validate the filter of every load and reject a wrong one with `MJD302`."],[`data.createRowFilter(filter, context?)`,"`(row) => boolean`",`A function that tests a row against the filter, for filtering in memory. A field without a declared type takes the type of the condition's value.`]],N=[[`fields`,"The declared type of each field: `'string'`, `'number'`, `'boolean'`, `'date'` (a calendar day, compared by day), `'datetime'` (a moment) or `'guid'` (an id, compared without case)."],[`locale`,"The locale text is compared in, in memory: its case rules and its collation. With `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`."],[`filterValue`,"Filtering in memory reads the field with this function instead (a computed value); `undefined` for the field's own value."],[`sortValue`,"Sorting in memory reads the field with this function instead (a computed value); `undefined` for the field's own value."],[`compare`,`Sorting in memory compares the field's values with this function instead of the type rules; empty values still go last.`]],P=[[`count`,`The number of rows. It reads no field, so the item needs none.`],[`countDistinct`,"The number of different values that are not empty, compared the way filters compare them: text without case in the locale, `date` fields by day. Over no values it is 0."],[`sum  avg`,"Read numbers; a value that does not read as a number is left out. Over no values, `sum` is 0 and `avg` is `null`."],[`min  max`,"Follow the field's order: numbers, dates by day or moment, text in the locale's collation. Over no values they are `null`."]],F=[[`filter`,"`FilterExpression | null`",`The rows the query matches. See [Filters as data](#filters).`],[`sort`,"`SortItem[]`","The order of the rows: `{ field, dir }` items, applied in order. See [Sorting](#sorting)."],[`skip`,"`number`","Rows left out before the page, 0 or more (fractions are floored); with `group`, top-level groups."],[`take`,"`number`","Rows the page holds; with `group`, top-level groups."],[`count`,"`boolean`","Also returns the number of matching rows in `total` and, with `group`, of top-level groups in `groupCount`."],[`select`,"`string[]`",`The fields the rows of the result hold; a dotted path reaches a nested field. See [Selecting fields](#paging).`],[`expand`,"`string[]`","Related data to include, OData's `$expand` ([OData](/data-layer/odata)); a backend without the concept ignores it."],[`group`,"`GroupItem[]`","Grouping levels; the result holds `groups`, and `rows` in group order. See [Groups](#groups)."],[`groupsOnly`,"`boolean`","With `group`: only the groups with their keys, counts and `groupSummary`, no rows; `rows` is empty."],[`groupSummary`,"`SummaryItem[]`",`Summary values of each group, at every level.`],[`summary`,"`SummaryItem[]`",`Summary values of all matching rows, not only the page. See [Summaries](#summaries).`],[`params`,"`Record<string, unknown>`",`Passed to the backend as they are.`],[`signal`,"`AbortSignal`","Cancels the load; a cancelled load rejects with `MJD105`."]],I=[[`rows`,"`T[]`","The rows of the page; with `group`, every row of the page's groups, in group order; empty with `groupsOnly`."],[`total`,"`number`","With `count`: the number of matching rows, paging aside."],[`groups`,"`RowGroup<T>[]`","With `group`: the top-level groups of the page."],[`groupCount`,"`number`","With `group` and `count`: the number of top-level groups."],[`summary`,"`unknown[]`","With `summary`: its values, in the order of the items."]],L=[[`FilterExpression`,"A `FilterCondition`, or `{ and: FilterExpression[] }`, `{ or: FilterExpression[] }`, `{ not: FilterExpression }`. Plain data, so a filter can be kept, sent and translated into each backend's query language."],[`FilterCondition.field`,`The field the condition reads; a dotted path reaches a nested value.`],[`FilterCondition.op`,"A `FilterOperator`: one of the [operators](#filters) above."],[`FilterCondition.value`,"The value compared: `[from, to]` for `between`, an array for `in` and `notin`, none for `isblank` and `isnotblank`."],[`FilterCondition.caseSensitive`,`Compares text exactly. The default compares without case, in the locale.`],[`FilterCondition.interval`,`Compares the field through an interval, as a pivot level groups it. See [Conditions through an interval](#filters).`]],R=[[`SortItem`,"`{ field, dir }`: one sort level; `dir` is `'asc'` or `'desc'`. A dotted `field` reads a nested value."],[`GroupItem`,"`{ field, dir? }`: one grouping level; rows with the same value of `field` form a group, ordered by that value. `dir` defaults to `'asc'`."],[`SummaryItem`,"`{ type, field?, skipEmpty? }`: one summary value. See [Summaries](#summaries)."]],z=[[`field`,`The field of the grouping level.`],[`key`,"The value of `field` in the group, as the first row of the group holds it; `null` for empty values."],[`count`,`The rows in the group, all levels below included.`],[`items`,"The rows of the group, on the last grouping level; left out above it and with `groupsOnly`."],[`groups`,`The groups of the level below, above the last level.`],[`summary`,"The values of `groupSummary`, in order."]],B=[[`fields`,`The declared field types, as the adapter option of the same name.`],[`locale`,`The locale text is compared in.`],[`filterValue`,`Filtering reads the field with this function instead (a computed value).`],[`sortValue`,`Sorting reads the field with this function instead (a computed value).`],[`compare`,`Sorting compares the field's values with this function instead of the type rules; empty values still go last.`],[`groupValue`,`Grouping reads the field with this function instead (a value of its own to group by), also to order the groups.`],[`groupCompare`,`The groups of a field are ordered with this function instead (of their values); empty values still go last.`],[`summaryValue`,`Summaries read the field with this function instead (a computed value).`]];function V(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(p,{text:"Every adapter takes the same query, `LoadOptions` (a filter, a sort order, a page, the fields to select, grouping levels and summaries), and answers it with a `LoadResult`. This page describes each part of the query, the filter format the whole kit shares, and the memory engine that runs a query over rows in the browser.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(u,{anchor:`filters`,title:`Filters as data`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"A filter is plain data: a condition `{ field, op, value }`, or `and`, `or` and `not` of other filters. Because it is data, it can be kept in state, stored and sent, and every adapter translates it for its backend (the REST adapter sends it as JSON, the OData adapter writes `$filter`) or applies it in memory where the backend cannot filter. The builders under `data` produce the same objects:",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{code:`
import { data } from '@motifx-community/data';

const filter = data.and(
  data.where('city', '=', 'Ankara'),
  data.or(data.where('amount', '>=', 100), data.where('product', '=', 'Desk')),
  data.not(data.where('customer', 'startswith', 'test')),
);

// The same filter as data:
// { and: [
//   { field: 'city', op: '=', value: 'Ankara' },
//   { or: [{ field: 'amount', op: '>=', value: 100 }, { field: 'product', op: '=', value: 'Desk' }] },
//   { not: { field: 'customer', op: 'startswith', value: 'test' } },
// ] }
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(p,{text:`[FilterBuilder](/filterbuilder) is the kit's component that builds these filters, as a user edits conditions. The [expression language](/expressions) is a different thing: it computes values and rules from text, while a filter is a data structure every backend can run.`,runover:{},childs:[]});t.controls.add(n)}},1),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Operators`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"Text compares without case in the adapter's locale unless the condition sets `caseSensitive`; [How values compare](#comparison) gives the rules.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Operator`,`Meaning`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Fields that hold several values`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"A field may hold an array of values, such as the tags of an article. A condition matches the row when one of the values matches; with a negative operator (`<>`, `notin`, `notcontains`), when none of them does.",runover:{},childs:[]});t.controls.add(n)}},1),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Blank values`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`isblank` matches `null`, `undefined`, `NaN` and text of only spaces. A field that holds an array is blank when no value in it is other than blank; an empty array is blank too. `=` with an empty value asks the same question, and `<>` with an empty value matches the rest, so a condition whose editor was left empty behaves as a blank test. The text operators with an empty value filter nothing out instead, like an empty filter box.",runover:{},childs:[]});t.controls.add(n)}},1),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Conditions through an interval`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"A condition with an `interval` compares the value the interval reads, as [a pivot level](/data-layer/pivot) groups it: a part of a date (`'year'`, `'quarter'`, `'month'`, `'day'`, `'dayOfWeek'` or `'date'`, the calendar day), or ranges of numbers of a given width, each named by its start. A value the interval cannot read is blank. The OData adapter writes date intervals with its date functions.",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{code:`
// Orders of 2026, whatever the day:
data.where('orderedOn', '=', 2026, { interval: 'year' });
// Amounts of 100 up to but not including 150 (ranges of 50, named by their start):
data.where('amount', '=', 100, { interval: 50 });
`,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Filters a backend cannot write`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`adapter.canFilter(filter)` indicates whether the backend applies a filter. The base adapter answers `true` for every filter; the OData adapter answers `false` for one its query language cannot write, such as a condition on the day of the week, which OData has no function for. Such a filter is left to the caller, who loads the rows without it and filters them in memory with `createRowFilter`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Helpers`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Function`,`Returns`,`Description`],rows:M,runover:{},childs:[]})]});t.controls.add(r);let i=e(u,{anchor:`comparison`,title:`How values compare`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"The memory engine compares two values by the field's type: numbers as numbers, `date` fields by calendar day, `datetime` fields by moment, `guid` ids without case, booleans with `false` before `true`, and everything else as text. The type comes from the adapter's `fields` option; a field without a declared type takes the type of the value it meets: the condition's value when filtering, the first value that is not empty when sorting or grouping.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"Text compares in the adapter's `locale`, without case unless the condition sets `caseSensitive`; with `locale: 'tr'`, `'izmir'` matches `'İzmir'`. Digits inside text compare as numbers, so `'order 2'` sorts before `'order 10'`. A `date` field also reads a `'2026-03-01'` text as that calendar day, the way a date editor writes it.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"Three adapter options change what memory reads and compares for a particular field. Each is called once per field and returns a function for the fields it covers, `undefined` for the rest:",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Option`,`Description`],rows:N,runover:{},childs:[]}),e(f,{code:`
const RANK: Record<string, number> = { ordered: 0, shipped: 1, delivered: 2 };

const orders = new data.ArrayAdapter<Order, number>({
  data: rows,
  key: 'id',
  locale: 'tr',
  fields: { orderedOn: 'date', amount: 'number' },
  // Filtering and sorting read the full name, a value the rows do not hold:
  filterValue: (field) => (field === 'customer' ? (row) => \`\${row.firstName} \${row.lastName}\` : undefined),
  sortValue: (field) => (field === 'customer' ? (row) => \`\${row.lastName} \${row.firstName}\` : undefined),
  // The status sorts by rank, not by its text:
  compare: (field) => (field === 'status' ? (a, b) => RANK[a as string] - RANK[b as string] : undefined),
});
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"These options reach only the work done in memory. A backend that filters or sorts itself never sees them, so a field a backend cannot compute is paired with `capabilities` that move its work into memory; see [Where the work runs](#engine).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(i);let a=e(u,{anchor:`sorting`,title:`Sorting`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`sort` is a list of `{ field, dir }` items, applied in order: rows equal in the first item are ordered by the second. `dir` is `'asc'` or `'desc'`. The sort is stable, so rows equal in every item keep the order the backend returned them in, and a dotted `field` reads a nested value (`'customer.name'`).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"Empty values (`null`, `undefined`, `''`, `NaN`) go last, whatever the direction. Other values compare as [the field's type says](#comparison), and `sortValue` and `compare` change what a field sorts by. `data.sortRows(rows, sort, context)` sorts an array with the same rules, without the rest of a query.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(a);let o=e(u,{anchor:`paging`,title:`Paging, counting and selecting fields`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`skip` and `take` cut the page out of the matching rows, after filtering and sorting. Both are numbers of 0 or more, fractions floored; anything else fails the load with `MJD302`. With `count: true` the result also carries `total`, the number of matching rows without the paging; it is the number a pager shows. When the query groups, `skip` and `take` count top-level groups instead, and `count` also fills `groupCount`; see [Groups](#groups).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`select` names the fields the rows of the result hold; a dotted path reaches a nested field and is written back at the same place. Without `select`, the `ArrayAdapter` returns the row objects themselves; with it, every row of the result is a new object of the selected fields alone. `data.pickFields(row, fields)` picks the same way from one row.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`expand` names related data to include with each row. The concept is OData's `$expand` ([OData](/data-layer/odata)); the REST adapter's default query passes the list on as `expand`, and a backend without the concept ignores it. `params` go to the backend as they are, for values of your own, and `signal` cancels the load: a cancelled load rejects with `MJD105`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(o);let s=e(u,{anchor:`playground`,title:`Build a query`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"The playground below runs a query over 240 invented orders in an `ArrayAdapter`, every 19th without a city. The editors build one or two conditions, a sort and a page; under them stand the load as code, the filter as the data it stands for, and the rows and `total` the load resolves to. The blank tests, empty values and the `amount` ranges of the sections above can all be tried here.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{title:`Filter, sort and page`,files:A(`Playground.tsx`,`orders.ts`),stack:!0,runover:{},childs:[e(k,{runover:{},childs:[]})]})]});t.controls.add(s);let c=e(u,{anchor:`groups`,title:`Groups`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`group` names grouping levels: rows with the same value of `field` form a group, and groups are ordered by that value (`dir`, `'asc'` by default). The result's `groups` holds one `RowGroup` per group of the first level: its `field`, its `key`, its `count` of rows with all levels below included, and either its rows in `items` (on the last level) or the groups of the next level in `groups`. The result's `rows` holds the same rows flat, in group order, and the query's `sort` orders them inside the groups.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"Values group the way filters compare them: text without case in the locale, declared `date` fields by day. The key keeps the value as the first row of the group holds it. Empty values form one group whose key is `null`, ordered last whatever the direction.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"With `group`, `skip` and `take` page by top-level groups, each page carrying whole groups with their rows, and `count` fills `groupCount` with the number of top-level groups, next to `total` with the number of rows. `groupsOnly: true` answers with the groups, their counts and their `groupSummary` alone and leaves `rows` empty, for a view that opens closed groups on demand.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(c);let l=e(u,{anchor:`summaries`,title:`Summaries`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`summary` computes values over every matching row, not only the page; `groupSummary` computes its items for every group, at every level. An item is `{ type, field }`, and the values come back in item order: the query's in the result's `summary`, a group's in its own `summary`.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Type`,`Meaning`],rows:P,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"`skipEmpty` leaves empty values (`null`, `undefined`, `''`, `NaN`) out of an item; its default is `true`. With `false`, `sum` and `avg` count them as 0, which changes the denominator of `avg`; `min` and `max` have no order for them and leave them out either way. The option works in memory only: a backend computes summaries its own way.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"In memory, a summary reads its field through the evaluate context's `summaryValue` when the caller provides one, for computed values. `data.summarize(rows, items, context)` computes the same summary values over an array, and `data.SummaryRule` carries one item's rule: `start()` returns an accumulator fed one row at a time, for computing the same summaries over rows a view already holds.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"The example groups the orders by city, and inside each city by product, with the `sum` of the amounts as the group summary, three top-level groups a page. The list mirrors the shape of `groups`: one line per group with its `field`, `key`, `count` and `summary`, the levels nested. The orders without a city form the group whose key is `null`, on the last page. Under the groups stand the query's own `summary` values, computed over all 240 orders on every page.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{title:`Groups and summaries`,files:A(`Groups.tsx`,`orders.ts`),stack:!0,runover:{},childs:[e(w,{runover:{},childs:[]})]})]});t.controls.add(l);let h=e(u,{anchor:`engine`,title:`Where the work runs`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(p,{text:`A backend runs the parts of a query its capabilities include, and the adapter runs the rest in memory over the rows the backend returns; [the overview](/data-layer#capabilities) introduces the split and [the API reference](/data-layer/api#capabilities) lists every capability. The split keeps results exact: filtering, sorting, grouping or summarizing in memory needs every matching row, so paging and counting move into memory with them; grouping and summaries stay together; and a field selection is applied after the memory work, so it never drops a field the work reads.`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"The same engine is callable directly: `data.queryArray(rows, options, context)` runs a whole `LoadOptions` over an array and returns a `LoadResult`; it is what the `ArrayAdapter` answers with. Without `select`, the rows of the result are the array's own objects. The context is optional; `adapter.evaluateContext` gives an adapter's own, built from its options.",runover:{},childs:[]});t.controls.add(n)}},1),e(f,{code:`
const result = data.queryArray(
  orders,
  {
    filter: data.where('city', '=', 'Ankara'),
    group: [{ field: 'product' }],
    groupSummary: [{ type: 'sum', field: 'amount' }],
    count: true,
  },
  { locale: 'tr', fields: { orderedOn: 'date' } },
);
`,runover:{},childs:[]})]});t.controls.add(h);let g=e(u,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`LoadOptions`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Option`,`Type`,`Description`],rows:F,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`LoadResult`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Member`,`Type`,`Description`],rows:I,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Filter types`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Member`,`Description`],rows:L,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`Sort, group and summary items`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Type`,`Meaning`],rows:R,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`RowGroup`,runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Member`,`Description`],rows:z,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(p,{text:`EvaluateContext`,runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(p,{text:"The context the memory engine reads rows with; `createRowFilter`, `sortRows`, `queryArray` and `summarize` all take one. An adapter builds its own from its options (`adapter.evaluateContext`). `groupValue`, `groupCompare` and `summaryValue` have no adapter option: callers of the engine, such as the kit's components, pass them for computed values of their own.",runover:{},childs:[]});t.controls.add(n)}},1),e(m,{head:[`Member`,`Description`],rows:B,runover:{},childs:[]})]});t.controls.add(g)}}})}export{V as default};