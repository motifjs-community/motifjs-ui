import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./RadioGroup-DD_jKQRf.js";import{t as d}from"./Stack-DWR3HM66.js";import{t as f}from"./ValidationGroup-BM3EFP0a.js";function p(){let i=n({size:`M`,result:``}),a=null,o=()=>{let e=new u({label:`Gift wrap`,orientation:`horizontal`,items:[`None`,`Paper`,`Box`],value:`None`});e.onValueChanged(e=>i.result=`Gift wrap: ${e.value}`),a?.controls.add(e),e.focus()};return r({initializeComponent:n=>{{let r=e(u,{label:`&Size`,items:[`S`,`M`,`L`,`XL`],helpText:()=>`Chosen: ${i.size??`nothing`}`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.size,e=>{let t=i;t!=null&&typeof t.size!=`function`&&(t.size=e)})}},childs:[]});n.controls.add(r);let s=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Add a group programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`rg-result`),e.bindings.method(()=>i.result)}},1)]});n.controls.add(s);let c=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>a=e,runover:{},childs:[]});n.controls.add(c)}}})}function m(){let i=n({plan:2}),a=n([{id:1,name:`Free`,price:0},{id:2,name:`Pro`,price:12},{id:3,name:`Team`,price:30}]),o,s=()=>{a.push({id:a.length+1,name:`Plan ${a.length+1}`,price:a.length*20}),o.refresh()},c=()=>{for(let e of a)e.price+=1;o.refresh()};return r({initializeComponent:n=>{{let r=e(u,{ref:e=>o=e,label:`&Plan`,class:`rg-plans`,items:()=>a,itemText:e=>`${e.name} — ${e.price} €`,itemValue:`id`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.plan,e=>{let t=i;t!=null&&typeof t.plan!=`function`&&(t.plan=e)})}},childs:[]});n.controls.add(r);let l=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Add a plan`,variant:`outline`,enabled:()=>a.length<6,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(t,{text:`Raise prices`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`rg-plan`),e.bindings.method(()=>`value: ${String(i.plan)}`)}},1)]});n.controls.add(l)}}})}var h=[`vertical`,`horizontal`],g=[0,2,4],_=[`red`,`orange`,`yellow`,`green`,`teal`,`blue`,`indigo`,`violet`];function v(){let i=n({orientation:`vertical`,columns:0,color:`teal`});return r({initializeComponent:n=>{{let r=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Layout`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>h??[],n=>e(t,{indexkey:()=>n,text:n,size:`sm`,variant:()=>i.orientation===n?`solid`:`ghost`,"aria-pressed":()=>i.orientation===n,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.orientation=n)}},childs:[]}))}}),e({initializeComponent:n=>{n.bindings.list(()=>g??[],n=>e(t,{indexkey:()=>`c${n}`,text:()=>n?`${n} columns`:`no grid`,size:`sm`,variant:()=>i.columns===n?`solid`:`ghost`,"aria-pressed":()=>i.columns===n,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.columns=n)}},childs:[]}))}})]});n.controls.add(r);let a=e(u,{label:`&Color`,class:`rg-colors`,items:_,orientation:()=>i.orientation,columns:()=>i.columns,runover:{initializeComponent:e=>{e.bindings.model(()=>i.color,e=>{let t=i;t!=null&&typeof t.color!=`function`&&(t.color=e)})}},childs:[]});n.controls.add(a)}}})}function y(){let i=n({shipping:`std`,expressOpen:!1}),a=[{value:`std`,text:`Standard`,helpText:`3–5 working days`,hint:`Free over 50 €`},{value:`exp`,text:`Express`,helpText:()=>i.expressOpen?`Tomorrow`:`Not before the weekend`,enabled:()=>i.expressOpen},{value:`pick`,text:`Pick up in store`,helpText:`Ready in 2 hours`}];return r({initializeComponent:n=>{{let r=e(t,{text:()=>i.expressOpen?`Close express`:`Open express`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.expressOpen=!i.expressOpen)}},childs:[]});n.controls.add(r);let o=e(u,{label:`S&hipping`,class:`rg-shipping`,items:a,runover:{initializeComponent:e=>{e.bindings.model(()=>i.shipping,e=>{let t=i;t!=null&&typeof t.shipping!=`function`&&(t.shipping=e)})}},childs:[]});n.controls.add(o)}}})}var b=[`sm`,`md`,`lg`];function x(){return e(d,{orientation:`horizontal`,align:`control`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>b??[],t=>e(u,{indexkey:()=>t,label:t,size:t,items:[`One`,`Two`],value:`Two`,runover:{},childs:[]}))}})]})}function S(){let i=n({payment:null,editable:!0,result:``}),a=new f,o=async()=>{i.result=(await a.validate()).valid?`Paid.`:`Choose a payment.`};return r({initializeComponent:n=>{{let r=e(d,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(u,{label:`Pa&yment`,orientation:`horizontal`,required:!0,validationGroup:a,items:[`Card`,`Transfer`,`Cash`],runover:{initializeComponent:e=>{e.bindings.model(()=>i.payment,e=>{let t=i;t!=null&&typeof t.payment!=`function`&&(t.payment=e)})}},childs:[]}),e(t,{text:`Pay`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.bindings.method(()=>i.result)}},1)]});n.controls.add(r);let s=e(d,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(t,{text:`Toggle`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.editable=!i.editable)}},childs:[]}),e(u,{label:`Read-only`,readOnly:()=>!i.editable,items:[`Free`,`Pro`],value:`Pro`,runover:{},childs:[]}),e(u,{label:`Disabled`,enabled:()=>i.editable,items:[`Free`,`Pro`],value:`Pro`,runover:{},childs:[]})]});n.controls.add(s)}}})}var C=l(Object.assign({"./examples/FromData.tsx":`import { reactive } from '@motifx/core';\r
import { Button, RadioGroup, Stack } from '@motifx-community/ui';\r
\r
interface Plan {\r
  id: number;\r
  name: string;\r
  price: number;\r
}\r
\r
/** Options from a list of custom objects. After adding or changing some in place, \`refresh()\` shows them. */\r
export default function FromData() {\r
  const s = reactive({ plan: 2 as number | null });\r
  const plans = reactive<Plan[]>([\r
    { id: 1, name: 'Free', price: 0 },\r
    { id: 2, name: 'Pro', price: 12 },\r
    { id: 3, name: 'Team', price: 30 },\r
  ]);\r
\r
  let group!: RadioGroup<number>;\r
  const addPlan = () => {\r
    plans.push({ id: plans.length + 1, name: \`Plan \${plans.length + 1}\`, price: plans.length * 20 });\r
    group.refresh();\r
  };\r
  const raisePrices = () => {\r
    for (const p of plans) p.price += 1;\r
    group.refresh();\r
  };\r
\r
  return (\r
    <>\r
      <RadioGroup\r
        ref={(g: RadioGroup<number>) => (group = g)}\r
        label="&Plan"\r
        class="rg-plans"\r
        items={() => plans}\r
        itemText={(p) => \`\${(p as Plan).name} — \${(p as Plan).price} €\`}\r
        itemValue="id"\r
        x-model={() => s.plan}\r
      />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a plan" variant="outline" enabled={() => plans.length < 6} onclick={addPlan} />\r
        <Button text="Raise prices" variant="outline" onclick={raisePrices} />\r
        <output class="rg-plan">{() => \`value: \${String(s.plan)}\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Layout.tsx":`import { reactive } from '@motifx/core';\r
import { Button, RadioGroup, Stack, type RadioGroupOrientation } from '@motifx-community/ui';\r
\r
const ORIENTATIONS: RadioGroupOrientation[] = ['vertical', 'horizontal'];\r
const COLUMNS = [0, 2, 4];\r
const COLORS = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'indigo', 'violet'];\r
\r
/** Options one under the other or side by side, and in columns. */\r
export default function Layout() {\r
  const s = reactive({ orientation: 'vertical' as RadioGroupOrientation, columns: 0, color: 'teal' as string | null });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Layout">\r
        {ORIENTATIONS.map((o) => (\r
          <Button\r
            key={o}\r
            text={o}\r
            size="sm"\r
            variant={() => (s.orientation === o ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.orientation === o}\r
            onclick={() => (s.orientation = o)}\r
          />\r
        ))}\r
        {COLUMNS.map((n) => (\r
          <Button\r
            key={\`c\${n}\`}\r
            text={n ? \`\${n} columns\` : 'no grid'}\r
            size="sm"\r
            variant={() => (s.columns === n ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.columns === n}\r
            onclick={() => (s.columns = n)}\r
          />\r
        ))}\r
      </Stack>\r
      <RadioGroup label="&Color" class="rg-colors" items={COLORS} orientation={() => s.orientation} columns={() => s.columns} x-model={() => s.color} />\r
    </>\r
  );\r
}\r
`,"./examples/OptionDetails.tsx":`import { reactive } from '@motifx/core';\r
import { Button, RadioGroup, type RadioItem } from '@motifx-community/ui';\r
\r
/** Options with their own help line and hint, and one that is enabled only while state allows it. */\r
export default function OptionDetails() {\r
  const s = reactive({ shipping: 'std' as string | null, expressOpen: false });\r
  const shipping: RadioItem<string>[] = [\r
    { value: 'std', text: 'Standard', helpText: '3–5 working days', hint: 'Free over 50 €' },\r
    { value: 'exp', text: 'Express', helpText: () => (s.expressOpen ? 'Tomorrow' : 'Not before the weekend'), enabled: () => s.expressOpen },\r
    { value: 'pick', text: 'Pick up in store', helpText: 'Ready in 2 hours' },\r
  ];\r
\r
  return (\r
    <>\r
      <Button text={() => (s.expressOpen ? 'Close express' : 'Open express')} variant="outline" onclick={() => (s.expressOpen = !s.expressOpen)} />\r
      <RadioGroup label="S&hipping" class="rg-shipping" items={shipping} x-model={() => s.shipping} />\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, RadioGroup, Stack } from '@motifx-community/ui';\r
\r
/** A group of plain values bound with x-model, and a group created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ size: 'M' as string | null, result: '' });\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const wrap = new RadioGroup<string>({ label: 'Gift wrap', orientation: 'horizontal', items: ['None', 'Paper', 'Box'], value: 'None' });\r
    wrap.onValueChanged((e) => (s.result = \`Gift wrap: \${e.value}\`));\r
    host?.controls.add(wrap);\r
    wrap.focus();\r
  };\r
\r
  return (\r
    <>\r
      <RadioGroup label="&Size" items={['S', 'M', 'L', 'XL']} x-model={() => s.size} helpText={() => \`Chosen: \${s.size ?? 'nothing'}\`} />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a group programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="rg-result">{() => s.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { RadioGroup, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** A group in each size. */\r
export default function Sizes() {\r
  return (\r
    <Stack orientation="horizontal" align="control">\r
      {SIZES.map((size) => (\r
        <RadioGroup key={size} label={size} size={size} items={['One', 'Two']} value="Two" />\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/States.tsx":`import { reactive } from '@motifx/core';\r
import { Button, RadioGroup, Stack, ValidationGroup } from '@motifx-community/ui';\r
\r
/** A required choice validated with its group, and read-only and disabled groups that follow state. */\r
export default function States() {\r
  const s = reactive({ payment: null as string | null, editable: true, result: '' });\r
  const group = new ValidationGroup();\r
\r
  const pay = async () => {\r
    s.result = (await group.validate()).valid ? 'Paid.' : 'Choose a payment.';\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" align="control">\r
        <RadioGroup label="Pa&yment" orientation="horizontal" required validationGroup={group} items={['Card', 'Transfer', 'Cash']} x-model={() => s.payment} />\r
        <Button text="Pay" tone="accent" onclick={pay} />\r
        <output>{() => s.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" align="control">\r
        <Button text="Toggle" variant="outline" onclick={() => (s.editable = !s.editable)} />\r
        <RadioGroup label="Read-only" readOnly={() => !s.editable} items={['Free', 'Pro']} value="Pro" />\r
        <RadioGroup label="Disabled" enabled={() => s.editable} items={['Free', 'Pro']} value="Pro" />\r
      </Stack>\r
    </>\r
  );\r
}\r
`})),w=[[`value`,"`Bind<T | null>`","`null`","The value of the selected item, or `null` if none is selected. `x-model` provides two-way binding."],[`items`,"`Bind<readonly (RadioItem<T> | T)[]>`","`[]`","The options. A function is tracked, so a new list appears immediately. Items changed in place appear after `refresh()`."],[`itemText`,"`string | (item) => unknown`","`'text'`",`Where a custom object stores its text. This is a reader, not a binding.`],[`itemValue`,"`string | (item) => T`","`'value'`",`Where an item stores its value. An object without one serves as its own value.`],[`label`,"`Bind<string>`","`''`","The group label. Writing `&Name` makes Alt+N move focus to the group. This is the same property as `text`."],[`labelMode`,"`Bind<FieldLabelMode>`","`'top'`","`top`, `side` (next to the options) or `hidden` (for screen readers only)."],[`orientation`,"`Bind<RadioGroupOrientation>`","`'vertical'`","`vertical` stacks the options, and `horizontal` places them side by side and wraps."],[`columns`,"`Bind<number>`","`0`",`Arranges the options in a grid with this many columns (down the columns when vertical, across when horizontal).`],[`helpText`,"`Bind<string>`","`''`",`Help text shown below the group. An error message replaces it.`],[`hint`,"`Bind<string>`","`''`",`A tooltip on the group.`],[`readOnly`,"`Bind<boolean>`","`false`",`The arrow keys move between options, but nothing can be selected.`],[`required`,"`Bind<boolean>`","`false`",`An option must be selected.`],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`; the row height follows the density tokens."],[`name`,"`Bind<string>`",`Generated`,`The name the radios submit with the form.`],[`rules, error, validateOn, validationGroup`,`see Field`,``,`Validation works the same way as for all fields.`],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],T=[[`value`,"`T`","The value of `value` when this option is selected."],[`text`,"`Bind<string>`",`Shown next to the circle. By default, this is the value as text.`],[`hint`,"`Bind<string>`",`The tooltip text.`],[`helpText`,"`Bind<string>`",`A smaller line below the text that describes the radio.`],[`enabled`,"`Bind<boolean>`","`false` dims the option, and the arrow keys skip it."],[`visible`,"`Bind<boolean>`","`false` removes the option."]],E=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`isValid, validationMessage, validating`,`read-only, reactive`,`The result of the last validation.`],[`listPart`,`read-only`,'The part with `role="radiogroup"`.'],[`inputParts`,`read-only`,`The native radios as components, in item order.`]],D=[[`focus()`,"`boolean`",`Sets focus on the selected option, or on the first available one.`],[`validate()`,"`Promise<boolean>`",`Validates the value and displays the result.`],[`resetValidation()`,"`void`",`Clears the results of previous validation.`],[`refresh()`,"`void`","Your items can be plain or reactive, and the group reads them as they are. After changing them in place, call `refresh()`. Their text, values and states are read again, and focus stays where it is."]],O=[[`onValueChanged(e)`,"Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`."],[`onValidated(e)`,"Occurs when validation finishes. `e`: `{ valid, message, source }`."],[`onchange, onkeydown, onfocusin, onfocusout`,`DOM events from the radios bubble up to the group.`]],k=[[`Tab`,`Moves focus into the group, on the selected option or the first available one. The next Tab leaves the group.`],[`↓ / →`,`Moves to the next option and selects it, wrapping from last to first and skipping disabled and hidden options.`],[`↑ / ←`,`Moves the same way, backward. On right-to-left pages, ← and → are swapped.`],[`Space`,`Selects the focused option.`],["Alt + key (`&Name`)",`Moves focus to the group (Control + Option + key on Apple platforms).`]],A=[[`Group`,'`role="radiogroup"` named by the field label (`aria-labelledby`), with `aria-orientation`, `aria-required`, `aria-readonly`, `aria-invalid`, and `aria-describedby` for the help text.'],[`Options`,'Native `<input type="radio">` elements sharing a name, each inside its own `<label>` and drawn with `appearance: none`.'],[`Help text`,"An option's `helpText` sits outside its label and is linked with `aria-describedby`, so it is not part of the option's name."],[`Disabled options`,"Native `disabled`: skipped by the keyboard and announced as unavailable."],[`Focus`,`One Tab stop, with the design system focus ring shown only during keyboard use.`]],j=[[`.mx-radio-group`,"The field. `data-orientation`, `data-columns`, `data-size`, `data-invalid`, `data-readonly`, `data-disabled`, `data-required`."],[`.mx-radio-group__list`,"The `radiogroup` element. `columns` sets `--_columns` and `--_rows` on it."],[`.mx-radio-group__item, .mx-radio-group__label`,`An option, and the label that holds its radio and text.`],[`.mx-radio-group__input, .mx-radio-group__text, .mx-radio-group__help`,`The radio, its text and its help text.`]],M=[[`radiogroup.circle, radiogroup.dot`,"Units: the circle in every state (`checked`, `invalid`, `hover`, `pressed`, `focus` and their combinations, `disabled`), and the dot of the selected option (`checked`, `pressed`, `disabled`)."],[`radiogroup.row, radiogroup.text, radiogroup.help`,"Units: an option's row (`hover`, `checked`, `disabled`), its text and its help text."],[`radiogroup.halo, radiogroup.ring`,`Units: a halo centered on the circle and a ring around an option during keyboard use, where the design language includes them.`],[`radiogroup.options, radiogroup.floating-label`,`Units: the options as a group, and the group label when it floats.`],[`radiogroup.size.*, radiogroup.dot-size.*, radiogroup.dot-size-hover.*, radiogroup.dot-size-pressed.*`,`The circle and the dot, per size and state.`],[`radiogroup.height.*, radiogroup.font-size.*`,`Row height (density tokens) and text size.`],[`radiogroup.gap, radiogroup.column-gap, radiogroup.help-gap`,`The space before the text, between side-by-side options, and above an option's help text.`],[`radiogroup.press-offset, radiogroup.focus-scope`,`The distance the circle moves when pressed, and what the keyboard ring surrounds.`]];function N(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A set of mutually exclusive options. Options can come from plain values, custom objects or a live list, and can be arranged vertically, horizontally or in columns. Individual options can be disabled, hidden or given help text. The group is a single Tab stop, and the arrow keys move between options.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { RadioGroup, type RadioItem } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A plain value serves as its own text. `x-model` provides two-way binding for the selected value. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:C(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(p,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`data`,title:`Binding to data`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Custom objects use `itemText` and `itemValue`, each a property name or a function. Items can be plain or reactive and are read as they are. After adding, removing or renaming items in place, call `refresh()` to update the display, which preserves focus and selection.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:C(`FromData.tsx`),stack:!0,runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`items`,title:`Disabled options, help text and hints`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A `RadioItem` has its own `enabled`, `visible`, `hint` and `helpText`, each a value or a function. The arrow keys skip options that cannot be selected.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:C(`OptionDetails.tsx`),stack:!0,runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`layout`,title:`Orientation and columns`,runover:{},childs:[e(a,{files:C(`Layout.tsx`),stack:!0,runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(f);let h=e(i,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(a,{files:C(`Sizes.tsx`),runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(i,{anchor:`validation`,title:`Required, read-only, disabled`,runover:{},childs:[e(a,{files:C(`States.tsx`),stack:!0,runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(g);let _=e(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(c,{head:[`Key`,`Description`],rows:k,runover:{},childs:[]})]});t.controls.add(_);let b=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:A,runover:{},childs:[]})]});t.controls.add(b);let N=e(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The group has no strings of its own. The option text is yours, and functions of your language state work. The `required` message comes from `uiLocale.strings`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(N);let P=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:M,runover:{},childs:[]})]});t.controls.add(P);let F=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`RadioItem`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Field`,`Type`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Property`,`Access`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Method`,`Returns`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Event`,`When`],rows:O,runover:{},childs:[]})]});t.controls.add(F)}}})}export{N as default};