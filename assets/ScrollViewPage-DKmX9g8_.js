import{er as e,n as t,rr as n,tr as r}from"./next-id-CYBuPU0a.js";import{t as i}from"./ScrollView-M7KcEBoR.js";import{t as a}from"./Panel-Ds4lEJ-R.js";import{t as o}from"./Stack-B4tMrwbN.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-DzjEcYzO.js";import{t as f}from"./sources-BXVvOiIY.js";var p=`import { reactive, type Component } from '@motifx/core';\r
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
`,m=`import { reactive } from '@motifx/core';\r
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
`,h=`import { reactive } from '@motifx/core';\r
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
`,g=Array.from({length:40},(e,t)=>`Line ${t+1} of a long text that needs a box of its own to scroll in.`),_=[`onScroll`,`onHover`,`always`,`never`];function v(){let r=n({bars:`onScroll`,top:0}),a,s=[];return e(o,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>_??[],n=>e(t,{indexkey:()=>n,text:n,size:`sm`,variant:()=>r.bars===n?`solid`:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.bars=n)}},childs:[]}))}}),e(t,{text:`Line 20`,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.scrollToElement(s[19],!0))}},childs:[]}),e(t,{text:`Top`,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.scrollTo(0,!0))}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`sv-top`),e.bindings.method(()=>`scrollTop: ${Math.round(r.top)}`)}},1)]}),e(i,{ref:e=>a=e,label:`Long text`,class:`sv-text`,showScrollbar:()=>r.bars,style:`block-size: 12rem`,onScrolled:e=>r.top=e.top,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>g??[],(t,n)=>e(`p`,{indexkey:()=>t,ref:e=>s[n]=e,initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(r)}}))}})]})]})}var y=60,b=15,x=e=>new Promise(t=>setTimeout(()=>t(Array.from({length:Math.min(b,y-e)},(t,n)=>`Order #${1e3+e+n}`)),800));function S(){let t=n({rows:[]}),r=()=>x(t.rows.length).then(e=>(t.rows=[...t.rows,...e],t.rows.length>=y));return e(o,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[e(`output`,{initializeComponent:n=>{n.class.add(`sv-more-told`),n.bindings.ternary(()=>t.rows.length>=y,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>()=>`All ${y} orders are in.`)}},1))},n=>{n.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`${t.rows.length} of ${y} orders`!==null&&`${t.rows.length} of ${y} orders`!==void 0)return typeof`${t.rows.length} of ${y} orders`==`function`?`${t.rows.length} of ${y} orders`():()=>`${t.rows.length} of ${y} orders`})}},1))})}},1),e(i,{label:`Orders`,class:`sv-orders`,loadOnReachBottom:!0,reachBottomOffset:80,onReachBottom:e=>r().then(t=>e.release(t)),style:`block-size: 14rem`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>t&&t.rows!==null&&t.rows!==void 0?t.rows:[],t=>e(a,{indexkey:()=>t,variant:`outline`,padding:`sm`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t})]}))}})]})]})}function C(){let t=n({notes:[`Welcome aboard`,`Your plan was renewed`,`A new comment on "Roadmap"`],count:0}),r=()=>new Promise(e=>setTimeout(()=>{t.count++,t.notes=[`Fresh note ${t.count}`,...t.notes],e()},1200));return e(o,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Drag the list down from its top (a finger, or the mouse) and let go.`)}},1);t.controls.add(n)}},1),e(i,{label:`Notes`,class:`sv-notes`,pullToRefresh:!0,onPullDown:e=>e.promise=r(),style:`block-size: 12rem`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>t&&t.notes!==null&&t.notes!==void 0?t.notes:[],t=>e(a,{indexkey:()=>t,variant:`outline`,padding:`sm`,runover:{},childs:[e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t})]}))}})]})]})}var w=f(Object.assign({"./examples/Bars.tsx":p,"./examples/More.tsx":m,"./examples/Pull.tsx":h})),T=[[`direction`,"`Bind<ScrollViewDirection>`","`'vertical'`","`vertical`, `horizontal` or `both`: the scroll direction."],[`showScrollbar`,"`Bind<ScrollViewBars>`","`'onScroll'`","When scrollbars appear: `onScroll` while scrolling, `onHover` while the pointer is over the view, `always` or `never`."],[`pullToRefresh`,"`Bind<boolean>`","`false`","Pulling the content down from the top raises `onPullDown`."],[`loadOnReachBottom`,"`Bind<boolean>`","`false`","Scrolling near the end raises `onReachBottom`, as does content that does not reach the end."],[`reachBottomOffset`,"`Bind<number>`","`100`","The distance from the end, in pixels, at which `onReachBottom` is raised."],[`pullDownText, releaseText, refreshingText`,"`Bind<string>`",`The kit strings`,`The pull panel text: while pulling, once far enough, and while refreshing.`],[`reachBottomText`,"`Bind<string>`",`The kit string “Loading…”`,`The text below the content while more data loads.`],[`label`,"`Bind<string>`","`''`",`The accessible name of the scrolling region.`]],E=[[`onPullDown`,`event`,"Occurs when the content is pulled down and released. Load the new data and call `release()`, or set `promise` and the panel closes when it settles."],[`onReachBottom`,`event`,"Occurs when the content is scrolled near its end. Load more data and call `release()`. `release(true)` signals that there is no more data, and the view stops requesting. A `promise` also releases it."],[`onScrolled`,`event`,"Occurs when the position changes: `top`, `left`."],[`scrollTo(where, smooth?)`,"`void`","Scrolls to a top position, or to `{ top, left }`. `smooth` animates the scroll."],[`scrollBy({ top, left }, smooth?)`,"`void`",`Scrolls by a distance.`],[`scrollToElement(target, smooth?)`,"`void`",`Scrolls a component of the content into view.`],[`refresh(), release()`,"`void`",`Starts a refresh as a pull would, or ends it.`],[`loadMore(), update()`,"`boolean` / `void`",`Requests more data now, or checks the position again after the content changes.`],[`scrollTop, scrollLeft`,`read-only`,`The current scroll position.`],[`isRefreshing, isLoading`,`read-only`,`Indicates that a refresh or a load is in progress.`],[`content`,`read-only`,`The element that holds the children, between the two panels.`]],D=[[`Scrolling`,"The box scrolls with the mouse wheel, the keyboard when focused, touch, and code. `direction` locks the other axis, and the page behind does not continue scrolling when the content ends."],[`Scrollbars`,"These are the design system scrollbars. With `onScroll`, the thumb appears while the content moves and hides shortly after. With `onHover`, it appears while the pointer is over the view or focus is inside it. `always` keeps it visible, and `never` hides it while the content still scrolls."],[`Pull to refresh`,"From the top, with a finger or the pointer, the content moves down with increasing resistance, and the panel above it prompts the user to pull and then release. Releasing far enough starts a refresh, and the spinner runs until `release()` or the promise. A short pull returns to its position."],[`Load more`,"Within `reachBottomOffset` of the end, `onReachBottom` is raised once, and the panel below the content is shown meanwhile. After release, the next approach raises it again, until `release(true)`. Content that does not fill the box requests more immediately, and again as it grows."],[`Texts`,`The kit strings in the kit language, unless the text props override them.`]],O=[[`Region`,"A focusable box named by `label`. The arrow keys, Page Up, Page Down, Home and End scroll it, using the browser's default behavior."],[`Panels`,`Live regions announce “Refreshing…” and “Loading…” when they appear.`],[`Spinners`,`Decorative. The text describes what is happening.`],[`Motion`,`A finger that pulls does not scroll the page, and a finger that scrolls does not pull.`]],k=[[`.mx-scroll-view`,"The box. `data-direction`, `data-bars`, `data-scrolling` while the content moves, `data-pull` when pull-to-refresh is on, `data-pulling` during a pull, `data-pull-state` (`pull`, `release`, `refreshing`) and `data-loading`."],[`.mx-scroll-view__content`,`The element that holds the children, which moves down during a pull.`],[`.mx-scroll-view__pull, .mx-scroll-view__pull-text, .mx-scroll-view__pull-spinner`,`The panel above the content, its text and the kit spinner.`],[`.mx-scroll-view__bottom, .mx-scroll-view__bottom-text, .mx-scroll-view__bottom-spinner`,`The panel below the content while more data loads.`]],A=[[`scroll-view.box`,"Unit: the box (`focus`)."],[`scroll-view.pull, .pull-text, .bottom, .bottom-text`,"Units: the two panels (the pull panel has `release` and `refreshing`) and their text."],[`scroll-view.panel-height, .panel-gap`,`The height of the panels, and the space between a panel's spinner and its text.`]];function j(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(u,{text:`A scrollable container with configurable scrollbars, pull-to-refresh, and load-on-scroll near the end of the content. You can scroll it programmatically to a position or an element.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(s,{anchor:`import`,title:`Import`,runover:{},childs:[e(l,{code:`
import { ScrollView } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(s,{anchor:`ways`,title:`Scrollable content`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"JSX children are the content. `showScrollbar` sets when scrollbars appear. `scrollTo` and `scrollToElement` scroll programmatically, and `onScrolled` reports the position.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{stack:!0,files:w(`Bars.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(s,{anchor:`pull`,title:`Pull to refresh`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"With `pullToRefresh`, pulling the content down from the top raises `onPullDown`. Set `promise`, or call `release()`, and the panel closes when the work is finished.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{stack:!0,files:w(`Pull.tsx`),runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(s,{anchor:`more`,title:`Load more`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"With `loadOnReachBottom`, scrolling within `reachBottomOffset` of the end raises `onReachBottom` once. `release()` allows the next request, and `release(true)` signals that there is no more data. Content that does not fill the view requests more immediately.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{stack:!0,files:w(`More.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(o);let f=e(s,{anchor:`behaviour`,title:`Behavior`,runover:{},childs:[e(d,{head:[`Topic`,`Details`],rows:D,runover:{},childs:[]})]});t.controls.add(f);let p=e(s,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(d,{head:[`Topic`,`Details`],rows:O,runover:{},childs:[]})]});t.controls.add(p);let m=e(s,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(d,{head:[`Hook`,`Description`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Token`,`Description`],rows:A,runover:{},childs:[]})]});t.controls.add(m);let h=e(s,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Prop`,`Type`,`Default`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Type`,`Description`],rows:E,runover:{},childs:[]})]});t.controls.add(h)}}})}export{j as default};