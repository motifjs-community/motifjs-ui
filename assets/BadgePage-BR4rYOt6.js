import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Badge-CBsNedt2.js";import{t as d}from"./NumberBox-Cg8cqHdv.js";import{t as f}from"./Stack-DFIlUcWi.js";import{t as p}from"./Switch-CMTj5brH.js";function m(){let e=n({count:120,max:99,showZero:!1});return r(f,{runover:{},childs:[r(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[r(d,{label:`Count`,min:0,style:`inline-size: 8rem`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.count,t=>{let n=e;n!=null&&typeof n.count!=`function`&&(n.count=t)})}},childs:[]}),r(d,{label:`Max`,min:1,style:`inline-size: 8rem`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.max,t=>{let n=e;n!=null&&typeof n.max!=`function`&&(n.max=t)})}},childs:[]}),r(p,{label:`Show zero`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.showZero,t=>{let n=e;n!=null&&typeof n.showZero!=`function`&&(n.showZero=t)})}},childs:[]})]}),r(f,{orientation:`horizontal`,align:`center`,runover:{},childs:[r(u,{count:()=>e.count,max:()=>e.max,showZero:()=>e.showZero,runover:{},childs:[]}),r(u,{count:()=>e.count,max:()=>e.max,showZero:()=>e.showZero,variant:`subtle`,runover:{},childs:[]}),r(u,{count:()=>e.count,dot:!0,label:`Something new`,runover:{},childs:[]})]})]})}function h(){let e=n({unread:4}),i=new u({text:`Beta`,tone:`info`,variant:`subtle`});return r(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(`span`,{initializeComponent:t=>{let n=r(`text`,{initializeComponent:e=>{e.setText(`Inbox `)}},1);t.controls.add(n);let i=r(u,{count:()=>e.unread,label:()=>`${e.unread} unread`,runover:{},childs:[]});t.controls.add(i)}},1),r(t,{text:`Add one`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.unread++)}},childs:[]}),r(t,{text:`Read all`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.unread=0)}},childs:[]}),r(`span`,{onConfig:e=>e.controls.add(i),initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Search `)}},1);e.controls.add(t)}})]})}var g=[`top-end`,`top-start`,`bottom-end`,`bottom-start`];function _(){return r(f,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`xl`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>g??[],e=>r(t,{indexkey:()=>e,text:e,variant:`outline`,runover:{},childs:[r(u,{count:7,position:e,runover:{},childs:[]})]}))}}),r(`span`,{ref:e=>u.attach(e,{dot:!0,tone:`danger`,label:`New notifications`}),initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Notifications`)}},1);e.controls.add(t)}})]})}var v=[`sm`,`md`,`lg`];function y(){return e({initializeComponent:e=>{e.bindings.list(()=>v??[],e=>r(f,{indexkey:()=>e,orientation:`horizontal`,align:`center`,runover:{},childs:[r(u,{text:e,size:e,runover:{},childs:[]}),r(u,{count:42,size:e,variant:`subtle`,runover:{},childs:[]}),r(u,{dot:!0,size:e,runover:{},childs:[]})]}))}})}var b=[`standard`,`accent`,`info`,`success`,`caution`,`danger`],x=[`solid`,`subtle`,`outline`];function S(){return r(f,{runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>x??[],e=>r(f,{indexkey:()=>e,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r({initializeComponent:t=>{t.bindings.list(()=>b??[],t=>r(u,{indexkey:()=>t,text:t,tone:t,variant:e,runover:{},childs:[]}))}})]}))}})]})}var C=l(Object.assign({"./examples/Counts.tsx":`import { reactive } from '@motifx/core';\r
import { Badge, NumberBox, Stack, Switch } from '@motifx-community/ui';\r
\r
/** A count up to \`max\`, and \`max+\` beyond it. At 0 it is hidden unless \`showZero\` is set, and a dot indicates only that something is present. */\r
export default function Counts() {\r
  const s = reactive({ count: 120, max: 99, showZero: false });\r
\r
  return (\r
    <Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Count" min={0} x-model={() => s.count} style="inline-size: 8rem" />\r
        <NumberBox label="Max" min={1} x-model={() => s.max} style="inline-size: 8rem" />\r
        <Switch label="Show zero" x-model={() => s.showZero} />\r
      </Stack>\r
      <Stack orientation="horizontal" align="center">\r
        <Badge count={() => s.count} max={() => s.max} showZero={() => s.showZero} />\r
        <Badge count={() => s.count} max={() => s.max} showZero={() => s.showZero} variant="subtle" />\r
        <Badge count={() => s.count} dot label="Something new" />\r
      </Stack>\r
    </Stack>\r
  );\r
}\r
`,"./examples/OnCorner.tsx":`import { Badge, Button, Stack, type BadgePosition } from '@motifx-community/ui';\r
\r
const CORNERS: BadgePosition[] = ['top-end', 'top-start', 'bottom-end', 'bottom-start'];\r
\r
/** On a corner of what it is in: \`position\` inside a button, or \`Badge.attach\` on any component (here a \`<span>\`). */\r
export default function OnCorner() {\r
  return (\r
    <Stack orientation="horizontal" wrap align="center" gap="xl">\r
      {CORNERS.map((corner) => (\r
        <Button key={corner} text={corner} variant="outline">\r
          <Badge count={7} position={corner} />\r
        </Button>\r
      ))}\r
      <span ref={(bell) => Badge.attach(bell, { dot: true, tone: 'danger', label: 'New notifications' })}>Notifications</span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Badge, Button, Stack } from '@motifx-community/ui';\r
\r
/** A badge in JSX tracks its functions, and one created with \`new\` accepts the same properties programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ unread: 4 });\r
  const coded = new Badge({ text: 'Beta', tone: 'info', variant: 'subtle' });\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <span>\r
        Inbox <Badge count={() => s.unread} label={() => \`\${s.unread} unread\`} />\r
      </span>\r
      <Button text="Add one" variant="outline" onclick={() => s.unread++} />\r
      <Button text="Read all" variant="outline" onclick={() => (s.unread = 0)} />\r
      <span onConfig={(c) => c.controls.add(coded)}>Search </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { Badge, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** A badge and a dot in each size. */\r
export default function Sizes() {\r
  return (\r
    <>\r
      {SIZES.map((size) => (\r
        <Stack key={size} orientation="horizontal" align="center">\r
          <Badge text={size} size={size} />\r
          <Badge count={42} size={size} variant="subtle" />\r
          <Badge dot size={size} />\r
        </Stack>\r
      ))}\r
    </>\r
  );\r
}\r
`,"./examples/Tones.tsx":`import { Badge, Stack, type BadgeTone, type BadgeVariant } from '@motifx-community/ui';\r
\r
const TONES: BadgeTone[] = ['standard', 'accent', 'info', 'success', 'caution', 'danger'];\r
const VARIANTS: BadgeVariant[] = ['solid', 'subtle', 'outline'];\r
\r
/** Every tone in each appearance. */\r
export default function Tones() {\r
  return (\r
    <Stack>\r
      {VARIANTS.map((variant) => (\r
        <Stack key={variant} orientation="horizontal" wrap align="center">\r
          {TONES.map((tone) => (\r
            <Badge key={tone} text={tone} tone={tone} variant={variant} />\r
          ))}\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`})),w=[[`text`,"`Bind<string>`","`''`","Short text, shown when there is no `count`."],[`count`,"`Bind<number | null>`","`null`","A count formatted in the kit language. Above `max`, it shows `max+`."],[`max`,"`Bind<number>`","`99`",`The highest count shown in full.`],[`showZero`,"`Bind<boolean>`","`false`",`Shows a count of 0. Without it, the badge hides at 0.`],[`dot`,"`Bind<boolean>`","`false`",`Shows a dot only, indicating that something is present.`],[`tone`,"`Bind<BadgeTone>`",`Set by the design language`,"`standard`, `accent`, `info`, `success`, `caution` or `danger`. Material uses `danger` for counts, and the other design languages use `accent`."],[`variant`,"`Bind<BadgeVariant>`","Set by the design language (`solid`)","`solid`, `subtle`, `outline`."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`position`,"`Bind<BadgePosition | null>`","`null`","`top-end`, `top-start`, `bottom-end` or `bottom-start`: the corner of the container, which becomes its anchor. `start` and `end` follow the writing direction."],[`label`,"`Bind<string>`","`''`",`The text announced by screen readers (“3 unread messages”). Without it, they read the badge text.`],[`visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],T=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`shownText`,`read-only`,"The current display text: the formatted count (`99+`), otherwise the text, or `''` for a dot."]],E=[[`Badge.attach(target, props?)`,"`Badge`","Places a badge on a corner of a component (`top-end` unless `props` specifies otherwise). The badge becomes a child of the component and is disposed with it."]],D=[[`Text`,`A badge is read in place, as part of its container.`],[`label`,'With a label, the badge is an image with that name (`role="img"`), so a count can describe what it counts.'],[`Dot`,"Without a label, a dot is hidden from screen readers (`aria-hidden`). Give it a label when it conveys information."],[`Colour`,`Do not rely on tone alone to convey meaning. Pair it with text or a label.`]],O=[[`.mx-badge`,"The badge. `data-tone`, `data-variant`, `data-size`, `data-position`, `data-dot`, `data-empty`."],[`.mx-badge-anchor`,"The element a corner badge is attached to (`position: relative`)."]],k=[[`badge.badge`,"Unit: the badge at rest (solid, standard), in each appearance and tone (`accent` … `danger`, `subtle-*`, `outline-*`) and as a `dot`."],[`badge.height.*, badge.dot-size.*, badge.font-size.*, badge.padding.*`,`The badge and the dot, per size.`],[`badge.offset`,`The offset of a corner badge from the corner.`],[`badge.tone, badge.variant`,`The default tone and appearance.`]];function A(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`A short text, count or dot, shown inline or on the corner of a button, avatar or icon. A count above its maximum displays as “99+”, and a count of zero is hidden.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Badge } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:C(`Programmatic.tsx`),runover:{},childs:[r(h,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`tones`,title:`Tones and appearance`,runover:{},childs:[r(a,{files:C(`Tones.tsx`),runover:{},childs:[r(S,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`counts`,title:`Counts and dots`,runover:{},childs:[r(a,{files:C(`Counts.tsx`),runover:{},childs:[r(m,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`corner`,title:`Corner placement`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`position` places the badge on a corner of its container. `Badge.attach` does the same programmatically on any component.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:C(`OnCorner.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(f);let p=r(i,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[r(a,{files:C(`Sizes.tsx`),runover:{},childs:[r(y,{runover:{},childs:[]})]})]});e.controls.add(p);let g=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:D,runover:{},childs:[]})]});e.controls.add(g);let v=r(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A count is formatted in the kit language (`uiLocale`) and updates when the language changes: “1,234” in English and “1.234” in Turkish.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(v);let b=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:O,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:k,runover:{},childs:[]})]});e.controls.add(b);let x=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:T,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Method`,`Returns`,`Description`],rows:E,runover:{},childs:[]})]});e.controls.add(x)}}})}export{A as default};