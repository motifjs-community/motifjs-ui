import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./Panel-C97WoqdJ.js";import{t as f}from"./TreeView-ZSo2Tv6D.js";import{t as p}from"./Stack-C8j7XL47.js";import{t as m}from"./kit-texts-D59sa6Q8.js";import{t as h}from"./TextBox-CvilYyPJ.js";var g=`M1.5 3.5h5l1.5 1.5h6.5v8h-13z`,_=`M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3`;function v(t){return e(`svg`,{__isSvgElement:!0,initializeComponent:n=>{n.attr.add({viewBox:`0 0 16 16`});let r=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:t,fill:`none`,stroke:`currentColor`,"stroke-width":`1.2`,"stroke-linejoin":`round`})}});n.controls.add(r)}})}var y=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`,b={"/":[`Documents/`,`Pictures/`,`Shared/`,`notes.txt`],"/Documents/":[`Invoices/`,`Letters/`,`plan.docx`],"/Documents/Invoices/":[`2025/`,`2026/`],"/Documents/Invoices/2025/":[`january.pdf`,`february.pdf`],"/Documents/Invoices/2026/":[`march.pdf`],"/Documents/Letters/":[],"/Pictures/":[`holiday.jpg`,`cat.png`],"/Shared/":[`team.xlsx`]};function x(){let r=t({opened:``,loads:0}),i=!1,a=e=>new Promise((t,n)=>{r.loads++,setTimeout(()=>{e.id===`/Shared/`&&!i?(i=!0,n(Error(`The share is offline.`))):t(function(e){return(b[e]??[]).map(t=>{let n=t.endsWith(`/`);return{id:e+t,text:n?t.slice(0,-1):t,folder:n,hasChildren:n}})}(e.id))},500)});return n({initializeComponent:t=>{{let n=e(d,{variant:`outline`,padding:`xxs`,style:y,runover:{},childs:[e(f,{class:`tv-lazy`,label:`Disk`,items:[{id:`/`,text:`My disk`,folder:!0}],loadChildren:a,iconField:e=>v(e.folder?g:_),expandOn:`dblclick`,onExpanded:e=>r.opened=`Opened ${e.item.text}.`,runover:{},childs:[]})]});t.controls.add(n);let i=e(`output`,{initializeComponent:e=>{e.class.add(`tv-loads`),e.bindings.method(()=>`Loads: ${r.loads}. ${r.opened}`)}},1);t.controls.add(i)}}})}var S=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`,C=[{id:1,name:`Company`,parent:null},{id:2,name:`Sales`,parent:1},{id:3,name:`Engineering`,parent:1},{id:4,name:`Web`,parent:3},{id:5,name:`Mobile`,parent:3}],w=[{id:`inbox`,text:`Inbox`,count:12,expanded:!0,children:[{id:`work`,text:`Work`,count:3},{id:`family`,text:`Family`}]},{id:`sent`,text:`Sent`},{id:`spam`,text:`Spam`,count:99,enabled:!1}];function T(){let t=(t,n)=>{n.controls.add(e(`span`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}},1)),t.count&&n.controls.add(e(`strong`,{initializeComponent:e=>{e.bindings.method(()=>` · ${t.count}`)}},1))};return n({initializeComponent:n=>{{let r=e(d,{variant:`outline`,padding:`xxs`,style:S,runover:{},childs:[e(f,{class:`tv-flat`,label:`Company`,items:C,parentField:`parent`,textField:e=>e.name,expandedKeys:[1,3],runover:{},childs:[]})]});n.controls.add(r);let i=e(d,{variant:`outline`,padding:`xxs`,style:S,runover:{},childs:[e(f,{class:`tv-template`,label:`Mail`,items:w,itemTemplate:t,runover:{},childs:[]})]});n.controls.add(i)}}})}function E(){return[{id:`src`,text:`src`,folder:!0,children:[{id:`main`,text:`main.ts`},{id:`components`,text:`components`,folder:!0,children:[{id:`button`,text:`Button.ts`},{id:`tree`,text:`TreeView.ts`}]}]},{id:`docs`,text:`docs`,folder:!0,children:[{id:`guide`,text:`guide.md`}]},{id:`package`,text:`package.json`}]}var D=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`;function O(){let i=t({file:`tree`,clicked:``}),a=t([{id:`home`,text:`Home`},{id:`products`,text:`Products`,children:[{id:`new`,text:`New`}]}]),o=0,s=new f({items:a,label:`Menu`,selectionMode:`none`});s.onItemClick(e=>i.clicked=`Pressed “${e.item.text}”.`);let c=()=>{o++,a[1].children.push({id:`p${o}`,text:`Product ${o}`}),s.refresh(),s.expand(`products`)};return n({initializeComponent:t=>{{let n=e(d,{variant:`outline`,padding:`xxs`,style:D,runover:{},childs:[e(f,{class:`tv-ways`,label:`Project files`,items:E(),expandedKeys:[`src`,`components`],runover:{initializeComponent:e=>{e.bindings.model(()=>i.file,e=>{let t=i;t!=null&&typeof t.file!=`function`&&(t.file=e)})}},childs:[]})]});t.controls.add(n);let a=e(`output`,{initializeComponent:e=>{e.class.add(`tv-value`),e.bindings.method(()=>`value: ${JSON.stringify(i.file)}`)}},1);t.controls.add(a);let o=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a product programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),e(r,{text:`Expand all`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s.expandAll())}},childs:[]}),e(r,{text:`Collapse all`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s.collapseAll())}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`tv-clicked`),e.bindings.method(()=>i.clicked)}},1)]});t.controls.add(o);let l=e(d,{variant:`outline`,padding:`xxs`,style:D,ref:e=>e.controls.add(s),runover:{},childs:[]});t.controls.add(l)}}})}var k=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`,A=Array.from({length:50},(e,t)=>({id:`d${t}`,text:`Department ${t+1}`,children:Array.from({length:200},(e,n)=>({id:`d${t}p${n}`,text:`Person ${t+1}.${n+1}`}))}));function j(){let t=new f({items:A,label:`People`,showLines:!0});return t.element.style.blockSize=`20rem`,n({initializeComponent:n=>{{let i=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Expand all`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.expandAll())}},childs:[]}),e(r,{text:`Collapse all`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.collapseAll())}},childs:[]}),e(r,{text:`Go to Person 37.150`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.focusNode(`d36p149`))}},childs:[]})]});n.controls.add(i);let a=e(d,{class:`tv-large`,variant:`outline`,padding:`xxs`,style:k,ref:e=>e.controls.add(t),runover:{},childs:[]});n.controls.add(a)}}})}function M(){let n=t({lang:`en`}),a=()=>{n.lang=n.lang===`en`?`tr`:`en`,i.use(n.lang)};return e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:()=>n.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`A failed load reads `)}},1);t.controls.add(n);let r=e(`output`,{initializeComponent:e=>{e.class.add(`tv-failed`),e.bindings.method(()=>`${m.strings.loadFailed} ${m.strings.retry}`)}},1);t.controls.add(r)}},1)]})}var N=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`,P=()=>[{id:`admin`,text:`Administration`,expanded:!0,children:[{id:`users`,text:`Users`,children:[{id:`users.view`,text:`View`},{id:`users.edit`,text:`Edit`},{id:`users.delete`,text:`Delete`}]},{id:`roles`,text:`Roles`,children:[{id:`roles.view`,text:`View`},{id:`roles.edit`,text:`Edit`}]}]},{id:`content`,text:`Content`,expanded:!0,children:[{id:`articles`,text:`Articles`,children:[{id:`articles.read`,text:`Read`},{id:`articles.write`,text:`Write`},{id:`articles.publish`,text:`Publish`}]},{id:`media`,text:`Media`,children:[{id:`media.upload`,text:`Upload`},{id:`media.delete`,text:`Delete`}]}]},{id:`billing`,text:`Billing`,children:[{id:`invoices`,text:`Invoices`},{id:`cards`,text:`Payment methods`,enabled:!1}]}];function F(){let i=t({checked:[`users.view`,`articles.read`],recursive:!0}),a;return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Recursive`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.recursive,e=>{let t=i;t!=null&&typeof t.recursive!=`function`&&(t.recursive=e)})}},childs:[]}),e(r,{text:`Check all`,size:`sm`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.checkAll())}},childs:[]}),e(r,{text:`Uncheck all`,size:`sm`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.uncheckAll())}},childs:[]})]});t.controls.add(n);let o=e(d,{variant:`outline`,padding:`xxs`,style:N,runover:{},childs:[e(f,{ref:e=>a=e,class:`tv-checks`,label:`Permissions`,items:P(),showCheckBoxes:!0,selectionMode:`none`,checkRecursive:()=>i.recursive,checkedKeys:()=>i.checked,onCheckChanged:e=>i.checked=e.keys,runover:{},childs:[]})]});t.controls.add(o);let s=e(`output`,{initializeComponent:e=>{e.class.add(`tv-checked`),e.bindings.method(()=>`checkedKeys: ${JSON.stringify(i.checked)}`)}},1);t.controls.add(s)}}})}function I(){return[{id:`europe`,text:`Europe`,children:[{id:`tr`,text:`Türkiye`,children:[{id:`ankara`,text:`Ankara`},{id:`istanbul`,text:`İstanbul`},{id:`izmir`,text:`İzmir`}]},{id:`de`,text:`Germany`,children:[{id:`berlin`,text:`Berlin`},{id:`hamburg`,text:`Hamburg`}]},{id:`it`,text:`Italy`,children:[{id:`rome`,text:`Rome`},{id:`milan`,text:`Milan`}]}]},{id:`asia`,text:`Asia`,children:[{id:`jp`,text:`Japan`,children:[{id:`tokyo`,text:`Tokyo`},{id:`osaka`,text:`Osaka`}]},{id:`kr`,text:`Korea`,children:[{id:`seoul`,text:`Seoul`},{id:`busan`,text:`Busan`}]}]},{id:`americas`,text:`Americas`,children:[{id:`ca`,text:`Canada`,children:[{id:`toronto`,text:`Toronto`},{id:`montreal`,text:`Montreal`}]}]}]}var L=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`;function R(){let i=t({search:``,startsWith:!1});return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Starts with`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.startsWith,e=>{let t=i;t!=null&&typeof t.startsWith!=`function`&&(t.startsWith=e)})}},childs:[]})]});t.controls.add(n);let a=e(d,{variant:`outline`,padding:`xxs`,style:L,runover:{},childs:[e(f,{class:`tv-search`,label:`Cities`,items:I(),searchEnabled:!0,searchMode:()=>i.startsWith?`startswith`:`contains`,runover:{},childs:[]})]});t.controls.add(a);let o=e(h,{label:`Filter from outside`,clearButton:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.search,e=>{let t=i;t!=null&&typeof t.search!=`function`&&(t.search=e)})}},childs:[]});t.controls.add(o);let s=e(d,{variant:`outline`,padding:`xxs`,style:L,runover:{},childs:[e(f,{class:`tv-filter`,label:`Filtered cities`,items:I(),searchValue:()=>i.search,runover:{},childs:[]})]});t.controls.add(s)}}})}var z=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`;function B(){let i=t({mode:`multiple`,picked:[]});return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Selection mode`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>[`single`,`multiple`,`none`],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.mode===t?`solid`:`ghost`,"aria-pressed":()=>i.mode===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.mode=t)}},childs:[]}))}})]});t.controls.add(n);let a=e(d,{variant:`outline`,padding:`xxs`,style:z,runover:{},childs:[e(f,{class:`tv-select`,label:`Places`,items:I(),expandedKeys:[`europe`,`tr`],selectionMode:()=>i.mode,runover:{initializeComponent:e=>{e.bindings.model(()=>i.picked,e=>{let t=i;t!=null&&typeof t.picked!=`function`&&(t.picked=e)})}},childs:[]})]});t.controls.add(a);let o=e(`output`,{initializeComponent:e=>{e.class.add(`tv-picked`),e.bindings.method(()=>`value: ${JSON.stringify(i.picked)}`)}},1);t.controls.add(o)}}})}var V=`inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)`;function H(){let i=t({size:`md`,lines:!0,expandOn:`expander`});return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Size`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>[`sm`,`md`,`lg`],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.size===t?`solid`:`ghost`,"aria-pressed":()=>i.size===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.size=t)}},childs:[]}))}}),e(r,{text:`Lines`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.lines,e=>{let t=i;t!=null&&typeof t.lines!=`function`&&(t.lines=e)})}},childs:[]})]});t.controls.add(n);let a=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Opens on`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>[`expander`,`click`,`dblclick`],t=>e(r,{indexkey:()=>t,text:`expandOn ${t}`,size:`sm`,variant:()=>i.expandOn===t?`solid`:`ghost`,"aria-pressed":()=>i.expandOn===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.expandOn=t)}},childs:[]}))}})]});t.controls.add(a);let o=e(d,{variant:`outline`,padding:`xxs`,style:V,runover:{},childs:[e(f,{class:`tv-look`,label:`Look`,items:E(),expandedKeys:[`src`,`components`,`docs`],size:()=>i.size,showLines:()=>i.lines,expandOn:()=>i.expandOn,iconField:e=>v(e.folder?g:_),runover:{},childs:[]})]});t.controls.add(o)}}})}var U=u(Object.assign({"./examples/FileExplorer.tsx":`import { reactive } from '@motifx/core';\r
import { Panel, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
import { FILE, FOLDER, icon } from './icon';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
/** A sample disk: the entries of each folder. */\r
const DISK: Record<string, string[]> = {\r
  '/': ['Documents/', 'Pictures/', 'Shared/', 'notes.txt'],\r
  '/Documents/': ['Invoices/', 'Letters/', 'plan.docx'],\r
  '/Documents/Invoices/': ['2025/', '2026/'],\r
  '/Documents/Invoices/2025/': ['january.pdf', 'february.pdf'],\r
  '/Documents/Invoices/2026/': ['march.pdf'],\r
  '/Documents/Letters/': [],\r
  '/Pictures/': ['holiday.jpg', 'cat.png'],\r
  '/Shared/': ['team.xlsx'],\r
};\r
\r
function entriesOf(path: string): Entry[] {\r
  return (DISK[path] ?? []).map((name) => {\r
    const folder = name.endsWith('/');\r
    return { id: path + name, text: folder ? name.slice(0, -1) : name, folder, hasChildren: folder };\r
  });\r
}\r
\r
/** Children loaded when a folder first opens, with a load that fails once (Shared) and a retry. */\r
export default function FileExplorer() {\r
  const s = reactive({ opened: '', loads: 0 });\r
  let failed = false;\r
\r
  const loadChildren = (entry: Entry) =>\r
    new Promise<Entry[]>((resolve, reject) => {\r
      s.loads++;\r
      setTimeout(() => {\r
        if (entry.id === '/Shared/' && !failed) {\r
          failed = true;\r
          reject(new Error('The share is offline.'));\r
        } else {\r
          resolve(entriesOf(entry.id));\r
        }\r
      }, 500);\r
    });\r
\r
  return (\r
    <>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView\r
          class="tv-lazy"\r
          label="Disk"\r
          items={[{ id: '/', text: 'My disk', folder: true }]}\r
          loadChildren={loadChildren}\r
          iconField={(entry: Entry) => icon(entry.folder ? FOLDER : FILE)}\r
          expandOn="dblclick"\r
          onExpanded={(e) => (s.opened = \`Opened \${e.item.text}.\`)}\r
        />\r
      </Panel>\r
      <output class="tv-loads">{() => \`Loads: \${s.loads}. \${s.opened}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/FlatData.tsx":`import type { ComponentBase } from '@motifx/core';\r
import { Panel, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
const FLAT = [\r
  { id: 1, name: 'Company', parent: null },\r
  { id: 2, name: 'Sales', parent: 1 },\r
  { id: 3, name: 'Engineering', parent: 1 },\r
  { id: 4, name: 'Web', parent: 3 },\r
  { id: 5, name: 'Mobile', parent: 3 },\r
];\r
\r
const MAIL: Entry[] = [\r
  { id: 'inbox', text: 'Inbox', count: 12, expanded: true, children: [{ id: 'work', text: 'Work', count: 3 }, { id: 'family', text: 'Family' }] },\r
  { id: 'sent', text: 'Sent' },\r
  { id: 'spam', text: 'Spam', count: 99, enabled: false },\r
];\r
\r
/** Flat rows that name their parent, a text field given as a function, and rows drawn by a template. */\r
export default function FlatData() {\r
  const withCount = (item: Entry, host: ComponentBase) => {\r
    host.controls.add(<span>{item.text}</span>);\r
    if (item.count) host.controls.add(<strong>{\` · \${item.count}\`}</strong>);\r
  };\r
  return (\r
    <>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-flat" label="Company" items={FLAT} parentField="parent" textField={(row: (typeof FLAT)[number]) => row.name} expandedKeys={[1, 3]} />\r
      </Panel>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-template" label="Mail" items={MAIL} itemTemplate={withCount} />\r
      </Panel>\r
    </>\r
  );\r
}\r
`,"./examples/LargeTree.tsx":`import { Button, Panel, Stack, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
const DEPARTMENTS: Entry[] = Array.from({ length: 50 }, (_, d) => ({\r
  id: \`d\${d}\`,\r
  text: \`Department \${d + 1}\`,\r
  children: Array.from({ length: 200 }, (_, p) => ({ id: \`d\${d}p\${p}\`, text: \`Person \${d + 1}.\${p + 1}\` })),\r
}));\r
\r
/** 50 departments of 200 people, created with \`new\`. Only the visible rows are rendered. */\r
export default function LargeTree() {\r
  const people = new TreeView<Entry>({ items: DEPARTMENTS, label: 'People', showLines: true });\r
  people.element.style.blockSize = '20rem';\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Expand all" variant="outline" onclick={() => people.expandAll()} />\r
        <Button text="Collapse all" variant="ghost" onclick={() => people.collapseAll()} />\r
        <Button text="Go to Person 37.150" variant="ghost" onclick={() => people.focusNode('d36p149')} />\r
      </Stack>\r
      <Panel class="tv-large" variant="outline" padding="xxs" style={BOX} ref={(p: Panel) => p.controls.add(people)} />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of the kit; the trees on the page follow at once. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <span>\r
        A failed load reads <output class="tv-failed">{() => \`\${kitTexts.strings.loadFailed} \${kitTexts.strings.retry}\`}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Permissions.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
const PERMISSIONS = (): Entry[] => [\r
  {\r
    id: 'admin',\r
    text: 'Administration',\r
    expanded: true,\r
    children: [\r
      { id: 'users', text: 'Users', children: [{ id: 'users.view', text: 'View' }, { id: 'users.edit', text: 'Edit' }, { id: 'users.delete', text: 'Delete' }] },\r
      { id: 'roles', text: 'Roles', children: [{ id: 'roles.view', text: 'View' }, { id: 'roles.edit', text: 'Edit' }] },\r
    ],\r
  },\r
  {\r
    id: 'content',\r
    text: 'Content',\r
    expanded: true,\r
    children: [\r
      { id: 'articles', text: 'Articles', children: [{ id: 'articles.read', text: 'Read' }, { id: 'articles.write', text: 'Write' }, { id: 'articles.publish', text: 'Publish' }] },\r
      { id: 'media', text: 'Media', children: [{ id: 'media.upload', text: 'Upload' }, { id: 'media.delete', text: 'Delete' }] },\r
    ],\r
  },\r
  { id: 'billing', text: 'Billing', children: [{ id: 'invoices', text: 'Invoices' }, { id: 'cards', text: 'Payment methods', enabled: false }] },\r
];\r
\r
/** A permissions tree with check boxes that add up to their parents, the checked keys bound both ways. */\r
export default function Permissions() {\r
  const s = reactive({ checked: ['users.view', 'articles.read'] as unknown[], recursive: true });\r
  let tree!: TreeView<Entry>;\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Recursive" size="sm" variant="outline" toggle x-model={() => s.recursive} />\r
        <Button text="Check all" size="sm" variant="ghost" onclick={() => tree.checkAll()} />\r
        <Button text="Uncheck all" size="sm" variant="ghost" onclick={() => tree.uncheckAll()} />\r
      </Stack>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView\r
          ref={(t: TreeView<Entry>) => (tree = t)}\r
          class="tv-checks"\r
          label="Permissions"\r
          items={PERMISSIONS()}\r
          showCheckBoxes\r
          selectionMode="none"\r
          checkRecursive={() => s.recursive}\r
          checkedKeys={() => s.checked}\r
          onCheckChanged={(e) => (s.checked = e.keys)}\r
        />\r
      </Panel>\r
      <output class="tv-checked">{() => \`checkedKeys: \${JSON.stringify(s.checked)}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
import { project } from './project';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
/** A tree bound with x-model, and a tree created with \`new\` whose items change in place and are re-read on \`refresh()\`. */\r
export default function Programmatic() {\r
  const s = reactive({ file: 'tree' as unknown, clicked: '' });\r
  const menu = reactive<Entry[]>([\r
    { id: 'home', text: 'Home' },\r
    { id: 'products', text: 'Products', children: [{ id: 'new', text: 'New' }] },\r
  ]);\r
  let added = 0;\r
\r
  const tree = new TreeView<Entry>({ items: menu, label: 'Menu', selectionMode: 'none' });\r
  tree.onItemClick((e) => (s.clicked = \`Pressed “\${e.item.text}”.\`));\r
\r
  const addProduct = () => {\r
    added++;\r
    menu[1].children!.push({ id: \`p\${added}\`, text: \`Product \${added}\` });\r
    tree.refresh();\r
    tree.expand('products');\r
  };\r
\r
  return (\r
    <>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-ways" label="Project files" items={project()} expandedKeys={['src', 'components']} x-model={() => s.file} />\r
      </Panel>\r
      <output class="tv-value">{() => \`value: \${JSON.stringify(s.file)}\`}</output>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a product programmatically" variant="outline" onclick={addProduct} />\r
        <Button text="Expand all" variant="ghost" onclick={() => tree.expandAll()} />\r
        <Button text="Collapse all" variant="ghost" onclick={() => tree.collapseAll()} />\r
        <output class="tv-clicked">{() => s.clicked}</output>\r
      </Stack>\r
      <Panel variant="outline" padding="xxs" style={BOX} ref={(p: Panel) => p.controls.add(tree)} />\r
    </>\r
  );\r
}\r
`,"./examples/Search.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TextBox, TreeView } from '@motifx-community/ui';\r
import { world } from './world';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
/** A tree with its own search box, and a tree filtered from a field outside it. */\r
export default function Search() {\r
  const s = reactive({ search: '', startsWith: false });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Starts with" size="sm" variant="outline" toggle x-model={() => s.startsWith} />\r
      </Stack>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-search" label="Cities" items={world()} searchEnabled searchMode={() => (s.startsWith ? 'startswith' : 'contains')} />\r
      </Panel>\r
      <TextBox label="Filter from outside" x-model={() => s.search} clearButton />\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-filter" label="Filtered cities" items={world()} searchValue={() => s.search} />\r
      </Panel>\r
    </>\r
  );\r
}\r
`,"./examples/Selection.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TreeView, type TreeViewSelectionMode } from '@motifx-community/ui';\r
import { world } from './world';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
/** Single, multiple or no selection, the selected keys bound with x-model. */\r
export default function Selection() {\r
  const s = reactive({ mode: 'multiple' as TreeViewSelectionMode, picked: [] as unknown[] });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Selection mode">\r
        {(['single', 'multiple', 'none'] as const).map((mode) => (\r
          <Button\r
            key={mode}\r
            text={mode}\r
            size="sm"\r
            variant={() => (s.mode === mode ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.mode === mode}\r
            onclick={() => (s.mode = mode)}\r
          />\r
        ))}\r
      </Stack>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView class="tv-select" label="Places" items={world()} expandedKeys={['europe', 'tr']} selectionMode={() => s.mode} x-model={() => s.picked} />\r
      </Panel>\r
      <output class="tv-picked">{() => \`value: \${JSON.stringify(s.picked)}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/SizesAndLines.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TreeView } from '@motifx-community/ui';\r
import type { Entry } from './entry';\r
import { FILE, FOLDER, icon } from './icon';\r
import { project } from './project';\r
\r
const BOX = 'inline-size: 100%; max-inline-size: 26rem; background: var(--mx-color-bg-card)';\r
\r
/** Row sizes, lines under the parents, and what opens a row. */\r
export default function SizesAndLines() {\r
  const s = reactive({ size: 'md' as 'sm' | 'md' | 'lg', lines: true, expandOn: 'expander' as 'expander' | 'click' | 'dblclick' });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Size">\r
        {(['sm', 'md', 'lg'] as const).map((size) => (\r
          <Button\r
            key={size}\r
            text={size}\r
            size="sm"\r
            variant={() => (s.size === size ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.size === size}\r
            onclick={() => (s.size = size)}\r
          />\r
        ))}\r
        <Button text="Lines" size="sm" variant="outline" toggle x-model={() => s.lines} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Opens on">\r
        {(['expander', 'click', 'dblclick'] as const).map((how) => (\r
          <Button\r
            key={how}\r
            text={\`expandOn \${how}\`}\r
            size="sm"\r
            variant={() => (s.expandOn === how ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.expandOn === how}\r
            onclick={() => (s.expandOn = how)}\r
          />\r
        ))}\r
      </Stack>\r
      <Panel variant="outline" padding="xxs" style={BOX}>\r
        <TreeView\r
          class="tv-look"\r
          label="Look"\r
          items={project()}\r
          expandedKeys={['src', 'components', 'docs']}\r
          size={() => s.size}\r
          showLines={() => s.lines}\r
          expandOn={() => s.expandOn}\r
          iconField={(entry: Entry) => icon(entry.folder ? FOLDER : FILE)}\r
        />\r
      </Panel>\r
    </>\r
  );\r
}\r
`,"./examples/entry.ts":`/** A row of the trees on this page. */\r
export interface Entry {\r
  id: string;\r
  text: string;\r
  folder?: boolean;\r
  hasChildren?: boolean;\r
  children?: Entry[];\r
  enabled?: boolean;\r
  expanded?: boolean;\r
  count?: number;\r
}\r
`,"./examples/icon.tsx":`export const FOLDER = 'M1.5 3.5h5l1.5 1.5h6.5v8h-13z';\r
export const FILE = 'M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3';\r
\r
/** A small outline icon, a new component for each row. */\r
export function icon(path: string) {\r
  return (\r
    <svg viewBox="0 0 16 16">\r
      <path d={path} fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />\r
    </svg>\r
  );\r
}\r
`,"./examples/project.ts":`import type { Entry } from './entry';\r
\r
/** The files of a small project, nested. */\r
export function project(): Entry[] {\r
  return [\r
    {\r
      id: 'src',\r
      text: 'src',\r
      folder: true,\r
      children: [\r
        { id: 'main', text: 'main.ts' },\r
        {\r
          id: 'components',\r
          text: 'components',\r
          folder: true,\r
          children: [\r
            { id: 'button', text: 'Button.ts' },\r
            { id: 'tree', text: 'TreeView.ts' },\r
          ],\r
        },\r
      ],\r
    },\r
    { id: 'docs', text: 'docs', folder: true, children: [{ id: 'guide', text: 'guide.md' }] },\r
    { id: 'package', text: 'package.json' },\r
  ];\r
}\r
`,"./examples/world.ts":`import type { Entry } from './entry';\r
\r
/** Continents, countries and cities. */\r
export function world(): Entry[] {\r
  return [\r
    {\r
      id: 'europe',\r
      text: 'Europe',\r
      children: [\r
        { id: 'tr', text: 'Türkiye', children: [{ id: 'ankara', text: 'Ankara' }, { id: 'istanbul', text: 'İstanbul' }, { id: 'izmir', text: 'İzmir' }] },\r
        { id: 'de', text: 'Germany', children: [{ id: 'berlin', text: 'Berlin' }, { id: 'hamburg', text: 'Hamburg' }] },\r
        { id: 'it', text: 'Italy', children: [{ id: 'rome', text: 'Rome' }, { id: 'milan', text: 'Milan' }] },\r
      ],\r
    },\r
    {\r
      id: 'asia',\r
      text: 'Asia',\r
      children: [\r
        { id: 'jp', text: 'Japan', children: [{ id: 'tokyo', text: 'Tokyo' }, { id: 'osaka', text: 'Osaka' }] },\r
        { id: 'kr', text: 'Korea', children: [{ id: 'seoul', text: 'Seoul' }, { id: 'busan', text: 'Busan' }] },\r
      ],\r
    },\r
    { id: 'americas', text: 'Americas', children: [{ id: 'ca', text: 'Canada', children: [{ id: 'toronto', text: 'Toronto' }, { id: 'montreal', text: 'Montreal' }] }] },\r
  ];\r
}\r
`})),W=[[`items`,"`Bind<readonly T[]>`","`[]`","Nested items with a `children` array, or flat items with a `parentId`. A function is tracked, and items changed in place appear after `refresh()`."],[`textField, keyField, childrenField, parentField`,"`Bind<ItemField<T>>`","`'text'`, `'id'`, `'children'`, `'parentId'`","A property name or a function `(item) => …`. An item without a key serves as its own key. `parentField`, or items with a `parentId`, makes the list flat."],[`iconField, enabledField, expandedField, hasChildrenField`,"`Bind<ItemField<T>>`","`'icon'`, `'enabled'`, `'expanded'`, `'hasChildren'`",`Per item: an icon, whether the row can be selected or checked, whether it starts expanded (changing this expands or collapses it), and whether it has children to load.`],[`loadChildren`,"`Bind<(item) => Promise<T[]>>`",`—`,`Loads the children of a row when it is first expanded. The row shows a busy state meanwhile, and offers a retry if loading fails.`],[`selectionMode`,"`Bind<'none' | 'single' | 'multiple'>`","`'single'`",`How many rows can be selected.`],[`value`,"`Bind<unknown>`","`null`","The selected key (`single`) or keys (`multiple`). `x-model` provides two-way binding."],[`expandedKeys`,"`Bind<unknown[]>`","`[]`","The expanded rows. `onExpanded` and `onCollapsed` report changes made by the user."],[`showCheckBoxes`,"`Bind<boolean>`","`false`",`Adds a check box to every row.`],[`checkRecursive`,"`Bind<boolean>`","`true`",`Checking a parent checks its children, and a parent is indeterminate when only some are checked.`],[`checkedKeys`,"`Bind<unknown[]>`","`[]`","The checked rows. A parent is included when all its children are checked. `onCheckChanged` reports changes."],[`searchEnabled`,"`Bind<boolean>`","`false`",`Adds a search box at the top.`],[`searchMode`,"`Bind<'contains' | 'startswith'>`","`'contains'`",`How the search matches row text.`],[`searchValue`,"`Bind<string>`","`''`",`The text used to filter rows. Matches appear with their parents expanded.`],[`expandOn`,"`Bind<'expander' | 'click' | 'dblclick'>`","`'expander'`",`What expands a branch, in addition to its expander and the keyboard.`],[`showLines`,"`Bind<boolean>`","`false`",`Draws connector lines from each parent to its children.`],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`, from the density tokens."],[`label`,"`Bind<string>`","`''`","The accessible name of the tree. `aria-label` and `aria-labelledby` on the tag also work."],[`virtualFrom`,"`Bind<number>`","`500`",`When more rows than this are on screen, only the visible rows are rendered.`],[`itemTemplate`,"`Bind<(item, host: ComponentBase) => cleanup | void>`",`—`,"Customizes the content of a row. What it adds to `host` goes with the row; a cleanup it returns runs as the row goes."],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],G=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`selectedItems, checkedItems`,`read-only, reactive`,`The selected or checked items, in tree order.`],[`treePart`,`read-only`,'The part with `role="tree"`.']],K=[[`expand(key), collapse(key)`,"`boolean`",`Expands or collapses a row, loading its children first if needed. The cancelable events run.`],[`expandAll(), collapseAll()`,"`void`",`Applies to every row whose children are known, with no event per row.`],[`select(key), unselect(key), selectAll(), clearSelection()`,"`void`","Programmatic control. `select` adds to the selection with `multiple`."],[`check(key, checked?), uncheck(key), checkAll(), uncheckAll()`,"`void`",`Programmatic control.`],[`filter(text)`,"`void`","Sets `searchValue`."],[`scrollTo(key), focusNode(key)`,"`boolean`",`Expands the row's parents, scrolls it into view and sets focus on it.`],[`reload(key?)`,"`void`",`Reloads a row's children, or all loaded children when no key is given.`],[`refresh()`,"`void`","Your items can be plain or reactive, and the tree reads them as they are. After changing them in place, call `refresh()`. The items, their children, text and states are read again, and loaded children are kept."],[`refreshItem(key)`,"`void`","Redraws one row after its item changes in place, including its text, icon and state. Use `refresh()` for its children."],[`itemOf(key)`,"`T | undefined`",`The item with that key.`],[`focus()`,"`boolean`",`Sets focus on the row that Tab reaches.`]],q=[[`onExpanding(e), onCollapsing(e)`,"Occurs before a row expands or collapses. `e`: `{ item, key, byUser, cancel, source, event? }`. Set `e.cancel = true` to keep the current state."],[`onExpanded(e), onCollapsed(e)`,"Occurs after a row expands or collapses. `e`: `{ item, key, byUser, source }`."],[`onSelectionChanged(e)`,"`{ value, items, byUser, source, event? }`"],[`onCheckChanged(e)`,"`{ item, key, state, keys, byUser, source }`. `item` is `null` when several rows changed at once."],[`onItemClick(e)`,"Occurs when a row is clicked, or when Enter is pressed on it. `{ item, key, source, event }`"]],J=[[`Tab`,`Moves focus into the tree, to the focused row, the selected row or the first row, and out again. The tree is one Tab stop.`],[`Down / Up`,`Moves to the next or previous visible row.`],[`Right`,`Expands a collapsed row, or moves to the first child of an expanded row. On right-to-left pages, use Left.`],[`Left`,`Collapses an expanded row, or moves to the parent of a collapsed row. On right-to-left pages, use Right.`],[`Home / End, Page Up / Page Down`,`Moves to the first or last row, or up or down by one page.`],[`*`,`Expands all siblings of the row.`],[`A letter`,`Moves to the next row whose text starts with that character. Type quickly to match a longer prefix.`],[`Enter`,"Selects the row, and with `multiple` selects only that row."],[`Space`,"Toggles the check box if shown. Otherwise, it selects the row, or toggles it with `multiple`."],[`Shift + Down / Up`,"With `multiple`, moves and toggles the next row."],[`Shift + Space, Ctrl + Shift + Home / End, Ctrl + A`,"With `multiple`, selects from the last selected row to the current row, up to the first or last row, or everything."],[`Down in the search box`,`Moves focus into the tree.`]],Y=[[`Tree`,'`role="tree"`, named by `label`, or by `aria-label` or `aria-labelledby` on the tag, with `aria-multiselectable` for `multiple`.'],[`Rows`,'`role="treeitem"` with `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` on parents, `aria-selected` (unless `none`), `aria-checked` (`true`, `false`, `mixed`) with check boxes, and `aria-disabled`.'],[`Children`,'An expanded row contains a `role="group"` with its children. A large tree renders its rows flat, with the same levels and positions.'],[`Loading`,'A row loading its children has `aria-busy="true"`, and a failed load is described by its message (`aria-describedby`).'],[`Focus`,"Roving `tabindex`, so one row is in the Tab order. The focus ring appears only during keyboard use."]],X=[[`.mx-tree-view`,"The root. `data-size`, `data-lines`, `data-checkboxes`, `data-windowed`, `data-empty`, `data-disabled`."],[`.mx-tree-view__search, .mx-tree-view__body, .mx-tree-view__empty`,`The search box, the tree and the empty text.`],[`.mx-tree-view__item`,"A row and its children: `data-selected`, `data-expanded`, `data-branch`, `data-state`, `data-loading`, `data-error`, `data-disabled` and `--_level`."],[`.mx-tree-view__row`,`The visible row.`],[`.mx-tree-view__expander, __check, __icon, __text`,`The parts of a row.`],[`.mx-tree-view__group`,`The children of an expanded row.`],[`.mx-tree-view__error, .mx-tree-view__retry`,`A failed load and its retry button.`]],Z=[[`treeview.row, treeview.indicator, treeview.expander, treeview.expander-icon, treeview.spinner`,"Units: a row in each state (`hover`, `pressed`, `selected`, `selected-hover`, `focus`, `disabled`), the selection indicator, the expander and its plate, and the loading ring."],[`treeview.check, treeview.mark, treeview.icon, treeview.text, treeview.error, treeview.retry, treeview.empty, treeview.container, treeview.body`,"Units: the check box (`hover`, `checked`, `checked-hover`, `disabled`, `checked-disabled`) and the other parts."],[`treeview.row-height.*, treeview.padding.*, treeview.font-size.*, treeview.line-height.*, treeview.indent.*`,`Sizes per size class, and the indent of each level.`],[`treeview.row-spacing, treeview.expander-plate`,`The space between two rows, and the expander plate the connector lines are centered under.`],[`treeview.line-width, treeview.line-color, treeview.elbow-length, treeview.elbow-color`,"The connector lines (`showLines`)."]];function Q(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`Displays items in a hierarchy. Rows can be expanded and collapsed, selected individually or in groups, and searched. Check boxes can roll up to parent rows, and children can load on demand when a row is first expanded. Large trees render only the visible rows.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { TreeView } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Items are objects with a `children` array, or with a `parentId` as described below. `value` is the key of the selected row, and `x-model` provides two-way binding. When you create the tree with `new`, fill and control it programmatically. Plain or reactive items changed in place appear after `refresh()`, or `refreshItem(key)` for a single row.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`Programmatic.tsx`,`project.ts`,`entry.ts`),stack:!0,runover:{},childs:[e(O,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`lazy`,title:`File explorer with on-demand loading`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`loadChildren` loads the children of a row the first time it expands, and `hasChildren: false` marks a row with nothing to load. The row shows a busy state while loading. If loading fails, the row reports the error and offers a retry (“Shared” fails once in this example). `iconField` provides the icons, and here it is a function.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`FileExplorer.tsx`,`icon.tsx`,`entry.ts`),stack:!0,runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`selection`,title:`Selection`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`selectionMode` is `single` (the default), `multiple` or `none`. With `multiple`, Ctrl (⌘) + click adds or removes a row, Shift + click selects a range, and the keyboard follows the APG multi-select tree pattern.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`Selection.tsx`,`world.ts`,`entry.ts`),stack:!0,runover:{},childs:[e(B,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`checks`,title:`Check boxes in a permissions tree`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`showCheckBoxes` adds a check box to every row. Checking a parent checks its children, and a parent shows an indeterminate state while only some are checked (`checkRecursive`, on by default). `checkedKeys` sets and reports the checked rows, and Space toggles the focused one.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`Permissions.tsx`,`entry.ts`),stack:!0,runover:{},childs:[e(F,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`search`,title:`Search and filtering`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`searchEnabled` adds a search box. Matches appear with their parents expanded, and clearing the search restores the previous state. `searchValue` or `filter(text)` filters programmatically, and `searchMode` is `contains` or `startswith`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`Search.tsx`,`world.ts`,`entry.ts`),stack:!0,runover:{},childs:[e(R,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`data`,title:`Flat data, fields and templates`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Flat rows reference their parent through `parentField`, which defaults to `parentId`. Any field can be a property name or a function. `itemTemplate` customizes a row's content: what it adds to its `host` goes with the row, and a cleanup it returns, for what lives outside the row, runs as the row goes (drawn again or the tree gone; a closed row's rows stay drawn). `enabledField` and `expandedField` apply per row.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`FlatData.tsx`,`entry.ts`),stack:!0,runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(a,{anchor:`large`,title:`Large trees`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Only expanded rows are rendered, and when more than `virtualFrom` (500) rows are on screen, only the visible ones are rendered. This example has 50 departments of 200 people, for 10,050 rows when fully expanded. Give the tree a height so that it scrolls internally.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`LargeTree.tsx`,`entry.ts`),stack:!0,runover:{},childs:[e(j,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(a,{anchor:`look`,title:`Sizes, connector lines and expand behavior`,runover:{},childs:[e(o,{files:U(`SizesAndLines.tsx`,`project.ts`,`icon.tsx`,`entry.ts`),stack:!0,runover:{},childs:[e(H,{runover:{},childs:[]})]})]});t.controls.add(g);let _=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:J,runover:{},childs:[]})]});t.controls.add(_);let v=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:Y,runover:{},childs:[]})]});t.controls.add(v);let y=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The tree has four strings, all from `uiLocale.strings`: `noItems` (empty tree), `loadFailed` and `retry` (failed load), and `search` (the search box).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:U(`Localization.tsx`),runover:{},childs:[e(M,{runover:{},childs:[]})]})]});t.controls.add(y);let b=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:X,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:Z,runover:{},childs:[]})]});t.controls.add(b);let S=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:W,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:G,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:K,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:q,runover:{},childs:[]})]});t.controls.add(S)}}})}export{Q as default};