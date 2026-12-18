import{I as e,er as t,n,rr as r,tr as i}from"./next-id-DbvtDfrt.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-DbRScy4v.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./CheckBox-CIRwVnQm.js";import{t as f}from"./Stack-DWR3HM66.js";import{t as p}from"./kit-texts-Bci8iQlL.js";import{t as m}from"./ValidationGroup-BM3EFP0a.js";var h=[`end`,`start`];function g(){let e=r({position:`end`});return i({initializeComponent:r=>{{let i=t(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Caption position`,runover:{},childs:[t({initializeComponent:r=>{r.bindings.list(()=>h??[],r=>t(n,{indexkey:()=>r,text:r,size:`sm`,variant:()=>e.position===r?`solid`:`ghost`,"aria-pressed":()=>e.position===r,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.position=r)}},childs:[]}))}})]});r.controls.add(i);let a=t(d,{label:`Show hidden files`,labelPosition:()=>e.position,runover:{},childs:[]});r.controls.add(a);let o=t(`div`,{initializeComponent:n=>{n.style(`inline-size: 20rem`);let r=t(d,{label:`Wrap long lines`,labelPosition:()=>e.position,stretch:!0,value:!0,runover:{},childs:[]});n.controls.add(r)}},1);r.controls.add(o);let s=t(d,{label:`Select row 3`,labelMode:`hidden`,runover:{},childs:[]});r.controls.add(s)}}})}function _(){let e=r({remember:!0,result:``}),a=0,o=null,s=()=>{let t=new d({label:`Option ${++a}`,threeState:!0});t.onValueChanged(n=>e.result=`${t.label}: ${String(n.value)}`),o?.controls.add(t),t.focus()};return i({initializeComponent:r=>{{let i=t(d,{label:`&Remember me`,helpText:()=>e.remember?`You stay signed in.`:`You sign in every time.`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.remember,t=>{let n=e;n!=null&&typeof n.remember!=`function`&&(n.remember=t)})}},childs:[]});r.controls.add(i);let a=t(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:`Add a checkbox programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),t(`output`,{initializeComponent:t=>{t.class.add(`cb-result`),t.bindings.method(()=>e.result)}},1)]});r.controls.add(a);let c=t(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>o=e,runover:{},childs:[]});r.controls.add(c)}}})}function v(){let i=r({lang:`en`}),a=()=>{i.lang=i.lang===`en`?`tr`:`en`,e.use(i.lang)};return t(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:()=>i.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),t(`span`,{initializeComponent:e=>{let n=t(`text`,{initializeComponent:e=>{e.setText(`Required reads `)}},1);e.controls.add(n);let r=t(`output`,{initializeComponent:e=>{e.bindings.method(()=>p.strings.required)}},1);e.controls.add(r)}},1)]})}function y(){let e=r({editable:!0,paid:!0});return i({initializeComponent:r=>{{let i=t(n,{text:`Toggle`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.editable=!e.editable)}},childs:[]});r.controls.add(i);let a=t(d,{label:`Read-only`,readOnly:()=>!e.editable,runover:{initializeComponent:t=>{t.bindings.model(()=>e.paid,t=>{let n=e;n!=null&&typeof n.paid!=`function`&&(n.paid=t)})}},childs:[]});r.controls.add(a);let o=t(d,{label:`Disabled`,enabled:()=>e.editable,runover:{initializeComponent:t=>{t.bindings.model(()=>e.paid,t=>{let n=e;n!=null&&typeof n.paid!=`function`&&(n.paid=t)})}},childs:[]});r.controls.add(o);let s=t(d,{label:`Disabled, unchecked`,enabled:()=>e.editable,value:!1,runover:{},childs:[]});r.controls.add(s)}}})}function b(){let e=r({terms:!1,privacy:!1,result:``}),a=new m,o=async()=>{let t=await a.validate();e.result=t.valid?`Signed up.`:`${t.invalid.length} box(es) to check.`};return i({initializeComponent:r=>{{let i=t(d,{label:`I accept the &terms`,required:!0,validationGroup:a,runover:{initializeComponent:t=>{t.bindings.model(()=>e.terms,t=>{let n=e;n!=null&&typeof n.terms!=`function`&&(n.terms=t)})}},childs:[]});r.controls.add(i);let s=t(d,{label:`I read the privacy notice`,required:!0,validationGroup:a,runover:{initializeComponent:t=>{t.bindings.model(()=>e.privacy,t=>{let n=e;n!=null&&typeof n.privacy!=`function`&&(n.privacy=t)})}},childs:[]});r.controls.add(s);let c=t(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(n,{text:`Sign up`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),t(n,{text:`Reset`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.reset())}},childs:[]}),t(`output`,{initializeComponent:t=>{t.class.add(`cb-save`),t.bindings.method(()=>e.result)}},1)]});r.controls.add(c)}}})}function x(){let e=r([{id:1,name:`Cheese`,on:!0},{id:2,name:`Olives`,on:!1},{id:3,name:`Peppers`,on:!0}]),n=()=>{let t=e.filter(e=>e.on).length;return t===0?!1:t===e.length||null};return i({initializeComponent:r=>{{let i=t(d,{label:`All toppings`,class:`cb-all`,value:n,onValueChanged:t=>{if(t.byUser)for(let n of e)n.on=t.value===!0},runover:{},childs:[]});r.controls.add(i);let a=t(f,{orientation:`horizontal`,wrap:!0,align:`center`,style:`padding-inline-start: var(--mx-space-6)`,runover:{},childs:[t({initializeComponent:n=>{n.bindings.list(()=>e??[],e=>t(d,{indexkey:()=>e.id,label:e.name,runover:{initializeComponent:t=>{t.bindings.model(()=>e.on,t=>{let n=e;n!=null&&typeof n.on!=`function`&&(n.on=t)})}},childs:[]}))}})]});r.controls.add(a)}}})}var S=[`sm`,`md`,`lg`];function C(){return t(f,{orientation:`horizontal`,align:`control`,runover:{},childs:[t({initializeComponent:e=>{e.bindings.list(()=>S??[],e=>t(d,{indexkey:()=>e,label:e,size:e,value:e!==`sm`,runover:{},childs:[]}))}})]})}function w(){let e=r({mixed:null,three:!1});return t(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[t(d,{label:`Unchecked`,value:!1,runover:{},childs:[]}),t(d,{label:`Checked`,value:!0,runover:{},childs:[]}),t(d,{label:`Indeterminate`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.mixed,t=>{let n=e;n!=null&&typeof n.mixed!=`function`&&(n.mixed=t)})}},childs:[]}),t(d,{label:`Three st&ates`,threeState:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.three,t=>{let n=e;n!=null&&typeof n.three!=`function`&&(n.three=t)})}},childs:[]}),t(`output`,{initializeComponent:t=>{t.class.add(`cb-three`),t.bindings.method(()=>`value: ${String(e.three)}`)}},1)]})}var T=u(Object.assign({"./examples/Caption.tsx":`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, Stack, type LabelPosition } from '@motifx-community/ui';\r
\r
const POSITIONS: LabelPosition[] = ['end', 'start'];\r
\r
/** The caption after or before the box, stretched to the far end, or kept for screen readers only. */\r
export default function Caption() {\r
  const s = reactive({ position: 'end' as LabelPosition });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Caption position">\r
        {POSITIONS.map((position) => (\r
          <Button\r
            key={position}\r
            text={position}\r
            size="sm"\r
            variant={() => (s.position === position ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.position === position}\r
            onclick={() => (s.position = position)}\r
          />\r
        ))}\r
      </Stack>\r
      <CheckBox label="Show hidden files" labelPosition={() => s.position} />\r
      <div style="inline-size: 20rem">\r
        <CheckBox label="Wrap long lines" labelPosition={() => s.position} stretch value={true} />\r
      </div>\r
      <CheckBox label="Select row 3" labelMode="hidden" />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of every field on the page; a required message already shown follows too. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <span>\r
        Required reads <output>{() => kitTexts.strings.required}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, Stack } from '@motifx-community/ui';\r
\r
/** A checkbox bound to state with x-model, and checkboxes created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ remember: true, result: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const box = new CheckBox({ label: \`Option \${++added}\`, threeState: true });\r
    box.onValueChanged((e) => (s.result = \`\${box.label}: \${String(e.value)}\`));\r
    host?.controls.add(box);\r
    box.focus();\r
  };\r
\r
  return (\r
    <>\r
      <CheckBox label="&Remember me" x-model={() => s.remember} helpText={() => (s.remember ? 'You stay signed in.' : 'You sign in every time.')} />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a checkbox programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="cb-result">{() => s.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/ReadOnly.tsx":`import { reactive } from '@motifx/core';\r
import { Button, CheckBox } from '@motifx-community/ui';\r
\r
/** Read-only and disabled, both following state. */\r
export default function ReadOnly() {\r
  const s = reactive({ editable: true, paid: true });\r
  return (\r
    <>\r
      <Button text="Toggle" variant="outline" onclick={() => (s.editable = !s.editable)} />\r
      <CheckBox label="Read-only" readOnly={() => !s.editable} x-model={() => s.paid} />\r
      <CheckBox label="Disabled" enabled={() => s.editable} x-model={() => s.paid} />\r
      <CheckBox label="Disabled, unchecked" enabled={() => s.editable} value={false} />\r
    </>\r
  );\r
}\r
`,"./examples/Required.tsx":`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, Stack, ValidationGroup } from '@motifx-community/ui';\r
\r
/** Boxes that must be checked, checked with their group; the first one left unchecked gets focus. */\r
export default function Required() {\r
  const s = reactive({ terms: false, privacy: false, result: '' });\r
  const group = new ValidationGroup();\r
\r
  const signUp = async () => {\r
    const result = await group.validate();\r
    s.result = result.valid ? 'Signed up.' : \`\${result.invalid.length} box(es) to check.\`;\r
  };\r
\r
  return (\r
    <>\r
      <CheckBox label="I accept the &terms" required validationGroup={group} x-model={() => s.terms} />\r
      <CheckBox label="I read the privacy notice" required validationGroup={group} x-model={() => s.privacy} />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Sign up" tone="accent" onclick={signUp} />\r
        <Button text="Reset" variant="ghost" onclick={() => group.reset()} />\r
        <output class="cb-save">{() => s.result}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/SelectAll.tsx":`import { reactive } from '@motifx/core';\r
import { CheckBox, Stack } from '@motifx-community/ui';\r
\r
interface Topping {\r
  id: number;\r
  name: string;\r
  on: boolean;\r
}\r
\r
/** A box over a list: indeterminate while only some are checked, and a click checks or unchecks them all. */\r
export default function SelectAll() {\r
  const toppings = reactive<Topping[]>([\r
    { id: 1, name: 'Cheese', on: true },\r
    { id: 2, name: 'Olives', on: false },\r
    { id: 3, name: 'Peppers', on: true },\r
  ]);\r
\r
  const allToppings = (): boolean | null => {\r
    const on = toppings.filter((t) => t.on).length;\r
    return on === 0 ? false : on === toppings.length ? true : null;\r
  };\r
\r
  return (\r
    <>\r
      <CheckBox\r
        label="All toppings"\r
        class="cb-all"\r
        value={allToppings}\r
        onValueChanged={(e) => {\r
          if (e.byUser) for (const t of toppings) t.on = e.value === true;\r
        }}\r
      />\r
      <Stack orientation="horizontal" wrap align="center" style="padding-inline-start: var(--mx-space-6)">\r
        {toppings.map((t) => (\r
          <CheckBox key={t.id} label={t.name} x-model={() => t.on} />\r
        ))}\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { CheckBox, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** A checkbox in each size. */\r
export default function Sizes() {\r
  return (\r
    <Stack orientation="horizontal" align="control">\r
      {SIZES.map((size) => (\r
        <CheckBox key={size} label={size} size={size} value={size !== 'sm'} />\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/States.tsx":`import { reactive } from '@motifx/core';\r
import { CheckBox, Stack } from '@motifx-community/ui';\r
\r
/** Unchecked, checked and indeterminate, and a box the user takes through all three. */\r
export default function States() {\r
  const s = reactive({ mixed: null as boolean | null, three: false as boolean | null });\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <CheckBox label="Unchecked" value={false} />\r
      <CheckBox label="Checked" value={true} />\r
      <CheckBox label="Indeterminate" x-model={() => s.mixed} />\r
      <CheckBox label="Three st&ates" threeState x-model={() => s.three} />\r
      <output class="cb-three">{() => \`value: \${String(s.three)}\`}</output>\r
    </Stack>\r
  );\r
}\r
`})),E=[[`value`,"`Bind<boolean | null>`","`false`","`true` is checked, `false` is unchecked, and `null` is indeterminate. `x-model` provides two-way binding."],[`label`,"`Bind<string>`","`''`","The label next to the box. Writing `&Name` makes Alt+N toggle it. This is the same property as `text`."],[`labelPosition`,"`Bind<'start' | 'end'>`","`'end'`","Places the label after the box (`end`) or before it (`start`), following the reading direction."],[`labelMode`,"`Bind<FieldLabelMode>`","`'top'`","`hidden` keeps the label for screen readers only. Every other mode shows it next to the box."],[`threeState`,"`Bind<boolean>`","`false`","A click cycles through unchecked, checked and indeterminate. Without this prop, a click only checks and unchecks, although code can still set `null`."],[`helpText`,"`Bind<string>`","`''`",`Help text shown below the label. An error message replaces it.`],[`hint`,"`Bind<string>`","`''`",`The tooltip text.`],[`readOnly`,"`Bind<boolean>`","`false`",`The box can receive focus and is announced, but a click or Space changes nothing.`],[`required`,"`Bind<boolean>`","`false`","The box must be checked. Adds an indicator after the label, `aria-required` and a `required` rule."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`; the row height follows the density tokens."],[`stretch`,"`Bind<boolean>`","`false`",'Stretches to the full width of its container. With `labelPosition="start"`, the box moves to the far end.'],[`name`,"`Bind<string>`","`''`",`The name submitted with the form.`],[`rules, error, validateOn, validationGroup`,`see Field`,``,`Validation works the same way as for all fields.`],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],D=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`isValid, validationMessage, validating`,`read-only, reactive`,`The result of the last validation.`],[`inputPart`,`read-only`,'The native `<input type="checkbox">`.']],O=[[`toggle()`,"`void`","Changes the value as a click does (with `threeState`, to the next of the three states)."],[`validate()`,"`Promise<boolean>`",`Validates the value and displays the result.`],[`resetValidation()`,"`void`",`Clears the results of previous validation.`],[`focus()`,"`boolean`",`Sets focus on the box.`]],k=[[`onValueChanged(e)`,"Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`. `null` stays `null`."],[`onValidated(e)`,"Occurs when validation finishes. `e`: `{ valid, message, source }`."],[`onclick, onchange, onfocusin, onfocusout`,`DOM events from the input bubble up to the field.`]],A=[[`Space`,`Toggles the check box, using the native key.`],["Alt + key (`&Name`)",`Moves focus to the check box and toggles it (Control + Option + key on Apple platforms).`],[`Tab`,`Each check box is one Tab stop.`]],j=[[`Element`,'A native `<input type="checkbox">` drawn with `appearance: none`. Its label is a `<label for>`, so clicking the label toggles the box.'],[`Indeterminate`,'The native `indeterminate` state, announced as "mixed".'],[`Read-only`,'`aria-readonly="true"`. The field stays in the Tab order.'],[`Errors`,'`aria-invalid="true"`. The text below the label is a polite live region and describes the box.'],[`Focus`,`The design system focus ring, shown only during keyboard use.`]],M=[[`.mx-check-box`,"The field. `data-state` (`checked`, `unchecked`, `mixed`), `data-label-position`, `data-size`, `data-invalid`, `data-readonly`, `data-disabled`, `data-required`."],[`.mx-toggle-field`,`The layout shared by CheckBox and Switch: the box and its label side by side.`],[`.mx-check-box__input`,`The native check box, which is the box itself.`],[`.mx-check-box__mark, .mx-check-box__check, .mx-check-box__dash`,`The mark drawn over the box.`],[`.mx-field__label, .mx-field__message`,`The label and the text below it.`]],N=[[`checkbox.box`,"Unit: the box, with every state (`checked`, `mixed` and `invalid`, each with `-hover`, `-pressed` and `-focus`, plus `disabled` and `checked-disabled`)."],[`checkbox.mark, checkbox.dash, checkbox.overlay`,"Units: the check mark, the dash of a mixed box, and a layer over the box (`pressed`, `disabled`)."],[`checkbox.halo, checkbox.ring`,"Units: a halo centered on the box (`checked`, `hover`, `focus`, `pressed`) and a ring around the box and label during keyboard use, where the design language includes them."],[`checkbox.label, checkbox.control`,"Units: the label (`disabled`) and the row it sits in."],[`checkbox.size.*, checkbox.mark-size.*`,`The box and its mark, per size.`],[`checkbox.height.*, checkbox.font-size.*`,`Row height (density tokens) and label size.`],[`checkbox.gap, checkbox.press-offset, checkbox.focus-scope`,"The space before the label, the distance the box moves when pressed, and what the keyboard ring surrounds (`box` or `item`)."]];function P(){return i({initializeComponent:e=>{{let n=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(c,{text:`A check box with a label that can be checked, unchecked or indeterminate. It supports an optional three-state cycle, read-only and required states, and validation with its group. It is a native check box styled with design tokens.`,runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(n);let r=t(a,{anchor:`import`,title:`Import`,runover:{},childs:[t(s,{code:`
import { CheckBox } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(r);let i=t(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the value. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`Programmatic.tsx`),stack:!0,runover:{},childs:[t(_,{runover:{},childs:[]})]})]});e.controls.add(i);let u=t(a,{anchor:`states`,title:`Checked, unchecked and indeterminate`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"`null` shows the indeterminate dash. Clicking it checks the box. With `threeState`, the user cycles through all three states: unchecked, checked and indeterminate.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`States.tsx`),runover:{},childs:[t(w,{runover:{},childs:[]})]}),t(`p`,{initializeComponent:e=>{let n=t(c,{text:`A box above a list is indeterminate while only some items are checked. Its value is a function of the list, and clicking it checks or unchecks all items.`,runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`SelectAll.tsx`),stack:!0,runover:{},childs:[t(x,{runover:{},childs:[]})]})]});e.controls.add(u);let d=t(a,{anchor:`caption`,title:`Caption`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:'The label appears after the box, or before it with `labelPosition="start"`. With `stretch`, the field takes the full width, so a box after its label moves to the far end, as in a settings list. `labelMode="hidden"` keeps the label for screen readers only.',runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`Caption.tsx`),stack:!0,runover:{},childs:[t(g,{runover:{},childs:[]})]})]});e.controls.add(d);let f=t(a,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[t(o,{files:T(`Sizes.tsx`),runover:{},childs:[t(C,{runover:{},childs:[]})]})]});e.controls.add(f);let p=t(a,{anchor:`validation`,title:`Required check boxes`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"`required` means the box must be checked. It is validated with its group like any other field, and the first unchecked box receives focus.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`Required.tsx`),stack:!0,runover:{},childs:[t(b,{runover:{},childs:[]})]})]});e.controls.add(p);let m=t(a,{anchor:`states-ro`,title:`Read-only and disabled`,runover:{},childs:[t(o,{files:T(`ReadOnly.tsx`),runover:{},childs:[t(y,{runover:{},childs:[]})]})]});e.controls.add(m);let h=t(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[t(l,{head:[`Key`,`Description`],rows:A,runover:{},childs:[]})]});e.controls.add(h);let S=t(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[t(l,{head:[`Topic`,`Details`],rows:j,runover:{},childs:[]})]});e.controls.add(S);let P=t(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(c,{text:"A check box has no strings of its own. The `required` message comes from `uiLocale.strings`, and a message already on screen updates immediately.",runover:{},childs:[]});e.controls.add(n)}},1),t(o,{files:T(`Localization.tsx`),runover:{},childs:[t(v,{runover:{},childs:[]})]})]});e.controls.add(P);let F=t(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[t(l,{head:[`Hook`,`Description`],rows:M,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Token`,`Description`],rows:N,runover:{},childs:[]})]});e.controls.add(F);let I=t(a,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:E,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Properties`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Property`,`Access`,`Description`],rows:D,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Methods`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Method`,`Returns`,`Description`],rows:O,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(c,{text:`Events`,runover:{},childs:[]});e.controls.add(n)}},1),t(l,{head:[`Event`,`When`],rows:k,runover:{},childs:[]}),t(`p`,{initializeComponent:e=>{let n=t(c,{text:"`ToggleField`, the base class shared by CheckBox and Switch, provides a label next to a native check box, read-only behavior and the access key. It is exported for use in your own controls.",runover:{},childs:[]});e.controls.add(n)}},1)]});e.controls.add(I)}}})}export{P as default};