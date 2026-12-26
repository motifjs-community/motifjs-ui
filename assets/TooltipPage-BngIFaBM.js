import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{n as u,r as d,t as f}from"./Tooltip-wjbSTFTi.js";import{t as p}from"./Stack-DFIlUcWi.js";import{t as m}from"./TextBox-Cl5A_8Et.js";function h(e,t){let n=typeof t==`string`?{text:t}:t,r=null,i=!1,a=()=>r??=new f({...n,target:e});u(e,a);let o=()=>{if(i)return;i=!0,d(e,a);let t=r;t&&d(e,t),t?.close(),t?.dispose()};return e.motif.setDisposable(o),o}var g=[0,500,1500];function _(){let n=[];return e({initializeComponent:e=>{e.bindings.list(()=>g??[],(e,i)=>r(`span`,{indexkey:()=>e,initializeComponent:a=>{let o=r(t,{ref:e=>n[i]=e,text:`delay ${e}`,variant:`outline`,runover:{},childs:[]});a.controls.add(o);let s=r(f,{target:()=>n[i],text:`Shown after ${e} ms`,delay:e,runover:{},childs:[]});a.controls.add(s)}}))}})}function v(){let n=null,i=null,a=null,o=0,s=()=>{i&&(a||(a=new f({target:i}),a.placement=`end`),a.text=`Made programmatically, opened ${++o} time(s)`,a.open())};return e({initializeComponent:e=>{{let a=r(t,{ref:e=>n=e,text:`Save`,tone:`accent`,runover:{},childs:[]});e.controls.add(a);let o=r(f,{target:()=>n,text:`Save the file (Ctrl+S)`,runover:{},childs:[]});e.controls.add(o);let c=r(t,{ref:e=>i=e,text:`Target`,variant:`outline`,runover:{},childs:[]});e.controls.add(c);let l=r(t,{text:`Open a tooltip programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]});e.controls.add(l)}}})}var y=()=>r(`svg`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let t=r(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M4.5 2.5h4.25a2.75 2.75 0 0 1 0 5.5H4.5zM4.5 8h5a2.75 2.75 0 0 1 0 5.5h-5z`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.5`,"stroke-linejoin":`round`})}});e.controls.add(t)}}),b=()=>r(`svg`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let t=r(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M7 2.5h5M4 13.5h5M9.5 2.5l-3 11`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.5`,"stroke-linecap":`round`})}});e.controls.add(t)}}),x=()=>r(`svg`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let t=r(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M6.5 9.5l3-3M7 4.5l1-1a2.83 2.83 0 0 1 4 4l-1 1M9 11.5l-1 1a2.83 2.83 0 0 1-4-4l1-1`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.5`,"stroke-linecap":`round`})}});e.controls.add(t)}});function S(){let e=null,n=null,i=null;return r(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`toolbar`,"aria-label":`Text style`,runover:{},childs:[r(t,{ref:t=>e=t,icon:()=>r(y,{runover:{},childs:[]}),variant:`ghost`,"aria-label":`Bold`,runover:{},childs:[]}),r(t,{ref:e=>n=e,icon:()=>r(b,{runover:{},childs:[]}),variant:`ghost`,"aria-label":`Italic`,runover:{},childs:[]}),r(t,{ref:e=>i=e,icon:()=>r(x,{runover:{},childs:[]}),variant:`ghost`,"aria-label":`Link`,runover:{},childs:[]}),r(f,{target:()=>e,text:`Bold (Ctrl+B)`,runover:{},childs:[]}),r(f,{target:()=>n,text:`Italic (Ctrl+I)`,runover:{},childs:[]}),r(f,{target:()=>i,text:`Insert a link (Ctrl+K)`,runover:{},childs:[]})]})}var C=[`1`,`2`,`3`,`4`,`5`,`6`].flatMap(e=>[`A`,`B`,`C`,`D`].map(t=>({id:`${e}${t}`,note:`Row ${e}, seat ${t}: ${t===`A`||t===`D`?`window`:`aisle`}${e===`1`?`, extra legroom`:``}`})));function w(){let n=()=>{};return e({initializeComponent:e=>{{let i=r(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Seats`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>C??[],e=>r(t,{indexkey:()=>e.id,ref:t=>{h(t,e.note)},text:e.id,size:`sm`,variant:`outline`,runover:{},childs:[]}))}})]});e.controls.add(i);let a=r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(t,{ref:e=>n=h(e,{text:`Opens the guide`,placement:`end`}),text:`Guide`,variant:`outline`,runover:{},childs:[]}),r(t,{text:`Remove the guide's tooltip`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n())}},childs:[]})]});e.controls.add(a)}}})}function T(){let t=n({email:``}),i=null;return e({initializeComponent:e=>{{let n=r(m,{ref:e=>i=e,label:`Email`,type:`email`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.email,e=>{let n=t;n!=null&&typeof n.email!=`function`&&(n.email=e)})}},childs:[]});e.controls.add(n);let a=r(f,{target:()=>i,text:`We send the receipt here.`,placement:`end`,runover:{},childs:[]});e.controls.add(a)}}})}var E=[`top`,`bottom`,`start`,`end`,`top-start`,`bottom-end`];function D(){let i=n({placement:`top`}),a=null;return e({initializeComponent:e=>{{let n=r(p,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Placement`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>E??[],e=>r(t,{indexkey:()=>e,text:e,size:`sm`,variant:()=>i.placement===e?`solid`:`ghost`,"aria-pressed":()=>i.placement===e,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>i.placement=e)}},childs:[]}))}})]});e.controls.add(n);let o=r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(t,{ref:e=>a=e,text:`Hover or focus me`,variant:`outline`,runover:{},childs:[]}),r(f,{target:()=>a,text:()=>`Opens at ${i.placement}`,placement:()=>i.placement,runover:{},childs:[]})]});e.controls.add(o)}}})}function O(){let n=null;return e({initializeComponent:e=>{{let i=r(t,{ref:e=>n=e,text:`Rich tooltip`,variant:`outline`,runover:{},childs:[]});e.controls.add(i);let a=r(f,{target:()=>n,runover:{},childs:[r(`strong`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Bold`)}},1);e.controls.add(t)}},1),r(`text`,{initializeComponent:e=>{e.setText(` makes the selection stand out. `)}},1),r(`kbd`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Ctrl`)}},1);e.controls.add(t)}},1),r(`text`,{initializeComponent:e=>{e.setText(`+`)}},1),r(`kbd`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`B`)}},1);e.controls.add(t)}},1)]});e.controls.add(a)}}})}function k(){let i=n({on:!0}),a=null,o=null,s=null;return e({initializeComponent:e=>{{let n=r(t,{ref:e=>a=e,text:`Help`,variant:`outline`,runover:{},childs:[]});e.controls.add(n);let c=r(f,{ref:e=>o=e,target:()=>a,text:`Shown programmatically`,showOn:`manual`,placement:`bottom`,runover:{},childs:[]});e.controls.add(c);let l=r(t,{text:()=>o?.opened?`Hide it`:`Show it`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>o&&(o.opened=!o.opened))}},childs:[]});e.controls.add(l);let u=r(t,{text:()=>i.on?`Tooltips on`:`Tooltips off`,toggle:!0,variant:`ghost`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.on,e=>{let t=i;t!=null&&typeof t.on!=`function`&&(t.on=e)})}},childs:[]});e.controls.add(u);let d=r(t,{ref:e=>s=e,text:`Keyboard only`,variant:`outline`,runover:{},childs:[]});e.controls.add(d);let p=r(f,{target:()=>s,text:`Shown on keyboard focus, while the toggle is on`,enabled:()=>i.on,showOn:`focus`,runover:{},childs:[]});e.controls.add(p)}}})}var A=l(Object.assign({"./examples/Delay.tsx":`import { Button, Tooltip } from '@motifx-community/ui';\r
\r
const DELAYS = [0, 500, 1500];\r
\r
/** Three tooltips that wait a different time before they show. */\r
export default function Delay() {\r
  const targets: Button[] = [];\r
  return (\r
    <>\r
      {DELAYS.map((delay, i) => (\r
        <span key={delay}>\r
          <Button ref={(b: Button) => (targets[i] = b)} text={\`delay \${delay}\`} variant="outline" />\r
          <Tooltip target={() => targets[i]} text={\`Shown after \${delay} ms\`} delay={delay} />\r
        </span>\r
      ))}\r
    </>\r
  );\r
}\r
`,"./examples/IconButtons.tsx":`import { Button, Stack, Tooltip } from '@motifx-community/ui';\r
\r
const BoldIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M4.5 2.5h4.25a2.75 2.75 0 0 1 0 5.5H4.5zM4.5 8h5a2.75 2.75 0 0 1 0 5.5h-5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />\r
  </svg>\r
);\r
\r
const ItalicIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M7 2.5h5M4 13.5h5M9.5 2.5l-3 11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />\r
  </svg>\r
);\r
\r
const LinkIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M6.5 9.5l3-3M7 4.5l1-1a2.83 2.83 0 0 1 4 4l-1 1M9 11.5l-1 1a2.83 2.83 0 0 1-4-4l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />\r
  </svg>\r
);\r
\r
/** Icon-only buttons named with aria-label; the tooltips show the name and the shortcut. */\r
export default function IconButtons() {\r
  let bold: Button | null = null;\r
  let italic: Button | null = null;\r
  let link: Button | null = null;\r
  return (\r
    <Stack orientation="horizontal" wrap align="center" role="toolbar" aria-label="Text style">\r
      <Button ref={(b: Button) => (bold = b)} icon={() => <BoldIcon />} variant="ghost" aria-label="Bold" />\r
      <Button ref={(b: Button) => (italic = b)} icon={() => <ItalicIcon />} variant="ghost" aria-label="Italic" />\r
      <Button ref={(b: Button) => (link = b)} icon={() => <LinkIcon />} variant="ghost" aria-label="Link" />\r
      <Tooltip target={() => bold} text="Bold (Ctrl+B)" />\r
      <Tooltip target={() => italic} text="Italic (Ctrl+I)" />\r
      <Tooltip target={() => link} text="Insert a link (Ctrl+K)" />\r
    </Stack>\r
  );\r
}\r
`,"./examples/ManyElements.tsx":`import { addTooltip, Button, Stack } from '@motifx-community/ui';\r
\r
const SEATS = ['1', '2', '3', '4', '5', '6'].flatMap((row) =>\r
  ['A', 'B', 'C', 'D'].map((letter) => ({\r
    id: \`\${row}\${letter}\`,\r
    note: \`Row \${row}, seat \${letter}: \${letter === 'A' || letter === 'D' ? 'window' : 'aisle'}\${row === '1' ? ', extra legroom' : ''}\`,\r
  })),\r
);\r
\r
/** A tooltip on each of 24 seats, created only when first needed, and one that is removed programmatically. */\r
export default function ManyElements() {\r
  let removeGuideTip = () => {};\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Seats">\r
        {SEATS.map((seat) => (\r
          <Button\r
            key={seat.id}\r
            ref={(b: Button) => {\r
              addTooltip(b, seat.note);\r
            }}\r
            text={seat.id}\r
            size="sm"\r
            variant="outline"\r
          />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button\r
          ref={(b: Button) => (removeGuideTip = addTooltip(b, { text: 'Opens the guide', placement: 'end' }))}\r
          text="Guide"\r
          variant="outline"\r
        />\r
        <Button text="Remove the guide's tooltip" variant="ghost" onclick={() => removeGuideTip()} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/OnField.tsx":`import { reactive } from '@motifx/core';\r
import { TextBox, Tooltip } from '@motifx-community/ui';\r
\r
/** A tooltip on a TextBox: the field shows it on hover, its input is described by it. */\r
export default function OnField() {\r
  const s = reactive({ email: '' });\r
  let email: TextBox | null = null;\r
  return (\r
    <>\r
      <TextBox ref={(b: TextBox) => (email = b)} label="Email" type="email" x-model={() => s.email} />\r
      <Tooltip target={() => email} text="We send the receipt here." placement="end" />\r
    </>\r
  );\r
}\r
`,"./examples/Placement.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Tooltip, type PopupPlacement } from '@motifx-community/ui';\r
\r
const PLACEMENTS: PopupPlacement[] = ['top', 'bottom', 'start', 'end', 'top-start', 'bottom-end'];\r
\r
/** The side the tooltip opens on, picked from the buttons. */\r
export default function Placement() {\r
  const s = reactive({ placement: 'top' as PopupPlacement });\r
  let target: Button | null = null;\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Placement">\r
        {PLACEMENTS.map((placement) => (\r
          <Button\r
            key={placement}\r
            text={placement}\r
            size="sm"\r
            variant={() => (s.placement === placement ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.placement === placement}\r
            onclick={() => (s.placement = placement)}\r
          />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button ref={(b: Button) => (target = b)} text="Hover or focus me" variant="outline" />\r
        <Tooltip target={() => target} text={() => \`Opens at \${s.placement}\`} placement={() => s.placement} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { Button, Tooltip } from '@motifx-community/ui';\r
\r
/** A tooltip from JSX pointed at its target, and one created with \`new\` and opened programmatically. */\r
export default function Programmatic() {\r
  let save: Button | null = null;\r
  let target: Button | null = null;\r
  let tip: Tooltip | null = null;\r
  let opened = 0;\r
\r
  const openProgrammatic = () => {\r
    if (!target) return;\r
    if (!tip) {\r
      tip = new Tooltip({ target });\r
      tip.placement = 'end';\r
    }\r
    tip.text = \`Made programmatically, opened \${++opened} time(s)\`;\r
    tip.open();\r
  };\r
\r
  return (\r
    <>\r
      <Button ref={(b: Button) => (save = b)} text="Save" tone="accent" />\r
      <Tooltip target={() => save} text="Save the file (Ctrl+S)" />\r
      <Button ref={(b: Button) => (target = b)} text="Target" variant="outline" />\r
      <Button text="Open a tooltip programmatically" variant="outline" onclick={openProgrammatic} />\r
    </>\r
  );\r
}\r
`,"./examples/RichContent.tsx":`import { Button, Tooltip } from '@motifx-community/ui';\r
\r
/** A tooltip with markup after its text, given as JSX children. */\r
export default function RichContent() {\r
  let target: Button | null = null;\r
  return (\r
    <>\r
      <Button ref={(b: Button) => (target = b)} text="Rich tooltip" variant="outline" />\r
      <Tooltip target={() => target}>\r
        <strong>Bold</strong> makes the selection stand out. <kbd>Ctrl</kbd>+<kbd>B</kbd>\r
      </Tooltip>\r
    </>\r
  );\r
}\r
`,"./examples/ShowOn.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Tooltip } from '@motifx-community/ui';\r
\r
/** A tooltip opened only programmatically, and one shown on keyboard focus while a toggle allows it. */\r
export default function ShowOn() {\r
  const s = reactive({ on: true });\r
  let help: Button | null = null;\r
  let tip: Tooltip | null = null;\r
  let keyboardOnly: Button | null = null;\r
  return (\r
    <>\r
      <Button ref={(b: Button) => (help = b)} text="Help" variant="outline" />\r
      <Tooltip ref={(t: Tooltip) => (tip = t)} target={() => help} text="Shown programmatically" showOn="manual" placement="bottom" />\r
      <Button text={() => (tip?.opened ? 'Hide it' : 'Show it')} onclick={() => tip && (tip.opened = !tip.opened)} />\r
      <Button text={() => (s.on ? 'Tooltips on' : 'Tooltips off')} toggle x-model={() => s.on} variant="ghost" />\r
      <Button ref={(b: Button) => (keyboardOnly = b)} text="Keyboard only" variant="outline" />\r
      <Tooltip target={() => keyboardOnly} text="Shown on keyboard focus, while the toggle is on" enabled={() => s.on} showOn="focus" />\r
    </>\r
  );\r
}\r
`})),j=[[`target`,"`Bind<ComponentBase | null>`",`—`,"The component it describes. A function works for a component that appears later in the view (`() => this.save`)."],[`text`,"`Bind<string>`","`''`",`The tooltip text.`],[`content`,"`Bind<ComponentBase | null>`",`—`,`Any content after the text, created the first time the tooltip appears. JSX children work too. Do not include interactive content.`],[`placement`,"`Bind<PopupPlacement>`","`'top'`","`top`, `bottom`, `start` or `end`, each with `-start` or `-end`. It opens on the opposite side if there is no room, and start and end follow the reading direction."],[`delay`,"`Bind<number>`","`500`",`The time in milliseconds the pointer must rest on the target before the tooltip appears. Keyboard focus shows it immediately.`],[`hideDelay`,"`Bind<number>`","`150`",`The time in milliseconds it stays after the pointer leaves, so the pointer can move onto it.`],[`showOn`,"`Bind<TooltipShowOn>`","`'hover-focus'`","`hover-focus`, `focus` (keyboard focus only) or `manual` (only `open()`)."],[`enabled`,"`Bind<boolean>`","`true`","`false` keeps the tooltip from appearing and closes it if it is open."],[`onOpened, onClosed`,"`() => void`",`—`,`See Events.`]],M=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`opened`,`read/write, reactive`,`Indicates whether it is visible. Set it to open or close the tooltip.`],[`Tooltip.skipDelay`,`static, read/write`,"The time in milliseconds after a tooltip closes during which the next one appears immediately. The default is `300`, and `0` turns it off."]],N=[[`open()`,"`boolean`","Shows the tooltip now, regardless of `showOn`. Returns `false` if there is no target on the page or the tooltip is disabled."],[`close()`,"`void`",`Hides the tooltip.`],[`place()`,"`void`",`Repositions it relative to its target, for example after the target moves.`],[`addTooltip(target, text | options)`,"`() => void`",`Adds a tooltip to one element, created on first use, and returns a function that removes it. For a component, it is removed along with the component.`]],P=[[`onOpened`,`Occurs after it is shown.`],[`onClosed`,`Occurs after it is hidden.`]],F=[[`Tab (focus on the target)`,`Shows the tooltip immediately. Leaving the target hides it.`],[`Escape`,`Hides the tooltip while focus stays in place. Only the tooltip closes, not the surrounding window.`]],I=[[`Role`,'`role="tooltip"`, with one element per tooltip.'],[`Description`,"While it is visible, the target or its focusable part, such as the input of a TextBox, has `aria-describedby` pointing to the tooltip, along with its own descriptions."],[`Focus`,"A tooltip never receives focus and contains nothing interactive. For buttons or links next to an element, open a drop-down (Button `dropDown`)."],[`WCAG 1.4.13`,`Dismissible (Escape), hoverable (the pointer can move onto it) and persistent (it stays until the pointer or focus leaves).`],[`Pointer only?`,"Tooltip content must also be available another way. An icon-only button still needs its own name (`aria-label`)."],[`Touch`,`Touch does not show a tooltip, so provide the information another way for touch users.`]],L=[[`.mx-tooltip`,"The tooltip. `data-side` reports the side it opened on (`top`, `bottom`, `start`, `end`)."],[`.mx-tooltip__text`,`The text.`]],R=[[`tooltip.offset, tooltip.enter-offset`,`The gap to the target, and the distance it animates in from.`],[`tooltip.surface`,"Unit: the tooltip and its box (`max-width` sets the width before wrapping, and `rich` applies with custom content)."],[`tooltip.arrow, tooltip.text`,`Units: an optional arrow toward the target, and the text.`],[`tooltip.text-align`,`The text alignment.`]];function z(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`A short description shown next to an element when the pointer rests on it, when it receives keyboard focus, or programmatically. Users can hover over the tooltip, Escape dismisses it, and only one is open at a time on the page.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Tooltip, addTooltip, type TooltipShowOn } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"In JSX, place a tooltip anywhere and point it at its `target`. Its position in the markup does not matter. Programmatically, `new Tooltip({ target, text })` is all you need: it adds itself to the page the first time it appears and is removed along with its target component.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`Programmatic.tsx`),runover:{},childs:[r(v,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`icon`,title:`Icon-only buttons`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A button with only an icon needs its own accessible name (`aria-label`). The tooltip displays that information and adds the shortcut as a description. Moving from one button to the next shows the next tooltip immediately.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`IconButtons.tsx`),runover:{},childs:[r(S,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`field`,title:`Tooltips on fields`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:`On a TextBox, the whole field shows the tooltip on hover, and the input is described by it while it is visible, including on keyboard focus.`,runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`OnField.tsx`),runover:{},childs:[r(T,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`placement`,title:`Placement`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"The default is `top`. The tooltip opens on the opposite side if there is no room, and `start` and `end` follow the reading direction. Try the RTL switch at the top of the page.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`Placement.tsx`),stack:!0,runover:{},childs:[r(D,{runover:{},childs:[]})]})]});e.controls.add(f);let p=r(i,{anchor:`delay`,title:`Delay`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"The pointer must rest on the target for `delay` milliseconds (500 by default) before the tooltip appears, and `hideDelay` keeps it open briefly after the pointer leaves. Immediately after one closes, the next appears without a delay (`Tooltip.skipDelay`).",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`Delay.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(p);let m=r(i,{anchor:`content`,title:`Rich content`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"JSX children or `content` (any component) appear after the text. Keep it short and never include buttons or links, because a tooltip cannot receive focus.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`RichContent.tsx`),runover:{},childs:[r(O,{runover:{},childs:[]})]})]});e.controls.add(m);let h=r(i,{anchor:`show-on`,title:`Display triggers`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`showOn` sets what displays the tooltip: `hover-focus` (the default), `focus` (keyboard focus only) or `manual` (only `open()` and `opened`). `enabled` turns a tooltip off.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`ShowOn.tsx`),runover:{},childs:[r(k,{runover:{},childs:[]})]})]});e.controls.add(h);let g=r(i,{anchor:`many`,title:`Tooltips on many elements`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`addTooltip(target, text)` gives a component a tooltip that is created only when first needed. All tooltips on the page share one set of document listeners, so hundreds of them have almost no cost. The function returns a remover.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:A(`ManyElements.tsx`),stack:!0,runover:{},childs:[r(w,{runover:{},childs:[]})]})]});e.controls.add(g);let y=r(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[r(c,{head:[`Key`,`Description`],rows:F,runover:{},childs:[]})]});e.controls.add(y);let b=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:I,runover:{},childs:[]})]});e.controls.add(b);let x=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:L,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:R,runover:{},childs:[]})]});e.controls.add(x);let C=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:j,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:M,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Method`,`Returns`,`Description`],rows:N,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Events`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Event`,`When`],rows:P,runover:{},childs:[]})]});e.controls.add(C)}}})}export{z as default};