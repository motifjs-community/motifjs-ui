import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./BottomSheet-BRBZr4SC.js";import{t as f}from"./RadioGroup-DRvDuSSP.js";import{t as p}from"./Stack-C8j7XL47.js";import{t as m}from"./Switch-D8T4-Lyk.js";import{t as h}from"./TextBox-CvilYyPJ.js";var g=Array.from({length:30},(e,t)=>({id:t+1,text:`Place ${t+1}`}));function _(){let i=t({open:!0,detent:`peek`,modal:!1,handle:!0,draggable:!0,content:!0,swipe:!0,back:!0}),a;return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`lg`,runover:{},childs:[e(m,{label:`Modal`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.modal,e=>{let t=i;t!=null&&typeof t.modal!=`function`&&(t.modal=e)})}},childs:[]}),e(m,{label:`Handle`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.handle,e=>{let t=i;t!=null&&typeof t.handle!=`function`&&(t.handle=e)})}},childs:[]}),e(m,{label:`Draggable`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.draggable,e=>{let t=i;t!=null&&typeof t.draggable!=`function`&&(t.draggable=e)})}},childs:[]}),e(m,{label:`Content drags it`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.content,e=>{let t=i;t!=null&&typeof t.content!=`function`&&(t.content=e)})}},childs:[]}),e(m,{label:`Swipe down closes`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.swipe,e=>{let t=i;t!=null&&typeof t.swipe!=`function`&&(t.swipe=e)})}},childs:[]}),e(m,{label:`Back button closes`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.back,e=>{let t=i;t!=null&&typeof t.back!=`function`&&(t.back=e)})}},childs:[]})]});t.controls.add(n);let o=e(p,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(f,{label:`Height`,orientation:`horizontal`,items:[{value:`peek`,text:`Peek`},{value:`half`,text:`Half`},{value:`full`,text:`Full`}],itemText:`text`,itemValue:`value`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.detent,e=>{let t=i;t!=null&&typeof t.detent!=`function`&&(t.detent=e)})}},childs:[]}),e(r,{text:`Open`,variant:`outline`,enabled:()=>!i.open,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]})]});t.controls.add(o);let s=e(`div`,{ref:e=>a=e,initializeComponent:t=>{t.style(`position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)`),t.class.add(`sheet-frame`);let n=e(`p`,{initializeComponent:t=>{t.style(`padding: var(--mx-space-4)`);let n=e(`text`,{initializeComponent:e=>{e.setText(`The page under the sheet. Non-modal, it stays usable.`)}},1);t.controls.add(n)}},1);t.controls.add(n)}});t.controls.add(s);let c=e(d,{title:`Nearby`,label:`Nearby places`,container:()=>a,detents:[`peek`,`half`,`full`],detent:()=>i.detent,onDetentChanged:e=>i.detent=e.to,modal:()=>i.modal,showHandle:()=>i.handle,draggable:()=>i.draggable,dragContent:()=>i.content,swipeToClose:()=>i.swipe,closeOnBack:()=>i.back,runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(`ul`,{initializeComponent:t=>{t.style(`margin: 0; padding: 0; list-style: none`);let n=e({initializeComponent:t=>{t.bindings.list(()=>g??[],t=>e(`li`,{indexkey:()=>t.id,initializeComponent:n=>{n.style(`padding-block: var(--mx-space-2); border-block-end: var(--mx-border-width-1) solid var(--mx-color-stroke-divider)`);let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}}))}});t.controls.add(n)}},1)]});t.controls.add(c)}}})}function v(){let i=t({open:!1,keep:!1,notFull:!1,log:[]}),a,o=e=>{i.log.push(e),i.log.length>6&&i.log.shift()};return n({initializeComponent:t=>{{let n=e(p,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`lg`,runover:{},childs:[e(r,{text:`Open`,variant:`outline`,enabled:()=>!i.open,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]}),e(m,{label:`Keep it open`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.keep,e=>{let t=i;t!=null&&typeof t.keep!=`function`&&(t.keep=e)})}},childs:[]}),e(m,{label:`Not full`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.notFull,e=>{let t=i;t!=null&&typeof t.notFull!=`function`&&(t.notFull=e)})}},childs:[]})]});t.controls.add(n);let s=e(`output`,{initializeComponent:e=>{e.bindings.method(()=>i.log.join(` · `)||`No events yet.`)}},1);t.controls.add(s);let c=e(`div`,{ref:e=>a=e,initializeComponent:e=>{e.style(`position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)`)}});t.controls.add(c);let l=e(d,{title:`Events`,showClose:!0,container:()=>a,detents:[`half`,`full`],onOpening:()=>o(`opening`),onOpened:()=>o(`opened`),onDetentChanging:e=>{o(`detentChanging ${e.from} → ${e.to}`),i.notFull&&e.to===`full`&&(e.cancel=!0)},onDetentChanged:e=>o(`detentChanged ${e.to}`),onClosing:e=>{o(`closing (${e.reason})`),i.keep&&e.reason!==`code`&&(e.cancel=!0)},onClosed:e=>o(`closed (${e.reason})`),runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Drag it, press Escape, the scrim, its close button or the browser's back.`)}},1);t.controls.add(n)}},1),e(r,{text:`Close by code`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!1)}},childs:[]})]});t.controls.add(l)}}})}function y(){let n=t({open:!1,name:`Ada`,said:``}),i=()=>{let t=new d({title:`Share`,detent:`fit`,detents:[`fit`,`full`],content:e(p,{gap:`sm`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Anyone with the link can see the report.`)}},1);t.controls.add(n)}},1),e(r,{text:`Copy the link`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.close())}},childs:[]})]}),onClosed:e=>n.said=`The code sheet closed (${e.reason}).`});t.show(a)},a;return e(p,{ref:e=>a=e,gap:`sm`,runover:{},childs:[e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Edit the name`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.open=!0)}},childs:[]}),e(r,{text:`Share (programmatically)`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,i)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.bindings.method(()=>n.said||`Name: ${n.name}`)}},1)]}),e(d,{title:`Your name`,showClose:!0,detents:[`half`,`full`],runover:{initializeComponent:e=>{e.bindings.model(()=>n.open,e=>{let t=n;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(h,{label:`Name`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.name,e=>{let t=n;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]})]})]})}function b(){let a=t({open:!1,lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,i.use(a.lang)};return n({initializeComponent:t=>{{let n=e(r,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(n);let i=e(r,{text:`Open`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.open=!0)}},childs:[]});t.controls.add(i);let s=e(d,{showClose:!0,detents:[`peek`,`half`,`full`],detent:`half`,runover:{initializeComponent:e=>{e.bindings.model(()=>a.open,e=>{let t=a;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Focus the handle: a screen reader reads its name and the height it is at.`)}},1);t.controls.add(n)}},1)]});t.controls.add(s)}}})}var x=u(Object.assign({"./examples/Detents.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { BottomSheet, Button, RadioGroup, Stack, Switch, type BottomSheetDetent } from '@motifx-community/ui';\r
\r
const ROWS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, text: \`Place \${i + 1}\` }));\r
\r
/** A sheet over a frame, at peek, half or full height. Drag the handle or title, flick, or use the arrow keys on the handle. Every behavior is a setting. */\r
export default function Detents() {\r
  const s = reactive({\r
    open: true,\r
    detent: 'peek' as BottomSheetDetent,\r
    modal: false,\r
    handle: true,\r
    draggable: true,\r
    content: true,\r
    swipe: true,\r
    back: true,\r
  });\r
  let frame!: Component<HTMLDivElement>;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <Switch label="Modal" x-model={() => s.modal} />\r
        <Switch label="Handle" x-model={() => s.handle} />\r
        <Switch label="Draggable" x-model={() => s.draggable} />\r
        <Switch label="Content drags it" x-model={() => s.content} />\r
        <Switch label="Swipe down closes" x-model={() => s.swipe} />\r
        <Switch label="Back button closes" x-model={() => s.back} />\r
      </Stack>\r
      <Stack orientation="horizontal" align="control">\r
        <RadioGroup\r
          label="Height"\r
          orientation="horizontal"\r
          items={[\r
            { value: 'peek', text: 'Peek' },\r
            { value: 'half', text: 'Half' },\r
            { value: 'full', text: 'Full' },\r
          ]}\r
          itemText="text"\r
          itemValue="value"\r
          x-model={() => s.detent}\r
        />\r
        <Button text="Open" variant="outline" enabled={() => !s.open} onclick={() => (s.open = true)} />\r
      </Stack>\r
      <div ref={(c: Component<HTMLDivElement>) => (frame = c)} class="sheet-frame" style="position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)">\r
        <p style="padding: var(--mx-space-4)">The page under the sheet. Non-modal, it stays usable.</p>\r
      </div>\r
      <BottomSheet\r
        title="Nearby"\r
        label="Nearby places"\r
        container={() => frame}\r
        detents={['peek', 'half', 'full']}\r
        x-model={() => s.open}\r
        detent={() => s.detent}\r
        onDetentChanged={(e) => (s.detent = e.to)}\r
        modal={() => s.modal}\r
        showHandle={() => s.handle}\r
        draggable={() => s.draggable}\r
        dragContent={() => s.content}\r
        swipeToClose={() => s.swipe}\r
        closeOnBack={() => s.back}\r
      >\r
        <ul style="margin: 0; padding: 0; list-style: none">\r
          {ROWS.map((row) => (\r
            <li key={row.id} style="padding-block: var(--mx-space-2); border-block-end: var(--mx-border-width-1) solid var(--mx-color-stroke-divider)">\r
              {row.text}\r
            </li>\r
          ))}\r
        </ul>\r
      </BottomSheet>\r
    </>\r
  );\r
}\r
`,"./examples/Events.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { BottomSheet, Button, Stack, Switch } from '@motifx-community/ui';\r
\r
/** The events in order. While "Keep it open" is on, onClosing refuses every closing but by code; "Not full" refuses the tallest height. */\r
export default function Events() {\r
  const s = reactive({ open: false, keep: false, notFull: false, log: [] as string[] });\r
  let frame!: Component<HTMLDivElement>;\r
\r
  const log = (line: string) => {\r
    s.log.push(line);\r
    if (s.log.length > 6) s.log.shift();\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <Button text="Open" variant="outline" enabled={() => !s.open} onclick={() => (s.open = true)} />\r
        <Switch label="Keep it open" x-model={() => s.keep} />\r
        <Switch label="Not full" x-model={() => s.notFull} />\r
      </Stack>\r
      <output>{() => s.log.join(' · ') || 'No events yet.'}</output>\r
      <div ref={(c: Component<HTMLDivElement>) => (frame = c)} style="position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)" />\r
      <BottomSheet\r
        title="Events"\r
        showClose\r
        container={() => frame}\r
        detents={['half', 'full']}\r
        x-model={() => s.open}\r
        onOpening={() => log('opening')}\r
        onOpened={() => log('opened')}\r
        onDetentChanging={(e) => {\r
          log(\`detentChanging \${e.from} → \${e.to}\`);\r
          if (s.notFull && e.to === 'full') e.cancel = true;\r
        }}\r
        onDetentChanged={(e) => log(\`detentChanged \${e.to}\`)}\r
        onClosing={(e) => {\r
          log(\`closing (\${e.reason})\`);\r
          if (s.keep && e.reason !== 'code') e.cancel = true;\r
        }}\r
        onClosed={(e) => log(\`closed (\${e.reason})\`)}\r
      >\r
        <p>Drag it, press Escape, the scrim, its close button or the browser's back.</p>\r
        <Button text="Close by code" variant="outline" onclick={() => (s.open = false)} />\r
      </BottomSheet>\r
    </>\r
  );\r
}\r
`,"./examples/JsxAndCode.tsx":`import { reactive } from '@motifx/core';\r
import { BottomSheet, Button, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A sheet declared in JSX and bound to state, and one created programmatically, both over the whole page. */\r
export default function JsxAndCode() {\r
  const s = reactive({ open: false, name: 'Ada', said: '' });\r
\r
  const share = () => {\r
    const sheet = new BottomSheet({\r
      title: 'Share',\r
      detent: 'fit',\r
      detents: ['fit', 'full'],\r
      content: (\r
        <Stack gap="sm">\r
          <p>Anyone with the link can see the report.</p>\r
          <Button text="Copy the link" variant="outline" onclick={() => sheet.close()} />\r
        </Stack>\r
      ),\r
      onClosed: (e) => (s.said = \`The code sheet closed (\${e.reason}).\`),\r
    });\r
    // show() puts it in the page and disposes it when it closes.\r
    sheet.show(host);\r
  };\r
  let host!: Stack;\r
\r
  return (\r
    <Stack ref={(c: Stack) => (host = c)} gap="sm">\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Edit the name" variant="outline" onclick={() => (s.open = true)} />\r
        <Button text="Share (programmatically)" variant="outline" onclick={share} />\r
        <output>{() => s.said || \`Name: \${s.name}\`}</output>\r
      </Stack>\r
      <BottomSheet title="Your name" showClose detents={['half', 'full']} x-model={() => s.open}>\r
        <TextBox label="Name" x-model={() => s.name} />\r
      </BottomSheet>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { BottomSheet, Button, uiLocale } from '@motifx-community/ui';\r
\r
/** The handle name, height names and close button name come from uiLocale. */\r
export default function Localization() {\r
  const s = reactive({ open: false, lang: 'en' });\r
\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
\r
  return (\r
    <>\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <Button text="Open" variant="outline" onclick={() => (s.open = true)} />\r
      <BottomSheet showClose detents={['peek', 'half', 'full']} detent="half" x-model={() => s.open}>\r
        <p>Focus the handle: a screen reader reads its name and the height it is at.</p>\r
      </BottomSheet>\r
    </>\r
  );\r
}\r
`})),S=[[`value`,"`Bind<boolean>`","`false`","Indicates whether it is open. `x-model` provides two-way binding, so `false` is written when the user closes it."],[`title`,"`Bind<string>`","`''`","A title at the top, which also names the dialog. This is the same property as `text`."],[`label`,"`Bind<string>`","`''`",'The accessible name when there is no title. The default is "Sheet", from `uiLocale`.'],[`detents`,"`Bind<readonly BottomSheetDetent[]>`","`['half', 'full']`","The heights it stops at: `'peek'` (`sheet.peek-height`), `'half'`, `'full'` (the available space minus `sheet.top-gap`), `'fit'` (the height of its content), pixels, or a percentage such as `'40%'`."],[`detent`,"`Bind<BottomSheetDetent>`","The first of `detents`",`The height it opens at and its current height. User changes write to it, and setting it moves the sheet.`],[`modal`,"`Bind<boolean>`","`true`",`Blocks everything around it, within its container or on the whole page. Tab stays inside.`],[`scrim`,"`Bind<boolean>`",`When modal`,`Shows a dimmed layer behind it.`],[`container`,"`Bind<ComponentBase | null>`","`null`","Opens over this component, which is made `relative` while open if it is static. `null` opens over the page, in the top layer."],[`content, footer`,"`Bind<ComponentBase | null>`",`—`,`Content in addition to JSX children, and a non-scrolling row below it.`],[`showClose`,"`Bind<boolean>`","`false`",`Shows a close button next to the title.`],[`showHandle`,"`Bind<boolean>`","`true`",`Shows the handle at the top, which is a grip for touch and mouse, and a slider for the keyboard.`],[`draggable`,"`Bind<boolean>`","`true`",`Lets touch and mouse move the sheet between heights using the handle and title.`],[`dragContent`,"`Bind<boolean>`","`true`",`Lets a finger on the content drag the sheet when the content cannot scroll in that direction: down from its top, or up while the sheet is not at its tallest.`],[`swipeToClose`,"`Bind<boolean>`","`true`",`Closes the sheet when it is dragged or flicked below its lowest height.`],[`flickSpeed`,"`Bind<number>`","`0.4`",`The speed at which a flick moves to the next height, in pixels per millisecond.`],[`closeOnEscape, closeOnScrim`,"`Bind<boolean>`","`true`",`Closes the sheet on Escape and on a click on the scrim.`],[`closeOnBack`,"`Bind<boolean>`","`true`",`Closes the sheet with the browser's back action (the Android back button or back gesture). It adds one history entry while open and removes it when closed another way, so no entry is left behind.`],[`focusOnOpen`,"`Bind<boolean>`",`When modal`,"Moves focus in on open: to `[autofocus]`, the first field, the first control, or the panel."],[`returnFocus`,"`Bind<boolean>`","`true`",`Returns focus to where it was on close.`],[`disposeOnClose`,"`Bind<boolean>`",`see text`,"Disposes the sheet on close. By default, this applies when `show` added it to its host."],[`enabled, visible`,`see Control`,``,`Properties shared by all controls.`]],C=[[`open()`,"`boolean`","Opens at `detent`. Returns `false` if `onOpening` canceled it. If it is not in the page, it opens from the end of the page or in its container."],[`close(reason?)`,"`boolean`","Closes it. Returns `false` if `onClosing` canceled the close."],[`toggle()`,"`boolean`",`Opens or closes the sheet.`],[`show(host, disposeRef?)`,"`boolean`","Adds it to `host` (a component or the application) if needed and opens it. It is disposed on close."],[`snapTo(detent)`,"`boolean`",`Moves it to a height, and opens it there if closed.`],[`expand(), collapse()`,"`boolean`","Moves to the next taller or shorter height. Returns `false` at the end."],[`isOpen, height`,`read-only`,`Indicates whether it is open (reactive), and its current height in pixels.`],[`panelPart, contentPart`,`read-only`,'The surface with `role="dialog"`, and the scrolling area.'],[`onOpening / onOpened`,`events`,"`{ cancel, source }` and `{ source }`. `opened` occurs after the slide-in animation."],[`onClosing / onClosed`,`events`,"`{ cancel, reason, source }` and `{ reason, source }`, with `'code'`, `'escape'`, `'scrim'`, `'swipe'`, `'back'`, `'button'` or `'owner'`. A close caused by the owner being disposed cannot be canceled."],[`onDetentChanging / onDetentChanged`,`events`,"`{ from, to, byUser, cancel, source }`. `to` can be changed, and if canceled the sheet returns to where it was."]],w=[[`Escape`,"Closes the sheet (`closeOnEscape`)."],[`Tab, Shift+Tab`,`Moves through its controls. In a modal, focus cycles within it.`],[`Up, Right, Page Up (on the handle)`,`Moves to the next taller height.`],[`Down, Left, Page Down (on the handle)`,`Moves to the next shorter height without closing the sheet.`],[`Home, End (on the handle)`,`Moves to the lowest or tallest height.`]],T=[[`Drag the handle or the title`,`The sheet follows the finger or mouse and settles at the nearest height on release. It stretches slightly beyond the tallest height.`],[`Flick`,"Moving faster than `flickSpeed` jumps to the next height in that direction, regardless of distance."],[`Drag or flick down past the lowest height`,"The sheet closes (`swipeToClose`), with `reason: 'swipe'`."],[`Drag the content`,`Dragging down from the top, or up while the sheet is not at its tallest, moves the sheet. Otherwise, the content scrolls. A horizontal swipe goes to the content.`],[`Tap the handle`,`Moves to the next height, wrapping to the lowest.`]],E=[[`Dialog`,'The panel has `role="dialog"`, is named by its title, `label` or "Sheet", and has `aria-modal` when modal. The surrounding content is `inert`, so screen readers and the keyboard stay inside.'],[`Handle`,'A vertical `role="slider"` named "Sheet height". Its value is the share of the full height, announced as the name of the height ("Half height").'],[`Focus`,`Moves in when the sheet opens (modal by default) and returns to where it was when the sheet closes.`],[`Motion`,`Slides in using the motion tokens. When the user prefers reduced motion, it appears without animation.`],[`Safe areas`,"The panel stays clear of rounded screen corners and system bars (`env(safe-area-inset-*)`)."]],D=[[`.mx-bottom-sheet`,"The layer over the page or container. `data-open`, `data-modal`, `data-scrim`, `data-contained`, `data-dragging`."],[`.mx-bottom-sheet__scrim`,`The dimmed layer.`],[`.mx-bottom-sheet__panel`,"The dialog. `--_size` is its height, and `--_drop` is how far it is pulled below its lowest height."],[`.mx-bottom-sheet__handle, .mx-bottom-sheet__grip`,`The handle (the slider) and the line drawn in it.`],[`.mx-bottom-sheet__header, __title, __tools, __close`,`The title row and its close button.`],[`.mx-bottom-sheet__body, .mx-bottom-sheet__footer`,`The scrolling content and the row below it.`]],O=[[`sheet.scrim, sheet.panel`,"Units: the dimmed layer, and the surface (`max-width` limits its width on large screens, and `full` sets its top corners when it reaches the top)."],[`sheet.handle, sheet.grip`,"Units: the handle (`focus` for keyboard use) and its grip."],[`sheet.header, sheet.title, sheet.tools, sheet.body, sheet.footer`,"Units: the content area (`body.focus`: a focus ring inside the content)."],[`sheet.top-gap, sheet.peek-height, sheet.inset`,`The gap at the top at full height, the peek height, and the margin around the panel.`],[`sheet.handle-area, sheet.font-family`,`The grab area of the handle, and the font family.`]];function k(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`A panel that slides up from the bottom of the page or a container and stops at set heights: peek, half, full, the height of its content, or custom values. Users can drag it by its handle and title, flick it, and swipe down to close it. It can be modal or non-modal, and the back button closes it on phones.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { BottomSheet, type BottomSheetDetent } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"In JSX, `x-model` opens and closes it based on state. Programmatically, `show(host)` adds it to a component and disposes it on close, and `open()` and `close()` work on a sheet that stays in place. Without a `container`, it opens over the whole page in the browser's top layer.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A control with `flush` in the content sits on its edges, over the padding and under the title (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:x(`JsxAndCode.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`detents`,title:`Heights, dragging and options`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`detents` lists the heights it stops at, and `detent` is the current one. The handle and title follow the finger or mouse, and scrolling content can drag the sheet from its top. This example opens over a frame (`container`) and is not modal, so the page underneath stays usable. Every behavior is a setting that can be changed live.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:x(`Detents.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`events`,title:`Events`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Each open, close and height change raises an event before and after. `onClosing` provides the reason (`reason`) and can keep the sheet open, and `onDetentChanging` can reject a height or choose another one.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:x(`Events.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:w,runover:{},childs:[]})]});t.controls.add(f);let p=e(a,{anchor:`touch`,title:`Touch and mouse`,runover:{},childs:[e(l,{head:[`Gesture`,`Description`],rows:T,runover:{},childs:[]})]});t.controls.add(p);let m=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]})]});t.controls.add(m);let h=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The handle and height names, the default name and the close button come from `uiLocale.strings` (`sheetHandle`, `sheetPeek`, `sheetHalf`, `sheetFull`, `sheetFit`, `sheetHeight`, `sheetLabel`, `close`).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:x(`Localization.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});t.controls.add(g);let k=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Members and events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Member`,`Returns`,`Description`],rows:C,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Every prop is also a property that accepts a value or a function. The shared parts (the panel, scrim, modality, focus handling and back button) come from `OverlayPanel`, which `Drawer` and `ActionSheet` also use.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(k)}}})}export{k as default};