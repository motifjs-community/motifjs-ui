import{ir as e,or as t,rr as n}from"./next-id-sH4ItmBr.js";import{i as r,n as i,o as a,r as o,t as s}from"./docs-CYW29hXN.js";import{t as c}from"./sources-BXVvOiIY.js";import{t as l}from"./Breadcrumb-Br891qEX.js";import{t as u}from"./Stack-DFIlUcWi.js";function d(){let e=t({last:``}),r=new l({label:`Settings path`,items:[`Settings`,`Account`,`Security`]});return n(u,{gap:`lg`,runover:{},childs:[n(l,{label:`Docs path`,rel:`router`,items:[{text:`Docs`,href:`/`},{text:`Components`,href:`/button`},`Display`,{text:`Breadcrumb`}],onItemClick:t=>e.last=String(t.item.text??t.item),runover:{},childs:[]}),n(`span`,{initializeComponent:t=>{t.bindings.ternary(()=>e.last,t=>{t.navigate(n(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(`Pressed: ${e.last}`!==null&&`Pressed: ${e.last}`!==void 0)return typeof`Pressed: ${e.last}`==`function`?`Pressed: ${e.last}`():()=>`Pressed: ${e.last}`})}},1))},e=>{e.navigate(n(`text`,{initializeComponent:e=>{e.setText(`Press a step`)}},1))})}},1),n(`span`,{onConfig:e=>e.controls.add(r)})]})}var f=[`Workspace`,`Projects`,`Kit`,`Components`,`Navigation`,`Breadcrumb`,`Examples`,`Overflow`];function p(){return n(u,{gap:`lg`,runover:{},childs:[n(`div`,{initializeComponent:e=>{e.style(`resize: horizontal; overflow: hidden; inline-size: 22rem; min-inline-size: 10rem; max-inline-size: 100%; padding-block: 0.25rem`);let t=n(l,{label:`Path that fits`,items:f,runover:{},childs:[]});e.controls.add(t)}},1),n(l,{label:`Path of three`,items:f,maxItems:3,runover:{},childs:[]})]})}var m=[`sm`,`md`,`lg`];function h(){return n(u,{gap:`lg`,runover:{},childs:[n({initializeComponent:e=>{e.bindings.list(()=>m??[],e=>n(l,{indexkey:()=>e,label:`Path ${e}`,size:e,items:[`Home`,{text:`Archived`,enabled:!1},`Reports`,`Size ${e}`],runover:{},childs:[]}))}})]})}var g=c(Object.assign({"./examples/Overflow.tsx":`import { Breadcrumb, Stack } from '@motifx-community/ui';\r
\r
const PATH = ['Workspace', 'Projects', 'Kit', 'Components', 'Navigation', 'Breadcrumb', 'Examples', 'Overflow'];\r
\r
/** Steps that do not fit go into the menu after the first; drag the box's corner to see it. \`maxItems\` caps the count. */\r
export default function Overflow() {\r
  return (\r
    <Stack gap="lg">\r
      <div style="resize: horizontal; overflow: hidden; inline-size: 22rem; min-inline-size: 10rem; max-inline-size: 100%; padding-block: 0.25rem">\r
        <Breadcrumb label="Path that fits" items={PATH} />\r
      </div>\r
      <Breadcrumb label="Path of three" items={PATH} maxItems={3} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Breadcrumb, Stack } from '@motifx-community/ui';\r
\r
/** Links handled by the router (\`rel="router"\`), a step that is a button, the current page last, and one created programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ last: '' });\r
  const coded = new Breadcrumb({ label: 'Settings path', items: ['Settings', 'Account', 'Security'] });\r
\r
  // Several on one page: each gets a name of its own.\r
  return (\r
    <Stack gap="lg">\r
      <Breadcrumb\r
        label="Docs path"\r
        rel="router"\r
        items={[{ text: 'Docs', href: '/' }, { text: 'Components', href: '/button' }, 'Display', { text: 'Breadcrumb' }]}\r
        onItemClick={(e) => (s.last = String((e.item as { text?: string }).text ?? e.item))}\r
      />\r
      <span>{() => (s.last ? \`Pressed: \${s.last}\` : 'Press a step')}</span>\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { Breadcrumb, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** Each size, with a disabled step. */\r
export default function Sizes() {\r
  return (\r
    <Stack gap="lg">\r
      {SIZES.map((size) => (\r
        <Breadcrumb key={size} label={\`Path \${size}\`} size={size} items={['Home', { text: 'Archived', enabled: false }, 'Reports', \`Size \${size}\`]} />\r
      ))}\r
    </Stack>\r
  );\r
}\r
`})),_=[[`items`,"`Bind<readonly (BreadcrumbItem | string)[]>`","`[]`","The steps, with the current page last: `BreadcrumbItem` objects (`text`, `href`, `icon`, `enabled`, `data`) or plain text. A step with `href` is a link, and one without is a button."],[`rel`,"`Bind<string>`","`''`","The `rel` of the links. `router` lets the MotifJS router handle them, including from the menu."],[`maxItems`,"`Bind<number | null>`",`As many as fit`,`The maximum number of steps shown. The first and last stay, and those in between move to the menu.`],[`lastIsCurrent`,"`Bind<boolean>`","`true`",'Makes the last step the current page, which cannot be pressed and has `aria-current="page"`.'],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`label`,"`Bind<string>`",`The kit string “Breadcrumb”`,`The accessible name.`]],v=[[`onItemClick`,`event`,"Occurs when a step is pressed, on the breadcrumb or in its menu (`item`, `index`). Set `cancel = true` to prevent following a link."],[`collapsed`,`read-only`,`The indexes of the steps currently in the menu.`]],y=[[`Landmark`,"A `nav` named “Breadcrumb” in the kit language, containing an ordered list. If a page has several, give each one its own `label`."],[`Current page`,'`aria-current="page"`. The current page is not a link.'],[`Menu`,`Steps that do not fit go into a menu behind a button named “More pages”. Choosing one activates the step itself.`],[`Disabled state`,"`aria-disabled`. A disabled link loses its address."]],b=[[`.mx-breadcrumb`,"The breadcrumb. `data-size`."],[`.mx-breadcrumb__list, .mx-breadcrumb__item`,`The list and each step.`],[`.mx-breadcrumb__link, .mx-breadcrumb__current, .mx-breadcrumb__text`,`A pressable step, the current page and the step text.`],[`.mx-breadcrumb__divider, .mx-breadcrumb__more`,`The separator after a step, and the menu of overflow steps.`]],x=[[`breadcrumb.link, .current, .divider`,"Units: a step (`hover`, `pressed`, `focus`, `disabled`), the current page, and the separator (its shape is a chevron, or a slash in Material)."],[`breadcrumb.height.*, .padding.*, .font-size.*`,`A step, per size.`],[`breadcrumb.gap, .divider-size`,`The spacing around a separator, and its size.`]];function S(){return e({initializeComponent:e=>{{let t=n(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=n(o,{text:`Shows the path to the current page. Each step is a link or button, and the current page comes last. Steps that do not fit move into a menu after the first step.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let c=n(r,{anchor:`import`,title:`Import`,runover:{},childs:[n(a,{code:`
import { Breadcrumb } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(c);let l=n(r,{anchor:`ways`,title:`Links and buttons`,runover:{},childs:[n(`p`,{initializeComponent:e=>{let t=n(o,{text:"A step with `href` is a link, and `rel='router'` lets the MotifJS router handle it. A step without `href` is a button, and `onItemClick` reports the click.",runover:{},childs:[]});e.controls.add(t)}},1),n(i,{files:g(`Programmatic.tsx`),runover:{},childs:[n(d,{runover:{},childs:[]})]})]});e.controls.add(l);let u=n(r,{anchor:`overflow`,title:`Overflow`,runover:{},childs:[n(i,{files:g(`Overflow.tsx`),runover:{},childs:[n(p,{runover:{},childs:[]})]})]});e.controls.add(u);let f=n(r,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[n(i,{files:g(`Sizes.tsx`),runover:{},childs:[n(h,{runover:{},childs:[]})]})]});e.controls.add(f);let m=n(r,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[n(s,{head:[`Topic`,`Details`],rows:y,runover:{},childs:[]})]});e.controls.add(m);let S=n(r,{anchor:`styling`,title:`Styling`,runover:{},childs:[n(s,{head:[`Hook`,`Description`],rows:b,runover:{},childs:[]}),n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Token`,`Description`],rows:x,runover:{},childs:[]})]});e.controls.add(S);let C=n(r,{anchor:`api`,title:`API reference`,runover:{},childs:[n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Prop`,`Type`,`Default`,`Description`],rows:_,runover:{},childs:[]}),n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Events and properties`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Member`,`Type`,`Description`],rows:v,runover:{},childs:[]})]});e.controls.add(C)}}})}export{S as default};