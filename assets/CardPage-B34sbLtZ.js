import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Card-BQlwpmW0.js";import{t as d}from"./Stack-DWR3HM66.js";import{t as f}from"./DataGrid-DBvCnpln.js";import{t as p}from"./ListBox-B_VmASNy.js";import{t as m}from"./Slider-CpZb3lLA.js";import{t as h}from"./Toolbar-BfEjTah_.js";var g=[`Istanbul`,`Lisbon`,`Kyoto`];function _(){let t=n({chosen:``});return e(d,{gap:`lg`,runover:{},childs:[e(d,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>g??[],n=>e(u,{indexkey:()=>n,title:n,subtitle:`Press to choose`,clickable:!0,style:`inline-size: 12rem`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.chosen=n)}},childs:[]}))}})]}),e(`span`,{initializeComponent:n=>{n.bindings.ternary(()=>t.chosen,n=>{n.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Chosen: ${t.chosen}`!==null&&`Chosen: ${t.chosen}`!==void 0)return typeof`Chosen: ${t.chosen}`==`function`?`Chosen: ${t.chosen}`():()=>`Chosen: ${t.chosen}`})}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Nothing chosen yet`)}},1))})}},1)]})}var v=[`Ada Lovelace`,`Grace Hopper`,`Alan Turing`,`Katherine Johnson`],y=[{id:1,city:`İzmir`,orders:42},{id:2,city:`Ankara`,orders:37},{id:3,city:`Bursa`,orders:18}];function b(){let t=n({person:`Grace Hopper`});return e(d,{orientation:`horizontal`,gap:`md`,align:`start`,wrap:!0,class:`card-flush`,runover:{},childs:[e(u,{title:`Team`,subtitle:`4 people`,style:`inline-size: 18rem`,runover:{},childs:[e(p,{flush:!0,label:`Person`,labelMode:`hidden`,items:v,runover:{initializeComponent:e=>{e.bindings.model(()=>t.person,e=>{let n=t;n!=null&&typeof n.person!=`function`&&(n.person=e)})}},childs:[]})]}),e(u,{style:`inline-size: 18rem`,runover:{},childs:[e(f,{flush:!0,rows:y,rowKey:`id`,label:`Orders by city`,columns:[{field:`city`,title:`City`,flex:1},{field:`orders`,title:`Orders`,type:`number`,width:90}],runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Three cities, 97 orders this week.`)}},1);t.controls.add(n)}},1)]})]})}function x(){let r=n({following:!1}),i=new u({title:`Made in code`,subtitle:`new Card({ … })`,variant:`outline`});return e(d,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e(u,{title:`Ada Lovelace`,subtitle:()=>r.following?`Following`:`Mathematician`,avatar:{name:`Ada Lovelace`},footer:e(t,{text:()=>r.following?`Unfollow`:`Follow`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.following=!r.following)}},childs:[]}),style:`inline-size: 18rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`First to publish an algorithm meant to be carried out by a machine.`)}},1)]}),e(`span`,{onConfig:e=>e.controls.add(i)})]})}var S=[`Istanbul`,`Lisbon`,`Kyoto`];function C(){let r=n({picked:[]}),i=(e,t)=>{r.picked=t?[...r.picked,e]:r.picked.filter(t=>t!==e)};return e(d,{gap:`lg`,runover:{},childs:[e(d,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e(u,{title:`Tokens`,subtitle:`A link to the tokens page`,href:`/tokens`,rel:`router`,footer:e(t,{text:`Later`,variant:`ghost`,runover:{},childs:[]}),style:`inline-size: 14rem`,runover:{},childs:[]}),e(u,{title:`Keyboard`,subtitle:`A link to the keyboard page`,href:`/keyboard`,rel:`router`,style:`inline-size: 14rem`,runover:{},childs:[]})]}),e(d,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>S??[],t=>e(u,{indexkey:()=>t,title:t,subtitle:`Press to pick`,selectable:!0,selected:()=>r.picked.includes(t),onSelectedChanged:e=>e.byUser&&i(t,e.selected),style:`inline-size: 12rem`,runover:{},childs:[]}))}})]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`Picked: ${r.picked.join(`, `)||`none`}`)}},1)]})}var w=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#3b5bdb"/><stop offset="1" stop-color="#f08c00"/></linearGradient></defs><rect width="320" height="160" fill="url(#sky)"/><circle cx="160" cy="112" r="34" fill="#ffd43b"/><path d="M0 118h320v42H0z" fill="#2b8a3e"/></svg>`)}`;function T(){return e(d,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e(u,{media:w,mediaAlt:`A sunset over a field`,title:`Sunset`,subtitle:`Above the rest`,style:`inline-size: 16rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The picture runs to the edges.`)}},1)]}),e(u,{media:w,orientation:`horizontal`,title:`Sunset`,subtitle:`At the start`,footer:e(t,{text:`Save`,variant:`outline`,runover:{},childs:[]}),style:`inline-size: 24rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`As tall as the card.`)}},1)]})]})}var E=[`sm`,`md`,`lg`];function D(){return e(d,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>E??[],t=>e(u,{indexkey:()=>t,size:t,title:`Size ${t}`,subtitle:`Grace Hopper`,avatar:{name:`Grace Hopper`},style:`inline-size: 15rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`Content of the card.`)}},1)]}))}})]})}function O(){let t=n({width:560});return e(d,{gap:`md`,runover:{},childs:[e(m,{label:`Width`,min:240,max:640,step:10,style:`inline-size: 16rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.width,e=>{let n=t;n!=null&&typeof n.width!=`function`&&(n.width=e)})}},childs:[]}),e(d,{gap:`sm`,class:`card-toolbar`,style:()=>`inline-size: ${t.width}px; max-inline-size: 100%`,runover:{},childs:[e(u,{title:`Report definitions`,subtitle:`12 reports, 3 of them scheduled`,action:e(h,{items:[{text:`Choose from gallery`},{text:`Add`}],runover:{},childs:[]}),runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The title keeps at least half of the header, and the toolbar moves what does not fit into its menu.`)}},1)]}),e(u,{title:`People`,action:e(h,{items:[{text:`New`},{text:`Edit`},{text:`Delete`},{text:`Export`}],runover:{},childs:[]}),runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`A short title keeps its width, and the toolbar takes the rest.`)}},1)]})]})]})}var k=[`elevated`,`filled`,`outline`];function A(){return e(d,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>k??[],n=>e(u,{indexkey:()=>n,variant:n,title:n,subtitle:`A card of this look`,footer:e(d,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[e(t,{text:`Cancel`,variant:`ghost`,runover:{},childs:[]}),e(t,{text:`Open`,runover:{},childs:[]})]}),style:`inline-size: 16rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The same header, content and actions in each look.`)}},1)]}))}})]})}var j=l(Object.assign({"./examples/Clickable.tsx":`import { reactive } from '@motifx/core';\r
import { Card, Stack } from '@motifx-community/ui';\r
\r
const PLACES = ['Istanbul', 'Lisbon', 'Kyoto'];\r
\r
/** The whole card can be pressed: with the mouse, Enter or Space. */\r
export default function Clickable() {\r
  const s = reactive({ chosen: '' });\r
\r
  return (\r
    <Stack gap="lg">\r
      <Stack orientation="horizontal" wrap align="start">\r
        {PLACES.map((place) => (\r
          <Card key={place} title={place} subtitle="Press to choose" clickable onclick={() => (s.chosen = place)} style="inline-size: 12rem" />\r
        ))}\r
      </Stack>\r
      <span>{() => (s.chosen ? \`Chosen: \${s.chosen}\` : 'Nothing chosen yet')}</span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Flush.tsx":`import { reactive } from '@motifx/core';\r
import { Card, DataGrid, ListBox, Stack } from '@motifx-community/ui';\r
\r
const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson'];\r
\r
const rows = [\r
  { id: 1, city: 'İzmir', orders: 42 },\r
  { id: 2, city: 'Ankara', orders: 37 },\r
  { id: 3, city: 'Bursa', orders: 18 }\r
];\r
\r
/**\r
 * \`flush\` sets a control on the card's edges: a list under the header, on the sides and the bottom; a table with\r
 * nothing above it, on the top and the sides. Their frames give way to the card's.\r
 */\r
export default function Flush() {\r
  const s = reactive({ person: 'Grace Hopper' as string | null });\r
\r
  return (\r
    <Stack orientation="horizontal" gap="md" align="start" wrap class="card-flush">\r
      <Card title="Team" subtitle="4 people" style="inline-size: 18rem">\r
        <ListBox flush label="Person" labelMode="hidden" items={people} x-model={() => s.person} />\r
      </Card>\r
      <Card style="inline-size: 18rem">\r
        <DataGrid\r
          flush\r
          rows={rows}\r
          rowKey="id"\r
          label="Orders by city"\r
          columns={[\r
            { field: 'city', title: 'City', flex: 1 },\r
            { field: 'orders', title: 'Orders', type: 'number', width: 90 }\r
          ]}\r
        />\r
        <p>Three cities, 97 orders this week.</p>\r
      </Card>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Links.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Card, Stack } from '@motifx-community/ui';\r
\r
const PLACES = ['Istanbul', 'Lisbon', 'Kyoto'];\r
\r
/**\r
 * A link card: its title is the link, and a click anywhere on the card follows it (\`rel="router"\` hands it to the router).\r
 * Its own button stays a button. A selectable card toggles with a click or with its check box.\r
 */\r
export default function Links() {\r
  const s = reactive({ picked: [] as string[] });\r
  const toggle = (place: string, on: boolean) => {\r
    s.picked = on ? [...s.picked, place] : s.picked.filter((p) => p !== place);\r
  };\r
\r
  return (\r
    <Stack gap="lg">\r
      <Stack orientation="horizontal" wrap align="start">\r
        <Card title="Tokens" subtitle="A link to the tokens page" href="/tokens" rel="router" footer={<Button text="Later" variant="ghost" />} style="inline-size: 14rem" />\r
        <Card title="Keyboard" subtitle="A link to the keyboard page" href="/keyboard" rel="router" style="inline-size: 14rem" />\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="start">\r
        {PLACES.map((place) => (\r
          <Card\r
            key={place}\r
            title={place}\r
            subtitle="Press to pick"\r
            selectable\r
            selected={() => s.picked.includes(place)}\r
            onSelectedChanged={(e) => e.byUser && toggle(place, e.selected)}\r
            style="inline-size: 12rem"\r
          />\r
        ))}\r
      </Stack>\r
      <span>{() => \`Picked: \${s.picked.join(', ') || 'none'}\`}</span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Media.tsx":`import { Button, Card, Stack } from '@motifx-community/ui';\r
import { PICTURE } from './picture';\r
\r
/** A picture above the rest, or at its start (\`horizontal\`); it runs to the card's edges and takes its corners. */\r
export default function Media() {\r
  return (\r
    <Stack orientation="horizontal" wrap align="start" gap="lg">\r
      <Card media={PICTURE} mediaAlt="A sunset over a field" title="Sunset" subtitle="Above the rest" style="inline-size: 16rem">\r
        The picture runs to the edges.\r
      </Card>\r
      <Card\r
        media={PICTURE}\r
        orientation="horizontal"\r
        title="Sunset"\r
        subtitle="At the start"\r
        footer={<Button text="Save" variant="outline" />}\r
        style="inline-size: 24rem"\r
      >\r
        As tall as the card.\r
      </Card>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Card, Stack } from '@motifx-community/ui';\r
\r
/** A card in JSX tracks its functions, and one created with \`new\` accepts the same properties programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ following: false });\r
  const coded = new Card({ title: 'Made in code', subtitle: 'new Card({ … })', variant: 'outline' });\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="start" gap="lg">\r
      <Card\r
        title="Ada Lovelace"\r
        subtitle={() => (s.following ? 'Following' : 'Mathematician')}\r
        avatar={{ name: 'Ada Lovelace' }}\r
        footer={<Button text={() => (s.following ? 'Unfollow' : 'Follow')} onclick={() => (s.following = !s.following)} />}\r
        style="inline-size: 18rem"\r
      >\r
        First to publish an algorithm meant to be carried out by a machine.\r
      </Card>\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Sizes.tsx":`import { Card, Stack, type ControlSize } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** The space in and between the parts, per size. */\r
export default function Sizes() {\r
  return (\r
    <Stack orientation="horizontal" wrap align="start" gap="lg">\r
      {SIZES.map((size) => (\r
        <Card key={size} size={size} title={\`Size \${size}\`} subtitle="Grace Hopper" avatar={{ name: 'Grace Hopper' }} style="inline-size: 15rem">\r
          Content of the card.\r
        </Card>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/ToolbarAction.tsx":`import { reactive } from '@motifx/core';\r
import { Card, Slider, Stack, Toolbar } from '@motifx-community/ui';\r
\r
/**\r
 * A toolbar as the action: drag the width. The title and the toolbar share the header, a short title keeps its width,\r
 * and the items that do not fit move into the toolbar's "more" menu.\r
 */\r
export default function ToolbarAction() {\r
  const s = reactive({ width: 560 });\r
\r
  return (\r
    <Stack gap="md">\r
      <Slider label="Width" x-model={() => s.width} min={240} max={640} step={10} style="inline-size: 16rem" />\r
      <Stack gap="sm" class="card-toolbar" style={() => \`inline-size: \${s.width}px; max-inline-size: 100%\`}>\r
        <Card title="Report definitions" subtitle="12 reports, 3 of them scheduled" action={<Toolbar items={[{ text: 'Choose from gallery' }, { text: 'Add' }]} />}>\r
          The title keeps at least half of the header, and the toolbar moves what does not fit into its menu.\r
        </Card>\r
        <Card title="People" action={<Toolbar items={[{ text: 'New' }, { text: 'Edit' }, { text: 'Delete' }, { text: 'Export' }]} />}>\r
          A short title keeps its width, and the toolbar takes the rest.\r
        </Card>\r
      </Stack>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Variants.tsx":`import { Button, Card, Stack, type CardVariant } from '@motifx-community/ui';\r
\r
const VARIANTS: CardVariant[] = ['elevated', 'filled', 'outline'];\r
\r
/** Each appearance with a header, content and actions. */\r
export default function Variants() {\r
  return (\r
    <Stack orientation="horizontal" wrap align="start" gap="lg">\r
      {VARIANTS.map((variant) => (\r
        <Card\r
          key={variant}\r
          variant={variant}\r
          title={variant}\r
          subtitle="A card of this look"\r
          footer={\r
            <Stack orientation="horizontal" gap="sm">\r
              <Button text="Cancel" variant="ghost" />\r
              <Button text="Open" />\r
            </Stack>\r
          }\r
          style="inline-size: 16rem"\r
        >\r
          The same header, content and actions in each look.\r
        </Card>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`})),M=[[`title`,"`Bind<string>`","`''`",`The title, which also provides the accessible name of the card.`],[`subtitle`,"`Bind<string>`","`''`",`Text below the title.`],[`avatar`,"`Bind<AvatarProps | null>`","`null`",`An avatar before the titles (its props).`],[`action`,"`Bind<ComponentBase | null>`","`null`","Content at the end of the header, such as a menu button or a badge. A `Toolbar` shares the header with the title (see [A toolbar in the header](#toolbar))."],[`media`,"`Bind<IconSource | null>`","`null`",`An image that extends to the card edges: an image address or a component.`],[`mediaAlt`,"`Bind<string>`","`''`","Alternative text for the image when `media` is an image address. Without it, the image is decorative."],[`content`,"`Bind<ComponentBase | null>`","`null`",`The content, in addition to JSX children.`],[`footer`,"`Bind<ComponentBase | null>`","`null`",`A row of actions below the content. A replaced component is removed from the card and stays under your control.`],[`variant`,"`Bind<CardVariant>`","Set by the design language (`elevated`)","`elevated`, `filled`, `outline`."],[`size`,"`Bind<ControlSize>`","`'md'`","The spacing inside and between the parts: `sm`, `md` or `lg`."],[`orientation`,"`Bind<CardOrientation>`","`'vertical'`","`horizontal` places the image at the start."],[`clickable`,"`Bind<boolean>`","`false`","Makes the whole card pressable (`onclick`, Enter, Space)."],[`href`,"`Bind<string | null>`","`null`",`Makes the whole card a link. The title is the link, and clicking anywhere on the card follows it.`],[`rel`,"`Bind<string>`","`''`","The `rel` of the link. `router` lets the MotifJS router handle it."],[`selectable`,"`Bind<boolean>`","`false`",`Adds a check box on the top end corner, and clicking the card toggles it.`],[`selected`,"`Bind<boolean>`","`false`",`Indicates whether the card is selected.`],[`onSelectedChanged`,"`CardSelectedChangedEventArgs`",``,"Occurs when the selection changes (`selected`), either by the user or programmatically (`byUser`)."],[`enabled, visible, tabStop, flush`,`see Control`,``,"Properties shared by all controls. A control in the content with `flush` sits on the card's edges (see [Content on the edges](#flush))."]],N=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`contentPart`,`read-only`,`The part that holds the content, for adding to it programmatically.`],[`avatarControl`,`read-only`,`The avatar before the titles, if there is one.`]],P=[[`Name`,"A `group` named by its title (`aria-labelledby`)."],[`Picture`,"Decorative unless `mediaAlt` describes it."],[`Clickable cards`,`A Tab stop that responds to Enter and Space. Buttons inside it remain independent.`],[`Link`,`The title is a real link, and the card shows its focus state. The card's own buttons stay above it.`],[`Selectable`,`A check box named “Select <title>” in the kit language. The card shows the selection with its frame.`]],F=[[`.mx-card`,"The card. `data-variant`, `data-size`, `data-orientation`, `data-pressable`, `data-disabled`."],[`.mx-card__media`,`The image.`],[`.mx-card__body`,`The header, content and actions.`],[`.mx-card__header, .mx-card__avatar, .mx-card__heading, .mx-card__title, .mx-card__subtitle, .mx-card__action`,`The header and its parts.`],[`.mx-card__content, .mx-card__footer`,`The content and the action row.`]],I=[[`card.card`,"Unit: the card at rest, then `elevated`, `filled`, `outline`, `selected`, `hover`, `pressed`, `focus` and `disabled`."],[`card.title, card.subtitle, card.content`,`Units: the title, the subtitle and the content text.`],[`card.padding.*, card.gap.*`,`The spacing around and between the parts, per size.`],[`card.header-gap, card.footer-gap, card.media-width`,`The spacing in the header and between actions, and the width of an image at the start.`],[`card.variant, card.footer-align`,`The default appearance, and the action alignment (start in Fluent, end in the other design languages).`]];function L(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A surface for a single subject, with an optional image, a header with an avatar and titles, content and a row of actions. Empty parts are not rendered.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Card } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:j(`Programmatic.tsx`),runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`variants`,title:`Appearance`,runover:{},childs:[e(a,{files:j(`Variants.tsx`),runover:{},childs:[e(A,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`media`,title:`Images`,runover:{},childs:[e(a,{files:j(`Media.tsx`),runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`clickable`,title:`Clickable cards`,runover:{},childs:[e(a,{files:j(`Clickable.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(i,{anchor:`links`,title:`Links and selection`,runover:{},childs:[e(a,{files:j(`Links.tsx`),runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(i,{anchor:`toolbar`,title:`A toolbar in the header`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A `Toolbar` as the `action` shares the header with the title: the two take the room evenly until either has all it needs, and the title takes what is left. So a short title keeps its width and a long one at least half, and the items that do not fit move into the toolbar's “more” menu. Any other action keeps its size.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:j(`ToolbarAction.tsx`),runover:{},childs:[e(O,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(i,{anchor:`flush`,title:`Content on the edges`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A control with `flush` sits on the card's edges over its padding: on the sides, at the top when nothing is above it and at the bottom when nothing is under it. Its own frame and corners give way to the card's, so there is no double border. Every control takes `flush` (see [Control](/control#flush)), and a `Panel`, a `GroupBox` and an `MxForm` window or dialog lay it out the same way.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:j(`Flush.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(i,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(a,{files:j(`Sizes.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(g);let v=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:P,runover:{},childs:[]})]});t.controls.add(v);let y=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:F,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:I,runover:{},childs:[]})]});t.controls.add(y);let S=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:M,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Property`,`Access`,`Description`],rows:N,runover:{},childs:[]})]});t.controls.add(S)}}})}export{L as default};