import{er as e,rr as t,tr as n}from"./next-id-DbvtDfrt.js";import{i as r,n as i,o as a,r as o,t as s}from"./docs-DbRScy4v.js";import{t as c}from"./sources-BXVvOiIY.js";import{t as l}from"./ButtonGroup-DPy2UvG_.js";import{t as u}from"./Stack-DWR3HM66.js";function d(){let n=t({view:`Week`}),r=new l({label:`Density`,items:[`Compact`,`Comfortable`],value:`Compact`});return e(u,{gap:`lg`,runover:{},childs:[e(l,{label:`View`,items:[`Day`,`Week`,`Month`],runover:{initializeComponent:e=>{e.bindings.model(()=>n.view,e=>{let t=n;t!=null&&typeof t.view!=`function`&&(t.view=e)})}},childs:[]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`View: ${n.view}`)}},1),e(`span`,{onConfig:e=>e.controls.add(r)})]})}var f=[`sm`,`md`,`lg`],p=[`One`,`Two`,{value:`Three`,enabled:!1},`Four`];function m(){return e(u,{gap:`lg`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>f??[],t=>e(l,{indexkey:()=>t,label:`Size ${t}`,size:t,items:p,value:`Two`,runover:{},childs:[]}))}}),e(l,{label:`Apart`,attached:!1,items:p,value:`One`,runover:{},childs:[]}),e(l,{label:`Stretched`,stretch:!0,items:[`Left`,`Center`,`Right`],value:`Center`,runover:{},childs:[]})]})}var h=[{value:`bold`,text:`Bold`},{value:`italic`,text:`Italic`},{value:`underline`,text:`Underline`}];function g(){let n=t({marks:[`bold`],last:``});return e(u,{gap:`lg`,runover:{},childs:[e(l,{label:`Text marks`,selection:`multiple`,items:h,runover:{initializeComponent:e=>{e.bindings.model(()=>n.marks,e=>{let t=n;t!=null&&typeof t.marks!=`function`&&(t.marks=e)})}},childs:[]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`Marks: ${n.marks.join(`, `)||`none`}`)}},1),e(l,{label:`Clipboard`,selection:`none`,items:[`Cut`,`Copy`,`Paste`],onItemClick:e=>n.last=String(e.value),runover:{},childs:[]}),e(`span`,{initializeComponent:t=>{t.bindings.ternary(()=>n.last,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Pressed: ${n.last}`!==null&&`Pressed: ${n.last}`!==void 0)return typeof`Pressed: ${n.last}`==`function`?`Pressed: ${n.last}`():()=>`Pressed: ${n.last}`})}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Nothing pressed yet`)}},1))})}},1)]})}var _=c(Object.assign({"./examples/Looks.tsx":`import { ButtonGroup, Stack, type ButtonSize } from '@motifx-community/ui';\r
\r
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];\r
const ITEMS = ['One', 'Two', { value: 'Three', enabled: false }, 'Four'];\r
\r
/** Each size; apart instead of touching; filling the width; and one button disabled. */\r
export default function Looks() {\r
  return (\r
    <Stack gap="lg">\r
      {SIZES.map((size) => (\r
        <ButtonGroup key={size} label={\`Size \${size}\`} size={size} items={ITEMS} value="Two" />\r
      ))}\r
      <ButtonGroup label="Apart" attached={false} items={ITEMS} value="One" />\r
      <ButtonGroup label="Stretched" stretch items={['Left', 'Center', 'Right']} value="Center" />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { ButtonGroup, Stack } from '@motifx-community/ui';\r
\r
/** One choice bound with \`x-model\`, and a group created with \`new\` that accepts the same properties programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ view: 'Week' as unknown });\r
  const coded = new ButtonGroup({ label: 'Density', items: ['Compact', 'Comfortable'], value: 'Compact' });\r
\r
  return (\r
    <Stack gap="lg">\r
      <ButtonGroup label="View" items={['Day', 'Week', 'Month']} x-model={() => s.view} />\r
      <span>{() => \`View: \${s.view}\`}</span>\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Selections.tsx":`import { reactive } from '@motifx/core';\r
import { ButtonGroup, Stack } from '@motifx-community/ui';\r
\r
const MARKS = [\r
  { value: 'bold', text: 'Bold' },\r
  { value: 'italic', text: 'Italic' },\r
  { value: 'underline', text: 'Underline' },\r
];\r
\r
/** Several on and off (\`multiple\`), and plain actions (\`none\`, \`onItemClick\`). */\r
export default function Selections() {\r
  const s = reactive({ marks: ['bold'] as unknown, last: '' });\r
\r
  return (\r
    <Stack gap="lg">\r
      <ButtonGroup label="Text marks" selection="multiple" items={MARKS} x-model={() => s.marks} />\r
      <span>{() => \`Marks: \${(s.marks as string[]).join(', ') || 'none'}\`}</span>\r
      <ButtonGroup label="Clipboard" selection="none" items={['Cut', 'Copy', 'Paste']} onItemClick={(e) => (s.last = String(e.value))} />\r
      <span>{() => (s.last ? \`Pressed: \${s.last}\` : 'Nothing pressed yet')}</span>\r
    </Stack>\r
  );\r
}\r
`})),v=[[`items`,"`Bind<readonly (ButtonGroupItem<T> | T)[]>`","`[]`","The buttons: `ButtonGroupItem` objects (`value`, `text`, `icon`, `hint`, `enabled`, `visible`), plain values that serve as their own text, or objects of any shape."],[`itemText, itemValue`,"`ItemField`","`'text'`, `'value'`",`The location of the text and value in a custom object: a property name or a function.`],[`selection`,"`Bind<ButtonGroupSelection>`","`'single'`","`single` selects one button, `multiple` toggles each button, and `none` makes them actions only."],[`value`,"`Bind<T | readonly T[] | null>`","`null` / `[]`","The selected value, or an array of the values that are on. `x-model` provides two-way binding, and each change produces a new array."],[`allowEmpty`,"`Bind<boolean>`","`false`","With `single`, pressing the selected button again clears the selection."],[`attached`,"`Bind<boolean>`","Set by the design language (`true`)",`The buttons are attached and share their edges.`],[`variant`,"`Bind<ButtonVariant>`","Set by the design language (`outline`)",`The appearance of every button.`],[`size`,"`Bind<ButtonSize>`","`'md'`","`sm`, `md`, `lg`."],[`stretch`,"`Bind<boolean>`","`false`",`Stretches to the full width, with the buttons sharing it evenly.`],[`label`,"`Bind<string>`","`''`",`The accessible name of the group (“Text alignment”).`],[`enabled, visible`,`see Control`,``,`Properties shared by all controls.`]],y=[[`onValueChanged`,`event`,"Occurs when the value changes (`value`), either through user input or programmatically (`byUser`)."],[`onItemClick`,`event`,"Occurs when a button is pressed (`item`, `value`), with any selection mode."],[`buttons`,`read-only`,`The kit buttons in the group, in item order.`],[`isSelected(value)`,"`boolean`","Indicates whether the button for `value` is selected or on."],[`refresh()`,"`void`",`Re-reads the items after they have been changed in place.`]],b=[[`Tab`,`One Tab stop: the button focused last, otherwise the selected one, otherwise the first.`],[`Arrow keys, Home, End`,`Moves between the buttons, skipping disabled ones.`],[`Space, Enter`,`Presses the button, which selects it, toggles it or runs its action.`]],x=[[`Group`,'`role="group"` with its label.'],[`Buttons`,"Kit buttons. With a selection, each one reports whether it is on (`aria-pressed`). An icon-only button is named by its `hint`."]],S=[[`.mx-button-group`,"The group. `data-attached`, `data-stretch`."],[`.mx-button-group__item`,"Each button (a `.mx-button`)."]],C=[[`button-group.item.*`,"Place: the appearance of each button in a group (`variant`) and of the selected one (`face.*-toggled.*`)."],[`button-group.inner-start.*, button-group.inner-end.*`,`Places: the corners where two buttons meet.`],[`button-group.attached, button-group.gap`,`Whether buttons are attached by default, and the gap between them when they are not.`]];function w(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(o,{text:`A set of related buttons, used as a segmented selection of one or more options or as a row of actions. The buttons are standard kit buttons and are attached by default.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let c=e(r,{anchor:`import`,title:`Import`,runover:{},childs:[e(a,{code:`
import { ButtonGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(c);let l=e(r,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(o,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the value. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(i,{files:_(`Programmatic.tsx`),runover:{},childs:[e(d,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(r,{anchor:`selections`,title:`Multiple selection and action groups`,runover:{},childs:[e(i,{files:_(`Selections.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(u);let f=e(r,{anchor:`looks`,title:`Sizes and layout`,runover:{},childs:[e(i,{files:_(`Looks.tsx`),runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(r,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(s,{head:[`Key`,`Description`],rows:b,runover:{},childs:[]})]});t.controls.add(p);let h=e(r,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(s,{head:[`Topic`,`Details`],rows:x,runover:{},childs:[]})]});t.controls.add(h);let w=e(r,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(s,{head:[`Hook`,`Description`],rows:S,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Token`,`Description`],rows:C,runover:{},childs:[]})]});t.controls.add(w);let T=e(r,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Member`,`Type`,`Description`],rows:y,runover:{},childs:[]})]});t.controls.add(T)}}})}export{w as default};