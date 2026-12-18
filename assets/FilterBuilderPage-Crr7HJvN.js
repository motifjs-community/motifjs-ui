import{I as e,er as t,n,rr as r,tr as i}from"./next-id-DbvtDfrt.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-DbRScy4v.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./dist-Cx78bF5W.js";import{n as f,t as p}from"./filter-text-DjbMKsbq.js";import{t as m}from"./NumberBox-Dfaf28vs.js";import{t as h}from"./Stack-DWR3HM66.js";import{t as g}from"./RadioGroup-DD_jKQRf.js";import{t as _}from"./Switch-DABQBvnb.js";var v=[{id:1,name:`Ordered`},{id:2,name:`Shipped`},{id:3,name:`Delivered`},{id:4,name:`Returned`}],y=[`Desk`,`Chair`,`Lamp`,`Shelf`,`Monitor`,`Keyboard`],b=[`Ankara`,`İstanbul`,`İzmir`,`Bursa`,`Antalya`],x=Array.from({length:60},(e,t)=>({id:t+1,product:y[t%y.length],city:b[t*7%b.length],amount:40+t*37%900,date:new Date(2026,t%6,1+t*5%27),paid:t%3!=0,stateId:1+t%v.length})),S=[{dataField:`product`,caption:`Product`},{dataField:`city`,caption:`City`,filterOperations:[`contains`,`startswith`,`=`,`<>`,`anyof`,`noneof`,`isblank`,`isnotblank`]},{dataField:`amount`,caption:`Amount`,dataType:`number`,format:{style:`currency`,currency:`EUR`}},{dataField:`date`,caption:`Date`,dataType:`date`,format:{dateStyle:`medium`}},{dataField:`paid`,caption:`Paid`,dataType:`boolean`,trueText:`Paid`,falseText:`Not paid`},{dataField:`stateId`,caption:`State`,lookup:{dataSource:v,valueField:`id`,textField:`name`}}];function C(){let e=r({filter:d.and(d.where(`city`,`in`,[`Ankara`,`İzmir`]),d.or(d.where(`amount`,`>`,500),d.where(`paid`,`=`,!1)))}),n=()=>x.filter(d.createRowFilter(e.filter,{fields:{date:`date`}})).length;return i({initializeComponent:r=>{{let i=t(f,{class:`fb-basic`,label:`Sales filter`,fields:S,locale:`en`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.filter,t=>{let n=e;n!=null&&typeof n.filter!=`function`&&(n.filter=t)})}},childs:[]});r.controls.add(i);let a=t(`output`,{initializeComponent:t=>{t.class.add(`fb-basic-text`),t.bindings.method(()=>p(e.filter,{fields:S,locale:`en`})||`No filter`)}},1);r.controls.add(a);let o=t(`output`,{initializeComponent:e=>{e.class.add(`fb-basic-count`),e.bindings.method(()=>`${n()} of ${x.length} sales`)}},1);r.controls.add(o);let s=t(`pre`,{initializeComponent:t=>{t.class.add(`fb-basic-value`),t.bindings.method(()=>JSON.stringify(e.filter,null,2))}},1);r.controls.add(s)}}})}var w=864e5,T=new Date(2026,5,30),E={name:`lastDays`,caption:`Is in the last days`,dataTypes:[`date`],customizeText:e=>`${e.value} days`,editor:e=>{let t=new m({label:`Days`,labelMode:`hidden`,size:`sm`,min:1,value:typeof e.value==`number`?e.value:null});return t.onValueChanged(t=>e.setValue(t.value)),t},calculateFilterExpression:(e,t)=>d.where(t.dataField,`between`,[new Date(T.getTime()-e*w),T])},D={name:`round`,caption:`Is a round amount`,dataTypes:[`number`],hasValue:!1,calculateFilterExpression:(e,t)=>d.where(t.dataField,`in`,[100,200,300,400,500,600,700,800,900]),readFilterExpression:e=>d.isCondition(e)&&e.op===`in`&&Array.isArray(e.value)&&e.value.length===9&&e.value[0]===100?{field:e.field,value:void 0}:null};function O(){let e=r({filter:null});return i({initializeComponent:n=>{{let r=t(f,{class:`fb-custom`,label:`Filter with custom operations`,fields:S,customOperations:[E,D],locale:`en`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.filter,t=>{let n=e;n!=null&&typeof n.filter!=`function`&&(n.filter=t)})}},childs:[]});n.controls.add(r);let i=t(`output`,{initializeComponent:t=>{t.class.add(`fb-custom-text`),t.bindings.method(()=>p(e.filter,{fields:S,customOperations:[E,D],locale:`en`})||`No filter`)}},1);n.controls.add(i);let a=t(`pre`,{initializeComponent:t=>{t.class.add(`fb-custom-value`),t.bindings.method(()=>JSON.stringify(e.filter))}},1);n.controls.add(a)}}})}function k(){let e=r({lines:[],next:0}),a=t=>{e.lines.unshift({id:e.next++,text:t}),e.lines.length>6&&e.lines.pop()},o=new f({fields:S,locale:`en`,label:`Built programmatically`});o.element.classList.add(`fb-code`),o.onItemAdding(e=>a(`adding a ${e.item.kind}${e.byUser?` (user)`:``}`)),o.onItemRemoving(e=>{e.group===o.root&&o.root.items.length===1&&(e.cancel=!0,a(`removing the last condition: cancelled`))}),o.onItemChanged(e=>a(`${e.change} → ${JSON.stringify(e.value)}`)),o.onValueChanged(e=>a(`value: ${JSON.stringify(e.value)}`));let s=()=>{let e=o.addCondition(o.root,`paid`);e&&o.setConditionValue(e,!0)},c=()=>{let e=o.addGroup(),t=e?.items[0];e&&t&&t.kind===`condition`&&(o.setField(t,`amount`),o.setOperation(t,`between`),o.setConditionValue(t,[100,400]),o.setGroupOperation(e,`or`))};return i({initializeComponent:r=>{{let i=t(h,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:`Add “Paid”`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),t(n,{text:`Add a range group`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),t(n,{text:`Set a value`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>o.value=d.where(`product`,`startswith`,`Ch`))}},childs:[]}),t(n,{text:`Clear`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>o.clear())}},childs:[]})]});r.controls.add(i);let a=t(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(o!=null)return typeof o==`function`?o():()=>o})},__childExpr:()=>o});r.controls.add(a);let l=t(`ul`,{initializeComponent:n=>{n.class.add(`fb-code-log`);let r=t({initializeComponent:n=>{n.bindings.list(()=>e&&e.lines!==null&&e.lines!==void 0?e.lines:[],e=>t(`li`,{indexkey:()=>e.id,initializeComponent:n=>{let r=t(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,e,`text`)},__childExpr:()=>e.text});n.controls.add(r)}}))}});n.controls.add(r)}},1);r.controls.add(l)}}})}var A=[{dataField:`customer.name`,caption:`Customer.Name`},{dataField:`customer.address.city`},{dataField:`customer.address.country`},{dataField:`total`,dataType:`number`}];function j(){let e=r({max:`1`,notOps:!0,nested:!0});return i({initializeComponent:n=>{{let r=t(h,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[t(g,{label:`maxGroupLevel`,orientation:`horizontal`,items:[{value:`0`,text:`0`},{value:`1`,text:`1`},{value:`2`,text:`2`},{value:`none`,text:`No limit`}],runover:{initializeComponent:t=>{t.bindings.model(()=>e.max,t=>{let n=e;n!=null&&typeof n.max!=`function`&&(n.max=t)})}},childs:[]}),t(_,{label:`Not And, Not Or`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.notOps,t=>{let n=e;n!=null&&typeof n.notOps!=`function`&&(n.notOps=t)})}},childs:[]}),t(_,{label:`allowHierarchicalFields`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.nested,t=>{let n=e;n!=null&&typeof n.nested!=`function`&&(n.nested=t)})}},childs:[]})]});n.controls.add(r);let i=t(f,{class:`fb-limits`,label:`Customers filter`,fields:A,value:d.and(d.where(`customer.address.city`,`=`,`Ankara`),d.where(`total`,`>=`,1e3)),maxGroupLevel:()=>e.max===`none`?null:Number(e.max),groupOperations:()=>e.notOps?[`and`,`or`,`notAnd`,`notOr`]:[`and`,`or`],allowHierarchicalFields:()=>e.nested,runover:{},childs:[]});n.controls.add(i)}}})}function M(){let a=r({lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,e.use(a.lang)};return i({initializeComponent:e=>{{let r=t(n,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});e.controls.add(r);let i=t(f,{class:`fb-i18n`,fields:S,locale:()=>a.lang,value:d.or(d.where(`city`,`contains`,`an`),d.not(d.where(`paid`,`=`,!0))),texts:{filterBuilderEnterValue:`…`},label:()=>a.lang===`en`?`Localized filter`:`Yerelleştirilmiş filtre`,runover:{},childs:[]});e.controls.add(i)}}})}var N=u(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { FilterBuilder, filterText } from '@motifx-community/ui';\r
import { saleFields, sales } from './sales';\r
\r
/** The value is the data layer's filter, bound both ways; here it filters sales in memory. */\r
export default function Basic() {\r
  const s = reactive({\r
    filter: data.and(data.where('city', 'in', ['Ankara', 'İzmir']), data.or(data.where('amount', '>', 500), data.where('paid', '=', false))) as data.FilterExpression | null,\r
  });\r
  const matches = () => sales.filter(data.createRowFilter(s.filter, { fields: { date: 'date' } })).length;\r
  return (\r
    <>\r
      <FilterBuilder class="fb-basic" label="Sales filter" fields={saleFields} locale="en" x-model={() => s.filter} />\r
      <output class="fb-basic-text">{() => filterText(s.filter, { fields: saleFields, locale: 'en' }) || 'No filter'}</output>\r
      <output class="fb-basic-count">{() => \`\${matches()} of \${sales.length} sales\`}</output>\r
      <pre class="fb-basic-value">{() => JSON.stringify(s.filter, null, 2)}</pre>\r
    </>\r
  );\r
}\r
`,"./examples/CustomOperations.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { FilterBuilder, NumberBox, filterText, type FilterBuilderCustomOperation } from '@motifx-community/ui';\r
import { saleFields } from './sales';\r
\r
const DAY = 24 * 60 * 60 * 1000;\r
/** The demo's "today", so the example reads the same every day. */\r
const today = new Date(2026, 5, 30);\r
\r
/** "Is in the last … days" on dates, with a NumberBox of its own; "Is a round amount" without a value. */\r
const lastDays: FilterBuilderCustomOperation = {\r
  name: 'lastDays',\r
  caption: 'Is in the last days',\r
  dataTypes: ['date'],\r
  customizeText: (info) => \`\${info.value} days\`,\r
  editor: (ctx) => {\r
    const box = new NumberBox({ label: 'Days', labelMode: 'hidden', size: 'sm', min: 1, value: typeof ctx.value === 'number' ? ctx.value : null });\r
    box.onValueChanged((e) => ctx.setValue(e.value));\r
    return box;\r
  },\r
  calculateFilterExpression: (days, field) => data.where(field.dataField, 'between', [new Date(today.getTime() - (days as number) * DAY), today]),\r
};\r
\r
const round: FilterBuilderCustomOperation = {\r
  name: 'round',\r
  caption: 'Is a round amount',\r
  dataTypes: ['number'],\r
  hasValue: false,\r
  calculateFilterExpression: (_value, field) => data.where(field.dataField, 'in', [100, 200, 300, 400, 500, 600, 700, 800, 900]),\r
  // Known again from any expression of that shape, also one read back from storage.\r
  readFilterExpression: (e) => (data.isCondition(e) && e.op === 'in' && Array.isArray(e.value) && e.value.length === 9 && e.value[0] === 100 ? { field: e.field, value: undefined } : null),\r
};\r
\r
export default function CustomOperations() {\r
  const s = reactive({ filter: null as data.FilterExpression | null });\r
  return (\r
    <>\r
      <FilterBuilder class="fb-custom" label="Filter with custom operations" fields={saleFields} customOperations={[lastDays, round]} locale="en" x-model={() => s.filter} />\r
      <output class="fb-custom-text">{() => filterText(s.filter, { fields: saleFields, customOperations: [lastDays, round], locale: 'en' }) || 'No filter'}</output>\r
      <pre class="fb-custom-value">{() => JSON.stringify(s.filter)}</pre>\r
    </>\r
  );\r
}\r
`,"./examples/Limits.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { FilterBuilder, RadioGroup, Stack, Switch, type FilterBuilderField } from '@motifx-community/ui';\r
\r
const fields: FilterBuilderField[] = [\r
  { dataField: 'customer.name', caption: 'Customer.Name' },\r
  { dataField: 'customer.address.city' },\r
  { dataField: 'customer.address.country' },\r
  { dataField: 'total', dataType: 'number' },\r
];\r
\r
/** How deep groups go, which group operations there are, and dotted fields as submenus. */\r
export default function Limits() {\r
  const s = reactive({ max: '1', notOps: true, nested: true });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <RadioGroup\r
          label="maxGroupLevel"\r
          orientation="horizontal"\r
          items={[\r
            { value: '0', text: '0' },\r
            { value: '1', text: '1' },\r
            { value: '2', text: '2' },\r
            { value: 'none', text: 'No limit' },\r
          ]}\r
          x-model={() => s.max}\r
        />\r
        <Switch label="Not And, Not Or" x-model={() => s.notOps} />\r
        <Switch label="allowHierarchicalFields" x-model={() => s.nested} />\r
      </Stack>\r
      <FilterBuilder\r
        class="fb-limits"\r
        label="Customers filter"\r
        fields={fields}\r
        value={data.and(data.where('customer.address.city', '=', 'Ankara'), data.where('total', '>=', 1000))}\r
        maxGroupLevel={() => (s.max === 'none' ? null : Number(s.max))}\r
        groupOperations={() => (s.notOps ? ['and', 'or', 'notAnd', 'notOr'] : ['and', 'or'])}\r
        allowHierarchicalFields={() => s.nested}\r
      />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, FilterBuilder, uiLocale } from '@motifx-community/ui';\r
import { saleFields } from './sales';\r
\r
/** The builder's strings come from \`uiLocale\`, and \`texts\` overrides some for one builder. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return (\r
    <>\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <FilterBuilder\r
        class="fb-i18n"\r
        fields={saleFields}\r
        locale={() => s.lang}\r
        value={data.or(data.where('city', 'contains', 'an'), data.not(data.where('paid', '=', true)))}\r
        texts={{ filterBuilderEnterValue: '…' }}\r
        label={() => (s.lang === 'en' ? 'Localized filter' : 'Yerelleştirilmiş filtre')}\r
      />\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, FilterBuilder, Stack } from '@motifx-community/ui';\r
import { saleFields } from './sales';\r
\r
/** Created with \`new\` and controlled programmatically. Every change raises an event first, and a handler can cancel it. */\r
export default function Programmatic() {\r
  const log = reactive({ lines: [] as { id: number; text: string }[], next: 0 });\r
  const write = (text: string) => {\r
    log.lines.unshift({ id: log.next++, text });\r
    if (log.lines.length > 6) log.lines.pop();\r
  };\r
  const builder = new FilterBuilder({ fields: saleFields, locale: 'en', label: 'Built programmatically' });\r
  builder.element.classList.add('fb-code');\r
  builder.onItemAdding((e) => write(\`adding a \${e.item.kind}\${e.byUser ? ' (user)' : ''}\`));\r
  builder.onItemRemoving((e) => {\r
    // The last condition stays.\r
    if (e.group === builder.root && builder.root.items.length === 1) {\r
      e.cancel = true;\r
      write('removing the last condition: cancelled');\r
    }\r
  });\r
  builder.onItemChanged((e) => write(\`\${e.change} → \${JSON.stringify(e.value)}\`));\r
  builder.onValueChanged((e) => write(\`value: \${JSON.stringify(e.value)}\`));\r
\r
  const addPaid = () => {\r
    const c = builder.addCondition(builder.root, 'paid');\r
    if (c) builder.setConditionValue(c, true);\r
  };\r
  const addRange = () => {\r
    const g = builder.addGroup();\r
    const c = g?.items[0];\r
    if (!g || !c || c.kind !== 'condition') return;\r
    builder.setField(c, 'amount');\r
    builder.setOperation(c, 'between');\r
    builder.setConditionValue(c, [100, 400]);\r
    builder.setGroupOperation(g, 'or');\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add “Paid”" variant="outline" onclick={addPaid} />\r
        <Button text="Add a range group" variant="outline" onclick={addRange} />\r
        <Button text="Set a value" variant="outline" onclick={() => (builder.value = data.where('product', 'startswith', 'Ch'))} />\r
        <Button text="Clear" variant="ghost" onclick={() => builder.clear()} />\r
      </Stack>\r
      {builder}\r
      <ul class="fb-code-log">\r
        {log.lines.map((line) => (\r
          <li key={line.id}>{line.text}</li>\r
        ))}\r
      </ul>\r
    </>\r
  );\r
}\r
`,"./examples/sales.ts":`import type { FilterBuilderField } from '@motifx-community/ui';\r
\r
export interface Sale {\r
  id: number;\r
  product: string;\r
  city: string;\r
  amount: number;\r
  date: Date;\r
  paid: boolean;\r
  stateId: number;\r
}\r
\r
export const states = [\r
  { id: 1, name: 'Ordered' },\r
  { id: 2, name: 'Shipped' },\r
  { id: 3, name: 'Delivered' },\r
  { id: 4, name: 'Returned' },\r
];\r
\r
const products = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];\r
const cities = ['Ankara', 'İstanbul', 'İzmir', 'Bursa', 'Antalya'];\r
\r
export const sales: Sale[] = Array.from({ length: 60 }, (_, i) => ({\r
  id: i + 1,\r
  product: products[i % products.length],\r
  city: cities[(i * 7) % cities.length],\r
  amount: 40 + ((i * 37) % 900),\r
  date: new Date(2026, i % 6, 1 + ((i * 5) % 27)),\r
  paid: i % 3 !== 0,\r
  stateId: 1 + (i % states.length),\r
}));\r
\r
export const saleFields: FilterBuilderField[] = [\r
  { dataField: 'product', caption: 'Product' },\r
  { dataField: 'city', caption: 'City', filterOperations: ['contains', 'startswith', '=', '<>', 'anyof', 'noneof', 'isblank', 'isnotblank'] },\r
  { dataField: 'amount', caption: 'Amount', dataType: 'number', format: { style: 'currency', currency: 'EUR' } },\r
  { dataField: 'date', caption: 'Date', dataType: 'date', format: { dateStyle: 'medium' } },\r
  { dataField: 'paid', caption: 'Paid', dataType: 'boolean', trueText: 'Paid', falseText: 'Not paid' },\r
  { dataField: 'stateId', caption: 'State', lookup: { dataSource: states, valueField: 'id', textField: 'name' } },\r
];\r
`})),P=[[`string (default)`,"`contains`, `notcontains`, `startswith`, `endswith`, `=`, `<>`, `isblank`, `isnotblank`",`TextBox`],[`number`,"`=`, `<>`, `<`, `>`, `<=`, `>=`, `between`, `isblank`, `isnotblank`","NumberBox (two for `between`)"],[`date, datetime`,`As number`,"DateBox (two for `between`)"],[`boolean`,"`=`, `<>`, `isblank`, `isnotblank`","DropDown of `trueText` and `falseText`"],[`object`,"`isblank`, `isnotblank`",`—`],["a `lookup` field","`=`, `<>`, `isblank` and `isnotblank`, regardless of type",`DropDown of the lookup items, with search`],["`in`, `notin` (`anyof`, `noneof`)","Set in `filterOperations`",`TagBox with the lookup items or typed values`]],F=[[`value`,"`Bind<data.FilterExpression | null>`","`null`","The filter, in data layer format. `x-model` provides two-way binding. Conditions without a value are left out."],[`fields`,"`Bind<FilterBuilderField[]>`","`[]`",`The fields conditions are built on (see below).`],[`customOperations`,"`Bind<FilterBuilderCustomOperation[]>`","`[]`",`Custom operations (see below).`],[`groupOperations`,"`Bind<('and' | 'or' | 'notAnd' | 'notOr')[]>`",`all four`,`The available group joins. The first is the default for a new group.`],[`maxGroupLevel`,"`Bind<number | null>`","`null`","`0` allows no groups, `1` allows groups in the root only, and so on. `null` means no limit."],[`allowHierarchicalFields`,"`Bind<boolean>`","`false`","Shows fields with a dotted `dataField` as submenus of their parts."],[`label`,"`Bind<string>`","The `filterBuilderLabel` string","The accessible name of the tree. `aria-label` and `aria-labelledby` on the tag also work."],[`texts`,"`Bind<Partial<UiStrings>>`","`{}`","Strings for this builder only, which override `uiLocale.strings`."],[`locale`,"`Bind<string>`",`From the page`,`The locale of numbers and dates.`],[`size`,"`Bind<ControlSize>`","`'sm'`",`The size of the buttons and editors.`],[`addKeys, removeKeys`,"`Bind<string[]>`","`['Insert']`, `['Delete']`",`Keys that add a condition to the focused row's group and remove the focused row.`],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],I=[[`dataField`,"`string`",`The field the condition filters. Use a dotted path for a nested field.`],[`caption`,"`Bind<string>`","The default is the data field in words (`orderDate` → “Order Date”)."],[`dataType`,"`Bind<'string' | 'number' | 'date' | 'datetime' | 'boolean' | 'object'>`","The default is `'string'`. It determines the operations, the editor and how a value is displayed."],[`format`,"`Intl` options or `(value) => string`",`How a value is displayed. Number and date editors also accept the options.`],[`lookup`,"`{ dataSource, valueField?, textField?, allowClearing? }`",`The values come from a list: an array, or a data source from any adapter.`],[`filterOperations`,"`Bind<string[]>`","The available operations in order, with custom operations by name. The default depends on `dataType`."],[`defaultOperation`,"`Bind<string>`","The operation for a new condition. The default is the first of `filterOperations`."],[`editor`,"`(ctx) => component`","A custom editor. `ctx` provides `value`, `setValue`, `close`, `field`, `operation`, `condition` and `builder`."],[`editorOptions`,"`Bind<Record<string, unknown>>`",`Props passed to the kit editor the builder creates.`],[`customizeText`,"`({ value, valueText, field }) => string`","The display text of a value, in the builder and in `filterText`."],[`trueText, falseText`,"`Bind<string>`","The text for a yes/no field. The defaults are the `filterBuilderTrue` and `filterBuilderFalse` strings."]],L=[[`name, caption`,"`string`, `Bind<string>`","The name used in `filterOperations`, and the text in the menu and in `filterText`."],[`dataTypes`,"`FilterBuilderDataType[]`","The data types whose fields offer it automatically, for fields without their own `filterOperations`."],[`hasValue`,"`boolean`","The default is `true`. `false` shows no value."],[`editor, customizeText`,`Same as on a field`,`The value editor and text for this operation.`],[`calculateFilterExpression`,"`(value, field) => data.FilterExpression | null`",`Defines the condition in the value, as any data layer expression, so every adapter can run it.`],[`readFilterExpression`,"`(expression) => { field, value } | null`",`Recognizes an expression as this operation, including one read back from storage. Without it, the builder only recognizes expressions it wrote itself.`]],R=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`root`,`read-only`,"The tree: `{ kind: 'group', operation, items, parent }` containing `{ kind: 'condition', field, operation, value, parent }` items. Change it through the methods."],[`filterText`,`read-only, reactive`,"The filter as a single line: `[City] Equals 'Ankara' And [Amount] Is greater than '100'`."],[`model`,`read-only`,"The `FilterBuilderModel`, which provides field operations, text, and conversion between expressions and the tree."],[`treePart, editingCondition`,`read-only`,'The `role="treegrid"` part, and the condition whose editor is open.']],z=[[`addCondition(group?, dataField?)`,"`FilterBuilderCondition | null`",`Adds at the end of a group (the root by default), on a field (the first by default). The events run.`],[`addGroup(group?)`,"`FilterBuilderGroup | null`","Adds a group with one condition. Returns `null` past `maxGroupLevel`."],[`removeItem(item)`,"`boolean`",`Removes a condition, or a group with its contents.`],[`setField(condition, dataField), setOperation(condition, op), setConditionValue(condition, value)`,"`boolean`",`An operation or value that no longer fits the new field is reset.`],[`setGroupOperation(group, op)`,"`boolean`",``],[`clear()`,"`void`",`Clears the tree.`],[`openEditor(condition), closeEditor(keep?)`,"`boolean`, `void`",`Controls the value editor programmatically.`],[`focusItem(item, part?), focus()`,"`boolean`","Sets focus on a row's button (`'remove'`, `'group'`, `'add'`, `'field'`, `'operation'`, `'value'`), or on the tree's Tab stop."],[`getFilterExpression()`,"`data.FilterExpression | null`",`The value.`],[`refresh()`,"`void`","Your fields and value can be plain or reactive, and the builder reads them as they are. After changing them in place, call `refresh()`. The rows redraw, and a value changed in place is read into the tree."]],B=[[`onValueChanged(e)`,"`{ value, previousValue, byUser, source }`"],[`onItemAdding(e), onItemAdded(e)`,"Occur before and after a condition or group is added: `{ item, group, byUser, source }`. Change `e.item` before it is added, or set `e.cancel = true`."],[`onItemRemoving(e), onItemRemoved(e)`,"`{ item, group, byUser, source }`. Set `e.cancel = true` to keep it."],[`onItemChanging(e), onItemChanged(e)`,"`{ item, change: 'field' | 'operation' | 'value' | 'groupOperation', value, previousValue, byUser, source }`. Change `e.value`, or set `e.cancel = true`."],[`onEditorPreparing(e)`,"Occurs before a value editor is created: `{ field, operation, value, condition, part: 'value' | 'from' | 'to', options, editor, setValue }`. Change `e.options` (the kit editor props), set `e.editor` to a custom component that calls `e.setValue`, or set `e.cancel = true` for no editor."],[`onEditorPrepared(e)`,"`{ field, operation, condition, part, editor }`"]],V=[[`Tab`,`Moves focus into the tree, to the button focused last, and out again. The tree is one Tab stop.`],[`Right / Left`,`Moves to the next or previous button in the row, reversed on right-to-left pages.`],[`Down / Up`,`Moves to the row below or above, on the same button where possible.`],[`Home / End; Ctrl + Home / End`,`Moves to the first or last button of the row, or of the tree.`],[`Enter, Space`,`Presses the button, which opens its menu or the value editor, adds or removes.`],[`Alt + Down`,`Opens the menu of a field, operation, group or add button.`],[`F2`,`Opens the value editor.`],[`Insert`,"Adds a condition to the row's group (`addKeys`)."],[`Delete`,"Removes the row's condition or group (`removeKeys`)."],[`In the editor: Enter, Escape, Tab`,`Accepts the value, discards it, or accepts it and moves on (from “from” to “to” in a range).`]],H=[[`Tree`,'`role="treegrid"`, named by `label`. Each group and condition is a `row` with `aria-level`, `aria-posinset` and `aria-setsize`, and each button is in a `gridcell`.'],[`Buttons`,'Named by their function: “Field: City”, “Operation: Equals”, “Value: Ankara”, “Group operation: And”, “Add” and “Remove condition”. Menu buttons have `aria-haspopup="menu"` and `aria-expanded`, and the choices are `menuitemradio` elements.'],[`Editors`,`Kit fields named “City value”, “Amount, from” and “Amount, to”.`],[`Focus`,"Roving `tabindex`, so one button is in the Tab order. The focus ring appears only during keyboard use."]],U=[[`.mx-filter-builder`,`The root.`],[`.mx-filter-builder__tree`,"The `treegrid`, with `data-size`."],[`.mx-filter-builder__row`,"A group or a condition: `data-kind` (`'group'`, `'condition'`) and `--_level`."],[`.mx-filter-builder__cell`,"A `gridcell`; `data-part` (`'remove'`, `'group'`, `'add'`, `'field'`, `'operation'`, `'value'`)."],[`.mx-filter-builder__remove, __group, __add, __field, __operation, __value`,"The kit buttons. The value button has `data-empty` while it has no value."],[`.mx-filter-builder__editor`,`The open value editor or editors.`]],W=[[`filterbuilder.container, filterbuilder.tree, filterbuilder.row, filterbuilder.cell, filterbuilder.editor`,"Units: the text, the rows (`group`, `hover`) and the space between them, a button's place, and a value editor."],[`filterbuilder.indent`,`The indent of each level.`],[`filterbuilder.line-width, line-color, line-offset, elbow-length, elbow-color`,`The line along each group, and the connector to each row.`],[`filterbuilder.value-width`,`The minimum width of a value editor field.`]];function G(){return i({initializeComponent:e=>{{let n=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(c,{text:`Lets users build a filter visually, using groups joined by And, Or, Not And or Not Or, and conditions made of a field, an operation and a value. Its value is a data layer filter expression, so it works directly with in-memory rows and every adapter. DataGrid opens it from the filter panel, and you can also use it on its own for reports or saved searches.`,runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(n);let r=t(a,{anchor:`import`,title:`Import`,runover:{},childs:[t(s,{code:`
import { FilterBuilder, filterText } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(r);let i=t(a,{anchor:`value`,title:`The value`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"`value` is a `data.FilterExpression` (`data.where`, `data.and`, `data.or`, `data.not`), and `x-model` provides two-way binding. A condition without a value stays in the tree but is left out of the expression. Each value is edited in place with the kit editor for the field's type, and `filterText` renders any filter as a single line using the field captions, formats and lookup text.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:N(`Basic.tsx`,`sales.ts`),stack:!0,runover:{},childs:[t(C,{runover:{},childs:[]})]})]});e.controls.add(i);let u=t(a,{anchor:`code`,title:`Programmatic use, and the events`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"Every user action is also a method (`addCondition`, `addGroup`, `removeItem`, `setField`, `setOperation`, `setConditionValue`, `setGroupOperation`, `clear`), and every change raises an event first. `onItemAdding`, `onItemRemoving` and `onItemChanging` can modify or cancel it, followed by the `…ed` events and `onValueChanged`. In this example, the last condition at the root cannot be removed.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:N(`Programmatic.tsx`,`sales.ts`),stack:!0,runover:{},childs:[t(k,{runover:{},childs:[]})]})]});e.controls.add(u);let d=t(a,{anchor:`operations`,title:`Fields and operations`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"A field's `dataType` determines the available operations, where the first is the default for a new condition, and its editor. `filterOperations` sets a custom list for a field. Operation names come from the data layer: “Is any of” is `in` and “Is none of” is `notin` (`anyof` and `noneof` are read as these).",runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Field`,`Operations`,`Editor`],rows:P,runover:{},childs:[]})]});e.controls.add(d);let f=t(a,{anchor:`custom`,title:`Custom operations`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"A custom operation has a name, a caption, the data types that offer it, its own editor and text, and `calculateFilterExpression`, which defines the condition in the value. The value remains an expression that every adapter can run. The builder recognizes its own conditions while it holds that value, and recognizes any expression when `readFilterExpression` is set.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:N(`CustomOperations.tsx`,`sales.ts`),stack:!0,runover:{},childs:[t(O,{runover:{},childs:[]})]})]});e.controls.add(f);let p=t(a,{anchor:`groups`,title:`Groups, limits and nested fields`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"`maxGroupLevel` limits nesting depth, and at the limit the add button adds a condition immediately. `groupOperations` sets the available joins, and `allowHierarchicalFields` turns dotted fields (`customer.address.city`) into submenus.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:N(`Limits.tsx`),stack:!0,runover:{},childs:[t(j,{runover:{},childs:[]})]})]});e.controls.add(p);let m=t(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[t(l,{head:[`Key`,`Description`],rows:V,runover:{},childs:[]})]});e.controls.add(m);let h=t(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[t(l,{head:[`Topic`,`Details`],rows:H,runover:{},childs:[]})]});e.controls.add(h);let g=t(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"All strings come from `uiLocale.strings` (`filterBuilder…` and `filterOp…`: group and operation names, “Add Condition”, “<enter a value>” and button names). `texts` overrides some for one builder, and `locale` formats its numbers and dates.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:N(`Localization.tsx`,`sales.ts`),stack:!0,runover:{},childs:[t(M,{runover:{},childs:[]})]})]});e.controls.add(g);let _=t(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[t(l,{head:[`Hook`,`Description`],rows:U,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Token`,`Description`],rows:W,runover:{},childs:[]})]});e.controls.add(_);let v=t(a,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:F,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`FilterBuilderField`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Field`,`Type`,`Description`],rows:I,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`FilterBuilderCustomOperation`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Field`,`Type`,`Description`],rows:L,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Properties`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Property`,`Access`,`Description`],rows:R,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Methods`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Method`,`Returns`,`Description`],rows:z,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Events`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Event`,`When`],rows:B,runover:{},childs:[]})]});e.controls.add(v)}}})}export{G as default};