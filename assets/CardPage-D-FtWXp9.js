import{er as e,n as t,rr as n,tr as r}from"./next-id-C6sniUmA.js";import{t as i}from"./Toolbar-BU73lzED.js";import{t as a}from"./Slider-p0ndI2zh.js";import{t as o}from"./Card-D3k8tS-J.js";import{t as s}from"./Stack-DzzN6osM.js";import{i as c,n as l,o as u,r as d,t as f}from"./docs-BwZFy5Cc.js";import{t as p}from"./sources-BXVvOiIY.js";var m=`import { reactive } from '@motifx/core';\r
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
`,h=`import { reactive } from '@motifx/core';\r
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
`,g=`import { Button, Card, Stack } from '@motifx-community/ui';\r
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
`,_=`import { reactive } from '@motifx/core';\r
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
`,v=`import { Card, Stack, type ControlSize } from '@motifx-community/ui';\r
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
`,y=`import { reactive } from '@motifx/core';\r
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
`,b=`import { Button, Card, Stack, type CardVariant } from '@motifx-community/ui';\r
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
`,x=[`Istanbul`,`Lisbon`,`Kyoto`];function S(){let t=n({chosen:``});return e(s,{gap:`lg`,runover:{},childs:[e(s,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>x??[],n=>e(o,{indexkey:()=>n,title:n,subtitle:`Press to choose`,clickable:!0,style:`inline-size: 12rem`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t.chosen=n)}},childs:[]}))}})]}),e(`span`,{initializeComponent:n=>{n.bindings.ternary(()=>t.chosen,n=>{n.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Chosen: ${t.chosen}`!==null&&`Chosen: ${t.chosen}`!==void 0)return typeof`Chosen: ${t.chosen}`==`function`?`Chosen: ${t.chosen}`():()=>`Chosen: ${t.chosen}`})}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Nothing chosen yet`)}},1))})}},1)]})}function C(){let r=n({following:!1}),i=new o({title:`Made in code`,subtitle:`new Card({ … })`,variant:`outline`});return e(s,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e(o,{title:`Ada Lovelace`,subtitle:()=>r.following?`Following`:`Mathematician`,avatar:{name:`Ada Lovelace`},footer:e(t,{text:()=>r.following?`Unfollow`:`Follow`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.following=!r.following)}},childs:[]}),style:`inline-size: 18rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`First to publish an algorithm meant to be carried out by a machine.`)}},1)]}),e(`span`,{onConfig:e=>e.controls.add(i)})]})}var w=[`Istanbul`,`Lisbon`,`Kyoto`];function T(){let r=n({picked:[]}),i=(e,t)=>{r.picked=t?[...r.picked,e]:r.picked.filter(t=>t!==e)};return e(s,{gap:`lg`,runover:{},childs:[e(s,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e(o,{title:`Tokens`,subtitle:`A link to the tokens page`,href:`/tokens`,rel:`router`,footer:e(t,{text:`Later`,variant:`ghost`,runover:{},childs:[]}),style:`inline-size: 14rem`,runover:{},childs:[]}),e(o,{title:`Keyboard`,subtitle:`A link to the keyboard page`,href:`/keyboard`,rel:`router`,style:`inline-size: 14rem`,runover:{},childs:[]})]}),e(s,{orientation:`horizontal`,wrap:!0,align:`start`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>w??[],t=>e(o,{indexkey:()=>t,title:t,subtitle:`Press to pick`,selectable:!0,selected:()=>r.picked.includes(t),onSelectedChanged:e=>e.byUser&&i(t,e.selected),style:`inline-size: 12rem`,runover:{},childs:[]}))}})]}),e(`span`,{initializeComponent:e=>{e.bindings.method(()=>`Picked: ${r.picked.join(`, `)||`none`}`)}},1)]})}var E=`data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20320%20160%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%233b5bdb%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f08c00%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22320%22%20height%3D%22160%22%20fill%3D%22url(%23sky)%22%2F%3E%3Ccircle%20cx%3D%22160%22%20cy%3D%22112%22%20r%3D%2234%22%20fill%3D%22%23ffd43b%22%2F%3E%3Cpath%20d%3D%22M0%20118h320v42H0z%22%20fill%3D%22%232b8a3e%22%2F%3E%3C%2Fsvg%3E`;function D(){return e(s,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e(o,{media:E,mediaAlt:`A sunset over a field`,title:`Sunset`,subtitle:`Above the rest`,style:`inline-size: 16rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The picture runs to the edges.`)}},1)]}),e(o,{media:E,orientation:`horizontal`,title:`Sunset`,subtitle:`At the start`,footer:e(t,{text:`Save`,variant:`outline`,runover:{},childs:[]}),style:`inline-size: 24rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`As tall as the card.`)}},1)]})]})}var O=[`sm`,`md`,`lg`];function k(){return e(s,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>O??[],t=>e(o,{indexkey:()=>t,size:t,title:`Size ${t}`,subtitle:`Grace Hopper`,avatar:{name:`Grace Hopper`},style:`inline-size: 15rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`Content of the card.`)}},1)]}))}})]})}function A(){let t=n({width:560});return e(s,{gap:`md`,runover:{},childs:[e(a,{label:`Width`,min:240,max:640,step:10,style:`inline-size: 16rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.width,e=>{let n=t;n!=null&&typeof n.width!=`function`&&(n.width=e)})}},childs:[]}),e(s,{gap:`sm`,class:`card-toolbar`,style:()=>`inline-size: ${t.width}px; max-inline-size: 100%`,runover:{},childs:[e(o,{title:`Report definitions`,subtitle:`12 reports, 3 of them scheduled`,action:e(i,{items:[{text:`Choose from gallery`},{text:`Add`}],runover:{},childs:[]}),runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The title keeps at least half of the header, and the toolbar moves what does not fit into its menu.`)}},1)]}),e(o,{title:`People`,action:e(i,{items:[{text:`New`},{text:`Edit`},{text:`Delete`},{text:`Export`}],runover:{},childs:[]}),runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`A short title keeps its width, and the toolbar takes the rest.`)}},1)]})]})]})}var j=[`elevated`,`filled`,`outline`];function M(){return e(s,{orientation:`horizontal`,wrap:!0,align:`start`,gap:`lg`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>j??[],n=>e(o,{indexkey:()=>n,variant:n,title:n,subtitle:`A card of this look`,footer:e(s,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[e(t,{text:`Cancel`,variant:`ghost`,runover:{},childs:[]}),e(t,{text:`Open`,runover:{},childs:[]})]}),style:`inline-size: 16rem`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.setText(`The same header, content and actions in each look.`)}},1)]}))}})]})}var N=p(Object.assign({"./examples/Clickable.tsx":m,"./examples/Links.tsx":h,"./examples/Media.tsx":g,"./examples/Programmatic.tsx":_,"./examples/Sizes.tsx":v,"./examples/ToolbarAction.tsx":y,"./examples/Variants.tsx":b})),P=[[`title`,"`Bind<string>`","`''`",`The title, which also provides the accessible name of the card.`],[`subtitle`,"`Bind<string>`","`''`",`Text below the title.`],[`avatar`,"`Bind<AvatarProps | null>`","`null`",`An avatar before the titles (its props).`],[`action`,"`Bind<ComponentBase | null>`","`null`","Content at the end of the header, such as a menu button or a badge. A `Toolbar` shares the header with the title (see [A toolbar in the header](#toolbar))."],[`media`,"`Bind<IconSource | null>`","`null`",`An image that extends to the card edges: an image address or a component.`],[`mediaAlt`,"`Bind<string>`","`''`","Alternative text for the image when `media` is an image address. Without it, the image is decorative."],[`content`,"`Bind<ComponentBase | null>`","`null`",`The content, in addition to JSX children.`],[`footer`,"`Bind<ComponentBase | null>`","`null`",`A row of actions below the content. A replaced component is removed from the card and stays under your control.`],[`variant`,"`Bind<CardVariant>`","Set by the design language (`elevated`)","`elevated`, `filled`, `outline`."],[`size`,"`Bind<ControlSize>`","`'md'`","The spacing inside and between the parts: `sm`, `md` or `lg`."],[`orientation`,"`Bind<CardOrientation>`","`'vertical'`","`horizontal` places the image at the start."],[`clickable`,"`Bind<boolean>`","`false`","Makes the whole card pressable (`onclick`, Enter, Space)."],[`href`,"`Bind<string | null>`","`null`",`Makes the whole card a link. The title is the link, and clicking anywhere on the card follows it.`],[`rel`,"`Bind<string>`","`''`","The `rel` of the link. `router` lets the MotifJS router handle it."],[`selectable`,"`Bind<boolean>`","`false`",`Adds a check box on the top end corner, and clicking the card toggles it.`],[`selected`,"`Bind<boolean>`","`false`",`Indicates whether the card is selected.`],[`onSelectedChanged`,"`CardSelectedChangedEventArgs`",``,"Occurs when the selection changes (`selected`), either by the user or programmatically (`byUser`)."],[`enabled, visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],F=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`contentPart`,`read-only`,`The part that holds the content, for adding to it programmatically.`],[`avatarControl`,`read-only`,`The avatar before the titles, if there is one.`]],I=[[`Name`,"A `group` named by its title (`aria-labelledby`)."],[`Picture`,"Decorative unless `mediaAlt` describes it."],[`Clickable cards`,`A Tab stop that responds to Enter and Space. Buttons inside it remain independent.`],[`Link`,`The title is a real link, and the card shows its focus state. The card's own buttons stay above it.`],[`Selectable`,`A check box named “Select <title>” in the kit language. The card shows the selection with its frame.`]],L=[[`.mx-card`,"The card. `data-variant`, `data-size`, `data-orientation`, `data-pressable`, `data-disabled`."],[`.mx-card__media`,`The image.`],[`.mx-card__body`,`The header, content and actions.`],[`.mx-card__header, .mx-card__avatar, .mx-card__heading, .mx-card__title, .mx-card__subtitle, .mx-card__action`,`The header and its parts.`],[`.mx-card__content, .mx-card__footer`,`The content and the action row.`]],R=[[`card.card`,"Unit: the card at rest, then `elevated`, `filled`, `outline`, `selected`, `hover`, `pressed`, `focus` and `disabled`."],[`card.title, card.subtitle, card.content`,`Units: the title, the subtitle and the content text.`],[`card.padding.*, card.gap.*`,`The spacing around and between the parts, per size.`],[`card.header-gap, card.footer-gap, card.media-width`,`The spacing in the header and between actions, and the width of an image at the start.`],[`card.variant, card.footer-align`,`The default appearance, and the action alignment (start in Fluent, end in the other design languages).`]];function z(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(d,{text:`A surface for a single subject, with an optional image, a header with an avatar and titles, content and a row of actions. Empty parts are not rendered.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(c,{anchor:`import`,title:`Import`,runover:{},childs:[e(u,{code:`
import { Card } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(c,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:N(`Programmatic.tsx`),runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(c,{anchor:`variants`,title:`Appearance`,runover:{},childs:[e(l,{files:N(`Variants.tsx`),runover:{},childs:[e(M,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(c,{anchor:`media`,title:`Images`,runover:{},childs:[e(l,{files:N(`Media.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(o);let s=e(c,{anchor:`clickable`,title:`Clickable cards`,runover:{},childs:[e(l,{files:N(`Clickable.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(s);let p=e(c,{anchor:`links`,title:`Links and selection`,runover:{},childs:[e(l,{files:N(`Links.tsx`),runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(c,{anchor:`toolbar`,title:`A toolbar in the header`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"A `Toolbar` as the `action` shares the header with the title: the two take the room evenly until either has all it needs, and the title takes what is left. So a short title keeps its width and a long one at least half, and the items that do not fit move into the toolbar's “more” menu. Any other action keeps its size.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:N(`ToolbarAction.tsx`),runover:{},childs:[e(A,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(c,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[e(l,{files:N(`Sizes.tsx`),runover:{},childs:[e(k,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(c,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(f,{head:[`Topic`,`Details`],rows:I,runover:{},childs:[]})]});t.controls.add(g);let _=e(c,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(f,{head:[`Hook`,`Description`],rows:L,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Token`,`Description`],rows:R,runover:{},childs:[]})]});t.controls.add(_);let v=e(c,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Prop`,`Type`,`Default`,`Description`],rows:P,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Property`,`Access`,`Description`],rows:F,runover:{},childs:[]})]});t.controls.add(v)}}})}export{z as default};