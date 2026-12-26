import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./ScrollView-BgMXacH7.js";import{t as d}from"./Stack-DFIlUcWi.js";import{t as f}from"./Panel-BH7qE2E4.js";var p=Array.from({length:40},(e,t)=>`Line ${t+1} of a long text that needs a box of its own to scroll in.`),m=[`onScroll`,`onHover`,`always`,`never`];function h(){let e=n({bars:`onScroll`,top:0}),i,a=[];return r(d,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[r(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r({initializeComponent:n=>{n.bindings.list(()=>m??[],n=>r(t,{indexkey:()=>n,text:n,size:`sm`,variant:()=>e.bars===n?`solid`:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.bars=n)}},childs:[]}))}}),r(t,{text:`Line 20`,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.scrollToElement(a[19],!0))}},childs:[]}),r(t,{text:`Top`,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.scrollTo(0,!0))}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`sv-top`),t.bindings.method(()=>`scrollTop: ${Math.round(e.top)}`)}},1)]}),r(u,{ref:e=>i=e,label:`Long text`,class:`sv-text`,showScrollbar:()=>e.bars,style:`block-size: 12rem`,onScrolled:t=>e.top=t.top,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>p??[],(e,t)=>r(`p`,{indexkey:()=>e,ref:e=>a[t]=e,initializeComponent:t=>{let n=r(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(e!=null)return typeof e==`function`?e():()=>e})},__childExpr:()=>e});t.controls.add(n)}}))}})]})]})}var g=60,_=15,v=e=>new Promise(t=>setTimeout(()=>t(Array.from({length:Math.min(_,g-e)},(t,n)=>`Order #${1e3+e+n}`)),800));function y(){let e=n({rows:[]}),t=()=>v(e.rows.length).then(t=>(e.rows=[...e.rows,...t],e.rows.length>=g));return r(d,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[r(`output`,{initializeComponent:t=>{t.class.add(`sv-more-told`),t.bindings.ternary(()=>e.rows.length>=g,e=>{e.navigate(r(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>()=>`All ${g} orders are in.`)}},1))},t=>{t.navigate(r(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(`${e.rows.length} of ${g} orders`!==null&&`${e.rows.length} of ${g} orders`!==void 0)return typeof`${e.rows.length} of ${g} orders`==`function`?`${e.rows.length} of ${g} orders`():()=>`${e.rows.length} of ${g} orders`})}},1))})}},1),r(u,{label:`Orders`,class:`sv-orders`,loadOnReachBottom:!0,reachBottomOffset:80,onReachBottom:e=>t().then(t=>e.release(t)),style:`block-size: 14rem`,runover:{},childs:[r({initializeComponent:t=>{t.bindings.list(()=>e&&e.rows!==null&&e.rows!==void 0?e.rows:[],e=>r(f,{indexkey:()=>e,variant:`outline`,padding:`sm`,runover:{},childs:[r(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(e!=null)return typeof e==`function`?e():()=>e})},__childExpr:()=>e})]}))}})]})]})}function b(){let e=n({notes:[`Welcome aboard`,`Your plan was renewed`,`A new comment on "Roadmap"`],count:0}),t=()=>new Promise(t=>setTimeout(()=>{e.count++,e.notes=[`Fresh note ${e.count}`,...e.notes],t()},1200));return r(d,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[r(`span`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Drag the list down from its top (a finger, or the mouse) and let go.`)}},1);e.controls.add(t)}},1),r(u,{label:`Notes`,class:`sv-notes`,pullToRefresh:!0,onPullDown:e=>e.promise=t(),style:`block-size: 12rem`,runover:{},childs:[r({initializeComponent:t=>{t.bindings.list(()=>e&&e.notes!==null&&e.notes!==void 0?e.notes:[],e=>r(f,{indexkey:()=>e,variant:`outline`,padding:`sm`,runover:{},childs:[r(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(e!=null)return typeof e==`function`?e():()=>e})},__childExpr:()=>e})]}))}})]})]})}var x=l(Object.assign({"./examples/Bars.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { Button, ScrollView, Stack, type ScrollViewBars } from '@motifx-community/ui';\r
\r
const LINES = Array.from({ length: 40 }, (_, i) => \`Line \${i + 1} of a long text that needs a box of its own to scroll in.\`);\r
const MODES: ScrollViewBars[] = ['onScroll', 'onHover', 'always', 'never'];\r
\r
/** A scrolling box with configurable scrollbars, moved programmatically to a line and back to the top. */\r
export default function Bars() {\r
    const s = reactive({ bars: 'onScroll' as ScrollViewBars, top: 0 });\r
    let view!: ScrollView;\r
    const lines: Component<HTMLParagraphElement>[] = [];\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" wrap align="center">\r
                {MODES.map(mode => (\r
                    <Button key={mode} text={mode} size="sm" variant={() => (s.bars === mode ? 'solid' : 'outline')} onclick={() => (s.bars = mode)} />\r
                ))}\r
                <Button text="Line 20" variant="outline" size="sm" onclick={() => view.scrollToElement(lines[19], true)} />\r
                <Button text="Top" variant="outline" size="sm" onclick={() => view.scrollTo(0, true)} />\r
                <output class="sv-top">{() => \`scrollTop: \${Math.round(s.top)}\`}</output>\r
            </Stack>\r
            <ScrollView ref={(v: ScrollView) => (view = v)} label="Long text" class="sv-text" showScrollbar={() => s.bars} style="block-size: 12rem" onScrolled={e => (s.top = e.top)}>\r
                {LINES.map((line, i) => (\r
                    <p key={line} ref={(c: Component<HTMLParagraphElement>) => (lines[i] = c)}>{line}</p>\r
                ))}\r
            </ScrollView>\r
        </Stack>\r
    );\r
}\r
`,"./examples/More.tsx":`import { reactive } from '@motifx/core';\r
import { Panel, ScrollView, Stack } from '@motifx-community/ui';\r
\r
const TOTAL = 60;\r
const PAGE = 15;\r
\r
// A page of rows, as a server would send them.\r
const fetchRows = (from: number) =>\r
    new Promise<string[]>(resolve => setTimeout(() => resolve(Array.from({ length: Math.min(PAGE, TOTAL - from) }, (_, i) => \`Order #\${1000 + from + i}\`)), 800));\r
\r
/** Near the end, the view requests more data. The indicator stays until the rows arrive, and \`release(true)\` ends it when there is no more. */\r
export default function More() {\r
    const s = reactive({ rows: [] as string[] });\r
    const more = () =>\r
        fetchRows(s.rows.length).then(rows => {\r
            s.rows = [...s.rows, ...rows];\r
            return s.rows.length >= TOTAL;\r
        });\r
    return (\r
        <Stack gap="sm" style="inline-size: 100%">\r
            <output class="sv-more-told">{() => (s.rows.length >= TOTAL ? \`All \${TOTAL} orders are in.\` : \`\${s.rows.length} of \${TOTAL} orders\`)}</output>\r
            <ScrollView label="Orders" class="sv-orders" loadOnReachBottom reachBottomOffset={80} onReachBottom={e => more().then(done => e.release(done))} style="block-size: 14rem">\r
                {s.rows.map(row => (\r
                    <Panel key={row} variant="outline" padding="sm">\r
                        {row}\r
                    </Panel>\r
                ))}\r
            </ScrollView>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Pull.tsx":`import { reactive } from '@motifx/core';\r
import { Panel, ScrollView, Stack } from '@motifx-community/ui';\r
\r
/** Pulled down from the top, the list requests new items and shows the panel until the promise settles. */\r
export default function Pull() {\r
    const s = reactive({ notes: ['Welcome aboard', 'Your plan was renewed', 'A new comment on "Roadmap"'], count: 0 });\r
    const reload = () =>\r
        new Promise<void>(resolve =>\r
            setTimeout(() => {\r
                s.count++;\r
                s.notes = [\`Fresh note \${s.count}\`, ...s.notes];\r
                resolve();\r
            }, 1200)\r
        );\r
    return (\r
        <Stack gap="sm" style="inline-size: 100%">\r
            <span>Drag the list down from its top (a finger, or the mouse) and let go.</span>\r
            <ScrollView label="Notes" class="sv-notes" pullToRefresh onPullDown={e => (e.promise = reload())} style="block-size: 12rem">\r
                {s.notes.map(note => (\r
                    <Panel key={note} variant="outline" padding="sm">\r
                        {note}\r
                    </Panel>\r
                ))}\r
            </ScrollView>\r
        </Stack>\r
    );\r
}\r
`})),S=[[`direction`,"`Bind<ScrollViewDirection>`","`'vertical'`","`vertical`, `horizontal` or `both`: the scroll direction."],[`showScrollbar`,"`Bind<ScrollViewBars>`","`'onScroll'`","When scrollbars appear: `onScroll` while scrolling, `onHover` while the pointer is over the view, `always` or `never`."],[`pullToRefresh`,"`Bind<boolean>`","`false`","Pulling the content down from the top raises `onPullDown`."],[`loadOnReachBottom`,"`Bind<boolean>`","`false`","Scrolling near the end raises `onReachBottom`, as does content that does not reach the end."],[`reachBottomOffset`,"`Bind<number>`","`100`","The distance from the end, in pixels, at which `onReachBottom` is raised."],[`pullDownText, releaseText, refreshingText`,"`Bind<string>`",`The kit strings`,`The pull panel text: while pulling, once far enough, and while refreshing.`],[`reachBottomText`,"`Bind<string>`",`The kit string “Loading…”`,`The text below the content while more data loads.`],[`label`,"`Bind<string>`","`''`",`The accessible name of the scrolling region.`]],C=[[`onPullDown`,`event`,"Occurs when the content is pulled down and released. Load the new data and call `release()`, or set `promise` and the panel closes when it settles."],[`onReachBottom`,`event`,"Occurs when the content is scrolled near its end. Load more data and call `release()`. `release(true)` signals that there is no more data, and the view stops requesting. A `promise` also releases it."],[`onScrolled`,`event`,"Occurs when the position changes: `top`, `left`."],[`scrollTo(where, smooth?)`,"`void`","Scrolls to a top position, or to `{ top, left }`. `smooth` animates the scroll."],[`scrollBy({ top, left }, smooth?)`,"`void`",`Scrolls by a distance.`],[`scrollToElement(target, smooth?)`,"`void`",`Scrolls a component of the content into view.`],[`refresh(), release()`,"`void`",`Starts a refresh as a pull would, or ends it.`],[`loadMore(), update()`,"`boolean` / `void`",`Requests more data now, or checks the position again after the content changes.`],[`scrollTop, scrollLeft`,`read-only`,`The current scroll position.`],[`isRefreshing, isLoading`,`read-only`,`Indicates that a refresh or a load is in progress.`],[`content`,`read-only`,`The element that holds the children, between the two panels.`]],w=[[`Scrolling`,"The box scrolls with the mouse wheel, the keyboard when focused, touch, and code. `direction` locks the other axis, and the page behind does not continue scrolling when the content ends."],[`Scrollbars`,"These are the design system scrollbars. With `onScroll`, the thumb appears while the content moves and hides shortly after. With `onHover`, it appears while the pointer is over the view or focus is inside it. `always` keeps it visible, and `never` hides it while the content still scrolls."],[`Pull to refresh`,"From the top, with a finger or the pointer, the content moves down with increasing resistance, and the panel above it prompts the user to pull and then release. Releasing far enough starts a refresh, and the spinner runs until `release()` or the promise. A short pull returns to its position."],[`Load more`,"Within `reachBottomOffset` of the end, `onReachBottom` is raised once, and the panel below the content is shown meanwhile. After release, the next approach raises it again, until `release(true)`. Content that does not fill the box requests more immediately, and again as it grows."],[`Texts`,`The kit strings in the kit language, unless the text props override them.`]],T=[[`Region`,"A focusable box named by `label`. The arrow keys, Page Up, Page Down, Home and End scroll it, using the browser's default behavior."],[`Panels`,`Live regions announce “Refreshing…” and “Loading…” when they appear.`],[`Spinners`,`Decorative. The text describes what is happening.`],[`Motion`,`A finger that pulls does not scroll the page, and a finger that scrolls does not pull.`]],E=[[`.mx-scroll-view`,"The box. `data-direction`, `data-bars`, `data-scrolling` while the content moves, `data-pull` when pull-to-refresh is on, `data-pulling` during a pull, `data-pull-state` (`pull`, `release`, `refreshing`) and `data-loading`."],[`.mx-scroll-view__content`,`The element that holds the children, which moves down during a pull.`],[`.mx-scroll-view__pull, .mx-scroll-view__pull-text, .mx-scroll-view__pull-spinner`,`The panel above the content, its text and the kit spinner.`],[`.mx-scroll-view__bottom, .mx-scroll-view__bottom-text, .mx-scroll-view__bottom-spinner`,`The panel below the content while more data loads.`]],D=[[`scroll-view.box`,"Unit: the box (`focus`)."],[`scroll-view.pull, .pull-text, .bottom, .bottom-text`,"Units: the two panels (the pull panel has `release` and `refreshing`) and their text."],[`scroll-view.panel-height, .panel-gap`,`The height of the panels, and the space between a panel's spinner and its text.`]];function O(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`A scrollable container with configurable scrollbars, pull-to-refresh, and load-on-scroll near the end of the content. You can scroll it programmatically to a position or an element.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { ScrollView } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Scrollable content`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"JSX children are the content. `showScrollbar` sets when scrollbars appear. `scrollTo` and `scrollToElement` scroll programmatically, and `onScrolled` reports the position.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:x(`Bars.tsx`),runover:{},childs:[r(h,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`pull`,title:`Pull to refresh`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"With `pullToRefresh`, pulling the content down from the top raises `onPullDown`. Set `promise`, or call `release()`, and the panel closes when the work is finished.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:x(`Pull.tsx`),runover:{},childs:[r(b,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`more`,title:`Load more`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"With `loadOnReachBottom`, scrolling within `reachBottomOffset` of the end raises `onReachBottom` once. `release()` allows the next request, and `release(true)` signals that there is no more data. Content that does not fill the view requests more immediately.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:x(`More.tsx`),runover:{},childs:[r(y,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`behaviour`,title:`Behavior`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:w,runover:{},childs:[]})]});e.controls.add(f);let p=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:T,runover:{},childs:[]})]});e.controls.add(p);let m=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:E,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:D,runover:{},childs:[]})]});e.controls.add(m);let g=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Events, properties and methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]})]});e.controls.add(g)}}})}export{O as default};