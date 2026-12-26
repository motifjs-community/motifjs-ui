import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./slow-adapter-file-BJ0xGM0X.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./ComboBox-DAuKl3qP.js";import{t as f}from"./Stack-DFIlUcWi.js";import{t as p}from"./dist-BBEzJdOu.js";import{t as m}from"./slow-adapter-BZipMzno.js";var h=class extends d{constructor(e){super(e),this.class.add(`mx-autocomplete`);let t=this.props??{};t.acceptCustomValue===void 0&&(this.acceptCustomValue=!0),t.showDropDownButton===void 0&&(this.showDropDownButton=!1)}emptyValue(){return``}itemValue(e){return this.itemText(e)}customValue(e){return e}textOfValue(e){return e??``}},g=[`Adana`,`Ankara`,`Antalya`,`Bursa`,`Diyarbakır`,`Erzurum`,`Eskişehir`,`Gaziantep`,`İstanbul`,`İzmir`,`Kayseri`,`Konya`,`Mersin`,`Samsun`,`Trabzon`];function _(){let t=n({tag:``,query:``});return e({initializeComponent:e=>{{let n=r(d,{label:`Tag`,items:[`bug`,`feature`,`docs`],acceptCustomValue:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>t.tag,e=>{let n=t;n!=null&&typeof n.tag!=`function`&&(n.tag=e)})}},childs:[]});e.controls.add(n);let i=r(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[r(h,{label:`Search`,items:g,runover:{initializeComponent:e=>{e.bindings.model(()=>t.query,e=>{let n=t;n!=null&&typeof n.query!=`function`&&(n.query=e)})}},childs:[]}),r(`output`,{initializeComponent:e=>{e.class.add(`cb-query`),e.bindings.method(()=>`query: "${t.query}"`)}},1)]});e.controls.add(i)}}})}function v(){let e=n({city:`İzmir`,result:``}),i=0,a=null,o=()=>{let t=new d({label:`Town ${++i}`,items:g,minSearchLength:2});t.onValueChanged(n=>e.result=`${t.label}: ${n.value??`—`}`),a?.controls.add(t),t.focus()};return r(f,{runover:{},childs:[r(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[r(d,{label:`&City`,items:g,clearButton:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.city,t=>{let n=e;n!=null&&typeof n.city!=`function`&&(n.city=t)})}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`cb-city`),t.bindings.method(()=>`city: ${e.city??`—`}`)}},1)]}),r(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(t,{text:`Add a combo box programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`cb-made`),t.bindings.method(()=>e.result)}},1)]}),r(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>a=e,runover:{},childs:[]})]})}var y=[`Beverages`,`Condiments`,`Dairy`,`Grains`,`Produce`,`Seafood`],b=Array.from({length:1e4},(e,t)=>({id:t+1,name:`${y[t%6]} item ${t+1}`,category:y[t%6]}));function x(){let t=n({product:2500}),i=new p.DataSource({adapter:new m({data:b,key:`id`},300),loadMode:`blocks`,pageSize:50,searchFields:[`name`]});return e({initializeComponent:e=>{{let n=r(d,{label:`Product`,dataSource:i,textField:`name`,valueField:`id`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>t.product,e=>{let n=t;n!=null&&typeof n.product!=`function`&&(n.product=e)})}},childs:[]});e.controls.add(n);let a=r(`output`,{initializeComponent:e=>{e.class.add(`cb-product`),e.bindings.method(()=>`product: ${t.product??`—`}`)}},1);e.controls.add(a)}}})}var S=u(Object.assign({"./examples/CustomValues.tsx":`import { reactive } from '@motifx/core';\r
import { Autocomplete, ComboBox, Stack } from '@motifx-community/ui';\r
import { cities } from './cities';\r
\r
/** A combo box that takes text matching no item, and an Autocomplete whose value is the text itself. */\r
export default function CustomValues() {\r
  const form = reactive({ tag: '', query: '' });\r
  return (\r
    <>\r
      <ComboBox label="Tag" items={['bug', 'feature', 'docs']} acceptCustomValue x-model={() => form.tag} />\r
      <Stack orientation="horizontal" wrap align="control">\r
        <Autocomplete label="Search" items={cities} x-model={() => form.query} />\r
        <output class="cb-query">{() => \`query: "\${form.query}"\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Products.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { ComboBox } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
\r
interface Product {\r
  id: number;\r
  name: string;\r
  category: string;\r
}\r
\r
const categories = ['Beverages', 'Condiments', 'Dairy', 'Grains', 'Produce', 'Seafood'];\r
const rows: Product[] = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: \`\${categories[i % 6]} item \${i + 1}\`, category: categories[i % 6] }));\r
\r
/** 10,000 products on a server that responds after 300 ms. The search goes to the data source, and the value's text is looked up by key. */\r
export default function Products() {\r
  const line = reactive({ product: 2500 as number | null });\r
  const products = new data.DataSource<Product, number>({\r
    adapter: new SlowAdapter<Product, number>({ data: rows, key: 'id' }, 300),\r
    loadMode: 'blocks',\r
    pageSize: 50,\r
    searchFields: ['name'],\r
  });\r
\r
  return (\r
    <>\r
      <ComboBox label="Product" dataSource={products} textField="name" valueField="id" x-model={() => line.product} stretch />\r
      <output class="cb-product">{() => \`product: \${line.product ?? '—'}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ComboBox, Stack } from '@motifx-community/ui';\r
import { cities } from './cities';\r
\r
/** A combo box bound with x-model, and combo boxes created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const form = reactive({ city: 'İzmir' as string | null, result: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const town = new ComboBox<string, string>({ label: \`Town \${++added}\`, items: cities, minSearchLength: 2 });\r
    town.onValueChanged((e) => (form.result = \`\${town.label}: \${e.value ?? '—'}\`));\r
    host?.controls.add(town);\r
    town.focus();\r
  };\r
\r
  return (\r
    <Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <ComboBox label="&City" items={cities} x-model={() => form.city} clearButton />\r
        <output class="cb-city">{() => \`city: \${form.city ?? '—'}\`}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a combo box programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="cb-made">{() => form.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/cities.ts":`/** The cities the combo boxes of the examples suggest. */\r
export const cities = ['Adana', 'Ankara', 'Antalya', 'Bursa', 'Diyarbakır', 'Erzurum', 'Eskişehir', 'Gaziantep', 'İstanbul', 'İzmir', 'Kayseri', 'Konya', 'Mersin', 'Samsun', 'Trabzon'];\r
`})),C=[[`value`,"`Bind<V | null>`","`null`","The value of the selected item. `x-model` binds it."],[`items / dataSource`,"`Bind<readonly T[]>` / `Bind<DataSource | null>`",`—`,"An in-memory array, searched on the client, or a `@motifx-community/data` data source, searched on the server."],[`textField, valueField, iconField, groupField, enabledField`,"`Bind<ItemField<T>>`",`—`,`Same as DropDown. Groups apply to in-memory items.`],[`normalizeKey`,"`Bind<NormalizeKey>`",`—`,`Same as DropDown.`],[`searchMode`,"`Bind<'contains' | 'startswith'>`","`'contains'`",`How in-memory items are matched.`],[`minSearchLength`,"`Bind<number>`","`0`",`The number of characters to type before the list opens.`],[`searchDelay`,"`Bind<number>`","`0` / `250`",`The delay, in milliseconds, between the last keystroke and the search (in memory / with a data source).`],[`acceptCustomValue`,"`Bind<boolean>`","`false`",`Text that matches no item becomes the value. Otherwise, the field reverts to the selected item.`],[`autoHighlight`,"`Bind<boolean>`","`true`",`Highlights the first match, so Enter accepts it.`],[`showDropDownButton, clearButton`,"`Bind<boolean>`","`true`, `false`",`The arrow that opens all items, and the button that clears the value.`],[`itemTemplate, matchWidth, placeholder`,``,``,`Same as DropDown.`]],w=[[`Typing`,`Searches and opens the list, highlighting the first match.`],[`Down / Up, Alt + Down`,`Opens the list with all items, or moves the highlight within it.`],[`Enter`,"Accepts the highlighted item, or the text (see `acceptCustomValue`), and closes the list."],[`Tab, leaving`,`If an item's text matches the input, it is selected. Otherwise, the custom value is used or the selected item is restored.`],[`Escape`,"Closes the list. When closed, it reverts the typing, and then clears the value with `clearButton`."]];function T(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:"A text input with a list that filters as the user types. Items can come from memory or from a data layer source that is searched on the server. `Autocomplete` is the free-text variant, where the value is the text itself.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { ComboBox, Autocomplete } from '@motifx-community/ui';
import { data } from '@motifx-community/data';
`,runover:{},childs:[]})]});e.controls.add(n);let u=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(a,{files:S(`Programmatic.tsx`,`cities.ts`),runover:{},childs:[r(v,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`data`,title:`From a data source`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"With `dataSource`, the search goes to the data source (using its `searchFields`) after `searchDelay`. In `'blocks'` mode, only the visible rows load, and a value that is not on a loaded page is looked up by key so the field can show its text immediately. This example has 10,000 products and responds after 300 ms.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:[...S(`Products.tsx`),l],runover:{},childs:[r(x,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`custom`,title:`Custom values and Autocomplete`,runover:{},childs:[r(a,{files:S(`CustomValues.tsx`,`cities.ts`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(f);let p=r(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[r(c,{head:[`Key`,`Description`],rows:w,runover:{},childs:[]})]});e.controls.add(p);let m=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:[[`Pattern`,'The APG combobox with list autocomplete. The input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`.'],[`Highlight`,"`aria-activedescendant` identifies the highlighted option while focus stays in the input."],[`Loading`,'Rows not loaded yet are options with `aria-busy`, which announce "Loading…" from `uiLocale`.']],runover:{},childs:[]})]});e.controls.add(m);let h=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:C,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties, methods, events`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Member`,`Description`],rows:[[`selectedItem`,`The item for the current value, when known.`],[`listItems`,"The `DataItems` shown in the list, which are the results of the last search."],[`opened, open(), close(), clear()`,`The list and the value.`],[`refresh()`,"Your items can be plain or reactive, and the box reads them as they are. After changing them in place, call `refresh()`. The open list and the value text update. Autocomplete has the same method."],[`onValueChanged, onOpened, onClosed, onValidated`,`Same as DropDown.`]],runover:{},childs:[]}),r(`p`,{initializeComponent:e=>{let t=r(s,{text:"The items logic is a shared part: `DataItems` supplies any list control from an array or a data source.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(h)}}})}export{T as default};