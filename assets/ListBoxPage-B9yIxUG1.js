import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./ListBox-BNpwXok8.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./dist-BVi24gaN.js";import{t as m}from"./Switch-D8T4-Lyk.js";import{t as h}from"./ValidationGroup-CDflMFXv.js";var g=[{code:`TR`,name:`Türkiye`,region:`Europe`,flag:`🇹🇷`},{code:`DE`,name:`Germany`,region:`Europe`,flag:`🇩🇪`},{code:`FR`,name:`France`,region:`Europe`,flag:`🇫🇷`},{code:`NO`,name:`Norway`,region:`Europe`,flag:`🇳🇴`,member:!1},{code:`JP`,name:`Japan`,region:`Asia`,flag:`🇯🇵`},{code:`KR`,name:`Korea`,region:`Asia`,flag:`🇰🇷`},{code:`BR`,name:`Brazil`,region:`Americas`,flag:`🇧🇷`},{code:`CA`,name:`Canada`,region:`Americas`,flag:`🇨🇦`}];function _(){let r=t({country:`JP`});return n({initializeComponent:t=>{{let n=e(d,{label:`Country`,items:g,textField:`name`,valueField:`code`,groupField:`region`,enabledField:e=>e.member!==!1,itemTemplate:(e,t)=>{t.setText(`${e.flag}  ${e.name}`)},height:8,runover:{initializeComponent:e=>{e.bindings.model(()=>r.country,e=>{let t=r;t!=null&&typeof t.country!=`function`&&(t.country=e)})}},childs:[]});t.controls.add(n);let i=e(`output`,{initializeComponent:e=>{e.class.add(`lb-country`),e.bindings.method(()=>`code: ${r.country??`—`}`)}},1);t.controls.add(i)}}})}var v=[`Ankara`,`Antalya`,`Bursa`,`İstanbul`,`İzmir`,`Konya`,`Trabzon`];function y(){let i=t({city:`İzmir`,result:``}),a=0,o=null,s=()=>{let e=new d({label:`Size ${++a}`,items:[`S`,`M`,`L`,`XL`],height:4});e.onValueChanged(t=>i.result=`${e.label}: ${t.value}`),o?.controls.add(e),e.focus()};return n({initializeComponent:t=>{{let n=e(d,{label:`&City`,items:v,runover:{initializeComponent:e=>{e.bindings.model(()=>i.city,e=>{let t=i;t!=null&&typeof t.city!=`function`&&(t.city=e)})}},childs:[]});t.controls.add(n);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(`output`,{initializeComponent:e=>{e.class.add(`lb-city`),e.bindings.method(()=>`city: ${i.city??`—`}`)}},1),e(r,{text:`Add a list programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`lb-made`),e.bindings.method(()=>i.result)}},1)]});t.controls.add(a);let c=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>o=e,runover:{},childs:[]});t.controls.add(c)}}})}function b(){let a=t({lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,i.use(a.lang)};return n({initializeComponent:t=>{{let n=e(r,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(n);let i=e(d,{label:`Fruit`,items:[`Apple`,`Cherry`,`Pear`],selectionMode:`multiple`,selectAll:!0,searchEnabled:!0,runover:{},childs:[]});t.controls.add(i);let s=e(d,{label:`Empty`,items:[],height:3,runover:{},childs:[]});t.controls.add(s)}}})}var x=Array.from({length:5e3},(e,t)=>({id:t+1,name:`Order #${String(t+1).padStart(5,`0`)}`}));function S(){let r=t({orders:[42,4321]}),i=new p.DataSource({adapter:new p.ArrayAdapter({data:x,key:`id`}),loadMode:`blocks`,pageSize:50,searchFields:[`name`]});return n({initializeComponent:t=>{{let n=e(d,{label:`Orders`,dataSource:i,textField:`name`,valueField:`id`,selectionMode:`multiple`,selectAll:!0,searchEnabled:!0,height:10,runover:{initializeComponent:e=>{e.bindings.model(()=>r.orders,e=>{let t=r;t!=null&&typeof t.orders!=`function`&&(t.orders=e)})}},childs:[]});t.controls.add(n);let a=e(`output`,{initializeComponent:e=>{e.class.add(`lb-orders`),e.bindings.method(()=>`${r.orders.length} chosen${r.orders.length&&r.orders.length<6?`: ${r.orders.join(`, `)}`:``}`)}},1);t.controls.add(a)}}})}function C(){let r=t({picked:[`Bursa`,`Konya`],multiple:!0,checkBoxes:!0,selectAll:!0,follows:!0,search:!1});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(m,{label:`Multiple`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.multiple,e=>{let t=r;t!=null&&typeof t.multiple!=`function`&&(t.multiple=e)})}},childs:[]}),e(m,{label:`Check boxes`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.checkBoxes,e=>{let t=r;t!=null&&typeof t.checkBoxes!=`function`&&(t.checkBoxes=e)})}},childs:[]}),e(m,{label:`Select all`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.selectAll,e=>{let t=r;t!=null&&typeof t.selectAll!=`function`&&(t.selectAll=e)})}},childs:[]}),e(m,{label:`Selection follows focus`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.follows,e=>{let t=r;t!=null&&typeof t.follows!=`function`&&(t.follows=e)})}},childs:[]}),e(m,{label:`Search`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.search,e=>{let t=r;t!=null&&typeof t.search!=`function`&&(t.search=e)})}},childs:[]})]});t.controls.add(n);let i=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(d,{label:`Cities`,items:v,selectionMode:()=>r.multiple?`multiple`:`single`,showCheckBoxes:()=>r.checkBoxes,selectAll:()=>r.selectAll,selectionFollowsFocus:()=>r.follows,searchEnabled:()=>r.search,value:()=>r.multiple?r.picked:r.picked[0]??null,onValueChanged:e=>r.picked=Array.isArray(e.value)?e.value:e.value===null?[]:[e.value],runover:{},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`lb-picked`),e.bindings.method(()=>`value: ${JSON.stringify(r.multiple?r.picked:r.picked[0]??null)}`)}},1)]});t.controls.add(i)}}})}function w(){let i=t({sizes:[],result:``}),a=new h,o=async()=>{let e=await a.validate();i.result=e.valid?`Fine.`:`Pick a size.`};return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Sizes`,items:[`S`,`M`,`L`,`XL`],selectionMode:`multiple`,required:!0,helpText:`Pick one or more.`,validationGroup:a,runover:{initializeComponent:e=>{e.bindings.model(()=>i.sizes,e=>{let t=i;t!=null&&typeof t.sizes!=`function`&&(t.sizes=e)})}},childs:[]}),e(r,{text:`Check`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`lb-check`),e.bindings.method(()=>i.result)}},1)]});t.controls.add(n);let s=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Read-only`,items:v,value:`Bursa`,readOnly:!0,height:4,runover:{},childs:[]}),e(d,{label:`Disabled`,items:v,value:`Bursa`,enabled:!1,height:4,runover:{},childs:[]})]});t.controls.add(s)}}})}var T=u(Object.assign({"./examples/Countries.tsx":`import { reactive, type ComponentBase } from '@motifx/core';\r
import { ListBox } from '@motifx-community/ui';\r
\r
interface Country {\r
  code: string;\r
  name: string;\r
  region: string;\r
  flag: string;\r
  member?: boolean;\r
}\r
\r
const countries: Country[] = [\r
  { code: 'TR', name: 'Türkiye', region: 'Europe', flag: '🇹🇷' },\r
  { code: 'DE', name: 'Germany', region: 'Europe', flag: '🇩🇪' },\r
  { code: 'FR', name: 'France', region: 'Europe', flag: '🇫🇷' },\r
  { code: 'NO', name: 'Norway', region: 'Europe', flag: '🇳🇴', member: false },\r
  { code: 'JP', name: 'Japan', region: 'Asia', flag: '🇯🇵' },\r
  { code: 'KR', name: 'Korea', region: 'Asia', flag: '🇰🇷' },\r
  { code: 'BR', name: 'Brazil', region: 'Americas', flag: '🇧🇷' },\r
  { code: 'CA', name: 'Canada', region: 'Americas', flag: '🇨🇦' },\r
];\r
\r
/** Objects read through textField and valueField, under group headers, one that cannot be chosen, drawn with a template. */\r
export default function Countries() {\r
  const form = reactive({ country: 'JP' as string | null });\r
  return (\r
    <>\r
      <ListBox\r
        label="Country"\r
        items={countries}\r
        textField="name"\r
        valueField="code"\r
        groupField="region"\r
        enabledField={(c: Country) => c.member !== false}\r
        itemTemplate={(c: Country, host: ComponentBase) => {\r
          host.setText(\`\${c.flag}  \${c.name}\`);\r
        }}\r
        height={8}\r
        x-model={() => form.country}\r
      />\r
      <output class="lb-country">{() => \`code: \${form.country ?? '—'}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ListBox, uiLocale } from '@motifx-community/ui';\r
\r
/** Switches the texts of every list on the page: “Select all”, the search box, “No items”. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return (\r
    <>\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <ListBox label="Fruit" items={['Apple', 'Cherry', 'Pear']} selectionMode="multiple" selectAll searchEnabled />\r
      <ListBox label="Empty" items={[]} height={3} />\r
    </>\r
  );\r
}\r
`,"./examples/Orders.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { ListBox } from '@motifx-community/ui';\r
\r
interface Order {\r
  id: number;\r
  name: string;\r
}\r
\r
const rows: Order[] = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: \`Order #\${String(i + 1).padStart(5, '0')}\` }));\r
\r
/** 5,000 orders from a data source, loaded in blocks while the list scrolls and searched where they live. */\r
export default function Orders() {\r
  const form = reactive({ orders: [42, 4321] as number[] });\r
  const orders = new data.DataSource<Order, number>({\r
    adapter: new data.ArrayAdapter({ data: rows, key: 'id' }),\r
    loadMode: 'blocks',\r
    pageSize: 50,\r
    searchFields: ['name'],\r
  });\r
\r
  return (\r
    <>\r
      <ListBox\r
        label="Orders"\r
        dataSource={orders}\r
        textField="name"\r
        valueField="id"\r
        selectionMode="multiple"\r
        selectAll\r
        searchEnabled\r
        height={10}\r
        x-model={() => form.orders}\r
      />\r
      <output class="lb-orders">{() => \`\${form.orders.length} chosen\${form.orders.length && form.orders.length < 6 ? \`: \${form.orders.join(', ')}\` : ''}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ListBox, Stack } from '@motifx-community/ui';\r
import { cities } from './cities';\r
\r
/** A list bound with x-model, and lists created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const form = reactive({ city: 'İzmir' as string | null, result: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const list = new ListBox<string, string>({ label: \`Size \${++added}\`, items: ['S', 'M', 'L', 'XL'], height: 4 });\r
    list.onValueChanged((e) => (form.result = \`\${list.label}: \${e.value}\`));\r
    host?.controls.add(list);\r
    list.focus();\r
  };\r
\r
  return (\r
    <>\r
      <ListBox label="&City" items={cities} x-model={() => form.city} />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <output class="lb-city">{() => \`city: \${form.city ?? '—'}\`}</output>\r
        <Button text="Add a list programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="lb-made">{() => form.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/SeveralItems.tsx":`import { reactive } from '@motifx/core';\r
import { ListBox, Stack, Switch } from '@motifx-community/ui';\r
import { cities } from './cities';\r
\r
/** One list switched between one value and several, with check boxes, “Select all”, and a search box. */\r
export default function SeveralItems() {\r
  const s = reactive({ picked: ['Bursa', 'Konya'] as string[], multiple: true, checkBoxes: true, selectAll: true, follows: true, search: false });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Switch label="Multiple" x-model={() => s.multiple} />\r
        <Switch label="Check boxes" x-model={() => s.checkBoxes} />\r
        <Switch label="Select all" x-model={() => s.selectAll} />\r
        <Switch label="Selection follows focus" x-model={() => s.follows} />\r
        <Switch label="Search" x-model={() => s.search} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ListBox\r
          label="Cities"\r
          items={cities}\r
          selectionMode={() => (s.multiple ? 'multiple' : 'single')}\r
          showCheckBoxes={() => s.checkBoxes}\r
          selectAll={() => s.selectAll}\r
          selectionFollowsFocus={() => s.follows}\r
          searchEnabled={() => s.search}\r
          value={() => (s.multiple ? s.picked : (s.picked[0] ?? null))}\r
          onValueChanged={(e) => (s.picked = Array.isArray(e.value) ? (e.value as string[]) : e.value === null ? [] : [e.value as string])}\r
        />\r
        <output class="lb-picked">{() => \`value: \${JSON.stringify(s.multiple ? s.picked : (s.picked[0] ?? null))}\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Validation.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ListBox, Stack, ValidationGroup } from '@motifx-community/ui';\r
import { cities } from './cities';\r
\r
/** A required list checked in a group, and the read-only and disabled states. */\r
export default function Validation() {\r
  const s = reactive({ sizes: [] as string[], result: '' });\r
  const group = new ValidationGroup();\r
\r
  const check = async () => {\r
    const result = await group.validate();\r
    s.result = result.valid ? 'Fine.' : 'Pick a size.';\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <ListBox\r
          label="Sizes"\r
          items={['S', 'M', 'L', 'XL']}\r
          selectionMode="multiple"\r
          required\r
          helpText="Pick one or more."\r
          validationGroup={group}\r
          x-model={() => s.sizes}\r
        />\r
        <Button text="Check" variant="outline" onclick={check} />\r
        <output class="lb-check">{() => s.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <ListBox label="Read-only" items={cities} value="Bursa" readOnly height={4} />\r
        <ListBox label="Disabled" items={cities} value="Bursa" enabled={false} height={4} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/cities.ts":`/** The cities the lists of the examples show. */\r
export const cities = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];\r
`})),E=[[`value`,"`Bind<V | V[] | null>`","`null` / `[]`","The selected value (single) or values (multiple). `x-model` binds it, and a change writes a new array."],[`items / dataSource`,"`Bind<readonly T[]>` / `Bind<DataSource | null>`",`—`,"An in-memory array, searched on the client, or a `@motifx-community/data` data source, searched on the server. A data source takes precedence."],[`textField, valueField`,"`Bind<ItemField<T>>`","`'text'`, `'value'`","A property name or a function `(item) => …`. Plain values serve as their own text and value."],[`normalizeKey`,"`Bind<NormalizeKey>`",`—`,`Same as DropDown.`],[`iconField, groupField, enabledField`,"`Bind<ItemField<T>>`",`—`,`An icon for each item, headers between groups (in-memory items), and items that cannot be selected.`],[`selectionMode`,"`Bind<'single' | 'multiple'>`","`'single'`",`A single value, or an array of values.`],[`showCheckBoxes`,"`Bind<boolean>`","`true`","In multiple selection, shows check boxes in front of the items. `false` draws a check mark instead, and a plain click selects only that item."],[`selectAll`,"`Bind<boolean>`","`false`",`In multiple selection, adds a "Select all" row that can be checked, empty or indeterminate.`],[`selectionFollowsFocus`,"`Bind<boolean>`","`true`",`In single selection, the arrow keys select as they move. When off, they only move, and Space or Enter selects.`],[`searchEnabled`,"`Bind<boolean>`","`false`",`Adds a search box above the list.`],[`searchMode`,"`Bind<'contains' | 'startswith'>`","`'contains'`",`How the search matches in-memory items.`],[`searchDelay`,"`Bind<number>`","`0` / `250`",`The delay, in milliseconds, between the last keystroke and the search (in memory / with a data source).`],[`height`,"`Bind<number | string | null>`",`—`,'The height, in rows (`8`) or a CSS length (`"12rem"`). Without it, the list is as tall as its items, up to the `max-height` of the list (`list.container`).'],[`itemTemplate`,"`Bind<(item, host: ComponentBase) => cleanup | void>`",`—`,"Customizes how an item is drawn. What it adds to `host` goes with `host`; a cleanup it returns runs as `host` goes."],[`noItemsText`,"`Bind<string>`",`—`,"The text for an empty list, which replaces the `uiLocale` “No items” string."],[`label, labelMode, helpText, hint, readOnly, required, size, variant, stretch, rules, error, validateOn, validationGroup`,`see TextBox`,``,`Field props shared by all editors.`]],D=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`selectedItems, selectedItem`,`read-only, reactive`,`The known items for the selected values. With a data source, the others are requested by key and added.`],[`listItems`,`read-only`,"The `DataItems` shown in the list, which are the results of the last search."],[`searchBox`,`read-only`,"The search `TextBox` while `searchEnabled` is on."],[`isValid, validationMessage`,`read-only, reactive`,`See TextBox.`]],O=[[`selectAllItems()`,"`Promise<void>`",`In multiple selection, selects every item the list shows (with a data source, after their values load).`],[`clear()`,"`void`",`Clears the selection.`],[`scrollToItem(item)`,"`void`",`Scrolls an item into view and highlights it.`],[`refresh()`,"`void`","Your items can be plain or reactive, and the list reads them as they are. After changing them in place, call `refresh()`. It re-reads the items, their text and values, and the selection."],[`validate(), resetValidation(), focus()`,``,`See TextBox.`]],k=[[`onValueChanged(e)`,"`{ value, previousValue, byUser, source, event? }`"],[`onValidated(e)`,`See TextBox.`]],A=[[`Tab`,`The list is one Tab stop. The search box, when enabled, is another.`],[`Down, Up, Home, End, Page Down, Page Up`,`Moves the highlight and skips items that cannot be selected. In single selection, the item is also selected.`],[`A letter`,`Moves to the next item that starts with that letter. Letters typed quickly are combined into one search.`],[`Space, Enter`,`In single selection, selects the highlighted item. In multiple selection, selects or deselects it.`],[`Shift + Down / Up`,`In multiple selection, moves and selects or deselects the next item.`],[`Shift + Space`,`In multiple selection, selects every item from the last selected item to the highlighted one.`],[`Control + Shift + Home / End`,`In multiple selection, selects every item from the highlighted one to the first or last item.`],[`Control + A`,`In multiple selection, selects every item, or clears the selection if all are selected.`],[`Down in the search box`,`Moves focus to the list.`],[`Control + click, Shift + click`,`In multiple selection, adds or removes one item, or selects the items in between.`]],j=[[`Pattern`,'The APG listbox. The list has `role="listbox"` and holds focus itself, and `aria-activedescendant` identifies the highlighted option.'],[`Options`,'`role="option"` with `aria-selected`, and `aria-disabled` on disabled items. Multi-select lists have `aria-multiselectable`.'],[`Name`,"The label names the list (`aria-labelledby`), help and error text describe it, and `aria-invalid` and `aria-required` report its state."],[`Groups`,'Each group has `role="group"` and is labeled by its header.'],[`Long lists`,"Only visible rows are rendered. Each option reports its position with `aria-posinset` and `aria-setsize`, and loading rows have `aria-busy`."],[`Focus`,`The highlight appears while the list is in use, and it also gets the focus ring during keyboard use.`]],M=[[`.mx-list-box`,"Added to the field. `data-selection-mode` and `data-check-boxes`, plus the TextBox field attributes."],[`.mx-list-box__search`,`The search box.`],[`.mx-list, .mx-list__item, .mx-list__header, .mx-list__check`,"The shared list, its options (`data-active`, `data-selected`), group headers and check boxes."],[`.mx-list__item[data-select-all]`,'The "Select all" row, with `data-mixed` when only some items are selected.']],N=[[`listbox.container, listbox.box`,`Units: the spacing around the list box, and around and between its search box and list.`],[`listbox.check`,"Unit: the check box of a row in a multi-select list (`checked`, `disabled`, `checked-disabled`)."],[`listbox.keys, listbox.idle`,"Units: the ring around the row with keyboard focus (`selected`), and that row while the list is not in use."],[`listbox.field, listbox.search, listbox.list`,`Places: the field, search box and list inside a list box, which are the list and field units as they appear here.`],[`list.*`,`The rows, as in DropDown: height, padding, highlight, selected item, headers and "Select all".`]];function P(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`A list displayed directly on the page. Users select one or more items with the keyboard or pointer. Items can come from memory or a data source, can be searched and grouped, and long lists render only the visible rows.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { ListBox } from '@motifx-community/ui';
import { data } from '@motifx-community/data';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`items` can be plain values, and `x-model` binds the selected value. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Programmatic.tsx`,`cities.ts`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`multiple`,title:`Multiple selection`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"When `selectionMode` is `'multiple'`, the value is an array and every change writes a new one. Each option below is a prop you can bind.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`SeveralItems.tsx`,`cities.ts`),stack:!0,runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`objects`,title:`Objects, groups, templates`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Custom objects are read through `textField` and `valueField`. `groupField` places items under headers, `enabledField` disables specific items, and `itemTemplate` customizes how an item is drawn. A template draws into a `host` of its own, which goes when the item is drawn again (another template, the items given again) or the list goes, with everything the template added to it. The cleanup a template can return is for what lives outside the host, such as a subscription or a timer: it runs as the host goes, once what the host held is gone.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Countries.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`data`,title:`From a data source`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"With `dataSource`, the list reads a `DataSource` from the data layer, and the search runs there (using its `searchFields`). In `'blocks'` mode, only the visible rows load as the list scrolls. Selected values on unloaded rows stay selected, and “Select all” loads the values of every matching row. This example has 5,000 orders.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Orders.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`validation`,title:`Validation and states`,runover:{},childs:[e(o,{files:T(`Validation.tsx`,`cities.ts`),runover:{},childs:[e(w,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:A,runover:{},childs:[]})]});t.controls.add(m);let h=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:j,runover:{},childs:[]})]});t.controls.add(h);let g=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"“Select all”, the search box, “No items” and “Loading…” come from `uiLocale.strings` (`selectAll`, `search`, `noItems`, `loading`).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Localization.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(g);let v=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:M,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:N,runover:{},childs:[]})]});t.controls.add(v);let x=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:E,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A prop that accepts a function as its value (`textField`, a template) uses the function as is when it has parameters. A function without parameters is treated as a getter, as with every other prop.",runover:{},childs:[]});t.controls.add(n)}},1),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:O,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:k,runover:{},childs:[]})]});t.controls.add(x)}}})}export{P as default};