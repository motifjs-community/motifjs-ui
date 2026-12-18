import{er as e,rr as t,tr as n}from"./next-id-DbvtDfrt.js";import{i as r,n as i,o as a,r as o,t as s}from"./docs-DbRScy4v.js";import{t as c}from"./sources-BXVvOiIY.js";import{t as l}from"./Breadcrumb-BaRgiuk-.js";import{t as u}from"./Stack-DWR3HM66.js";function d(){let n=t({last:``}),r=new l({label:`Settings path`,items:[`Settings`,`Account`,`Security`]});return e(u,{gap:`lg`,runover:{},childs:[e(l,{label:`Docs path`,rel:`router`,items:[{text:`Docs`,href:`/`},{text:`Components`,href:`/button`},`Display`,{text:`Breadcrumb`}],onItemClick:e=>n.last=String(e.item.text??e.item),runover:{},childs:[]}),e(`span`,{initializeComponent:t=>{t.bindings.ternary(()=>n.last,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Pressed: ${n.last}`!==null&&`Pressed: ${n.last}`!==void 0)return typeof`Pressed: ${n.last}`==`function`?`Pressed: ${n.last}`():()=>`Pressed: ${n.last}`})}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Press a step`)}},1))})}},1),e(`span`,{onConfig:e=>e.controls.add(r)})]})}var f=[`Workspace`,`Projects`,`Kit`,`Components`,`Navigation`,`Breadcrumb`,`Examples`,`Overflow`];function p(){return e(u,{gap:`lg`,runover:{},childs:[e(`div`,{initializeComponent:t=>{t.style(`resize: horizontal; overflow: hidden; inline-size: 22rem; min-inline-size: 10rem; max-inline-size: 100%; padding-block: 0.25rem`);let n=e(l,{label:`Path that fits`,items:f,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{label:`Path of three`,items:f,maxItems:3,runover:{},childs:[]})]})}var m=[`sm`,`md`,`lg`];function h(){return e(u,{gap:`lg`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>m??[],t=>e(l,{indexkey:()=>t,label:`Path ${t}`,size:t,items:[`Home`,{text:`Archived`,enabled:!1},`Reports`,`Size ${t}`],runover:{},childs:[]}))}})]})}var g=c(Object.assign({"./examples/Overflow.tsx":`import { Breadcrumb, Stack } from '@motifx-community/ui';\r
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
`})),_=[[`items`,"`Bind<readonly (BreadcrumbItem | string)[]>`","`[]`","The steps, with the current page last: `BreadcrumbItem` objects (`text`, `href`, `icon`, `enabled`, `data`) or plain text. A step with `href` is a link, and one without is a button."],[`rel`,"`Bind<string>`","`''`","The `rel` of the links. `router` lets the MotifJS router handle them, including from the menu."],[`maxItems`,"`Bind<number | null>`",`As many as fit`,`The maximum number of steps shown. The first and last stay, and those in between move to the menu.`],[`lastIsCurrent`,"`Bind<boolean>`","`true`",'Makes the last step the current page, which cannot be pressed and has `aria-current="page"`.'],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`label`,"`Bind<string>`",`The kit string “Breadcrumb”`,`The accessible name.`]],v=[[`onItemClick`,`event`,"Occurs when a step is pressed, on the breadcrumb or in its menu (`item`, `index`). Set `cancel = true` to prevent following a link."],[`collapsed`,`read-only`,`The indexes of the steps currently in the menu.`]],y=[[`Landmark`,"A `nav` named “Breadcrumb” in the kit language, containing an ordered list. If a page has several, give each one its own `label`."],[`Current page`,'`aria-current="page"`. The current page is not a link.'],[`Menu`,`Steps that do not fit go into a menu behind a button named “More pages”. Choosing one activates the step itself.`],[`Disabled state`,"`aria-disabled`. A disabled link loses its address."]],b=[[`.mx-breadcrumb`,"The breadcrumb. `data-size`."],[`.mx-breadcrumb__list, .mx-breadcrumb__item`,`The list and each step.`],[`.mx-breadcrumb__link, .mx-breadcrumb__current, .mx-breadcrumb__text`,`A pressable step, the current page and the step text.`],[`.mx-breadcrumb__divider, .mx-breadcrumb__more`,`The separator after a step, and the menu of overflow steps.`]],x=[[`breadcrumb.link, .current, .divider`,"Units: a step (`hover`, `pressed`, `focus`, `disabled`), the current page, and the separator (its shape is a chevron, or a slash in Material)."],[`breadcrumb.height.*, .padding.*, .font-size.*`,`A step, per size.`],[`breadcrumb.gap, .divider-size`,`The spacing around a separator, and its size.`]];function S(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(o,{text:`Shows the path to the current page. Each step is a link or button, and the current page comes last. Steps that do not fit move into a menu after the first step.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let c=e(r,{anchor:`import`,title:`Import`,runover:{},childs:[e(a,{code:`
import { Breadcrumb } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(c);let l=e(r,{anchor:`ways`,title:`Links and buttons`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(o,{text:"A step with `href` is a link, and `rel='router'` lets the MotifJS router handle it. A step without `href` is a button, and `onItemClick` reports the click.",runover:{},childs:[]});t.controls.add(n)}},1),e(i,{files:g(`Programmatic.tsx`),runover:{},childs:[e(d,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(r,{anchor:`overflow`,title:`Overflow`,runover:{},childs:[e(i,{files:g(`Overflow.tsx`),runover:{},childs:[e(p,{runover:{},childs:[]})]})]});t.controls.add(u);let f=e(r,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(i,{files:g(`Sizes.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(f);let m=e(r,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(s,{head:[`Topic`,`Details`],rows:y,runover:{},childs:[]})]});t.controls.add(m);let S=e(r,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(s,{head:[`Hook`,`Description`],rows:b,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Token`,`Description`],rows:x,runover:{},childs:[]})]});t.controls.add(S);let C=e(r,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Prop`,`Type`,`Default`,`Description`],rows:_,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Events and properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Member`,`Type`,`Description`],rows:v,runover:{},childs:[]})]});t.controls.add(C)}}})}export{S as default};