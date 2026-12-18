import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Chip-DmCefQ34.js";import{t as d}from"./Stack-DWR3HM66.js";import{t as f}from"./ChipGroup-CRHhfvDh.js";function p(){let t=n({vegan:!1}),r=new u({text:`Spicy`,selectable:!0});return e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(u,{text:`Vegan`,selectable:!0,selected:()=>t.vegan,onSelectedChanged:e=>t.vegan=e.selected,runover:{},childs:[]}),e(`span`,{initializeComponent:n=>{n.bindings.ternary(()=>t.vegan,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Vegan only`)}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Everything`)}},1))})}},1),e(`span`,{onConfig:e=>e.controls.add(r)})]})}var m=[`Vegan`,`Vegetarian`,`Gluten free`,`Dairy free`],h=[`Small`,`Medium`,`Large`];function g(){let t=n({diets:[`Vegan`],size:`Medium`});return e(d,{gap:`lg`,runover:{},childs:[e(f,{selection:`multiple`,label:`Diet`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.diets,e=>{let n=t;n!=null&&typeof n.diets!=`function`&&(n.diets=e)})}},childs:[e({initializeComponent:t=>{t.bindings.list(()=>m??[],t=>e(u,{indexkey:()=>t,text:t,runover:{},childs:[]}))}})]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`Diet: ${t.diets.join(`, `)||`any`}`)}},1),e(f,{selection:`single`,label:`Size`,value:()=>t.size,onValueChanged:e=>t.size=e.value,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>h??[],t=>e(u,{indexkey:()=>t,text:t,runover:{},childs:[]}))}})]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`Size: ${t.size??`none`}`)}},1)]})}var _=[`filled`,`outline`],v=()=>e(`svg`,{__isSvgElement:!0,initializeComponent:t=>{t.attr.add({viewBox:`0 0 16 16`});let n=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M8 1.5l1.9 4.1 4.4.5-3.3 3 .9 4.4L8 11.3l-3.9 2.2.9-4.4-3.3-3 4.4-.5z`,fill:`currentColor`})}});t.controls.add(n)}});function y(){return e(d,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>_??[],t=>e(d,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(u,{text:`Rest`,variant:t,clickable:!0,runover:{},childs:[]}),e(u,{text:`Selected`,variant:t,selectable:!0,selected:!0,runover:{},childs:[]}),e(u,{text:`Icon`,variant:t,icon:v(),clickable:!0,runover:{},childs:[]}),e(u,{text:`Ada Lovelace`,variant:t,avatar:{name:`Ada Lovelace`},removable:!0,runover:{},childs:[]}),e(u,{text:`Removable`,variant:t,removable:!0,runover:{},childs:[]}),e(u,{text:`Disabled`,variant:t,selectable:!0,disabled:!0,runover:{},childs:[]})]}))}})]})}var b=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`,`Edsger Dijkstra`];function x(){let r=n({people:b.map(e=>({name:e}))});return e(d,{runover:{},childs:[e(f,{label:`Invited`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>r&&r.people!==null&&r.people!==void 0?r.people:[],t=>e(u,{indexkey:()=>t.name,text:t.name,avatar:{name:t.name},removable:!0,onRemove:()=>r.people.splice(r.people.indexOf(t),1),runover:{},childs:[]}))}})]}),e(t,{text:`Invite everyone again`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.people.splice(0,r.people.length,...b.map(e=>({name:e}))))}},childs:[]})]})}var S=[`sm`,`md`,`lg`];function C(){return e(d,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>S??[],t=>e(d,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(u,{text:t,size:t,selectable:!0,runover:{},childs:[]}),e(u,{text:`Grace Hopper`,size:t,avatar:{name:`Grace Hopper`},removable:!0,runover:{},childs:[]})]}))}})]})}var w=[`standard`,`accent`,`info`,`success`,`caution`,`danger`],T=[`filled`,`outline`];function E(){return e(d,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>T??[],t=>e(d,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>w??[],n=>e(u,{indexkey:()=>n,text:n,tone:n,variant:t,runover:{},childs:[]}))}})]}))}})]})}var D=l(Object.assign({"./examples/Groups.tsx":`import { reactive } from '@motifx/core';\r
import { Chip, ChipGroup, Stack } from '@motifx-community/ui';\r
\r
const DIETS = ['Vegan', 'Vegetarian', 'Gluten free', 'Dairy free'];\r
const SIZES = ['Small', 'Medium', 'Large'];\r
\r
/** Several chosen (filters, bound with \`x-model\`) and one chosen (\`value\` and \`onValueChanged\`); the value is the chips' values. */\r
export default function Groups() {\r
  const s = reactive({ diets: ['Vegan'] as unknown, size: 'Medium' as unknown });\r
\r
  return (\r
    <Stack gap="lg">\r
      <ChipGroup selection="multiple" label="Diet" x-model={() => s.diets}>\r
        {DIETS.map((diet) => (\r
          <Chip key={diet} text={diet} />\r
        ))}\r
      </ChipGroup>\r
      <span>{() => \`Diet: \${(s.diets as string[]).join(', ') || 'any'}\`}</span>\r
      <ChipGroup selection="single" label="Size" value={() => s.size} onValueChanged={(e) => (s.size = e.value)}>\r
        {SIZES.map((size) => (\r
          <Chip key={size} text={size} />\r
        ))}\r
      </ChipGroup>\r
      <span>{() => \`Size: \${s.size ?? 'none'}\`}</span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Looks.tsx":`import { Chip, Stack, type ChipVariant } from '@motifx-community/ui';\r
\r
const VARIANTS: ChipVariant[] = ['filled', 'outline'];\r
\r
// An inline star, so that the example needs no icon set.\r
const star = () => (\r
  <svg viewBox="0 0 16 16">\r
    <path d="M8 1.5l1.9 4.1 4.4.5-3.3 3 .9 4.4L8 11.3l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" fill="currentColor" />\r
  </svg>\r
);\r
\r
/** Each appearance: at rest, selected, with an icon, with an avatar, removable and disabled. */\r
export default function Looks() {\r
  return (\r
    <Stack>\r
      {VARIANTS.map((variant) => (\r
        <Stack key={variant} orientation="horizontal" wrap align="center">\r
          <Chip text="Rest" variant={variant} clickable />\r
          <Chip text="Selected" variant={variant} selectable selected />\r
          <Chip text="Icon" variant={variant} icon={star()} clickable />\r
          <Chip text="Ada Lovelace" variant={variant} avatar={{ name: 'Ada Lovelace' }} removable />\r
          <Chip text="Removable" variant={variant} removable />\r
          <Chip text="Disabled" variant={variant} selectable disabled />\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Chip, Stack } from '@motifx-community/ui';\r
\r
/** A chip in JSX tracks its functions, and one created with \`new\` accepts the same properties programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ vegan: false });\r
  const coded = new Chip({ text: 'Spicy', selectable: true });\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Chip text="Vegan" selectable selected={() => s.vegan} onSelectedChanged={(e) => (s.vegan = e.selected)} />\r
      <span>{() => (s.vegan ? 'Vegan only' : 'Everything')}</span>\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Removing.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Chip, ChipGroup, Stack } from '@motifx-community/ui';\r
\r
const PEOPLE = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra'];\r
\r
/** Your code performs the removal: \`onRemove\` removes the person from the list, and the group updates to match. */\r
export default function Removing() {\r
  const s = reactive({ people: PEOPLE.map((name) => ({ name })) });\r
\r
  return (\r
    <Stack>\r
      <ChipGroup label="Invited">\r
        {s.people.map((person) => (\r
          <Chip\r
            key={person.name}\r
            text={person.name}\r
            avatar={{ name: person.name }}\r
            removable\r
            onRemove={() => s.people.splice(s.people.indexOf(person), 1)}\r
          />\r
        ))}\r
      </ChipGroup>\r
      <Button text="Invite everyone again" variant="outline" onclick={() => s.people.splice(0, s.people.length, ...PEOPLE.map((name) => ({ name })))} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { Chip, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** Each size, plain, with an avatar and removable. */\r
export default function Sizes() {\r
  return (\r
    <Stack>\r
      {SIZES.map((size) => (\r
        <Stack key={size} orientation="horizontal" wrap align="center">\r
          <Chip text={size} size={size} selectable />\r
          <Chip text="Grace Hopper" size={size} avatar={{ name: 'Grace Hopper' }} removable />\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/Tones.tsx":`import { Chip, Stack, type ChipTone, type ChipVariant } from '@motifx-community/ui';\r
\r
const TONES: ChipTone[] = ['standard', 'accent', 'info', 'success', 'caution', 'danger'];\r
const VARIANTS: ChipVariant[] = ['filled', 'outline'];\r
\r
/** Every tone in each appearance. */\r
export default function Tones() {\r
  return (\r
    <Stack>\r
      {VARIANTS.map((variant) => (\r
        <Stack key={variant} orientation="horizontal" wrap align="center">\r
          {TONES.map((tone) => (\r
            <Chip key={tone} text={tone} tone={tone} variant={variant} />\r
          ))}\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`})),O=[[`text`,"`Bind<string>`","`''`",`The text.`],[`value`,"`Bind<unknown>`",`Its text`,`The value it represents in a group.`],[`icon`,"`Bind<IconSource | null>`","`null`",`An icon before the text: an image address or a component.`],[`avatar`,"`Bind<AvatarProps | null>`","`null`",`An avatar before the text (its props; the chip sets the size).`],[`selectable`,"`Bind<boolean>`","`false`",`Pressing the chip toggles it, as a filter. In a group with selection, the group controls it.`],[`selected`,"`Bind<boolean>`","`false`",`Indicates whether the chip is on.`],[`clickable`,"`Bind<boolean>`","`false`","Lets the chip be pressed like a button (`onclick`)."],[`removable`,"`Bind<boolean>`","`false`","Adds a remove button after the text. The button, Delete and Backspace raise `onRemove`."],[`variant`,"`Bind<ChipVariant>`",`Set by the design language`,"`filled` or `outline`. Material draws chips outlined, and the other design languages draw them filled."],[`tone`,"`Bind<ChipTone>`","`'standard'`","`standard`, `accent`, `info`, `success`, `caution` or `danger`. A selected chip shows the selection color instead."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`enabled, visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],k=[[`onRemove`,"`ChipRemoveEventArgs`","Occurs when the user requests removal (`byKeyboard`). Your code performs the removal."],[`onSelectedChanged`,"`ChipSelectedChangedEventArgs`","Occurs when the chip is turned on or off (`selected`), either by the user or programmatically (`byUser`)."]],A=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`avatarControl`,`read-only`,`The avatar before the text, if there is one.`]],j=[[`remove()`,"`void`","Requests removal, as the remove button does (raises `onRemove`)."]],M=[[`selection`,"`Bind<ChipGroupSelection>`","`'none'`","`none`, `single`, `multiple`."],[`value`,"`Bind<unknown>`","`null` / `[]`","The value of the selected chip (`single`), or an array of selected values (`multiple`). A change produces a new array. `x-model` provides two-way binding."],[`wrap`,"`Bind<boolean>`","`true`","`false` keeps the chips on one line that scrolls."],[`label`,"`Bind<string>`","`''`",`The accessible name of the group (“Diet”).`]],N=[[`onValueChanged`,`event`,"Occurs when the value changes (`value`), either through user input or programmatically (`byUser`)."],[`chips`,`read-only`,`The chips in order, including those from JSX lists.`],[`isSelected(value)`,"`boolean`","Indicates whether the chip for `value` is selected."]],P=[[`Enter, Space`,`Presses the chip, which toggles a selectable chip or selects one in a group.`],[`Delete, Backspace`,`Requests removal of a removable chip.`],[`Arrow keys, Home, End`,`In a group, moves between the chips. The group has one Tab stop, on the chip focused last.`]],F=[[`Selectable`,"A button with `aria-pressed`."],[`In a group that selects`,"The group is a `listbox` (`aria-multiselectable` for multiple selection), and each chip is an `option` with `aria-selected`."],[`Remove`,"The remove button is named “Remove Ada” in the kit language. Keyboard users reach it with Delete on the chip, which names Delete and Backspace as its shortcuts (`aria-keyshortcuts`). A chip that is a button or an option itself holds no button inside: its remove mark is then for the pointer only (`aria-hidden`), and the keys remove it."],[`Disabled state`,"Removed from the Tab order and marked with `aria-disabled`."]],I=[[`.mx-chip`,"The chip. `data-size`, `data-variant`, `data-selected`, `data-pressable`, `data-removable`, `data-lead`, `data-check`, `data-disabled`."],[`.mx-chip__check, .mx-chip__icon, .mx-chip__avatar`,`The content before the text.`],[`.mx-chip__text, .mx-chip__remove`,`The text and the remove button.`],[`.mx-chip-group`,"The group. `data-wrap`."]],L=[[`chip.chip`,"Unit: the chip, filled at rest, then `outline`, each tone filled and outlined (`accent` … `danger`, `outline-*`), and `selected`, `hover`, `pressed`, `focus` and `disabled`."],[`chip.icon, chip.remove`,"Units: the icon or check mark, and the remove button (`hover`, `pressed`)."],[`chip.height.*, chip.font-size.*, chip.padding.*, chip.icon-inset.*, chip.gap.*`,`The chip, its text and its spacing, per size.`],[`chip.icon-size.*, chip.avatar-size.*, chip.remove-size.*`,`The content before and after the text, per size. An avatar and the remove button have the same inset from the edge as from the top and bottom.`],[`chip.variant, chip.check`,`The default appearance, and whether a selected chip shows a check mark (Material).`],[`chip-group.gap`,`The space between chips.`]];function R(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A compact element with short text and an optional leading icon or avatar. Use it as a filter, as a choice among a few options, or to represent a selected item that can be removed. A group handles single or multiple selection and arrow key navigation.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Chip, ChipGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:D(`Programmatic.tsx`),runover:{},childs:[e(p,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`looks`,title:`Appearance and states`,runover:{},childs:[e(a,{files:D(`Looks.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`tones`,title:`Tones`,runover:{},childs:[e(a,{files:D(`Tones.tsx`),runover:{},childs:[e(E,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(a,{files:D(`Sizes.tsx`),runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(f);let m=e(i,{anchor:`groups`,title:`Selection in a group`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`selection` turns chips into selectable options. `value` holds their values, and `onValueChanged` reports changes.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:D(`Groups.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(i,{anchor:`removing`,title:`Removing chips`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A removable chip only sends a request. Remove the item from your list in `onRemove`, and the group updates to match.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:D(`Removing.tsx`),runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(h);let _=e(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(c,{head:[`Key`,`Description`],rows:P,runover:{},childs:[]})]});t.controls.add(_);let v=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:F,runover:{},childs:[]})]});t.controls.add(v);let b=e(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The remove button's name is the `removeItem` kit string (“Remove {text}”) and changes with the kit language (`uiLocale`).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(b);let S=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:I,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:L,runover:{},childs:[]})]});t.controls.add(S);let w=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Chip props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:O,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Chip events`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Event`,`Arguments`,`Description`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Chip properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Property`,`Access`,`Description`],rows:A,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Chip methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Method`,`Returns`,`Description`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`ChipGroup props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:M,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`ChipGroup events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Type`,`Description`],rows:N,runover:{},childs:[]})]});t.controls.add(w)}}})}export{R as default};