import{Yn as e,ir as t,n,or as r,rr as i}from"./next-id-sH4ItmBr.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-CYW29hXN.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./AppBar-Pow75Eg4.js";import{t as f}from"./Stack-DFIlUcWi.js";import{t as p}from"./ButtonGroup-BBdu1fbA.js";import{t as m}from"./TextBox-Cl5A_8Et.js";var h=e=>()=>i(`span`,{initializeComponent:t=>{t.attr.add({"data-icon":e}),t.class.add(`mx-glyph`)}},1);function g(){let e=r({told:`nothing yet`}),t=[{icon:h(`search`),hint:`Search`,click:()=>e.told=`search`},{icon:h(`download`),hint:`Download`,click:()=>e.told=`download`},{icon:h(`trash`),hint:`Delete`,click:()=>e.told=`delete`}];return i(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[i(d,{class:`ab-basic`,position:`static`,title:`Orders`,subtitle:`This week`,navigation:`menu`,actions:t,onNavigationClick:()=>e.told=`the menu`,runover:{},childs:[]}),i(`output`,{initializeComponent:t=>{t.class.add(`ab-told`),t.bindings.method(()=>`Pressed: ${e.told}`)}},1)]})}var _=e=>()=>i(`span`,{initializeComponent:t=>{t.attr.add({"data-icon":e}),t.class.add(`mx-glyph`)}},1);function v(){let e=[{icon:_(`search`),hint:`Search`}];return i(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[i(d,{class:`ab-center`,position:`static`,title:`Invoice`,navigation:`back`,titleAlign:`center`,actions:e,runover:{},childs:[]}),i(d,{class:`ab-accent`,position:`static`,title:`Inbox`,tone:`accent`,navigation:`menu`,actions:e,runover:{},childs:[]}),i(d,{class:`ab-prominent`,position:`static`,title:`Reports`,prominent:!0,navigation:`back`,actions:e,runover:{},childs:[]})]})}var y=class extends e{constructor(){super(`div`);let e=new d({title:`Draft`,position:`static`,navigation:`back`}),t=new n({text:`Rename`,variant:`outline`,onclick:()=>e.title=`Final`}),r=new f({gap:`md`});r.controls.add(e,t),this.controls.add(r)}};y.elementTag=`div`;var b=Array.from({length:30},(e,t)=>`Order ${t+1}`);function x(){let e=r({behavior:`lift`});return i(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[i(p,{label:`Scroll behavior`,items:[{value:`none`,text:`None`},{value:`lift`,text:`Lift`},{value:`hide`,text:`Hide`}],runover:{initializeComponent:t=>{t.bindings.model(()=>e.behavior,t=>{let n=e;n!=null&&typeof n.behavior!=`function`&&(n.behavior=t)})}},childs:[]}),i(`div`,{initializeComponent:t=>{t.style(`block-size: 260px; overflow: auto; border: 1px solid var(--mx-color-stroke-divider)`),t.attr.add({tabindex:`0`}),t.class.add(`ab-scroll`);let n=i(d,{class:`ab-scrolling`,title:`Orders`,navigation:`menu`,scrollBehavior:()=>e.behavior,runover:{},childs:[]});t.controls.add(n);let r=i({initializeComponent:e=>{e.bindings.list(()=>b??[],e=>i(`p`,{indexkey:()=>e,initializeComponent:t=>{t.style(`margin: 0; padding: 12px 16px`);let n=i(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(e!=null)return typeof e==`function`?e():()=>e})},__childExpr:()=>e});t.controls.add(n)}}))}});t.controls.add(r)}},1)]})}function S(){return i(d,{class:`ab-content`,position:`static`,title:`Customers`,style:`inline-size: 100%`,runover:{},childs:[i(m,{label:`Search`,labelMode:`hidden`,placeholder:`Search customers`,runover:{},childs:[]})]})}var C=u(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
import { AppBar, Stack } from '@motifx-community/ui';\r
\r
const icon = (name: string) => () => <span class="mx-glyph" data-icon={name} />;\r
\r
/** A title, a menu button and commands. Commands that do not fit move into the "more" menu. */\r
export default function Basic() {\r
    const s = reactive({ told: 'nothing yet' });\r
    const actions = [\r
        { icon: icon('search'), hint: 'Search', click: () => (s.told = 'search') },\r
        { icon: icon('download'), hint: 'Download', click: () => (s.told = 'download') },\r
        { icon: icon('trash'), hint: 'Delete', click: () => (s.told = 'delete') }\r
    ];\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <AppBar class="ab-basic" position="static" title="Orders" subtitle="This week" navigation="menu" actions={actions} onNavigationClick={() => (s.told = 'the menu')} />\r
            <output class="ab-told">{() => \`Pressed: \${s.told}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Looks.tsx":`import { AppBar, Stack } from '@motifx-community/ui';\r
\r
const icon = (name: string) => () => <span class="mx-glyph" data-icon={name} />;\r
\r
/** A centered title, the accent tone, and a prominent title on a row of its own. */\r
export default function Looks() {\r
    const actions = [{ icon: icon('search'), hint: 'Search' }];\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <AppBar class="ab-center" position="static" title="Invoice" navigation="back" titleAlign="center" actions={actions} />\r
            <AppBar class="ab-accent" position="static" title="Inbox" tone="accent" navigation="menu" actions={actions} />\r
            <AppBar class="ab-prominent" position="static" title="Reports" prominent navigation="back" actions={actions} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { Component } from '@motifx/core';\r
import { AppBar, Button, Stack } from '@motifx-community/ui';\r
\r
/** A bar created programmatically. Each prop is also a property that can be set later. */\r
export default class Programmatic extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        const bar = new AppBar({ title: 'Draft', position: 'static', navigation: 'back' });\r
        const rename = new Button({ text: 'Rename', variant: 'outline', onclick: () => (bar.title = 'Final') });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(bar, rename);\r
        this.controls.add(stack);\r
    }\r
}\r
`,"./examples/Scrolling.tsx":`import { reactive } from '@motifx/core';\r
import { AppBar, ButtonGroup, Stack } from '@motifx-community/ui';\r
\r
const ROWS = Array.from({ length: 30 }, (_, i) => \`Order \${i + 1}\`);\r
\r
/** The bar sticks to the top of the box that scrolls. \`lift\` raises it over the content, \`hide\` moves it away. */\r
export default function Scrolling() {\r
    const s = reactive({ behavior: 'lift' as 'none' | 'lift' | 'hide' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <ButtonGroup\r
                label="Scroll behavior"\r
                x-model={() => s.behavior}\r
                items={[\r
                    { value: 'none', text: 'None' },\r
                    { value: 'lift', text: 'Lift' },\r
                    { value: 'hide', text: 'Hide' }\r
                ]}\r
            />\r
            <div class="ab-scroll" tabindex="0" style="block-size: 260px; overflow: auto; border: 1px solid var(--mx-color-stroke-divider)">\r
                <AppBar class="ab-scrolling" title="Orders" navigation="menu" scrollBehavior={() => s.behavior} />\r
                {ROWS.map(row => (\r
                    <p key={row} style="margin: 0; padding: 12px 16px">\r
                        {row}\r
                    </p>\r
                ))}\r
            </div>\r
        </Stack>\r
    );\r
}\r
`,"./examples/WithContent.tsx":`import { AppBar, TextBox } from '@motifx-community/ui';\r
\r
/** A control between the title and the commands, written as a JSX child. */\r
export default function WithContent() {\r
    return (\r
        <AppBar class="ab-content" position="static" title="Customers" style="inline-size: 100%">\r
            <TextBox label="Search" labelMode="hidden" placeholder="Search customers" />\r
        </AppBar>\r
    );\r
}\r
`})),w=[[`title, subtitle`,"`Bind<string>`","`''`",`The title, and a smaller line under it.`],[`titleAlign`,"`Bind<'start' | 'center'>`","`'start'`",`A centered title stays in the middle of the bar whatever lies beside it.`],[`headingLevel`,"`Bind<number | null>`","`null`",`Makes the title a heading of this level.`],[`logo`,"`Bind<IconSource | null>`","`null`",`An image address or a component before the title.`],[`navigation`,"`Bind<'none' | 'menu' | 'back'>`","`'none'`",`The button at the start of the bar.`],[`navigationGlyph`,"`Bind<string>`","`'menu'`, `'arrow-start'`",`The glyph of that button. The back arrow is mirrored in a right-to-left page.`],[`navigationLabel`,"`Bind<string>`",`A kit string`,`The accessible name of that button.`],[`actions`,"`Bind<readonly ToolbarItem[]>`","`[]`","The commands at the end of the bar, the same items as `Toolbar.items`."],[`actionsLabel`,"`Bind<string>`",`The kit string “Actions”`,`The accessible name of the commands.`],[`overflow`,"`Bind<ToolbarOverflow>`","`'menu'`",`How commands that do not fit are handled.`],[`content`,"`Bind<ComponentBase | null>`","`null`",`A control between the title and the commands, the same as JSX children.`],[`tone`,"`Bind<'surface' | 'accent'>`","`'surface'`",`The color of the bar.`],[`prominent`,"`Bind<boolean>`","`false`",`Puts a larger title on a row of its own under the buttons.`],[`position`,"`Bind<'static' | 'sticky' | 'fixed'>`","`'sticky'`",`How the bar stays on the page.`],[`scrollBehavior`,"`Bind<'none' | 'lift' | 'hide'>`","`'none'`","`lift` raises the bar over the content that scrolls under it. `hide` also moves it away while scrolling down, and brings it back while scrolling up."],[`scrollTarget`,"`Bind<ComponentBase | null>`",`The nearest ancestor that scrolls`,"What `scrollBehavior` watches. Without a scrolling ancestor, it is the page."]],T=[[`onNavigationClick`,"`{ navigation, originalEvent, source }`",`Occurs when the button at the start of the bar is pressed.`]],E=[[`Landmark`,"The bar is a `<header>`, which is a banner landmark when it is not inside a sectioning element."],[`Heading`,"Use `headingLevel` when the title is the heading of the page."],[`Commands`,"The commands are a `Toolbar` with an accessible name: one Tab stop, with the arrow keys, Home and End inside it."],[`Focus`,"A bar moved away by `hide` comes back when focus enters it."]],D=[[`.mx-app-bar`,"The bar. `data-tone`, `data-position`, `data-title-align`, `data-prominent`, `data-lifted` and `data-hidden` describe its state."],[`.mx-app-bar__row, .mx-app-bar__start, .mx-app-bar__navigation, .mx-app-bar__logo`,`The row, the start of the bar, the navigation button and the logo.`],[`.mx-app-bar__titles, .mx-app-bar__title, .mx-app-bar__subtitle`,`The titles.`],[`.mx-app-bar__content, .mx-app-bar__actions`,`The control and the commands.`]],O=[[`app-bar.bar, .row, .start, .logo, .titles, .title, .subtitle, .content`,"Units: the bar (`lifted`, `accent`), the row (`prominent`), the title (`prominent`, `accent`) and the subtitle (`accent`)."],[`app-bar.title-least`,`The room the titles keep before commands move into the menu.`],[`app-bar.toolbar, .button`,`Places: the commands, and a button of an accent bar.`]];function k(){return t({initializeComponent:e=>{{let t=i(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=i(c,{text:"The top bar of an application, with a navigation button, a logo, a title, a control and commands. The commands are a `Toolbar`, so those that do not fit move into a menu.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=i(a,{anchor:`import`,title:`Import`,runover:{},childs:[i(s,{code:`
import { AppBar } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let r=i(a,{anchor:`basic`,title:`Title and commands`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:"`navigation` adds a button at the start of the bar, and `onNavigationClick` reports it. `actions` takes the same items as `Toolbar.items`. Make the window narrower to see commands move into the menu.",runover:{},childs:[]});e.controls.add(t)}},1),i(o,{stack:!0,files:C(`Basic.tsx`),runover:{},childs:[i(g,{runover:{},childs:[]})]})]});e.controls.add(r);let u=i(a,{anchor:`looks`,title:`Title and tone`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:"`titleAlign` centers the title, `tone` gives the bar the accent color, and `prominent` puts a larger title on a row of its own.",runover:{},childs:[]});e.controls.add(t)}},1),i(o,{stack:!0,files:C(`Looks.tsx`),runover:{},childs:[i(v,{runover:{},childs:[]})]})]});e.controls.add(u);let d=i(a,{anchor:`content`,title:`A control in the bar`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:`JSX children lie between the title and the commands. This is the place for a search box.`,runover:{},childs:[]});e.controls.add(t)}},1),i(o,{stack:!0,files:C(`WithContent.tsx`),runover:{},childs:[i(S,{runover:{},childs:[]})]})]});e.controls.add(d);let f=i(a,{anchor:`scrolling`,title:`Scrolling`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:"By default, the bar sticks to the top of what scrolls. `scrollBehavior` raises it over the content or moves it away while scrolling down. Scroll the box to compare them.",runover:{},childs:[]});e.controls.add(t)}},1),i(o,{stack:!0,files:C(`Scrolling.tsx`),runover:{},childs:[i(x,{runover:{},childs:[]})]})]});e.controls.add(f);let p=i(a,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:"`new AppBar(props)` creates the bar without JSX. Each prop is also a property.",runover:{},childs:[]});e.controls.add(t)}},1),i(o,{stack:!0,files:C(`Programmatic.tsx`),runover:{},childs:[i(y,{runover:{},childs:[]})]})]});e.controls.add(p);let m=i(a,{anchor:`api`,title:`API reference`,runover:{},childs:[i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Events`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Event`,`Type`,`Description`],rows:T,runover:{},childs:[]}),i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Accessibility`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]}),i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Styling hooks`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Design tokens`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});e.controls.add(m)}}})}export{k as default};