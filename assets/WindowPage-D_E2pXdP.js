import{I as e,er as t,n,rr as r,tr as i}from"./next-id-CYBuPU0a.js";import{t as a}from"./TextBox-B6d7I4pk.js";import{t as o}from"./MxForm-DapXDwOh.js";import{t as s}from"./DataGrid-CPT6bitf.js";import{t as c}from"./message-box-BdIQrhma.js";import{t as l}from"./confirm--6w4E6hC.js";import{t as u}from"./Stack-B4tMrwbN.js";import{i as d,n as f,o as p,r as m,t as h}from"./docs-DzjEcYzO.js";import{t as g}from"./sources-BXVvOiIY.js";var _=`import { reactive, type Component } from '@motifx/core';\r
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
`,v=`import { reactive } from '@motifx/core';\r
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
`,y=`import { reactive } from '@motifx/core';\r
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
`,b=`import type { Component } from '@motifx/core';\r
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
`,x=`import { reactive, type Component } from '@motifx/core';\r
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
`,S=`import { reactive } from '@motifx/core';\r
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
`,C=`import { reactive } from '@motifx/core';\r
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
`,w=`import type { Component } from '@motifx/core';\r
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
      const inner = new MxForm({ title: 'Level 2', content: <p>The form below is blocked until this one closes.</p> });\r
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
`,T=`import { reactive } from '@motifx/core';\r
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
`,E=class extends o{constructor(){super({title:`Rename`,width:`24rem`}),this.data=r({name:`Report.docx`});let e=new n({text:`Rename`,tone:`accent`});e.element.addEventListener(`click`,()=>this.close(`ok`));let t=new n({text:`Cancel`});t.element.addEventListener(`click`,()=>this.close(`cancel`));let i=new u({orientation:`horizontal`,wrap:!0,justify:`end`});i.controls.add(e,t),this.footer=i,this.acceptButton=e,this.cancelButton=t}get name(){return this.data.name}view(){return t(a,{label:`&New name`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>this.data.name,e=>{let t=this.data;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]})}};function D(){let e=r({renamed:``}),a=null,o=async()=>{let t=new E,n=await t.showDialog(a);e.renamed=n===`ok`?`Renamed to “${t.name}”.`:`Kept the old name.`};return i({initializeComponent:r=>{{let i=t(n,{text:`Rename…`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});r.controls.add(i);let s=t(`output`,{initializeComponent:t=>{t.bindings.method(()=>e.renamed)}},1);r.controls.add(s);let c=t(`div`,{ref:e=>a=e});r.controls.add(c)}}})}function O(){let e=r({open:!1,dirty:!1,log:[]}),a=t=>{e.log.push(t),e.log.length>6&&e.log.shift()};return i({initializeComponent:r=>{{let i=t(u,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:`Open`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.open=!0)}},childs:[]}),t(`output`,{initializeComponent:t=>{t.class.add(`win-log`),t.bindings.method(()=>e.log.join(` · `))}},1)]});r.controls.add(i);let s=t(o,{class:`win-events`,title:`Events`,onLoaded:()=>a(`loaded`),onShown:()=>a(`shown`),onActivate:()=>a(`activate`),onDeactivate:()=>a(`deactivate`),onClosing:t=>{a(`closing (${t.reason})`),e.dirty&&t.reason===`user`&&(t.cancel=!0)},onClosed:e=>a(`closed: ${e.result}`),runover:{initializeComponent:t=>{t.bindings.model(()=>e.open,t=>{let n=e;n!=null&&typeof n.open!=`function`&&(n.open=t)})}},childs:[t(n,{text:()=>e.dirty?`Has changes: close is kept`:`No changes`,toggle:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.dirty,t=>{let n=e;n!=null&&typeof n.dirty!=`function`&&(n.dirty=t)})}},childs:[]})]});r.controls.add(s)}}})}var k=()=>t(`svg`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let n=t(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M3.5 2.5h9v11h-9zM5.5 5.5h5M5.5 8h5M5.5 10.5h3`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.3`,"stroke-linejoin":`round`})}});e.controls.add(n)}}),A=[`showMinimize`,`showMaximize`,`resizable`,`movable`,`useDock`];function j(){let e=r({notes:!1,showMinimize:!0,showMaximize:!0,resizable:!0,movable:!0,useDock:!0}),a=null;return i({initializeComponent:r=>{{let i=t(u,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Frame switches`,runover:{},childs:[t({initializeComponent:r=>{r.bindings.list(()=>A??[],r=>t(n,{indexkey:()=>r,text:()=>r===`useDock`?`minimize to the strip`:r,size:`sm`,toggle:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e[r],t=>{let n=e;n!=null&&typeof n[r]!=`function`&&(n[r]=t)})}},childs:[]}))}})]});r.controls.add(i);let s=t(u,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:`Open notes`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.notes=!0)}},childs:[]})]});r.controls.add(s);let c=t(u,{class:`win-dock`,orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>a=e,"aria-label":`Minimized windows`,role:`group`,style:`inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)`,runover:{},childs:[]});r.controls.add(c);let l=t(o,{class:`win-notes`,title:`Notes`,icon:()=>t(k,{runover:{},childs:[]}),width:`22rem`,showMinimize:()=>e.showMinimize,showMaximize:()=>e.showMaximize,resizable:()=>e.resizable,movable:()=>e.movable,onLoaded:t=>t.source.minimizeTarget=()=>e.useDock?a:null,runover:{initializeComponent:t=>{t.bindings.model(()=>e.notes,t=>{let n=e;n!=null&&typeof n.notes!=`function`&&(n.notes=t)})}},childs:[t(`p`,{initializeComponent:e=>{let n=t(`text`,{initializeComponent:e=>{e.setText(`Drag the title bar, pull an edge, double-click the title bar.`)}},1);e.controls.add(n)}},1)]});r.controls.add(l)}}})}var M=Array.from({length:300},(e,t)=>({id:t+1,customer:`Customer ${t%40+1}`,total:t*37%900+100})),N=[{field:`id`,title:`No.`,type:`number`,width:80},{field:`customer`,title:`Customer`,flex:1},{field:`total`,title:`Total`,type:`number`,format:{style:`currency`,currency:`EUR`},width:130}];function P(){let e=null,r=()=>{new o({title:`Orders`,showMaximize:!0,width:`34rem`,height:`24rem`,content:t(s,{rows:M,rowKey:`id`,columns:N,label:`Orders`,locale:`en`,runover:{},childs:[]})}).show(e)};return i({initializeComponent:i=>{{let a=t(n,{text:`Open the orders`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,r)}},childs:[]});i.controls.add(a);let o=t(`div`,{ref:t=>e=t});i.controls.add(o)}}})}function F(){let e=r({find:!1,query:``,found:``,renamed:``}),s=null,c=null,l=new n({text:`Find`,tone:`accent`});l.element.addEventListener(`click`,()=>c?.close(`ok`));let d=new n({text:`Close`});d.element.addEventListener(`click`,()=>e.find=!1);let f=new u({orientation:`horizontal`,wrap:!0,justify:`end`});f.controls.add(l,d);let p=async()=>{let t=new E,n=await t.showDialog(s);e.renamed=n===`ok`?`Renamed to “${t.name}”.`:`Kept the old name.`};return i({initializeComponent:r=>{{let i=t(n,{text:`Find…`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.find=!0)}},childs:[]});r.controls.add(i);let u=t(o,{class:`win-find`,title:`Find`,footer:f,acceptButton:l,cancelButton:d,ref:e=>c=e,onClosed:t=>t.result===`ok`&&(e.found=`Searched for “${e.query}”.`),runover:{initializeComponent:t=>{t.bindings.model(()=>e.find,t=>{let n=e;n!=null&&typeof n.find!=`function`&&(n.find=t)})}},childs:[t(a,{label:`&Find what`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.query,t=>{let n=e;n!=null&&typeof n.query!=`function`&&(n.query=t)})}},childs:[]})]});r.controls.add(u);let m=t(`output`,{initializeComponent:t=>{t.class.add(`win-found`),t.bindings.method(()=>e.found)}},1);r.controls.add(m);let h=t(n,{text:`Rename… (class, modal)`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,p)}},childs:[]});r.controls.add(h);let g=t(`output`,{initializeComponent:t=>{t.class.add(`win-renamed`),t.bindings.method(()=>e.renamed)}},1);r.controls.add(g);let _=t(`div`,{ref:e=>s=e});r.controls.add(_)}}})}function I(){let a=r({lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,e.use(a.lang)},s=()=>c({title:`Unsaved changes`,text:`Save the changes before closing?`,buttons:[`yes`,`no`,`cancel`],tone:`caution`});return i({initializeComponent:e=>{{let r=t(n,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});e.controls.add(r);let i=t(n,{text:`Ask`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});e.controls.add(i)}}})}function L(){let e=r({text:``}),a=async()=>{let t=await c({title:`Saved`,text:`The file was saved.`,tone:`success`});e.text=`Answer: ${t}`},o=async()=>{let t=await c({title:`Unsaved changes`,text:`Save the changes before closing?`,buttons:[`yes`,`no`,`cancel`],tone:`caution`});e.text=`Answer: ${t}`},s=async()=>{let t=await l(`Delete “Report.docx”? This cannot be undone.`,{title:`Delete file`,tone:`danger`});e.text=`Answer: ${t}`},u=async()=>{let t=await c({title:`Update`,text:`A new version is ready.`,buttons:[{text:`Restart now`,result:`restart`},{text:`Later`,result:`later`}],tone:`info`});e.text=`Answer: ${t}`};return i({initializeComponent:r=>{{let i=t(n,{text:`Info`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]});r.controls.add(i);let c=t(n,{text:`Yes / No / Cancel`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});r.controls.add(c);let l=t(n,{text:`Confirm delete`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});r.controls.add(l);let d=t(n,{text:`Own buttons`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,u)}},childs:[]});r.controls.add(d);let f=t(`output`,{initializeComponent:t=>{t.class.add(`win-answer`),t.bindings.method(()=>e.text)}},1);r.controls.add(f)}}})}function R(){let e=null,r=null,a=0,s=()=>{let n=++a;new o({title:`Window ${n}`,showMinimize:!0,showMaximize:!0,startPosition:`manual`,left:80+n*28,top:120+n*28,width:`18rem`,minimizeTarget:r,content:t(`p`,{initializeComponent:e=>{e.bindings.method(()=>`A modeless window, number ${n}.`)}},1)}).show(e)},c=()=>{let r=new o({title:`Level 1`,width:`22rem`}),i=()=>{new o({title:`Level 2`,content:t(`p`,{initializeComponent:e=>{let n=t(`text`,{initializeComponent:e=>{e.setText(`The form below is blocked until this one closes.`)}},1);e.controls.add(n)}},1)}).showDialog(r)};r.content=t(u,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(`text`,{initializeComponent:e=>{e.setText(`A modal form.`)}},1);e.controls.add(n)}},1),t(n,{text:`Open level 2`,runover:{initializeComponent:e=>{e.motif.on(`click`,i)}},childs:[]})]}),r.showDialog(e)};return i({initializeComponent:i=>{{let a=t(n,{text:`Open a window`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});i.controls.add(a);let o=t(n,{text:`Open nested modal forms`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]});i.controls.add(o);let l=t(u,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>r=e,"aria-label":`Minimized windows`,role:`group`,style:`inline-size: 100%; min-block-size: var(--mx-control-height-md); padding: var(--mx-space-2); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-md)`,runover:{},childs:[]});i.controls.add(l);let d=t(`div`,{ref:t=>e=t});i.controls.add(d)}}})}var z=g(Object.assign({"./examples/DefaultButtons.tsx":_,"./examples/Events.tsx":v,"./examples/Frame.tsx":y,"./examples/GridWindow.tsx":b,"./examples/JsxAndCode.tsx":x,"./examples/Localization.tsx":S,"./examples/MessageBoxes.tsx":C,"./examples/ModalAndModeless.tsx":w,"./examples/RenameForm.tsx":T})),B=[[`value`,"`Bind<boolean>`","`false`","Indicates whether it is open. `x-model` provides two-way binding, so `false` is written when the user closes it."],[`modal`,"`Bind<boolean>`","`false`","Opened through `value`, the form is modal."],[`title`,"`Bind<string>`","`''`","The title in the title bar, which also names the form. This is the same property as `text`."],[`content`,"`Bind<ComponentBase | null>`",`—`,"Content for the content area, in addition to JSX children and `view()`."],[`footer`,"`Bind<ComponentBase | null>`",`—`,`A non-scrolling row below the content, for buttons.`],[`padding`,"`Bind<LayoutSpace>`",`The theme's`,`The space inside the content area's edges, one to four values as in CSS. See [Content that fills the window](#fill).`],[`icon`,"`Bind<IconSource | null>`",`—`,`An icon at the start of the title bar.`],[`showClose`,"`Bind<boolean>`","`true`",`Shows the close button.`],[`showMinimize`,"`Bind<boolean>`","`false`",`Shows the minimize button, on modeless forms only.`],[`showMaximize`,"`Bind<boolean>`","`false`",`Shows the maximize button. Double-clicking the title bar does the same.`],[`resizable`,"`Bind<boolean>`","`true`",`Allows resizing from the edges and corners.`],[`movable`,"`Bind<boolean>`","`true`",`Allows moving by dragging the title bar, within the viewport.`],[`closeOnEscape`,"`Bind<boolean>`","`true` for modal forms, `false` for modeless forms","Closes the form with `cancel` on Escape when there is no `cancelButton`."],[`acceptButton`,"`Bind<Control | null>`",`—`,`The button Enter clicks from a single-line field.`],[`cancelButton`,"`Bind<Control | null>`",`—`,`The button Escape clicks.`],[`minimizeTarget`,"`Bind<ComponentBase | null>`",`—`,`Where a minimized form leaves a chip that restores it. Without it, the form collapses to its title bar.`],[`windowState`,"`Bind<FormWindowState>`","`'normal'`","`normal`, `minimized`, `maximized`."],[`startPosition`,"`Bind<FormStartPosition>`","`'center'`","`center`, or `manual` at `left` and `top`."],[`left / top`,"`Bind<number | string>`",`—`,"With `manual`, the position from the start edge (the right edge in RTL) and the top. A number is in pixels."],[`width / height`,"`Bind<number | string>`",`Content size`,`A CSS length. A number is in pixels.`],[`alert`,"`Bind<boolean>`","`false`",'`role="alertdialog"`, for urgent content.'],[`disposeOnClose`,"`Bind<boolean>`",`see text`,"By default, a form added to the host by `show` or `showDialog` is disposed, and a JSX form is hidden."],[`enabled / disabled, visible`,`see Control`,``,`Properties shared by all controls.`]],V=[[`every prop above`,`read/write, reactive`,"Accepts a value or a function, the same as the prop. `left`, `top`, `width` and `height` track moving and resizing by the user."],[`result`,`read/write, reactive`,"How the form closed, or will close. `close()` without an argument uses this value. It is `cancel` on open."],[`isOpen, isModal, isActive`,`read-only, reactive`,`Indicate whether the form is open, whether it is modal, and whether it is the front window of the page.`],[`activeControl`,`read-only, reactive`,`The child control that has focus, or last had it.`],[`contentPart`,`read-only`,`The content area.`]],H=[[`show(host, disposeRef?)`,"`void`","Shows the form as modeless in `host` (a component or the application). It is disposed with `disposeRef`, or with the host."],[`showDialog(host, disposeRef?)`,"`Promise<FormResult>`",`Shows the form as modal and resolves with the result when it closes.`],[`close(result?)`,"`boolean`","Closes it. Returns `false` if `onClosing` canceled the close."],[`activate()`,"`void`",`Brings it to the front with focus on its last active control.`],[`minimize(), maximize(), restore()`,"`void`","These set `windowState`."],[`center()`,"`void`",`Centers it in the viewport.`],[`restoreFocus()`,"`boolean`",`Returns focus to its last active control.`]],U=[[`onLoaded(e)`,`Runs before the first show, and is where to populate the form.`],[`onShown(e)`,`Occurs after it is shown.`],[`onActivate(e) / onDeactivate(e)`,`Occur when it becomes the front window and when another window takes over.`],[`onClosing(e)`,"Occurs before it closes. `e`: `{ result, reason, source, cancel }`. Set `cancel = true` to keep it open, unless its owner is being disposed."],[`onClosed(e)`,"Occurs after it closes. `e`: `{ result, reason, source }`, where `reason` is `user` (close button, Escape), `code` or `owner`."]],W=[[`messageBox(options)`,"`Promise<FormResult>`","Shows a modal message: `title`, `text`, `buttons` (`ok`, `cancel`, `yes`, `no` or `{ text, result, tone }`), `tone` (`info`, `success`, `caution`, `danger`), `defaultButton` and `host`."],[`confirm(text, options?)`,"`Promise<boolean>`","Shows OK and Cancel, and resolves to `true` for OK."]],G=[[`Tab / Shift + Tab`,`Inside a modal form, Tab cycles within it. From a modeless form, it continues to the page.`],[`Escape`,"Clicks `cancelButton`. Otherwise, it closes the form when `closeOnEscape` is on, which is the default for modal forms."],[`Enter`,"In a single-line field, clicks `acceptButton`. This does not apply in a text area or on a button."],["Alt + key (`&Name`)",`Access keys work inside the front window. While a modal form is open, they work only inside it.`],[`Moving, resizing`,"Moved and resized with the pointer. There are no built-in keys, but an application can add them with `form.addShortcut(...)` and the `left`, `top`, `width` and `height` properties."]],K=[[`Element`,"A native `<dialog>`, using `showModal()` for a modal form, which makes the page inert, and `show()` for a modeless one."],[`Role and name`,'`role="dialog"` (`alertdialog` with `alert`), `aria-modal="true"` when modal, and named by its title through `aria-labelledby`.'],[`Description`,"A message box is described by its text (`aria-describedby`)."],[`Focus`,"On open, focus goes to `[autofocus]`, the first field, the accept button or the first control. On close, it returns to where it was. It never falls to `<body>`."],[`Title bar buttons`,"Named from `uiLocale` (Minimize, Maximize, Restore, Close)."],[`Motion`,`A short fade using the motion tokens, removed when the user prefers reduced motion.`]],q=[[`.mx-form`,"The `<dialog>`. `data-state` (`normal`, `minimized`, `maximized`), `data-modal`, `data-active`, `data-placed`, `data-docked`, `data-resizable`, `data-movable`, `data-dragging`."],[`.mx-form__bar, .mx-form__icon, .mx-form__title, .mx-form__tools`,`The title bar and its parts.`],[`.mx-form__content, .mx-form__footer`,`The content area and the button row.`],[`.mx-form__frame, .mx-form__resize[data-edge]`,`The resize handles.`],[`.mx-form-chip`,"The chip a minimized form leaves in its `minimizeTarget`."],[`.mx-message-box, .mx-message-box__icon, .mx-message-box__text`,"The content of a message box, with `data-tone`."],[`--_mx-w, --_mx-h, --_mx-x, --_mx-y`,`The size and position the form sets on itself.`]],J=[[`window.scrim, window.surface`,"Units: the backdrop of a modal form, and the surface (`active`, `dialog` for a modal form, `maximized`)."],[`window.bar, window.icon, window.title, window.tools`,"Units: the title bar (`active`, `dialog`), its icon, the title (`dialog`) and its buttons."],[`window.body, window.footer, window.grip`,"Units: the content area, the button row and the resize grips (`corner`)."],[`window.bar-height, window.title-align, window.tools-order`,"The title bar height (from the design system `bar.*` tokens), and the position of the title and its buttons."],[`window.min-width, window.min-height, window.viewport-margin`,`The minimum size and the margin kept around the form.`],[`window.resize-edge, window.enter-offset`,`The resize handles, and the distance it animates in from.`],[`window.message, window.message-icon, window.message-width`,`Message boxes: units for the content and its tone glyph (per tone), and their width.`]];function Y(){return i({initializeComponent:e=>{{let n=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(m,{text:"A window or dialog built on the native `<dialog>` element. A single form can be shown as modeless or modal, depending on how you open it. It has a title bar, can be moved, resized, minimized and maximized, and Enter and Escape activate its buttons. Forms can open other forms, and `messageBox` and `confirm` cover common prompts.",runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(n);let r=t(d,{anchor:`import`,title:`Import`,runover:{},childs:[t(p,{code:`
import { MxForm, messageBox, confirm, type FormResult } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(r);let i=t(d,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"In JSX, `x-model` shows the form while the value is true and writes `false` when the user closes it. The form is hidden rather than disposed, and it lives with its parent. Programmatically, a form, usually a class with a `view()` method, opens with `show(host)` or `showDialog(host)`. It is added to the host and disposed when it closes.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`JsxAndCode.tsx`,`RenameForm.tsx`),runover:{},childs:[t(F,{runover:{},childs:[]})]})]});e.controls.add(i);let a=t(d,{anchor:`modal`,title:`Modal and modeless`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"`show()` keeps the page usable. Several modeless windows can stack, and clicking one brings it to the front. `showDialog()` blocks everything else until it closes, and a modal form opened from another modal form blocks that form too.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`ModalAndModeless.tsx`),runover:{},childs:[t(R,{runover:{},childs:[]})]})]});e.controls.add(a);let o=t(d,{anchor:`frame`,title:`Title bar and frame`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"The title bar shows the icon, the title and the buttons you enable. The form moves by its title bar and stays inside the viewport. It resizes from its edges and corners, down to the `window.min-*` tokens. Each of these features has its own setting.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`Frame.tsx`),stack:!0,runover:{},childs:[t(j,{runover:{},childs:[]})]})]});e.controls.add(o);let s=t(d,{anchor:`buttons`,title:`Default and cancel buttons`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"Enter in a single-line field clicks `acceptButton`, and Escape clicks `cancelButton`. Without a cancel button, `closeOnEscape` decides. It is on for modal forms and off for modeless ones.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`DefaultButtons.tsx`,`RenameForm.tsx`),runover:{},childs:[t(D,{runover:{},childs:[]})]})]});e.controls.add(s);let c=t(d,{anchor:`fill`,title:`Content that fills the window`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"Content taller than the window scrolls in the content area, its padding scrolling with it. Content that is only a part that scrolls by itself (`DataGrid`, `PivotGrid`, `TreeView`, `ScrollView`, `Scheduler`, `Chat`, `Diagram`, `TabDocumentManager`, `SplitContainer`, `DockPanel`, `TileView` or a scrolling `Panel`) has no padding around it: the part fills the content area, grows with the window, and its scroll bar stands at the window's edge. `padding` sets the space for any content and takes precedence.",runover:{},childs:[]});e.controls.add(n)}},1),t(`p`,{initializeComponent:e=>{let n=t(m,{text:"A control with `flush` sits on the window's edges over the padding, under the title bar and over the buttons row (see [Control](/control#flush)).",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`GridWindow.tsx`),runover:{},childs:[t(P,{runover:{},childs:[]})]})]});e.controls.add(c);let l=t(d,{anchor:`events`,title:`Events`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"`onClosing` can keep the form open, in this case while it has unsaved changes. `reason` distinguishes a user action (close button, Escape) from a programmatic close and from the owner being disposed.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`Events.tsx`),stack:!0,runover:{},childs:[t(O,{runover:{},childs:[]})]})]});e.controls.add(l);let u=t(d,{anchor:`message`,title:`Message boxes`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"`messageBox` shows a modal message with buttons and resolves with the result of the button pressed. `confirm` asks OK or Cancel and resolves to `true` or `false`. Caution and danger boxes are alert dialogs, and a danger box starts on its safe button.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`MessageBoxes.tsx`),runover:{},childs:[t(L,{runover:{},childs:[]})]})]});e.controls.add(u);let g=t(d,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[t(h,{head:[`Key`,`Description`],rows:G,runover:{},childs:[]})]});e.controls.add(g);let _=t(d,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[t(h,{head:[`Topic`,`Details`],rows:K,runover:{},childs:[]})]});e.controls.add(_);let v=t(d,{anchor:`i18n`,title:`Localization`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(m,{text:"The title bar buttons and the `ok`, `cancel`, `yes` and `no` buttons of a message box get their names from `uiLocale.strings`.",runover:{},childs:[]});e.controls.add(n)}},1),t(f,{files:z(`Localization.tsx`),runover:{},childs:[t(I,{runover:{},childs:[]})]})]});e.controls.add(v);let y=t(d,{anchor:`styling`,title:`Styling`,runover:{},childs:[t(h,{head:[`Hook`,`Description`],rows:q,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Token`,`Description`],rows:J,runover:{},childs:[]})]});e.controls.add(y);let b=t(d,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Prop`,`Type`,`Default`,`Description`],rows:B,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Properties`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Property`,`Access`,`Description`],rows:V,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Methods`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Method`,`Returns`,`Description`],rows:H,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Events`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Event`,`When`],rows:U,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(m,{text:`Helper functions`,runover:{},childs:[]});e.controls.add(n)}},1),t(h,{head:[`Function`,`Returns`,`Description`],rows:W,runover:{},childs:[]})]});e.controls.add(b)}}})}export{Y as default};