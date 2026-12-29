import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./MxForm-mmMK5tdA.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./TextBox-CvilYyPJ.js";import{t as m}from"./DataGrid-CVjz1WHt.js";import{t as h}from"./message-box-Bva9vgIz.js";import{t as g}from"./confirm-C6JNejsb.js";var _=class extends d{constructor(){super({title:`Rename`,width:`24rem`}),this.data=t({name:`Report.docx`});let e=new r({text:`Rename`,tone:`accent`});e.element.addEventListener(`click`,()=>this.close(`ok`));let n=new r({text:`Cancel`});n.element.addEventListener(`click`,()=>this.close(`cancel`));let i=new f({orientation:`horizontal`,wrap:!0,justify:`end`});i.controls.add(e,n),this.footer=i,this.acceptButton=e,this.cancelButton=n}get name(){return this.data.name}view(){return e(p,{label:`&New name`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>this.data.name,e=>{let t=this.data;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]})}};function v(){let i=t({renamed:``}),a=null,o=async()=>{let e=new _,t=await e.showDialog(a);i.renamed=t===`ok`?`Renamed to “${e.name}”.`:`Kept the old name.`};return n({initializeComponent:t=>{{let n=e(r,{text:`Rename…`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(n);let s=e(`output`,{initializeComponent:e=>{e.bindings.method(()=>i.renamed)}},1);t.controls.add(s);let c=e(`div`,{ref:e=>a=e});t.controls.add(c)}}})}function y(){let i=t({open:!1,dirty:!1,log:[]}),a=e=>{i.log.push(e),i.log.length>6&&i.log.shift()};return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Open`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`win-log`),e.bindings.method(()=>i.log.join(` · `))}},1)]});t.controls.add(n);let o=e(d,{class:`win-events`,title:`Events`,onLoaded:()=>a(`loaded`),onShown:()=>a(`shown`),onActivate:()=>a(`activate`),onDeactivate:()=>a(`deactivate`),onClosing:e=>{a(`closing (${e.reason})`),i.dirty&&e.reason===`user`&&(e.cancel=!0)},onClosed:e=>a(`closed: ${e.result}`),runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(r,{text:()=>i.dirty?`Has changes: close is kept`:`No changes`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.dirty,e=>{let t=i;t!=null&&typeof t.dirty!=`function`&&(t.dirty=e)})}},childs:[]})]});t.controls.add(o)}}})}var b=()=>e(`svg`,{__isSvgElement:!0,initializeComponent:t=>{t.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let n=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M3.5 2.5h9v11h-9zM5.5 5.5h5M5.5 8h5M5.5 10.5h3`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.3`,"stroke-linejoin":`round`})}});t.controls.add(n)}}),x=[`showMinimize`,`showMaximize`,`resizable`,`movable`,`useDock`];function S(){let i=t({notes:!1,showMinimize:!0,showMaximize:!0,resizable:!0,movable:!0,useDock:!0}),a=null;return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Frame switches`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>x??[],t=>e(r,{indexkey:()=>t,text:()=>t===`useDock`?`minimize to the strip`:t,size:`sm`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i[t],e=>{let n=i;n!=null&&typeof n[t]!=`function`&&(n[t]=e)})}},childs:[]}))}})]});t.controls.add(n);let o=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Open notes`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.notes=!0)}},childs:[]})]});t.controls.add(o);let s=e(f,{class:`win-dock`,orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>a=e,"aria-label":`Minimized windows`,role:`group`,style:`inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)`,runover:{},childs:[]});t.controls.add(s);let c=e(d,{class:`win-notes`,title:`Notes`,icon:()=>e(b,{runover:{},childs:[]}),width:`22rem`,showMinimize:()=>i.showMinimize,showMaximize:()=>i.showMaximize,resizable:()=>i.resizable,movable:()=>i.movable,onLoaded:e=>e.source.minimizeTarget=()=>i.useDock?a:null,runover:{initializeComponent:e=>{e.bindings.model(()=>i.notes,e=>{let t=i;t!=null&&typeof t.notes!=`function`&&(t.notes=e)})}},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Drag the title bar, pull an edge, double-click the title bar.`)}},1);t.controls.add(n)}},1)]});t.controls.add(c)}}})}var C=Array.from({length:300},(e,t)=>({id:t+1,customer:`Customer ${t%40+1}`,total:t*37%900+100})),w=[{field:`id`,title:`No.`,type:`number`,width:80},{field:`customer`,title:`Customer`,flex:1},{field:`total`,title:`Total`,type:`number`,format:{style:`currency`,currency:`EUR`},width:130}];function T(){let t=null,i=()=>{new d({title:`Orders`,showMaximize:!0,width:`34rem`,height:`24rem`,content:e(m,{rows:C,rowKey:`id`,columns:w,label:`Orders`,locale:`en`,runover:{},childs:[]})}).show(t)};return n({initializeComponent:n=>{{let a=e(r,{text:`Open the orders`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,i)}},childs:[]});n.controls.add(a);let o=e(`div`,{ref:e=>t=e});n.controls.add(o)}}})}function E(){let i=t({find:!1,query:``,found:``,renamed:``}),a=null,o=null,s=new r({text:`Find`,tone:`accent`});s.element.addEventListener(`click`,()=>o?.close(`ok`));let c=new r({text:`Close`});c.element.addEventListener(`click`,()=>i.find=!1);let l=new f({orientation:`horizontal`,wrap:!0,justify:`end`});l.controls.add(s,c);let u=async()=>{let e=new _,t=await e.showDialog(a);i.renamed=t===`ok`?`Renamed to “${e.name}”.`:`Kept the old name.`};return n({initializeComponent:t=>{{let n=e(r,{text:`Find…`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.find=!0)}},childs:[]});t.controls.add(n);let f=e(d,{class:`win-find`,title:`Find`,footer:l,acceptButton:s,cancelButton:c,ref:e=>o=e,onClosed:e=>e.result===`ok`&&(i.found=`Searched for “${i.query}”.`),runover:{initializeComponent:e=>{e.bindings.model(()=>i.find,e=>{let t=i;t!=null&&typeof t.find!=`function`&&(t.find=e)})}},childs:[e(p,{label:`&Find what`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.query,e=>{let t=i;t!=null&&typeof t.query!=`function`&&(t.query=e)})}},childs:[]})]});t.controls.add(f);let m=e(`output`,{initializeComponent:e=>{e.class.add(`win-found`),e.bindings.method(()=>i.found)}},1);t.controls.add(m);let h=e(r,{text:`Rename… (class, modal)`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,u)}},childs:[]});t.controls.add(h);let g=e(`output`,{initializeComponent:e=>{e.class.add(`win-renamed`),e.bindings.method(()=>i.renamed)}},1);t.controls.add(g);let _=e(`div`,{ref:e=>a=e});t.controls.add(_)}}})}function D(){let a=t({lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,i.use(a.lang)},s=()=>h({title:`Unsaved changes`,text:`Save the changes before closing?`,buttons:[`yes`,`no`,`cancel`],tone:`caution`});return n({initializeComponent:t=>{{let n=e(r,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(n);let i=e(r,{text:`Ask`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});t.controls.add(i)}}})}function O(){let i=t({text:``}),a=async()=>{let e=await h({title:`Saved`,text:`The file was saved.`,tone:`success`});i.text=`Answer: ${e}`},o=async()=>{let e=await h({title:`Unsaved changes`,text:`Save the changes before closing?`,buttons:[`yes`,`no`,`cancel`],tone:`caution`});i.text=`Answer: ${e}`},s=async()=>{let e=await g(`Delete “Report.docx”? This cannot be undone.`,{title:`Delete file`,tone:`danger`});i.text=`Answer: ${e}`},c=async()=>{let e=await h({title:`Update`,text:`A new version is ready.`,buttons:[{text:`Restart now`,result:`restart`},{text:`Later`,result:`later`}],tone:`info`});i.text=`Answer: ${e}`};return n({initializeComponent:t=>{{let n=e(r,{text:`Info`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]});t.controls.add(n);let l=e(r,{text:`Yes / No / Cancel`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(l);let u=e(r,{text:`Confirm delete`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});t.controls.add(u);let d=e(r,{text:`Own buttons`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]});t.controls.add(d);let f=e(`output`,{initializeComponent:e=>{e.class.add(`win-answer`),e.bindings.method(()=>i.text)}},1);t.controls.add(f)}}})}function k(){let t=null,i=null,a=0,o=()=>{let n=++a;new d({title:`Window ${n}`,showMinimize:!0,showMaximize:!0,startPosition:`manual`,left:80+n*28,top:120+n*28,width:`18rem`,minimizeTarget:i,content:e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`A modeless window, number ${n}.`)}},1)}).show(t)},s=()=>{let n=new d({title:`Level 1`,width:`22rem`}),i=()=>{new d({title:`Level 2`,closeOnOutside:!0,content:e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The form below is blocked until this one closes. A click outside closes it.`)}},1);t.controls.add(n)}},1)}).showDialog(n)};n.content=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`A modal form.`)}},1);t.controls.add(n)}},1),e(r,{text:`Open level 2`,runover:{initializeComponent:e=>{e.motif.on(`click`,i)}},childs:[]})]}),n.showDialog(t)};return n({initializeComponent:n=>{{let a=e(r,{text:`Open a window`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});n.controls.add(a);let c=e(r,{text:`Open nested modal forms`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});n.controls.add(c);let l=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>i=e,"aria-label":`Minimized windows`,role:`group`,style:`inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)`,runover:{},childs:[]});n.controls.add(l);let u=e(`div`,{ref:e=>t=e});n.controls.add(u)}}})}var A=u(Object.assign({"./examples/DefaultButtons.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { Button } from '@motifx-community/ui';\r
import { RenameForm } from './RenameForm';\r
\r
/** Enter clicks the form's accept button, Escape its cancel button; see RenameForm.tsx. */\r
export default function DefaultButtons() {\r
  const s = reactive({ renamed: '' });\r
  let host: Component<HTMLDivElement> | null = null;\r
\r
  const rename = async () => {\r
    const form = new RenameForm();\r
    const result = await form.showDialog(host!);\r
    s.renamed = result === 'ok' ? \`Renamed to “\${form.name}”.\` : 'Kept the old name.';\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Rename…" variant="outline" onclick={rename} />\r
      <output>{() => s.renamed}</output>\r
      <div ref={(c: Component<HTMLDivElement>) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/Events.tsx":`import { reactive } from '@motifx/core';\r
import { Button, MxForm, Stack } from '@motifx-community/ui';\r
\r
/** The events of a form in order; onClosing keeps it open while it has changes. */\r
export default function Events() {\r
  const s = reactive({ open: false, dirty: false, log: [] as string[] });\r
\r
  const log = (line: string) => {\r
    s.log.push(line);\r
    if (s.log.length > 6) s.log.shift();\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Open" variant="outline" onclick={() => (s.open = true)} />\r
        <output class="win-log">{() => s.log.join(' · ')}</output>\r
      </Stack>\r
      <MxForm\r
        class="win-events"\r
        title="Events"\r
        x-model={() => s.open}\r
        onLoaded={() => log('loaded')}\r
        onShown={() => log('shown')}\r
        onActivate={() => log('activate')}\r
        onDeactivate={() => log('deactivate')}\r
        onClosing={(e) => {\r
          log(\`closing (\${e.reason})\`);\r
          if (s.dirty && e.reason === 'user') e.cancel = true;\r
        }}\r
        onClosed={(e) => log(\`closed: \${e.result}\`)}\r
      >\r
        <Button text={() => (s.dirty ? 'Has changes: close is kept' : 'No changes')} toggle x-model={() => s.dirty} />\r
      </MxForm>\r
    </>\r
  );\r
}\r
`,"./examples/Frame.tsx":`import { reactive } from '@motifx/core';\r
import { Button, MxForm, Stack } from '@motifx-community/ui';\r
\r
const NoteIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M3.5 2.5h9v11h-9zM5.5 5.5h5M5.5 8h5M5.5 10.5h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />\r
  </svg>\r
);\r
\r
const SWITCHES = ['showMinimize', 'showMaximize', 'resizable', 'movable', 'useDock'] as const;\r
\r
/** A form with an icon, minimize and maximize, that moves and resizes; every part has its switch. */\r
export default function Frame() {\r
  const s = reactive({ notes: false, showMinimize: true, showMaximize: true, resizable: true, movable: true, useDock: true });\r
  let dock: Stack | null = null;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Frame switches">\r
        {SWITCHES.map((key) => (\r
          <Button key={key} text={key === 'useDock' ? 'minimize to the strip' : key} size="sm" toggle x-model={() => s[key]} />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Open notes" variant="outline" onclick={() => (s.notes = true)} />\r
      </Stack>\r
      <Stack\r
        class="win-dock"\r
        orientation="horizontal"\r
        wrap\r
        align="center"\r
        ref={(c: Stack) => (dock = c)}\r
        aria-label="Minimized windows"\r
        role="group"\r
        style="inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)"\r
      />\r
      <MxForm\r
        class="win-notes"\r
        title="Notes"\r
        icon={() => <NoteIcon />}\r
        width="22rem"\r
        showMinimize={() => s.showMinimize}\r
        showMaximize={() => s.showMaximize}\r
        resizable={() => s.resizable}\r
        movable={() => s.movable}\r
        x-model={() => s.notes}\r
        onLoaded={(e) => (e.source.minimizeTarget = () => (s.useDock ? dock : null))}\r
      >\r
        <p>Drag the title bar, pull an edge, double-click the title bar.</p>\r
      </MxForm>\r
    </>\r
  );\r
}\r
`,"./examples/GridWindow.tsx":`import type { Component } from '@motifx/core';\r
import { Button, DataGrid, MxForm } from '@motifx-community/ui';\r
import type { GridColumn } from '@motifx-community/ui';\r
\r
type Order = { id: number; customer: string; total: number };\r
\r
const orders: Order[] = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, customer: \`Customer \${(i % 40) + 1}\`, total: ((i * 37) % 900) + 100 }));\r
\r
const columns: GridColumn<Order>[] = [\r
  { field: 'id', title: 'No.', type: 'number', width: 80 },\r
  { field: 'customer', title: 'Customer', flex: 1 },\r
  { field: 'total', title: 'Total', type: 'number', format: { style: 'currency', currency: 'EUR' }, width: 130 },\r
];\r
\r
/** A window whose content is a grid: the grid fills the content area to its edges and grows with the window. */\r
export default function GridWindow() {\r
  let host: Component<HTMLDivElement> | null = null;\r
\r
  const open = () => {\r
    const form = new MxForm({\r
      title: 'Orders',\r
      showMaximize: true,\r
      width: '34rem',\r
      height: '24rem',\r
      content: <DataGrid rows={orders} rowKey="id" columns={columns} label="Orders" locale="en" />,\r
    });\r
    form.show(host!);\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Open the orders" variant="outline" onclick={open} />\r
      <div ref={(c: Component<HTMLDivElement>) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/JsxAndCode.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { Button, MxForm, Stack, TextBox, type FormResult } from '@motifx-community/ui';\r
import { RenameForm } from './RenameForm';\r
\r
/** A modeless form in JSX shown through x-model, and a form class shown modal programmatically. */\r
export default function JsxAndCode() {\r
  const s = reactive({ find: false, query: '', found: '', renamed: '' });\r
  let host: Component<HTMLDivElement> | null = null;\r
  let findForm: MxForm | null = null;\r
\r
  const findOk = new Button({ text: 'Find', tone: 'accent' });\r
  findOk.element.addEventListener('click', () => findForm?.close('ok'));\r
  const findClose = new Button({ text: 'Close' });\r
  findClose.element.addEventListener('click', () => (s.find = false));\r
  const findButtons = new Stack({ orientation: 'horizontal', wrap: true, justify: 'end' });\r
  findButtons.controls.add(findOk, findClose);\r
\r
  const rename = async () => {\r
    const form = new RenameForm();\r
    const result: FormResult = await form.showDialog(host!);\r
    s.renamed = result === 'ok' ? \`Renamed to “\${form.name}”.\` : 'Kept the old name.';\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Find…" variant="outline" onclick={() => (s.find = true)} />\r
      <MxForm\r
        class="win-find"\r
        title="Find"\r
        x-model={() => s.find}\r
        footer={findButtons}\r
        acceptButton={findOk}\r
        cancelButton={findClose}\r
        ref={(f: MxForm) => (findForm = f)}\r
        onClosed={(e) => e.result === 'ok' && (s.found = \`Searched for “\${s.query}”.\`)}\r
      >\r
        <TextBox label="&Find what" x-model={() => s.query} />\r
      </MxForm>\r
      <output class="win-found">{() => s.found}</output>\r
      <Button text="Rename… (class, modal)" variant="outline" onclick={rename} />\r
      <output class="win-renamed">{() => s.renamed}</output>\r
      <div ref={(c: Component<HTMLDivElement>) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, messageBox, uiLocale } from '@motifx-community/ui';\r
\r
/** Switches the names of the title bar buttons and of the message box buttons. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
\r
  const ask = () =>\r
    messageBox({ title: 'Unsaved changes', text: 'Save the changes before closing?', buttons: ['yes', 'no', 'cancel'], tone: 'caution' });\r
\r
  return (\r
    <>\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <Button text="Ask" variant="outline" onclick={ask} />\r
    </>\r
  );\r
}\r
`,"./examples/MessageBoxes.tsx":`import { reactive } from '@motifx/core';\r
import { Button, confirm, messageBox } from '@motifx-community/ui';\r
\r
/** A message, a question with three answers, a confirmation, and custom buttons. */\r
export default function MessageBoxes() {\r
  const answer = reactive({ text: '' });\r
\r
  const info = async () => {\r
    const result = await messageBox({ title: 'Saved', text: 'The file was saved.', tone: 'success' });\r
    answer.text = \`Answer: \${result}\`;\r
  };\r
\r
  const yesNoCancel = async () => {\r
    const result = await messageBox({ title: 'Unsaved changes', text: 'Save the changes before closing?', buttons: ['yes', 'no', 'cancel'], tone: 'caution' });\r
    answer.text = \`Answer: \${result}\`;\r
  };\r
\r
  const confirmDelete = async () => {\r
    const ok = await confirm('Delete “Report.docx”? This cannot be undone.', { title: 'Delete file', tone: 'danger' });\r
    answer.text = \`Answer: \${ok}\`;\r
  };\r
\r
  const ownButtons = async () => {\r
    const result = await messageBox({\r
      title: 'Update',\r
      text: 'A new version is ready.',\r
      buttons: [\r
        { text: 'Restart now', result: 'restart' },\r
        { text: 'Later', result: 'later' },\r
      ],\r
      tone: 'info',\r
    });\r
    answer.text = \`Answer: \${result}\`;\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Info" variant="outline" onclick={info} />\r
      <Button text="Yes / No / Cancel" variant="outline" onclick={yesNoCancel} />\r
      <Button text="Confirm delete" variant="outline" onclick={confirmDelete} />\r
      <Button text="Own buttons" variant="outline" onclick={ownButtons} />\r
      <output class="win-answer">{() => answer.text}</output>\r
    </>\r
  );\r
}\r
`,"./examples/ModalAndModeless.tsx":`import type { Component } from '@motifx/core';\r
import { Button, MxForm, Stack } from '@motifx-community/ui';\r
\r
/** Modeless windows that stack and minimize to a strip, and a modal form that opens another. */\r
export default function ModalAndModeless() {\r
  let host: Component<HTMLDivElement> | null = null;\r
  let dock: Stack | null = null;\r
  let windows = 0;\r
\r
  const openWindow = () => {\r
    const n = ++windows;\r
    const form = new MxForm({\r
      title: \`Window \${n}\`,\r
      showMinimize: true,\r
      showMaximize: true,\r
      startPosition: 'manual',\r
      left: 80 + n * 28,\r
      top: 120 + n * 28,\r
      width: '18rem',\r
      minimizeTarget: dock,\r
      content: <p>{\`A modeless window, number \${n}.\`}</p>,\r
    });\r
    form.show(host!);\r
  };\r
\r
  const openNested = () => {\r
    const outer = new MxForm({ title: 'Level 1', width: '22rem' });\r
    const openInner = () => {\r
      const inner = new MxForm({ title: 'Level 2', closeOnOutside: true, content: <p>The form below is blocked until this one closes. A click outside closes it.</p> });\r
      void inner.showDialog(outer);\r
    };\r
    outer.content = (\r
      <Stack orientation="horizontal" wrap align="center">\r
        <p>A modal form.</p>\r
        <Button text="Open level 2" onclick={openInner} />\r
      </Stack>\r
    );\r
    void outer.showDialog(host!);\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Open a window" variant="outline" onclick={openWindow} />\r
      <Button text="Open nested modal forms" variant="outline" onclick={openNested} />\r
      <Stack\r
        orientation="horizontal"\r
        wrap\r
        align="center"\r
        ref={(c: Stack) => (dock = c)}\r
        aria-label="Minimized windows"\r
        role="group"\r
        style="inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)"\r
      />\r
      <div ref={(c: Component<HTMLDivElement>) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/RenameForm.tsx":`import { reactive } from '@motifx/core';\r
import { Button, MxForm, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A form written as a class: its content comes from \`view()\`, and its buttons from the footer. */\r
export class RenameForm extends MxForm {\r
  private readonly data = reactive({ name: 'Report.docx' });\r
\r
  constructor() {\r
    super({ title: 'Rename', width: '24rem' });\r
    const ok = new Button({ text: 'Rename', tone: 'accent' });\r
    ok.element.addEventListener('click', () => this.close('ok'));\r
    const cancel = new Button({ text: 'Cancel' });\r
    cancel.element.addEventListener('click', () => this.close('cancel'));\r
    const buttons = new Stack({ orientation: 'horizontal', wrap: true, justify: 'end' });\r
    buttons.controls.add(ok, cancel);\r
    this.footer = buttons;\r
    this.acceptButton = ok;\r
    this.cancelButton = cancel;\r
  }\r
\r
  get name(): string {\r
    return this.data.name;\r
  }\r
\r
  override view() {\r
    return <TextBox label="&New name" x-model={() => this.data.name} stretch />;\r
  }\r
}\r
`})),j=[[`value`,"`Bind<boolean>`","`false`","Indicates whether it is open. `x-model` provides two-way binding, so `false` is written when the user closes it."],[`modal`,"`Bind<boolean>`","`false`","Opened through `value`, the form is modal."],[`title`,"`Bind<string>`","`''`","The title in the title bar, which also names the form. This is the same property as `text`."],[`content`,"`Bind<ComponentBase | null>`",`—`,"Content for the content area, in addition to JSX children and `view()`."],[`footer`,"`Bind<ComponentBase | null>`",`—`,`A non-scrolling row below the content, for buttons.`],[`padding`,"`Bind<LayoutSpace>`",`The theme's`,`The space inside the content area's edges, one to four values as in CSS. See [Content that fills the window](#fill).`],[`icon`,"`Bind<IconSource | null>`",`—`,`An icon at the start of the title bar.`],[`showClose`,"`Bind<boolean>`","`true`",`Shows the close button.`],[`showMinimize`,"`Bind<boolean>`","`false`",`Shows the minimize button, on modeless forms only.`],[`showMaximize`,"`Bind<boolean>`","`false`",`Shows the maximize button. Double-clicking the title bar does the same.`],[`resizable`,"`Bind<boolean>`","`true`",`Allows resizing from the edges and corners.`],[`movable`,"`Bind<boolean>`","`true`",`Allows moving by dragging the title bar, within the viewport.`],[`closeOnEscape`,"`Bind<boolean>`","`true` for modal forms, `false` for modeless forms","Closes the form with `cancel` on Escape when there is no `cancelButton`."],[`closeOnOutside`,"`Bind<boolean>`","`false`","Closes a modal form with `cancel` on a click outside it, as the close button does. A press that begins inside the form, or that closes a list open in it, does not close it."],[`acceptButton`,"`Bind<Control | null>`",`—`,`The button Enter clicks from a single-line field.`],[`cancelButton`,"`Bind<Control | null>`",`—`,`The button Escape clicks.`],[`minimizeTarget`,"`Bind<ComponentBase | null>`",`—`,`Where a minimized form leaves a chip that restores it. Without it, the form collapses to its title bar.`],[`windowState`,"`Bind<FormWindowState>`","`'normal'`","`normal`, `minimized`, `maximized`."],[`startPosition`,"`Bind<FormStartPosition>`","`'center'`","`center`, or `manual` at `left` and `top`."],[`left / top`,"`Bind<number | string>`",`—`,"With `manual`, the position from the start edge (the right edge in RTL) and the top. A number is in pixels."],[`width / height`,"`Bind<number | string>`",`Content size`,`A CSS length. A number is in pixels.`],[`alert`,"`Bind<boolean>`","`false`",'`role="alertdialog"`, for urgent content.'],[`disposeOnClose`,"`Bind<boolean>`",`see text`,"By default, a form added to the host by `show` or `showDialog` is disposed, and a JSX form is hidden."],[`enabled / disabled, visible`,`see Control`,``,`Properties shared by all controls.`]],M=[[`every prop above`,`read/write, reactive`,"Accepts a value or a function, the same as the prop. `left`, `top`, `width` and `height` track moving and resizing by the user."],[`result`,`read/write, reactive`,"How the form closed, or will close. `close()` without an argument uses this value. It is `cancel` on open."],[`isOpen, isModal, isActive`,`read-only, reactive`,`Indicate whether the form is open, whether it is modal, and whether it is the front window of the page.`],[`activeControl`,`read-only, reactive`,`The child control that has focus, or last had it.`],[`contentPart`,`read-only`,`The content area.`]],N=[[`show(host, disposeRef?)`,"`void`","Shows the form as modeless in `host` (a component or the application). It is disposed with `disposeRef`, or with the host."],[`showDialog(host, disposeRef?)`,"`Promise<FormResult>`",`Shows the form as modal and resolves with the result when it closes.`],[`close(result?)`,"`boolean`","Closes it. Returns `false` if `onClosing` canceled the close."],[`activate()`,"`void`",`Brings it to the front with focus on its last active control.`],[`minimize(), maximize(), restore()`,"`void`","These set `windowState`."],[`center()`,"`void`",`Centers it in the viewport.`],[`restoreFocus()`,"`boolean`",`Returns focus to its last active control.`]],P=[[`onLoaded(e)`,`Runs before the first show, and is where to populate the form.`],[`onShown(e)`,`Occurs after it is shown.`],[`onActivate(e) / onDeactivate(e)`,`Occur when it becomes the front window and when another window takes over.`],[`onClosing(e)`,"Occurs before it closes. `e`: `{ result, reason, source, cancel }`. Set `cancel = true` to keep it open, unless its owner is being disposed."],[`onClosed(e)`,"Occurs after it closes. `e`: `{ result, reason, source }`, where `reason` is `user` (close button, Escape, a click outside), `code` or `owner`."]],F=[[`messageBox(options)`,"`Promise<FormResult>`","Shows a modal message: `title`, `text`, `buttons` (`ok`, `cancel`, `yes`, `no` or `{ text, result, tone }`), `tone` (`info`, `success`, `caution`, `danger`), `defaultButton` and `host`."],[`confirm(text, options?)`,"`Promise<boolean>`","Shows OK and Cancel, and resolves to `true` for OK."]],I=[[`Tab / Shift + Tab`,`Inside a modal form, Tab cycles within it. From a modeless form, it continues to the page.`],[`Escape`,"Clicks `cancelButton`. Otherwise, it closes the form when `closeOnEscape` is on, which is the default for modal forms."],[`Enter`,"In a single-line field, clicks `acceptButton`. This does not apply in a text area or on a button."],["Alt + key (`&Name`)",`Access keys work inside the front window. While a modal form is open, they work only inside it.`],[`Moving, resizing`,"Moved and resized with the pointer. There are no built-in keys, but an application can add them with `form.addShortcut(...)` and the `left`, `top`, `width` and `height` properties."]],L=[[`Element`,"A native `<dialog>`, using `showModal()` for a modal form, which makes the page inert, and `show()` for a modeless one."],[`Role and name`,'`role="dialog"` (`alertdialog` with `alert`), `aria-modal="true"` when modal, and named by its title through `aria-labelledby`.'],[`Description`,"A message box is described by its text (`aria-describedby`)."],[`Focus`,"On open, focus goes to `[autofocus]`, the first field, the accept button or the first control. On close, it returns to where it was. It never falls to `<body>`."],[`Title bar buttons`,"Named from `uiLocale` (Minimize, Maximize, Restore, Close)."],[`Motion`,`A short fade using the motion tokens, removed when the user prefers reduced motion.`]],R=[[`.mx-form`,"The `<dialog>`. `data-state` (`normal`, `minimized`, `maximized`), `data-modal`, `data-active`, `data-placed`, `data-docked`, `data-resizable`, `data-movable`, `data-dragging`."],[`.mx-form__bar, .mx-form__icon, .mx-form__title, .mx-form__tools`,`The title bar and its parts.`],[`.mx-form__content, .mx-form__footer`,`The content area and the button row.`],[`.mx-form__frame, .mx-form__resize[data-edge]`,`The resize handles.`],[`.mx-form-chip`,"The chip a minimized form leaves in its `minimizeTarget`."],[`.mx-message-box, .mx-message-box__icon, .mx-message-box__text`,"The content of a message box, with `data-tone`."],[`--_mx-w, --_mx-h, --_mx-x, --_mx-y`,`The size and position the form sets on itself.`]],z=[[`window.scrim, window.surface`,"Units: the backdrop of a modal form, and the surface (`active`, `dialog` for a modal form, `maximized`)."],[`window.bar, window.icon, window.title, window.tools`,"Units: the title bar (`active`, `dialog`), its icon, the title (`dialog`) and its buttons."],[`window.body, window.footer, window.grip`,"Units: the content area, the button row and the resize grips (`corner`)."],[`window.bar-height, window.title-align, window.tools-order`,"The title bar height (from the design system `bar.*` tokens), and the position of the title and its buttons."],[`window.min-width, window.min-height, window.viewport-margin`,`The minimum size and the margin kept around the form.`],[`window.resize-edge, window.enter-offset`,`The resize handles, and the distance it animates in from.`],[`window.message, window.message-icon, window.message-width`,`Message boxes: units for the content and its tone glyph (per tone), and their width.`]];function B(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:"A window or dialog built on the native `<dialog>` element. A single form can be shown as modeless or modal, depending on how you open it. It has a title bar, can be moved, resized, minimized and maximized, and Enter and Escape activate its buttons. Forms can open other forms, and `messageBox` and `confirm` cover common prompts.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { MxForm, messageBox, confirm, type FormResult } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"In JSX, `x-model` shows the form while the value is true and writes `false` when the user closes it. The form is hidden rather than disposed, and it lives with its parent. Programmatically, a form, usually a class with a `view()` method, opens with `show(host)` or `showDialog(host)`. It is added to the host and disposed when it closes.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`JsxAndCode.tsx`,`RenameForm.tsx`),runover:{},childs:[e(E,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`modal`,title:`Modal and modeless`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`show()` keeps the page usable. Several modeless windows can stack, and clicking one brings it to the front. `showDialog()` blocks everything else until it closes, and a modal form opened from another modal form blocks that form too. With `closeOnOutside`, a click outside a modal form closes it, as Level 2 does here.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`ModalAndModeless.tsx`),runover:{},childs:[e(k,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`frame`,title:`Title bar and frame`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The title bar shows the icon, the title and the buttons you enable. The form moves by its title bar and stays inside the viewport. It resizes from its edges and corners, down to the `window.min-*` tokens. Each of these features has its own setting.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`Frame.tsx`),stack:!0,runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`buttons`,title:`Default and cancel buttons`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Enter in a single-line field clicks `acceptButton`, and Escape clicks `cancelButton`. Without a cancel button, `closeOnEscape` decides. It is on for modal forms and off for modeless ones.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`DefaultButtons.tsx`,`RenameForm.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`fill`,title:`Content that fills the window`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Content taller than the window scrolls in the content area, its padding scrolling with it. Content that is only a part that scrolls by itself (`DataGrid`, `PivotGrid`, `TreeView`, `ScrollView`, `Scheduler`, `Chat`, `Diagram`, `TabDocumentManager`, `SplitContainer`, `DockPanel`, `TileView` or a scrolling `Panel`) has no padding around it: the part fills the content area, grows with the window, and its scroll bar stands at the window's edge. `padding` sets the space for any content and takes precedence.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A control with `flush` sits on the window's edges over the padding, under the title bar and over the buttons row (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`GridWindow.tsx`),runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`events`,title:`Events`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`onClosing` can keep the form open, in this case while it has unsaved changes. `reason` distinguishes a user action (close button, Escape, a click outside) from a programmatic close and from the owner being disposed.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`Events.tsx`),stack:!0,runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(a,{anchor:`message`,title:`Message boxes`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`messageBox` shows a modal message with buttons and resolves with the result of the button pressed. `confirm` asks OK or Cancel and resolves to `true` or `false`. Caution and danger boxes are alert dialogs, and a danger box starts on its safe button.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`MessageBoxes.tsx`),runover:{},childs:[e(O,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:I,runover:{},childs:[]})]});t.controls.add(g);let _=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:L,runover:{},childs:[]})]});t.controls.add(_);let b=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The title bar buttons and the `ok`, `cancel`, `yes` and `no` buttons of a message box get their names from `uiLocale.strings`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:A(`Localization.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(b);let x=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:R,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:z,runover:{},childs:[]})]});t.controls.add(x);let C=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:M,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:N,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:P,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Helper functions`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Function`,`Returns`,`Description`],rows:F,runover:{},childs:[]})]});t.controls.add(C)}}})}export{B as default};