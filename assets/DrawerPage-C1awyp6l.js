import{cr as e,dr as t,lr as n,n as r}from"./next-id-BwNDjCpS.js";import{i,n as a,o,r as s,t as c}from"./docs-pZyFwwqe.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Drawer-BvIY2V3j.js";import{t as d}from"./Stack-C8j7XL47.js";import{t as f}from"./Switch-D8T4-Lyk.js";import{t as p}from"./ListBox-BNpwXok8.js";import{t as m}from"./RadioGroup-DRvDuSSP.js";function h(){let i=t({open:!1,keep:!1,log:[]}),a=e=>{i.log.push(e),i.log.length>6&&i.log.shift()};return n({initializeComponent:t=>{{let n=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`lg`,runover:{},childs:[e(r,{text:`Open`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]}),e(f,{label:`Keep it open`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.keep,e=>{let t=i;t!=null&&typeof t.keep!=`function`&&(t.keep=e)})}},childs:[]})]});t.controls.add(n);let o=e(`output`,{initializeComponent:e=>{e.bindings.method(()=>i.log.join(` · `)||`No events yet.`)}},1);t.controls.add(o);let s=e(u,{side:`end`,title:`Events`,showClose:!0,onOpening:()=>a(`opening`),onOpened:()=>a(`opened`),onClosing:e=>{a(`closing (${e.reason})`),i.keep&&e.reason!==`code`&&(e.cancel=!0)},onClosed:e=>a(`closed (${e.reason})`),runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(r,{text:`Close by code`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!1)}},childs:[]})]});t.controls.add(s)}}})}var g=[{id:`inbox`,text:`Inbox`},{id:`starred`,text:`Starred`},{id:`sent`,text:`Sent`},{id:`drafts`,text:`Drafts`}];function _(){let i=t({open:!1,place:`inbox`});return n({initializeComponent:t=>{{let n=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Menu`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.bindings.method(()=>`Showing: ${g.find(e=>e.id===i.place)?.text}`)}},1)]});t.controls.add(n);let a=e(u,{title:`Mail`,showClose:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(p,{label:`Folders`,items:g,itemText:`text`,itemValue:`id`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!1),e.bindings.model(()=>i.place,e=>{let t=i;t!=null&&typeof t.place!=`function`&&(t.place=e)})}},childs:[]})]});t.controls.add(a)}}})}function v(){let i=t({open:!1,side:`start`,mode:`over`,edge:!0,modal:!0,swipe:!0,back:!0}),a,o;return n({initializeComponent:t=>{{let n=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`lg`,runover:{},childs:[e(f,{label:`Swipe in from the edge`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.edge,e=>{let t=i;t!=null&&typeof t.edge!=`function`&&(t.edge=e)})}},childs:[]}),e(f,{label:`Modal`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.modal,e=>{let t=i;t!=null&&typeof t.modal!=`function`&&(t.modal=e)})}},childs:[]}),e(f,{label:`Swipe back closes`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.swipe,e=>{let t=i;t!=null&&typeof t.swipe!=`function`&&(t.swipe=e)})}},childs:[]}),e(f,{label:`Back button closes`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.back,e=>{let t=i;t!=null&&typeof t.back!=`function`&&(t.back=e)})}},childs:[]})]});t.controls.add(n);let s=e(d,{orientation:`horizontal`,wrap:!0,align:`control`,gap:`lg`,runover:{},childs:[e(m,{label:`Edge`,orientation:`horizontal`,items:[{value:`start`,text:`Start`},{value:`end`,text:`End`},{value:`top`,text:`Top`},{value:`bottom`,text:`Bottom`}],itemText:`text`,itemValue:`value`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.side,e=>{let t=i;t!=null&&typeof t.side!=`function`&&(t.side=e)})}},childs:[]}),e(m,{label:`Mode`,orientation:`horizontal`,items:[{value:`over`,text:`Over`},{value:`push`,text:`Push`}],itemText:`text`,itemValue:`value`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.mode,e=>{let t=i;t!=null&&typeof t.mode!=`function`&&(t.mode=e)})}},childs:[]}),e(r,{text:`Open`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!0)}},childs:[]})]});t.controls.add(s);let c=e(`div`,{ref:e=>a=e,initializeComponent:t=>{t.style(`position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)`);let n=e(`div`,{ref:e=>o=e,initializeComponent:t=>{t.style(`block-size: 100%; padding: var(--mx-space-4); box-sizing: border-box`);let n=e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The content of the frame. On a touch screen, swipe in from its edge.`)}},1);t.controls.add(n)}},1);t.controls.add(n)}});t.controls.add(n)}});t.controls.add(c);let l=e(u,{title:`Filters`,showClose:!0,container:()=>a,side:()=>i.side,mode:()=>i.mode,pushTarget:()=>o,edgeSwipe:()=>i.edge,modal:()=>i.modal,swipeToClose:()=>i.swipe,closeOnBack:()=>i.back,size:()=>i.side===`top`||i.side===`bottom`?`12rem`:null,runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(d,{gap:`sm`,runover:{},childs:[e(f,{label:`Only unread`,runover:{},childs:[]}),e(f,{label:`With attachments`,runover:{},childs:[]}),e(r,{text:`Apply`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.open=!1)}},childs:[]})]})]});t.controls.add(l)}}})}var y=l(Object.assign({"./examples/Events.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Drawer, Stack, Switch } from '@motifx-community/ui';\r
\r
/** The events of a drawer in order; "Keep it open" refuses every closing but by code. */\r
export default function Events() {\r
  const s = reactive({ open: false, keep: false, log: [] as string[] });\r
\r
  const log = (line: string) => {\r
    s.log.push(line);\r
    if (s.log.length > 6) s.log.shift();\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <Button text="Open" variant="outline" onclick={() => (s.open = true)} />\r
        <Switch label="Keep it open" x-model={() => s.keep} />\r
      </Stack>\r
      <output>{() => s.log.join(' · ') || 'No events yet.'}</output>\r
      <Drawer\r
        side="end"\r
        title="Events"\r
        showClose\r
        x-model={() => s.open}\r
        onOpening={() => log('opening')}\r
        onOpened={() => log('opened')}\r
        onClosing={(e) => {\r
          log(\`closing (\${e.reason})\`);\r
          if (s.keep && e.reason !== 'code') e.cancel = true;\r
        }}\r
        onClosed={(e) => log(\`closed (\${e.reason})\`)}\r
      >\r
        <Button text="Close by code" variant="outline" onclick={() => (s.open = false)} />\r
      </Drawer>\r
    </>\r
  );\r
}\r
`,"./examples/Navigation.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Drawer, ListBox, Stack } from '@motifx-community/ui';\r
\r
const PLACES = [\r
  { id: 'inbox', text: 'Inbox' },\r
  { id: 'starred', text: 'Starred' },\r
  { id: 'sent', text: 'Sent' },\r
  { id: 'drafts', text: 'Drafts' },\r
];\r
\r
/** A drawer over the whole page from the start edge, bound with x-model; a finger can swipe it back to close it. */\r
export default function Navigation() {\r
  const s = reactive({ open: false, place: 'inbox' });\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Menu" variant="outline" onclick={() => (s.open = true)} />\r
        <output>{() => \`Showing: \${PLACES.find((p) => p.id === s.place)?.text}\`}</output>\r
      </Stack>\r
      <Drawer title="Mail" showClose x-model={() => s.open}>\r
        <ListBox label="Folders" items={PLACES} itemText="text" itemValue="id" x-model={() => s.place} onclick={() => (s.open = false)} />\r
      </Drawer>\r
    </>\r
  );\r
}\r
`,"./examples/Options.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { Button, Drawer, RadioGroup, Stack, Switch, type DrawerMode, type DrawerSide } from '@motifx-community/ui';\r
\r
/** A drawer over a frame: its edge, over or pushing the content, a swipe in from the edge, modal or not. Every option is live. */\r
export default function Options() {\r
  const s = reactive({ open: false, side: 'start' as DrawerSide, mode: 'over' as DrawerMode, edge: true, modal: true, swipe: true, back: true });\r
  let frame!: Component<HTMLDivElement>;\r
  let content!: Component<HTMLDivElement>;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <Switch label="Swipe in from the edge" x-model={() => s.edge} />\r
        <Switch label="Modal" x-model={() => s.modal} />\r
        <Switch label="Swipe back closes" x-model={() => s.swipe} />\r
        <Switch label="Back button closes" x-model={() => s.back} />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="control" gap="lg">\r
        <RadioGroup\r
          label="Edge"\r
          orientation="horizontal"\r
          items={[\r
            { value: 'start', text: 'Start' },\r
            { value: 'end', text: 'End' },\r
            { value: 'top', text: 'Top' },\r
            { value: 'bottom', text: 'Bottom' },\r
          ]}\r
          itemText="text"\r
          itemValue="value"\r
          x-model={() => s.side}\r
        />\r
        <RadioGroup\r
          label="Mode"\r
          orientation="horizontal"\r
          items={[\r
            { value: 'over', text: 'Over' },\r
            { value: 'push', text: 'Push' },\r
          ]}\r
          itemText="text"\r
          itemValue="value"\r
          x-model={() => s.mode}\r
        />\r
        <Button text="Open" variant="outline" onclick={() => (s.open = true)} />\r
      </Stack>\r
      <div ref={(c: Component<HTMLDivElement>) => (frame = c)} style="position: relative; block-size: 28rem; overflow: hidden; border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg); background: var(--mx-color-bg-layer)">\r
        <div ref={(c: Component<HTMLDivElement>) => (content = c)} style="block-size: 100%; padding: var(--mx-space-4); box-sizing: border-box">\r
          <p>The content of the frame. On a touch screen, swipe in from its edge.</p>\r
        </div>\r
      </div>\r
      <Drawer\r
        title="Filters"\r
        showClose\r
        container={() => frame}\r
        side={() => s.side}\r
        mode={() => s.mode}\r
        pushTarget={() => content}\r
        edgeSwipe={() => s.edge}\r
        modal={() => s.modal}\r
        swipeToClose={() => s.swipe}\r
        closeOnBack={() => s.back}\r
        size={() => (s.side === 'top' || s.side === 'bottom' ? '12rem' : null)}\r
        x-model={() => s.open}\r
      >\r
        <Stack gap="sm">\r
          <Switch label="Only unread" />\r
          <Switch label="With attachments" />\r
          <Button text="Apply" onclick={() => (s.open = false)} />\r
        </Stack>\r
      </Drawer>\r
    </>\r
  );\r
}\r
`})),b=[[`value`,"`Bind<boolean>`","`false`","Indicates whether it is open. `x-model` provides two-way binding."],[`side`,"`Bind<'start' | 'end' | 'left' | 'right' | 'top' | 'bottom'>`","`'start'`","The edge it slides in from. `start` and `end` follow the reading direction, and `left` and `right` do not."],[`mode`,"`Bind<'over' | 'push'>`","`'over'`","Over the content, or pushing `pushTarget` aside by its size."],[`pushTarget`,"`Bind<ComponentBase | null>`",`—`,"The component `push` moves aside. Without it, `push` behaves like `over`."],[`size`,"`Bind<number | string | null>`","`null`","Its width, or its height from the top or bottom, in pixels or as a CSS length. `null` uses `drawer.size`. It never exceeds 85% of the available space."],[`edgeSwipe`,"`Bind<boolean>`","`false`",`A finger swiping in from the edge of the container or page opens it, and it follows the finger.`],[`edgeSize`,"`Bind<number>`","`24`",`The distance from the edge, in pixels, where that swipe can start.`],[`swipeToClose`,"`Bind<boolean>`","`true`",`A finger swiping it back toward its edge closes it.`],[`flickSpeed`,"`Bind<number>`","`0.4`",`A flick faster than this, in pixels per millisecond, opens or closes it regardless of distance.`],[`modal`,"`Bind<boolean>`","`true` for over, `false` for push",`Blocks everything around it, and Tab stays inside.`],[`title, label, container, content, footer, showClose, scrim, closeOnEscape, closeOnScrim, closeOnBack, focusOnOpen, returnFocus, disposeOnClose`,`see BottomSheet`,``,`Props shared by all overlay panels, as listed on the [BottomSheet page](/bottomsheet#api).`]],x=[[`open(), close(reason?), toggle(), show(host)`,"`boolean`",`Same as on a bottom sheet.`],[`isOpen`,`read-only, reactive`,`Indicates whether it is open.`],[`onOpening / onOpened / onClosing / onClosed`,`events`,"Same as on a bottom sheet. A swipe back closes it with `reason: 'swipe'`, and an edge swipe canceled by `onOpening` does not move it."]],S=[["Swipe in from the edge (`edgeSwipe`)",`The drawer follows the finger. Releasing past half its size, or flicking it, leaves it open. Otherwise, it slides back.`],[`Swipe it back towards its edge`,`It follows the finger. Releasing past halfway, or flicking it, closes it. A swipe on content that scrolls horizontally goes to that content.`],[`A press on the scrim, Escape, the back button`,`It closes, and each of these has an option.`]],C=[[`Dialog`,'The panel has `role="dialog"` and is named by its title, `label` or "Side panel". It has `aria-modal` when modal, and the surrounding content is `inert`.'],[`Focus`,`Moves in when it opens as a modal, and returns to where it was when it closes.`],[`Reading direction`,"`start` is the left edge in left-to-right pages and the right edge in right-to-left pages, and the animation follows."],[`Motion`,`Slides in using the motion tokens. When the user prefers reduced motion, it appears without animation.`]],w=[[`.mx-drawer`,"The layer. `data-side` (`start`, `end`, `top`, `bottom`), `data-mode`, `data-open`, `data-modal`, `data-scrim`, `data-contained`, `data-dragging`."],[`.mx-drawer__panel`,"The dialog. `--_size`, plus `--_shift-x` and `--_shift-y` during a drag."],[`.mx-drawer__scrim, __header, __title, __tools, __close, __body, __footer`,`The parts of the component.`],[`[data-mx-drawer-push]`,"The element a push drawer moves aside, using `--_mx-push`."]],T=[[`drawer.scrim, drawer.panel`,"Units: the dimmed layer, the surface at each edge (`start`, `end`, `top`, `bottom`, which differ in the sides facing the content and the available space), and the surface when pushing content (`push`)."],[`drawer.header, drawer.title, drawer.tools, drawer.body, drawer.footer`,"Units: the content area (`body.focus`: a focus ring inside the content)."],[`drawer.size, drawer.max-size, drawer.inset, drawer.font-family`,`The opening size, the maximum share of the available space, the margin around it, and the font family.`]];function E(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A panel that slides in from an edge of the page or a container, either over the content or pushing it aside. Users can swipe it in from the edge and back out, and Escape, the scrim and the browser's back action close it.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Drawer, type DrawerSide, type DrawerMode } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Page-level drawer`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Bind it with `x-model`, or open it with `open()` and `show(host)` as with a bottom sheet. Over the page, it opens in the top layer as a modal with a scrim.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A control with `flush` in the content sits on its edges, over the padding and under the title (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:y(`Navigation.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`options`,title:`Edges, push mode and swipe gestures`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"This example opens over a frame (`container`) from any edge. `push` moves the frame's content aside (`pushTarget`) and is not modal unless requested. With `edgeSwipe`, a finger on a touch screen opens it from the edge. Every option can be changed live.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:y(`Options.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`events`,title:`Events`,runover:{},childs:[e(a,{files:y(`Events.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`touch`,title:`Touch and keyboard`,runover:{},childs:[e(c,{head:[`Gesture or key`,`Description`],rows:[...S,[`Escape`,`Closes it.`],[`Tab, Shift+Tab`,`Moves through its controls. In a modal, focus cycles within it.`]],runover:{},childs:[]})]});t.controls.add(f);let p=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:C,runover:{},childs:[]})]});t.controls.add(p);let m=e(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Its default name and the close button come from `uiLocale.strings` (`drawerLabel`, `close`).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(m);let g=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:T,runover:{},childs:[]})]});t.controls.add(g);let E=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:b,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Members and events`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Returns`,`Description`],rows:x,runover:{},childs:[]})]});t.controls.add(E)}}})}export{E as default};