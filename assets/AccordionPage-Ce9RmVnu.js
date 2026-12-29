import{cr as e,dr as t,lr as n,n as r}from"./next-id-BwNDjCpS.js";import{i,n as a,o,r as s,t as c}from"./docs-pZyFwwqe.js";import{t as l}from"./sources-BXVvOiIY.js";import{n as u,t as d}from"./Accordion-DDt3vbdv.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./TextBox-CvilYyPJ.js";var m=()=>e(`svg`,{__isSvgElement:!0,initializeComponent:t=>{t.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let n=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M1.5 4.5h8v6h-8zM9.5 6.5h3l2 2v2h-5M4 12.5a1 1 0 1 0 0-.01M12 12.5a1 1 0 1 0 0-.01`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.2`,"stroke-linejoin":`round`})}});t.controls.add(n)}}),h=[{q:`Can I pay later?`,a:`Yes, within 30 days of the invoice.`},{q:`Do you ship abroad?`,a:`To most countries in Europe.`},{q:`How do I return an item?`,a:`Send it back within 14 days with the slip in the box.`}];function g(){let i=t({open:[`shipping`],address:``,log:``}),a=0,o=new d({variant:`separated`,multiple:!0});for(let t of h)o.add(new u({title:t.q,content:()=>e(`p`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`a`)},__childExpr:()=>t.a});n.controls.add(r)}},1)}));o.onExpanded(e=>i.log=`Opened “${e.item.title}”${e.byUser?` by the user`:` programmatically`}.`);let s=()=>{let t=++a,n=o.add(new u({title:`Question ${t}`,content:()=>e(`p`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.setText(`Answer `)}},1);n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(i);let a=e(`text`,{initializeComponent:e=>{e.setText(`.`)}},1);n.controls.add(a)}},1)}));n.expanded=!0};return n({initializeComponent:t=>{{let n=e(d,{class:`acc-ways`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.open,e=>{let t=i;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(u,{indexkey:()=>`shipping`,title:`&Shipping`,icon:()=>e(m,{runover:{},childs:[]}),runover:{},childs:[e(p,{label:`Address`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.address,e=>{let t=i;t!=null&&typeof t.address!=`function`&&(t.address=e)})}},childs:[]})]}),e(u,{indexkey:()=>`payment`,title:`&Payment`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Card or bank transfer.`)}},1);t.controls.add(n)}},1)]}),e(u,{indexkey:()=>`review`,title:`&Review`,runover:{},childs:[e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`Ship to: ${i.address||`—`}`)}},1)]})]});t.controls.add(n);let a=e(`output`,{initializeComponent:e=>{e.class.add(`acc-value`),e.bindings.method(()=>`value: [${i.open.map(e=>JSON.stringify(e)).join(`, `)}]`)}},1);t.controls.add(a);let c=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a question programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`acc-log`),e.bindings.method(()=>i.log)}},1)]});t.controls.add(c);let l=e(f,{style:`inline-size: 100%`,runover:{onBuilt:e=>e.controls.add(o)},childs:[]});t.controls.add(l)}}})}function _(){let r=t({builds:0});return n({initializeComponent:t=>{{let n=e(d,{class:`acc-lazy`,multiple:!0,runover:{},childs:[e(u,{title:`Kept`,content:()=>(r.builds++,e(p,{label:`Type, close, open again`,runover:{},childs:[]})),runover:{},childs:[]}),e(u,{title:`Made each time`,keepAlive:!1,content:()=>(r.builds++,e(p,{label:`Starts empty each time`,runover:{},childs:[]})),runover:{},childs:[]})]});t.controls.add(n);let i=e(`output`,{initializeComponent:e=>{e.class.add(`acc-builds`),e.bindings.method(()=>`Sections built: ${r.builds}`)}},1);t.controls.add(i)}}})}function v(){let i=t({multiple:!1,collapsible:!0});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Multiple`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.multiple,e=>{let t=i;t!=null&&typeof t.multiple!=`function`&&(t.multiple=e)})}},childs:[]}),e(r,{text:`Collapsible`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.collapsible,e=>{let t=i;t!=null&&typeof t.collapsible!=`function`&&(t.collapsible=e)})}},childs:[]})]});t.controls.add(n);let a=e(d,{class:`acc-multiple`,multiple:()=>i.multiple,collapsible:()=>i.collapsible,runover:{},childs:[e(u,{title:`Monday`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Monday.`)}},1);t.controls.add(n)}},1)]}),e(u,{title:`Tuesday`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Tuesday.`)}},1);t.controls.add(n)}},1)]}),e(u,{title:`Wednesday`,enabled:!1,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Wednesday.`)}},1);t.controls.add(n)}},1)]}),e(u,{title:`Thursday`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Thursday.`)}},1);t.controls.add(n)}},1)]})]});t.controls.add(a)}}})}var y=[`list`,`separated`,`flush`],b=[`end`,`start`,`none`];function x(){let i=t({variant:`list`,chevron:`end`});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Variant`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>y??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.variant===t?`solid`:`ghost`,"aria-pressed":()=>i.variant===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.variant=t)}},childs:[]}))}})]});t.controls.add(n);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Chevron`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>b??[],t=>e(r,{indexkey:()=>t,text:`chevron ${t}`,size:`sm`,variant:()=>i.chevron===t?`solid`:`ghost`,"aria-pressed":()=>i.chevron===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.chevron=t)}},childs:[]}))}})]});t.controls.add(a),t.bindings.list(()=>[`sm`,`md`,`lg`],t=>e(d,{indexkey:()=>t,class:`acc-look`,size:t,variant:()=>i.variant,chevron:()=>i.chevron,runover:{},childs:[e(u,{title:`Size ${t}`,expanded:!0,runover:{},childs:[e(`p`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.setText(`The section of a `)}},1);n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(i);let a=e(`text`,{initializeComponent:e=>{e.setText(` accordion.`)}},1);n.controls.add(a)}},1)]}),e(u,{title:`Another`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Another section.`)}},1);t.controls.add(n)}},1)]})]}))}}})}var S=l(Object.assign({"./examples/LazySections.tsx":`import { reactive } from '@motifx/core';\r
import { Accordion, AccordionItem, TextBox } from '@motifx-community/ui';\r
\r
/** Sections created when first opened: one is kept, and one is recreated each time it opens. */\r
export default function LazySections() {\r
  const s = reactive({ builds: 0 });\r
  return (\r
    <>\r
      <Accordion class="acc-lazy" multiple>\r
        <AccordionItem\r
          title="Kept"\r
          content={() => {\r
            s.builds++;\r
            return <TextBox label="Type, close, open again" />;\r
          }}\r
        />\r
        <AccordionItem\r
          title="Made each time"\r
          keepAlive={false}\r
          content={() => {\r
            s.builds++;\r
            return <TextBox label="Starts empty each time" />;\r
          }}\r
        />\r
      </Accordion>\r
      <output class="acc-builds">{() => \`Sections built: \${s.builds}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/OneOrSeveral.tsx":`import { reactive } from '@motifx/core';\r
import { Accordion, AccordionItem, Button, Stack } from '@motifx-community/ui';\r
\r
/** One item open at a time or several, kept open or not, with a disabled item. */\r
export default function OneOrSeveral() {\r
  const s = reactive({ multiple: false, collapsible: true });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Multiple" size="sm" variant="outline" toggle x-model={() => s.multiple} />\r
        <Button text="Collapsible" size="sm" variant="outline" toggle x-model={() => s.collapsible} />\r
      </Stack>\r
      <Accordion class="acc-multiple" multiple={() => s.multiple} collapsible={() => s.collapsible}>\r
        <AccordionItem title="Monday">\r
          <p>Monday.</p>\r
        </AccordionItem>\r
        <AccordionItem title="Tuesday">\r
          <p>Tuesday.</p>\r
        </AccordionItem>\r
        <AccordionItem title="Wednesday" enabled={false}>\r
          <p>Wednesday.</p>\r
        </AccordionItem>\r
        <AccordionItem title="Thursday">\r
          <p>Thursday.</p>\r
        </AccordionItem>\r
      </Accordion>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Accordion, AccordionItem, Button, Stack, TextBox } from '@motifx-community/ui';\r
\r
const TruckIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M1.5 4.5h8v6h-8zM9.5 6.5h3l2 2v2h-5M4 12.5a1 1 0 1 0 0-.01M12 12.5a1 1 0 1 0 0-.01" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />\r
  </svg>\r
);\r
\r
const FAQ = [\r
  { q: 'Can I pay later?', a: 'Yes, within 30 days of the invoice.' },\r
  { q: 'Do you ship abroad?', a: 'To most countries in Europe.' },\r
  { q: 'How do I return an item?', a: 'Send it back within 14 days with the slip in the box.' },\r
];\r
\r
/** An accordion from JSX bound with x-model, and one created with \`new\` that gets items programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ open: ['shipping'] as (string | number)[], address: '', log: '' });\r
  let added = 0;\r
\r
  const faq = new Accordion({ variant: 'separated', multiple: true });\r
  for (const entry of FAQ) faq.add(new AccordionItem({ title: entry.q, content: () => <p>{entry.a}</p> }));\r
  faq.onExpanded((e) => (s.log = \`Opened “\${e.item.title}”\${e.byUser ? ' by the user' : ' programmatically'}.\`));\r
\r
  const addQuestion = () => {\r
    const n = ++added;\r
    const item = faq.add(new AccordionItem({ title: \`Question \${n}\`, content: () => <p>Answer {n}.</p> }));\r
    item.expanded = true;\r
  };\r
\r
  return (\r
    <>\r
      <Accordion class="acc-ways" x-model={() => s.open}>\r
        <AccordionItem key="shipping" title="&Shipping" icon={() => <TruckIcon />}>\r
          <TextBox label="Address" x-model={() => s.address} />\r
        </AccordionItem>\r
        <AccordionItem key="payment" title="&Payment">\r
          <p>Card or bank transfer.</p>\r
        </AccordionItem>\r
        <AccordionItem key="review" title="&Review">\r
          <p>{() => \`Ship to: \${s.address || '—'}\`}</p>\r
        </AccordionItem>\r
      </Accordion>\r
      <output class="acc-value">{() => \`value: [\${s.open.map((k) => JSON.stringify(k)).join(', ')}]\`}</output>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a question programmatically" variant="outline" onclick={addQuestion} />\r
        <output class="acc-log">{() => s.log}</output>\r
      </Stack>\r
      <Stack style="inline-size: 100%" onBuilt={(c) => c.controls.add(faq)} />\r
    </>\r
  );\r
}\r
`,"./examples/VariantsAndSizes.tsx":`import { reactive } from '@motifx/core';\r
import { Accordion, AccordionItem, Button, Stack, type AccordionChevron, type AccordionVariant } from '@motifx-community/ui';\r
\r
const VARIANTS: AccordionVariant[] = ['list', 'separated', 'flush'];\r
const CHEVRONS: AccordionChevron[] = ['end', 'start', 'none'];\r
\r
/** The three variants in the three sizes, with the chevron at either side or none. */\r
export default function VariantsAndSizes() {\r
  const s = reactive({ variant: 'list' as AccordionVariant, chevron: 'end' as AccordionChevron });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Variant">\r
        {VARIANTS.map((variant) => (\r
          <Button\r
            key={variant}\r
            text={variant}\r
            size="sm"\r
            variant={() => (s.variant === variant ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.variant === variant}\r
            onclick={() => (s.variant = variant)}\r
          />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Chevron">\r
        {CHEVRONS.map((chevron) => (\r
          <Button\r
            key={chevron}\r
            text={\`chevron \${chevron}\`}\r
            size="sm"\r
            variant={() => (s.chevron === chevron ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.chevron === chevron}\r
            onclick={() => (s.chevron = chevron)}\r
          />\r
        ))}\r
      </Stack>\r
      {(['sm', 'md', 'lg'] as const).map((size) => (\r
        <Accordion key={size} class="acc-look" size={size} variant={() => s.variant} chevron={() => s.chevron}>\r
          <AccordionItem title={\`Size \${size}\`} expanded>\r
            <p>The section of a {size} accordion.</p>\r
          </AccordionItem>\r
          <AccordionItem title="Another">\r
            <p>Another section.</p>\r
          </AccordionItem>\r
        </Accordion>\r
      ))}\r
    </>\r
  );\r
}\r
`})),C=[[`value`,"`Bind<(string | number)[]>`","`[]`","The keys of the open items (an item without a key uses its index). `x-model` provides two-way binding."],[`multiple`,"`Bind<boolean>`","`false`",`Allows several items to be open. Otherwise, opening one closes the other.`],[`collapsible`,"`Bind<boolean>`","`true`","With `false`, one item stays open, and its header has `aria-disabled` while it cannot close."],[`headingLevel`,"`Bind<number>`","`3`","The `aria-level` of the headers (1 to 6). Match it to the surrounding headings."],[`arrowKeys`,"`Bind<boolean>`","`true`",`Up, Down, Home and End move between headers.`],[`regions`,"`Bind<boolean | 'auto'>`","`'auto'`",'Makes sections `role="region"` landmarks. `auto` applies when there are six items or fewer.'],[`variant`,"`Bind<AccordionVariant>`","`'list'`","`list` (one bordered box), `separated` (a card per item) or `flush` (dividers only)."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`, from the density tokens."],[`chevron`,"`Bind<AccordionChevron>`","`'end'`","The position of the chevron: `end`, `start` or `none`."],[`lazy`,"`Bind<boolean>`","`true`","Creates a section when first opened and then keeps it. An item's own `lazy` takes precedence."],[`keepAlive`,"`Bind<boolean>`","`true`","With `false`, content created by an item's `content` is disposed when it closes and recreated when it opens. An item's own `keepAlive` takes precedence."],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],w=[[`title`,"`Bind<string>`","`''`","The header text. `&Shipping` makes Alt+S toggle the item. This is the same property as `text`."],[`key`,"`Bind<string>`","`''`","Identifies the item in `value`. The JSX `key` also works."],[`expanded`,"`Bind<boolean>`","`false`",`Indicates whether the section is open.`],[`icon`,"`Bind<IconSource | null>`",`—`,`An icon before the title.`],[`hint`,"`Bind<string>`","`''`",`A tooltip on the header.`],[`lazy, keepAlive`,"`Bind<boolean | undefined>`",`From Accordion`,`This item's own setting.`],[`content`,"`() => ComponentBase | ComponentBase[]`",`—`,`Creates the section content when it is created, either instead of or after the JSX children.`],[`enabled, visible`,"`Bind<boolean>`","`true`",`A disabled item cannot be opened or closed, and a hidden item is removed.`]],T=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`items`,`read-only, reactive`,`The items in order.`],[`expandedItems`,`read-only, reactive`,`The open items.`],[`AccordionItem.contentBuilt`,`read-only`,`Indicates whether its section has been created.`],[`AccordionItem.owner, headerPart, regionPart`,`read-only`,"Its `Accordion`, its header button and its region."]],E=[[`add(item), insert(index, item)`,"`AccordionItem`","Adds an item. An item from another `Accordion` moves here."],[`remove(item)`,"`boolean`",`Removes the item and disposes it. Focus inside moves to an adjacent item.`],[`expandAll(), collapseAll()`,"`void`","Programmatic control. `expandAll` requires `multiple`, and with `collapsible` off one item stays open."],[`AccordionItem.expand(), collapse()`,"`boolean`","Toggles as a click would, so the cancelable events run. `item.expanded = true` sets the state programmatically."],[`focus()`,"`boolean`",`Sets focus on the item's header.`]],D=[[`onExpanding(e), onCollapsing(e)`,"Occurs before the user opens or closes an item. `e`: `{ item, index, cancel, source, event? }`. Set `e.cancel = true` to keep the current state."],[`onExpanded(e), onCollapsed(e)`,"Occurs after an item opens or closes. `e`: `{ item, index, byUser, source }`."]],O=[[`Tab`,`Moves from header to header, and into an open section.`],[`Enter / Space`,`Expands or collapses the focused item.`],[`Down / Up`,"Moves to the next or previous header, wrapping at the ends (with `arrowKeys`)."],[`Home / End`,"Moves to the first or last header (with `arrowKeys`)."],["Alt + key (`&Shipping`)",`Moves focus to that header and toggles it (Control + Option + key on Apple platforms).`]],k=[[`Header`,'A `<button>` with `aria-expanded` and `aria-controls`, inside an element with `role="heading"` and `aria-level` (`headingLevel`).'],[`Section`,'`role="region"` named by its header (`aria-labelledby`) when there are six items or fewer, as the APG recommends. `regions` controls this.'],[`Closed sections`,"`visibility: hidden` once closed, which removes it from the Tab order and the accessibility tree."],[`Kept open`,'With `collapsible` off, the header of an item that cannot close has `aria-disabled="true"`.'],[`Motion`,`The height animates using the motion tokens, and reduced motion turns it off.`]],A=[[`.mx-accordion`,"The root. `data-variant`, `data-size`, `data-chevron`, `data-disabled`."],[`.mx-accordion__item`,"An item: `data-expanded`, `data-disabled`."],[`.mx-accordion__heading, .mx-accordion__header`,`The heading and its button.`],[`.mx-accordion__icon, .mx-accordion__label, .mx-accordion__chevron`,`The parts of a header.`],[`.mx-accordion__region, .mx-accordion__body`,`The section (animated) and its content.`]],j=[[`accordion.height.*, accordion.padding.*, accordion.font-size.*`,`Header sizes, from the density tokens.`],[`accordion.container, accordion.item`,"Units: the accordion and its items per variant (`list`, `list-next`, `separated`, `flush`; `expanded`)."],[`accordion.header, accordion.icon, accordion.chevron, accordion.plate, accordion.body`,"Units: a header (`expanded`, `hover`, `pressed`, `disabled`, `focus`), its icon, the chevron (`open`) and the plate behind it, and the open section."],[`accordion.chevron-size, accordion.chevron-plate-size, accordion.content-padding`,`The sizes of the chevron and plate, and the spacing above and below the section content.`]];function M(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`An accordion expands and collapses sections under their headers. It supports one or several open sections, sections that stay open, icons, three appearances and sections that are created when first opened.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Accordion, AccordionItem } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The children of an `<AccordionItem>` are its section. `value` lists the keys of the open items, and `x-model` provides two-way binding. When you create the component with `new`, add and remove items programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A control with `flush` in an item sits on the edges of its section, over the padding (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`multiple`,title:`Single and multiple expansion`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"By default, one item is open at a time. With `multiple`, several can be open. `collapsible={false}` keeps one open, so its header cannot close it.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`OneOrSeveral.tsx`),stack:!0,runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`lazy`,title:`Lazy sections`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A section is created when first opened and then kept (`lazy`, on by default). An item with a `content` factory and `keepAlive={false}` has its content disposed when it closes and recreated when it opens.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`LazySections.tsx`),stack:!0,runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`look`,title:`Variants and sizes`,runover:{},childs:[e(a,{files:S(`VariantsAndSizes.tsx`),stack:!0,runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(c,{head:[`Key`,`Description`],rows:O,runover:{},childs:[]})]});t.controls.add(p);let m=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:k,runover:{},childs:[]})]});t.controls.add(m);let h=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:A,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:j,runover:{},childs:[]})]});t.controls.add(h);let y=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Accordion props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:C,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`AccordionItem props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Property`,`Access`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Method`,`Returns`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Event`,`When`],rows:D,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The accordion has no strings of its own, so it adds nothing to `uiLocale`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(y)}}})}export{M as default};