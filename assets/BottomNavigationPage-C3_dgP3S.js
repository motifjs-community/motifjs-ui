import{cr as e,dr as t,er as n,lr as r,n as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./BottomNavigation-XUAFhKXf.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./Switch-D8T4-Lyk.js";import{t as m}from"./ButtonGroup-3KIScfif.js";import{t as h}from"./AppBar-BzB3Zmgj.js";function g(){let n=t({page:`home`,unread:3});return e(f,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(d,{class:`bn-basic`,position:`static`,items:[{value:`home`,text:`Home`,glyph:`star`,activeGlyph:`star-filled`},{value:`inbox`,text:`Inbox`,glyph:`file`,badge:()=>n.unread},{value:`calendar`,text:`Calendar`,glyph:`calendar`},{value:`profile`,text:`Profile`,glyph:`person`,dot:!0}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`bn-told`),e.bindings.method(()=>`Page: ${n.page}`)}},1)]})}function _(){let n=t({page:`edit`,dirty:!0,told:``});return e(f,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(p,{label:`Unsaved changes`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.dirty,e=>{let t=n;t!=null&&typeof t.dirty!=`function`&&(t.dirty=e)})}},childs:[]}),e(d,{class:`bn-guarded`,label:`Document`,position:`static`,onSelecting:e=>{e.cancel=n.dirty,n.told=n.dirty?`Save your changes first.`:``},items:[{value:`edit`,text:`Edit`,glyph:`pencil`},{value:`files`,text:`Files`,glyph:`file`},{value:`share`,text:`Share`,glyph:`upload`}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`bn-guard-told`),e.bindings.method(()=>n.told)}},1)]})}var v=[{value:`home`,text:`Home`,glyph:`star`},{value:`search`,text:`Search`,glyph:`search`},{value:`alarms`,text:`Alarms`,glyph:`clock`},{value:`locked`,text:`Locked`,glyph:`lock`,enabled:!1}];function y(){let n=t({mode:`active`,page:`home`});return e(f,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(m,{label:`Label mode`,items:[{value:`always`,text:`Always`},{value:`active`,text:`Active`},{value:`never`,text:`Never`}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.mode,e=>{let t=n;t!=null&&typeof t.mode!=`function`&&(t.mode=e)})}},childs:[]}),e(d,{class:`bn-labels`,label:`Sections`,position:`static`,labelMode:()=>n.mode,items:v,runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]})]})}var b=class extends n{constructor(){super(`div`);let e=new d({label:`Search pages`,position:`static`,value:`home`,items:[{value:`home`,text:`Home`,glyph:`star`},{value:`search`,text:`Search`,glyph:`search`}]}),t=new i({text:`Go to Search`,variant:`outline`,onclick:()=>e.value=`search`}),n=new f({gap:`md`});n.controls.add(e,t),this.controls.add(n)}};b.elementTag=`div`;var x=Array.from({length:30},(e,t)=>`Message ${t+1}`);function S(){let n=t({page:`mail`});return e(`div`,{initializeComponent:t=>{t.style(`position: relative; inline-size: min(100%, 390px); block-size: 420px; overflow: auto; border: 1px solid var(--mx-color-stroke-divider)`),t.attr.add({tabindex:`0`}),t.class.add(`bn-screen`);let r=e(h,{title:`Messages`,navigation:`menu`,runover:{},childs:[]});t.controls.add(r);let i=e({initializeComponent:t=>{t.bindings.list(()=>x??[],t=>e(`p`,{indexkey:()=>t,initializeComponent:n=>{n.style(`margin: 0; padding: 12px 16px`);let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(r)}}))}});t.controls.add(i);let a=e(d,{class:`bn-scroll`,label:`Screens`,position:`sticky`,hideOnScroll:!0,items:[{value:`mail`,text:`Messages`,glyph:`file`},{value:`calendar`,text:`Calendar`,glyph:`calendar`},{value:`profile`,text:`Profile`,glyph:`person`}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.page,e=>{let t=n;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[]});t.controls.add(a)}},1)}var C=u(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
import { BottomNavigation, Stack } from '@motifx-community/ui';\r
\r
/** Three destinations bound to a value, with a count on one of them. */\r
export default function Basic() {\r
    const s = reactive({ page: 'home', unread: 3 });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%; max-inline-size: 420px">\r
            <BottomNavigation\r
                class="bn-basic"\r
                position="static"\r
                x-model={() => s.page}\r
                items={[\r
                    { value: 'home', text: 'Home', glyph: 'star', activeGlyph: 'star-filled' },\r
                    { value: 'inbox', text: 'Inbox', glyph: 'file', badge: () => s.unread },\r
                    { value: 'calendar', text: 'Calendar', glyph: 'calendar' },\r
                    { value: 'profile', text: 'Profile', glyph: 'person', dot: true }\r
                ]}\r
            />\r
            <output class="bn-told">{() => \`Page: \${s.page}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Guarded.tsx":`import { reactive } from '@motifx/core';\r
import { BottomNavigation, Stack, Switch } from '@motifx-community/ui';\r
\r
/** \`onSelecting\` keeps the page while there are unsaved changes. */\r
export default function Guarded() {\r
    const s = reactive({ page: 'edit', dirty: true, told: '' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%; max-inline-size: 420px">\r
            <Switch label="Unsaved changes" x-model={() => s.dirty} />\r
            <BottomNavigation\r
                class="bn-guarded"\r
                label="Document"\r
                position="static"\r
                x-model={() => s.page}\r
                onSelecting={e => {\r
                    e.cancel = s.dirty;\r
                    s.told = s.dirty ? 'Save your changes first.' : '';\r
                }}\r
                items={[\r
                    { value: 'edit', text: 'Edit', glyph: 'pencil' },\r
                    { value: 'files', text: 'Files', glyph: 'file' },\r
                    { value: 'share', text: 'Share', glyph: 'upload' }\r
                ]}\r
            />\r
            <output class="bn-guard-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Labels.tsx":`import { reactive } from '@motifx/core';\r
import { BottomNavigation, ButtonGroup, Stack } from '@motifx-community/ui';\r
\r
const ITEMS = [\r
    { value: 'home', text: 'Home', glyph: 'star' },\r
    { value: 'search', text: 'Search', glyph: 'search' },\r
    { value: 'alarms', text: 'Alarms', glyph: 'clock' },\r
    { value: 'locked', text: 'Locked', glyph: 'lock', enabled: false }\r
];\r
\r
/** \`labelMode\`: a label out of view stays as the accessible name of the item. */\r
export default function Labels() {\r
    const s = reactive({ mode: 'active' as 'always' | 'active' | 'never', page: 'home' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%; max-inline-size: 420px">\r
            <ButtonGroup\r
                label="Label mode"\r
                x-model={() => s.mode}\r
                items={[\r
                    { value: 'always', text: 'Always' },\r
                    { value: 'active', text: 'Active' },\r
                    { value: 'never', text: 'Never' }\r
                ]}\r
            />\r
            <BottomNavigation class="bn-labels" label="Sections" position="static" labelMode={() => s.mode} x-model={() => s.page} items={ITEMS} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { Component } from '@motifx/core';\r
import { BottomNavigation, Button, Stack } from '@motifx-community/ui';\r
\r
/** A bar created programmatically. Each prop is also a property that can be set later. */\r
export default class Programmatic extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        const bar = new BottomNavigation({\r
            label: 'Search pages',\r
            position: 'static',\r
            value: 'home',\r
            items: [\r
                { value: 'home', text: 'Home', glyph: 'star' },\r
                { value: 'search', text: 'Search', glyph: 'search' }\r
            ]\r
        });\r
        const go = new Button({ text: 'Go to Search', variant: 'outline', onclick: () => (bar.value = 'search') });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(bar, go);\r
        this.controls.add(stack);\r
    }\r
}\r
`,"./examples/Screen.tsx":`import { reactive } from '@motifx/core';\r
import { AppBar, BottomNavigation } from '@motifx-community/ui';\r
\r
const ROWS = Array.from({ length: 30 }, (_, i) => \`Message \${i + 1}\`);\r
\r
/** A phone screen: the two bars around a box that scrolls. Scrolling down moves the bottom bar away. */\r
export default function Screen() {\r
    const s = reactive({ page: 'mail' });\r
    return (\r
        <div class="bn-screen" tabindex="0" style="position: relative; inline-size: min(100%, 390px); block-size: 420px; overflow: auto; border: 1px solid var(--mx-color-stroke-divider)">\r
            <AppBar title="Messages" navigation="menu" />\r
            {ROWS.map(row => (\r
                <p key={row} style="margin: 0; padding: 12px 16px">\r
                    {row}\r
                </p>\r
            ))}\r
            <BottomNavigation\r
                class="bn-scroll"\r
                label="Screens"\r
                position="sticky"\r
                hideOnScroll\r
                x-model={() => s.page}\r
                items={[\r
                    { value: 'mail', text: 'Messages', glyph: 'file' },\r
                    { value: 'calendar', text: 'Calendar', glyph: 'calendar' },\r
                    { value: 'profile', text: 'Profile', glyph: 'person' }\r
                ]}\r
            />\r
        </div>\r
    );\r
}\r
`})),w=[[`items`,"`Bind<readonly BottomNavigationItem[]>`","`[]`","The destinations. The bar is designed for three to five; use a `Drawer` for more."],[`value`,"`Bind<string | number | null>`","`null`","The `value` of the selected item. `x-model` provides two-way binding."],[`label`,"`Bind<string>`",`The kit string “Navigation”`,`The accessible name of the bar.`],[`labelMode`,"`Bind<'always' | 'active' | 'never'>`","`'always'`",`When items show their labels. A label out of view stays as the accessible name of the item.`],[`position`,"`Bind<'fixed' | 'sticky' | 'static'>`","`'fixed'`",`How the bar stays on the page.`],[`hideOnScroll`,"`Bind<boolean>`","`false`",`Moves the bar away while scrolling down, and brings it back while scrolling up.`],[`scrollTarget`,"`Bind<ComponentBase | null>`",`The nearest ancestor that scrolls`,"What `hideOnScroll` watches. Without a scrolling ancestor, it is the page."]],T=[[`value`,"`string | number`",`Its position`,"What `value` is when this item is selected."],[`text`,"`Bind<string>`",`—`,`The label, which is also the accessible name.`],[`glyph, activeGlyph`,"`Bind<string>`","`''`",`The glyph, and the glyph while selected.`],[`icon, activeIcon`,"`Bind<IconSource | null>`","`null`",`An image address or a component, used instead of a glyph.`],[`href, rel, target`,"`Bind<string>`","`''`","Make the item a link. Use `rel: 'router'` for routed pages."],[`badge`,"`Bind<number | null>`","`null`",`A count in a badge on the icon.`],[`dot`,"`Bind<boolean>`","`false`",`A dot on the icon instead of a count.`],[`enabled, visible`,"`Bind<boolean>`","`true`",`A disabled item is dimmed and cannot be selected. A hidden item is removed.`],[`click`,"`(e) => void`",`—`,`Occurs when the item is pressed.`],[`data`,"`unknown`",`—`,`A custom application value for the item.`]],E=[[`selectedItem`,"`BottomNavigationItem | null`",`The selected item.`],[`focus()`,"`boolean`",`Moves focus to the item Tab reaches.`]],D=[[`onSelecting`,"`{ value, previous, item, previousItem, originalEvent, source, cancel }`","Occurs before the selection changes. Setting `cancel` keeps the current item, and a link is not followed."],[`onSelectionChanged`,"`{ value, previous, item, previousItem, originalEvent, source }`",`Occurs after the selection changes.`],[`onItemClick`,"`{ item, value, originalEvent, source }`","Occurs when an item is pressed, after its own `click`."]],O=[[`Tab`,`Moves focus into the bar, to the selected item, and out of it.`],[`Left, Right`,`Moves between the items, wrapping around at the ends. The direction follows the page.`],[`Home, End`,`Moves to the first or the last item.`],[`Enter, Space`,`Selects the focused item.`]],k=[[`Landmark`,"The bar is a `<nav>` with an accessible name."],[`Selected item`,'`aria-current="page"` marks it for screen readers.'],[`Disabled item`,'`aria-disabled="true"`; the arrow keys pass over it.'],[`Focus`,"A bar moved away by `hideOnScroll` comes back when focus enters it."]],A=[[`.mx-bottom-navigation`,"The bar. `data-label-mode`, `data-position` and `data-hidden` describe its state."],[`.mx-bottom-navigation__list, .mx-bottom-navigation__item`,"The row and an item. `data-selected` and `aria-disabled` describe an item."],[`.mx-bottom-navigation__indicator, .mx-bottom-navigation__icon-host, .mx-bottom-navigation__glyph, .mx-bottom-navigation__icon, .mx-bottom-navigation__label, .mx-bottom-navigation__badge`,`The mark of the selected item, the box of the icon, its glyph or icon, the label and the badge.`]],j=[[`bottom-navigation.bar, .list, .item, .indicator, .icon-host, .label`,"Units: the bar, the row, an item (`hover`, `pressed`, `focus`, `selected`, `disabled`), the mark (`selected`), the box of the icon and the label (`selected`)."]];function M(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`The destinations of an application at the bottom of the screen, each an icon with a label. The bar is one Tab stop, marks the selected item for screen readers and keeps clear of the home indicator of a phone.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { BottomNavigation } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`basic`,title:`Destinations`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`items` defines the destinations, and `x-model` binds the selected one. `badge` shows a count on the icon, `dot` shows a dot, and `activeGlyph` changes the glyph while the item is selected.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:C(`Basic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`labels`,title:`Labels`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`labelMode` shows the labels always, only on the selected item, or never. A label out of view stays as the accessible name of the item.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:C(`Labels.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`selecting`,title:`Refusing a change`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`onSelecting` occurs before the selection changes, and setting `cancel` keeps the current item.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:C(`Guarded.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`screen`,title:`In a screen`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"By default, the bar is fixed to the bottom of the viewport. In a box that scrolls, use `position='sticky'`. `hideOnScroll` moves it away while scrolling down.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:C(`Screen.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`new BottomNavigation(props)` creates the bar without JSX. Each prop is also a property.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:C(`Programmatic.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Item fields`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Member`,`Type`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`Type`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Keyboard`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Key`,`Description`],rows:O,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Accessibility`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Topic`,`Details`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Styling hooks`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Hook`,`Description`],rows:A,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Design tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:j,runover:{},childs:[]})]});t.controls.add(m)}}})}export{M as default};