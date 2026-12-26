import{ir as e,or as t,rr as n}from"./next-id-sH4ItmBr.js";import{i as r,n as i,o as a,r as o,t as s}from"./docs-CYW29hXN.js";import{t as c}from"./sources-BXVvOiIY.js";import{t as l}from"./ButtonGroup-BBdu1fbA.js";import{t as u}from"./Stack-DFIlUcWi.js";function d(){let e=t({view:`Week`}),r=new l({label:`Density`,items:[`Compact`,`Comfortable`],value:`Compact`});return n(u,{gap:`lg`,runover:{},childs:[n(l,{label:`View`,items:[`Day`,`Week`,`Month`],runover:{initializeComponent:t=>{t.bindings.model(()=>e.view,t=>{let n=e;n!=null&&typeof n.view!=`function`&&(n.view=t)})}},childs:[]}),n(`span`,{initializeComponent:t=>{t.bindings.method(()=>`View: ${e.view}`)}},1),n(`span`,{onConfig:e=>e.controls.add(r)})]})}var f=[`sm`,`md`,`lg`],p=[`One`,`Two`,{value:`Three`,enabled:!1},`Four`];function m(){return n(u,{gap:`lg`,runover:{},childs:[n({initializeComponent:e=>{e.bindings.list(()=>f??[],e=>n(l,{indexkey:()=>e,label:`Size ${e}`,size:e,items:p,value:`Two`,runover:{},childs:[]}))}}),n(l,{label:`Apart`,attached:!1,items:p,value:`One`,runover:{},childs:[]}),n(l,{label:`Stretched`,stretch:!0,items:[`Left`,`Center`,`Right`],value:`Center`,runover:{},childs:[]})]})}var h=[{value:`bold`,text:`Bold`},{value:`italic`,text:`Italic`},{value:`underline`,text:`Underline`}];function g(){let e=t({marks:[`bold`],last:``});return n(u,{gap:`lg`,runover:{},childs:[n(l,{label:`Text marks`,selection:`multiple`,items:h,runover:{initializeComponent:t=>{t.bindings.model(()=>e.marks,t=>{let n=e;n!=null&&typeof n.marks!=`function`&&(n.marks=t)})}},childs:[]}),n(`span`,{initializeComponent:t=>{t.bindings.method(()=>`Marks: ${e.marks.join(`, `)||`none`}`)}},1),n(l,{label:`Clipboard`,selection:`none`,items:[`Cut`,`Copy`,`Paste`],onItemClick:t=>e.last=String(t.value),runover:{},childs:[]}),n(`span`,{initializeComponent:t=>{t.bindings.ternary(()=>e.last,t=>{t.navigate(n(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(`Pressed: ${e.last}`!==null&&`Pressed: ${e.last}`!==void 0)return typeof`Pressed: ${e.last}`==`function`?`Pressed: ${e.last}`():()=>`Pressed: ${e.last}`})}},1))},e=>{e.navigate(n(`text`,{initializeComponent:e=>{e.setText(`Nothing pressed yet`)}},1))})}},1)]})}var _=c(Object.assign({"./examples/Looks.tsx":`import { ButtonGroup, Stack, type ButtonSize } from '@motifx-community/ui';\r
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
`})),v=[[`items`,"`Bind<readonly (ButtonGroupItem<T> | T)[]>`","`[]`","The buttons: `ButtonGroupItem` objects (`value`, `text`, `icon`, `hint`, `enabled`, `visible`), plain values that serve as their own text, or objects of any shape."],[`itemText, itemValue`,"`ItemField`","`'text'`, `'value'`",`The location of the text and value in a custom object: a property name or a function.`],[`selection`,"`Bind<ButtonGroupSelection>`","`'single'`","`single` selects one button, `multiple` toggles each button, and `none` makes them actions only."],[`value`,"`Bind<T | readonly T[] | null>`","`null` / `[]`","The selected value, or an array of the values that are on. `x-model` provides two-way binding, and each change produces a new array."],[`allowEmpty`,"`Bind<boolean>`","`false`","With `single`, pressing the selected button again clears the selection."],[`attached`,"`Bind<boolean>`","Set by the design language (`true`)",`The buttons are attached and share their edges.`],[`variant`,"`Bind<ButtonVariant>`","Set by the design language (`outline`)",`The appearance of every button.`],[`size`,"`Bind<ButtonSize>`","`'md'`","`sm`, `md`, `lg`."],[`stretch`,"`Bind<boolean>`","`false`",`Stretches to the full width, with the buttons sharing it evenly.`],[`label`,"`Bind<string>`","`''`",`The accessible name of the group (“Text alignment”).`],[`enabled, visible`,`see Control`,``,`Properties shared by all controls.`]],y=[[`onValueChanged`,`event`,"Occurs when the value changes (`value`), either through user input or programmatically (`byUser`)."],[`onItemClick`,`event`,"Occurs when a button is pressed (`item`, `value`), with any selection mode."],[`buttons`,`read-only`,`The kit buttons in the group, in item order.`],[`isSelected(value)`,"`boolean`","Indicates whether the button for `value` is selected or on."],[`refresh()`,"`void`",`Re-reads the items after they have been changed in place.`]],b=[[`Tab`,`One Tab stop: the button focused last, otherwise the selected one, otherwise the first.`],[`Arrow keys, Home, End`,`Moves between the buttons, skipping disabled ones.`],[`Space, Enter`,`Presses the button, which selects it, toggles it or runs its action.`]],x=[[`Group`,'`role="group"` with its label.'],[`Buttons`,"Kit buttons. With a selection, each one reports whether it is on (`aria-pressed`). An icon-only button is named by its `hint`."]],S=[[`.mx-button-group`,"The group. `data-attached`, `data-stretch`."],[`.mx-button-group__item`,"Each button (a `.mx-button`)."]],C=[[`button-group.item.*`,"Place: the appearance of each button in a group (`variant`) and of the selected one (`face.*-toggled.*`)."],[`button-group.inner-start.*, button-group.inner-end.*`,`Places: the corners where two buttons meet.`],[`button-group.attached, button-group.gap`,`Whether buttons are attached by default, and the gap between them when they are not.`]];function w(){return e({initializeComponent:e=>{{let t=n(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=n(o,{text:`A set of related buttons, used as a segmented selection of one or more options or as a row of actions. The buttons are standard kit buttons and are attached by default.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let c=n(r,{anchor:`import`,title:`Import`,runover:{},childs:[n(a,{code:`
import { ButtonGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(c);let l=n(r,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[n(`p`,{initializeComponent:e=>{let t=n(o,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the value. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});e.controls.add(t)}},1),n(i,{files:_(`Programmatic.tsx`),runover:{},childs:[n(d,{runover:{},childs:[]})]})]});e.controls.add(l);let u=n(r,{anchor:`selections`,title:`Multiple selection and action groups`,runover:{},childs:[n(i,{files:_(`Selections.tsx`),runover:{},childs:[n(g,{runover:{},childs:[]})]})]});e.controls.add(u);let f=n(r,{anchor:`looks`,title:`Sizes and layout`,runover:{},childs:[n(i,{files:_(`Looks.tsx`),runover:{},childs:[n(m,{runover:{},childs:[]})]})]});e.controls.add(f);let p=n(r,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[n(s,{head:[`Key`,`Description`],rows:b,runover:{},childs:[]})]});e.controls.add(p);let h=n(r,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[n(s,{head:[`Topic`,`Details`],rows:x,runover:{},childs:[]})]});e.controls.add(h);let w=n(r,{anchor:`styling`,title:`Styling`,runover:{},childs:[n(s,{head:[`Hook`,`Description`],rows:S,runover:{},childs:[]}),n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Token`,`Description`],rows:C,runover:{},childs:[]})]});e.controls.add(w);let T=n(r,{anchor:`api`,title:`API reference`,runover:{},childs:[n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),n(`h3`,{initializeComponent:e=>{let t=n(o,{text:`Events, properties and methods`,runover:{},childs:[]});e.controls.add(t)}},1),n(s,{head:[`Member`,`Type`,`Description`],rows:y,runover:{},childs:[]})]});e.controls.add(T)}}})}export{w as default};