import{er as e,n as t,rr as n,tr as r}from"./next-id-CYBuPU0a.js";import{t as i}from"./NumberBox-DGcaVnVi.js";import{t as a}from"./Switch-Cgw7wfWu.js";import{t as o}from"./Badge-ErRIlVxA.js";import{t as s}from"./Stack-B4tMrwbN.js";import{i as c,n as l,o as u,r as d,t as f}from"./docs-DzjEcYzO.js";import{t as p}from"./sources-BXVvOiIY.js";var m=`import { reactive } from '@motifx/core';\r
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
`,h=`import { Badge, Button, Stack, type BadgePosition } from '@motifx-community/ui';\r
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
`,g=`import { reactive } from '@motifx/core';\r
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
`,_=`import { Badge, Stack, type ControlSize } from '@motifx-community/ui';\r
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
`,v=`import { Badge, Stack, type BadgeTone, type BadgeVariant } from '@motifx-community/ui';\r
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
`;function y(){let t=n({count:120,max:99,showZero:!1});return e(s,{runover:{},childs:[e(s,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(i,{label:`Count`,min:0,style:`inline-size: 8rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.count,e=>{let n=t;n!=null&&typeof n.count!=`function`&&(n.count=e)})}},childs:[]}),e(i,{label:`Max`,min:1,style:`inline-size: 8rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.max,e=>{let n=t;n!=null&&typeof n.max!=`function`&&(n.max=e)})}},childs:[]}),e(a,{label:`Show zero`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.showZero,e=>{let n=t;n!=null&&typeof n.showZero!=`function`&&(n.showZero=e)})}},childs:[]})]}),e(s,{orientation:`horizontal`,align:`center`,runover:{},childs:[e(o,{count:()=>t.count,max:()=>t.max,showZero:()=>t.showZero,runover:{},childs:[]}),e(o,{count:()=>t.count,max:()=>t.max,showZero:()=>t.showZero,variant:`subtle`,runover:{},childs:[]}),e(o,{count:()=>t.count,dot:!0,label:`Something new`,runover:{},childs:[]})]})]})}function b(){let r=n({unread:4}),i=new o({text:`Beta`,tone:`info`,variant:`subtle`});return e(s,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Inbox `)}},1);t.controls.add(n);let i=e(o,{count:()=>r.unread,label:()=>`${r.unread} unread`,runover:{},childs:[]});t.controls.add(i)}},1),e(t,{text:`Add one`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.unread++)}},childs:[]}),e(t,{text:`Read all`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.unread=0)}},childs:[]}),e(`span`,{onConfig:e=>e.controls.add(i),initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Search `)}},1);t.controls.add(n)}})]})}var x=[`top-end`,`top-start`,`bottom-end`,`bottom-start`];function S(){return e(s,{orientation:`horizontal`,wrap:!0,align:`center`,gap:`xl`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>x??[],n=>e(t,{indexkey:()=>n,text:n,variant:`outline`,runover:{},childs:[e(o,{count:7,position:n,runover:{},childs:[]})]}))}}),e(`span`,{ref:e=>o.attach(e,{dot:!0,tone:`danger`,label:`New notifications`}),initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Notifications`)}},1);t.controls.add(n)}})]})}var C=[`sm`,`md`,`lg`];function w(){return r({initializeComponent:t=>{t.bindings.list(()=>C??[],t=>e(s,{indexkey:()=>t,orientation:`horizontal`,align:`center`,runover:{},childs:[e(o,{text:t,size:t,runover:{},childs:[]}),e(o,{count:42,size:t,variant:`subtle`,runover:{},childs:[]}),e(o,{dot:!0,size:t,runover:{},childs:[]})]}))}})}var T=[`standard`,`accent`,`info`,`success`,`caution`,`danger`],E=[`solid`,`subtle`,`outline`];function D(){return e(s,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>E??[],t=>e(s,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>T??[],n=>e(o,{indexkey:()=>n,text:n,tone:n,variant:t,runover:{},childs:[]}))}})]}))}})]})}var O=p(Object.assign({"./examples/Counts.tsx":m,"./examples/OnCorner.tsx":h,"./examples/Programmatic.tsx":g,"./examples/Sizes.tsx":_,"./examples/Tones.tsx":v})),k=[[`text`,"`Bind<string>`","`''`","Short text, shown when there is no `count`."],[`count`,"`Bind<number | null>`","`null`","A count formatted in the kit language. Above `max`, it shows `max+`."],[`max`,"`Bind<number>`","`99`",`The highest count shown in full.`],[`showZero`,"`Bind<boolean>`","`false`",`Shows a count of 0. Without it, the badge hides at 0.`],[`dot`,"`Bind<boolean>`","`false`",`Shows a dot only, indicating that something is present.`],[`tone`,"`Bind<BadgeTone>`",`Set by the design language`,"`standard`, `accent`, `info`, `success`, `caution` or `danger`. Material uses `danger` for counts, and the other design languages use `accent`."],[`variant`,"`Bind<BadgeVariant>`","Set by the design language (`solid`)","`solid`, `subtle`, `outline`."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`position`,"`Bind<BadgePosition | null>`","`null`","`top-end`, `top-start`, `bottom-end` or `bottom-start`: the corner of the container, which becomes its anchor. `start` and `end` follow the writing direction."],[`label`,"`Bind<string>`","`''`",`The text announced by screen readers (“3 unread messages”). Without it, they read the badge text.`],[`visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],A=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`shownText`,`read-only`,"The current display text: the formatted count (`99+`), otherwise the text, or `''` for a dot."]],j=[[`Badge.attach(target, props?)`,"`Badge`","Places a badge on a corner of a component (`top-end` unless `props` specifies otherwise). The badge becomes a child of the component and is disposed with it."]],M=[[`Text`,`A badge is read in place, as part of its container.`],[`label`,'With a label, the badge is an image with that name (`role="img"`), so a count can describe what it counts.'],[`Dot`,"Without a label, a dot is hidden from screen readers (`aria-hidden`). Give it a label when it conveys information."],[`Colour`,`Do not rely on tone alone to convey meaning. Pair it with text or a label.`]],N=[[`.mx-badge`,"The badge. `data-tone`, `data-variant`, `data-size`, `data-position`, `data-dot`, `data-empty`."],[`.mx-badge-anchor`,"The element a corner badge is attached to (`position: relative`)."]],P=[[`badge.badge`,"Unit: the badge at rest (solid, standard), in each appearance and tone (`accent` … `danger`, `subtle-*`, `outline-*`) and as a `dot`."],[`badge.height.*, badge.dot-size.*, badge.font-size.*, badge.padding.*`,`The badge and the dot, per size.`],[`badge.offset`,`The offset of a corner badge from the corner.`],[`badge.tone, badge.variant`,`The default tone and appearance.`]];function F(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(d,{text:`A short text, count or dot, shown inline or on the corner of a button, avatar or icon. A count above its maximum displays as “99+”, and a count of zero is hidden.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(c,{anchor:`import`,title:`Import`,runover:{},childs:[e(u,{code:`
import { Badge } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(c,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:O(`Programmatic.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(c,{anchor:`tones`,title:`Tones and appearance`,runover:{},childs:[e(l,{files:O(`Tones.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(c,{anchor:`counts`,title:`Counts and dots`,runover:{},childs:[e(l,{files:O(`Counts.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(o);let s=e(c,{anchor:`corner`,title:`Corner placement`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"`position` places the badge on a corner of its container. `Badge.attach` does the same programmatically on any component.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:O(`OnCorner.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(s);let p=e(c,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(l,{files:O(`Sizes.tsx`),runover:{},childs:[e(w,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(c,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(f,{head:[`Topic`,`Details`],rows:M,runover:{},childs:[]})]});t.controls.add(m);let h=e(c,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"A count is formatted in the kit language (`uiLocale`) and updates when the language changes: “1,234” in English and “1.234” in Turkish.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(h);let g=e(c,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(f,{head:[`Hook`,`Description`],rows:N,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Token`,`Description`],rows:P,runover:{},childs:[]})]});t.controls.add(g);let _=e(c,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Prop`,`Type`,`Default`,`Description`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Property`,`Access`,`Description`],rows:A,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Method`,`Returns`,`Description`],rows:j,runover:{},childs:[]})]});t.controls.add(_)}}})}export{F as default};