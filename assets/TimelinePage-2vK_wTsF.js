import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Stack-DWR3HM66.js";import{t as d}from"./Timeline-DX3sbccn.js";function f(){let r=n({told:``}),i=n=>e(u,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[e(t,{text:n,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.told=`${n} pressed`)}},childs:[]})]});return e(u,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[e(d,{class:`tl-orders`,label:`An order`,items:[{date:`2026-11-02T09:15:00`,title:`Order placed`,description:`Three items, paid by card.`,tone:`info`,content:()=>i(`See the invoice`)},{date:`2026-11-03T14:40:00`,title:`Packed`,tone:`accent`,glyph:`columns`},{date:`2026-11-04T08:00:00`,title:`On its way`,description:`Handed to the courier.`,content:()=>i(`Track it`)},{date:`2026-11-05T16:25:00`,title:`Delivered`,tone:`success`,glyph:`check`,content:()=>i(`Rate it`)}],dateFormat:{dateStyle:`medium`,timeStyle:`short`},runover:{},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`tl-orders-told`),e.bindings.method(()=>r.told)}},1)]})}var p=[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`];function m(){let t=n({shown:`r3`}),r=p.map((e,t)=>({key:`r${t+1}`,date:new Date(2026,t,15),title:`Release ${t+1}`,description:`What ${e} brought: ${t%3==0?`new components`:t%3==1?`fixes and speed`:`the docs and the languages`}.`,tone:t%3==0?`accent`:`default`,glyph:t%3==0?`star`:``}));return e(u,{gap:`sm`,style:`inline-size: 100%`,runover:{},childs:[e(d,{class:`tl-releases`,label:`Releases`,orientation:`horizontal`,dateFormat:{month:`short`,year:`numeric`},items:r,runover:{initializeComponent:e=>{e.bindings.model(()=>t.shown,e=>{let n=t;n!=null&&typeof n.shown!=`function`&&(n.shown=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`tl-releases-told`),e.bindings.method(()=>`shown: ${t.shown}`)}},1)]})}function h(){let r=n({alternate:!1,collapsible:!1,told:``});return e(u,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[e(u,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Take turns`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>r.alternate,e=>{let t=r;t!=null&&typeof t.alternate!=`function`&&(t.alternate=e)})}},childs:[]}),e(t,{text:`Fold the cards`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>r.collapsible,e=>{let t=r;t!=null&&typeof t.collapsible!=`function`&&(t.collapsible=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`tl-told`),e.bindings.method(()=>r.told)}},1)]}),e(d,{class:`tl-project`,label:`The project`,alternate:()=>r.alternate,collapsible:()=>r.collapsible,onItemClick:e=>r.told=`pressed: ${e.item.title}`,items:[{date:`2026-01-12`,title:`Kick-off`,description:`The team met and the scope was agreed.`,glyph:`calendar`},{date:`2026-02-20`,title:`Design signed off`,description:`Five languages, every state measured.`,tone:`info`,glyph:`pencil`},{date:`2026-04-03`,title:`Beta`,description:`The first users came in; two slow screens were found.`,tone:`accent`,glyph:`person`},{date:`2026-05-15`,title:`Slow screens fixed`,description:`The grid draws only what is in view.`,tone:`caution`},{date:`2026-06-30`,title:`Shipped`,description:`Version one, on time.`,tone:`success`,glyph:`check`}],runover:{},childs:[]})]})}var g=l(Object.assign({"./examples/Content.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Timeline } from '@motifx-community/ui';\r
\r
/** Any content in a card: a button that acts on the event, and a custom icon in the marker. */\r
export default function Content() {\r
    const s = reactive({ told: '' });\r
    const act = (what: string) => (\r
        <Stack orientation="horizontal" gap="sm">\r
            <Button text={what} variant="outline" size="sm" onclick={() => (s.told = \`\${what} pressed\`)} />\r
        </Stack>\r
    );\r
    return (\r
        <Stack gap="sm" style="inline-size: 100%">\r
            <Timeline\r
                class="tl-orders"\r
                label="An order"\r
                items={[\r
                    { date: '2026-11-02T09:15:00', title: 'Order placed', description: 'Three items, paid by card.', tone: 'info', content: () => act('See the invoice') },\r
                    { date: '2026-11-03T14:40:00', title: 'Packed', tone: 'accent', glyph: 'columns' },\r
                    { date: '2026-11-04T08:00:00', title: 'On its way', description: 'Handed to the courier.', content: () => act('Track it') },\r
                    { date: '2026-11-05T16:25:00', title: 'Delivered', tone: 'success', glyph: 'check', content: () => act('Rate it') }\r
                ]}\r
                dateFormat={{ dateStyle: 'medium', timeStyle: 'short' }}\r
            />\r
            <output class="tl-orders-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Horizontal.tsx":`import { reactive } from '@motifx/core';\r
import { Stack, Timeline } from '@motifx-community/ui';\r
\r
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];\r
\r
/** Releases along a line of dates. Clicking a date, or using the arrow keys, shows that release below the line, and the buttons scroll the track. */\r
export default function Horizontal() {\r
    const s = reactive({ shown: 'r3' as string | number | null });\r
    const releases = MONTHS.map((month, i) => ({\r
        key: \`r\${i + 1}\`,\r
        date: new Date(2026, i, 15),\r
        title: \`Release \${i + 1}\`,\r
        description: \`What \${month} brought: \${i % 3 === 0 ? 'new components' : i % 3 === 1 ? 'fixes and speed' : 'the docs and the languages'}.\`,\r
        tone: i % 3 === 0 ? ('accent' as const) : ('default' as const),\r
        glyph: i % 3 === 0 ? 'star' : ''\r
    }));\r
    return (\r
        <Stack gap="sm" style="inline-size: 100%">\r
            <Timeline class="tl-releases" label="Releases" orientation="horizontal" dateFormat={{ month: 'short', year: 'numeric' }} items={releases} x-model={() => s.shown} />\r
            <output class="tl-releases-told">{() => \`shown: \${s.shown}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Vertical.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Timeline } from '@motifx-community/ui';\r
\r
/** A project shown vertically, with a marker per event colored by its tone. Cards can alternate sides or collapse. */\r
export default function Vertical() {\r
    const s = reactive({ alternate: false, collapsible: false, told: '' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Take turns" variant="outline" toggle x-model={() => s.alternate} />\r
                <Button text="Fold the cards" variant="outline" toggle x-model={() => s.collapsible} />\r
                <output class="tl-told">{() => s.told}</output>\r
            </Stack>\r
            <Timeline\r
                class="tl-project"\r
                label="The project"\r
                alternate={() => s.alternate}\r
                collapsible={() => s.collapsible}\r
                onItemClick={e => (s.told = \`pressed: \${(e.item as { title: string }).title}\`)}\r
                items={[\r
                    { date: '2026-01-12', title: 'Kick-off', description: 'The team met and the scope was agreed.', glyph: 'calendar' },\r
                    { date: '2026-02-20', title: 'Design signed off', description: 'Five languages, every state measured.', tone: 'info', glyph: 'pencil' },\r
                    { date: '2026-04-03', title: 'Beta', description: 'The first users came in; two slow screens were found.', tone: 'accent', glyph: 'person' },\r
                    { date: '2026-05-15', title: 'Slow screens fixed', description: 'The grid draws only what is in view.', tone: 'caution' },\r
                    { date: '2026-06-30', title: 'Shipped', description: 'Version one, on time.', tone: 'success', glyph: 'check' }\r
                ]}\r
            />\r
        </Stack>\r
    );\r
}\r
`})),_=[[`items`,"`Bind<readonly TimelineItem[]>`","`[]`","The events in order: `date` (a `Date`, an ISO string or milliseconds), `title`, `description`, `glyph` or `icon`, `tone`, `content`, `key` and `data`."],[`orientation`,"`Bind<TimelineOrientation>`","`'vertical'`","`vertical` shows a card per event down the page. `horizontal` shows a line of dates with the selected event's card below it."],[`alternate`,"`Bind<boolean>`","`false`",`In the vertical layout, places cards on alternating sides of the line.`],[`collapsible`,"`Bind<boolean>`","`false`",`In the vertical layout, shows a card's description only when clicked.`],[`dateFormat`,"`Bind<TimelineDateFormat>`","`'medium'`","`short`, `medium`, `long` or `Intl.DateTimeFormat` options. Dates use the kit language."],[`value`,"`Bind<string | number | null>`","`0`","In the horizontal layout, the event whose card is shown, identified by its `key` or index. `x-model` provides two-way binding."],[`label`,"`Bind<string>`",`The kit string “Timeline”`,`The accessible name.`]],v=[[`onItemClick`,`event`,"Occurs when an event's card or date is clicked (`index`, `item`)."],[`onSelectionChanged`,`event`,"In the horizontal layout, occurs when the selected event changes (`index`, `item`, `previous`, `byUser`)."],[`selectedIndex`,`read-only`,`In the horizontal layout, the index of the selected event, or -1 if there is none.`],[`count`,`read-only`,`The number of events.`],[`goTo(event)`,"`boolean`",`In the horizontal layout, shows an event by index or key. In the vertical layout, expands its card.`],[`unfold(event, on), isUnfolded(event)`,"`void`, `boolean`","In the vertical layout with `collapsible`, expands or collapses a card, or reports whether it is expanded."],[`formatDate(date)`,"`string`",`Formats a date the same way the timeline does.`],[`refresh()`,"`void`",`Re-reads the items after they have been changed in place.`]],y=[[`Tab`,`In the vertical layout, each collapsible card is a Tab stop. In the horizontal layout, the selected date is one Tab stop, and the track buttons are also Tab stops.`],[`Arrow keys`,`In the horizontal layout, Left and Right show the previous or next event (reversed on right-to-left pages), and Home and End show the first and last.`],[`Enter, Space`,`On a collapsible card, expands or collapses it. On a date, shows it.`]],b=[[`Vertical layout`,"A `list` named by `label`, with one item per event. A date is a `time` element with its ISO value, and a collapsible card is a button with `aria-expanded` that controls its description."],[`Along the line`,"The dates are tabs (`tablist`, `tab`, `aria-selected`), and the card below them is the `tabpanel` they control. The buttons at the ends are named “Earlier” and “Later”."],[`Dots and glyphs`,`Decorative. The tone is conveyed only by color, so put important information in the title.`]],x=[[`.mx-timeline`,"The timeline. `data-orientation`, `data-alternate`."],[`.mx-timeline__list, .mx-timeline__item`,"The list (the line is its `::before`) and an event (`data-tone`, `data-side`, `data-expanded`, `data-selected`)."],[`.mx-timeline__dot, .mx-timeline__dot-glyph, .mx-timeline__dot-icon`,`The marker and its content.`],[`.mx-timeline__card, .mx-timeline__flag, .mx-timeline__detail`,`A card in the vertical layout, a date in the horizontal layout, and the card below the line.`],[`.mx-timeline__date, .mx-timeline__title, .mx-timeline__description, .mx-timeline__content`,`The text and custom content.`],[`.mx-timeline__track, .mx-timeline__nav, .mx-timeline__nav-glyph`,`The scrolling track, its buttons and their arrows.`]],S=[[`timeline.line, .dot, .dot-glyph, .card, .flag, .date, .title, .description, .detail, .nav, .nav-glyph`,"Units: the line, a marker and its glyph (by tone), a card (`pressable`, `hover`, `pressed`, `focus`, `expanded`), a date item (`hover`, `pressed`, `focus`, `selected`), the text, the detail card and the track buttons."],[`timeline.gap, .dot-gap, .track-gap, .row-gap, .mark-size, .line-thickness`,`The gap between events, between a marker and its card, between dates, and between the track and the detail card, plus the marker size and line thickness.`]];function C(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`Displays events in chronological order. In the vertical layout, each event is a card next to a line with a marker. In the horizontal layout, events appear along a line of dates, and selecting a date shows that event's card below the line. Dates are formatted in the kit language. For scheduling by the hour, see [Scheduler](/scheduler).`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Timeline } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Vertical layout`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`items` defines the events, each with a `date`, a `title`, a `description`, a `tone` for the marker and a `glyph` inside it. `alternate` places the cards on alternating sides of the line, and `collapsible` hides descriptions until a card is clicked. `onItemClick` reports the click.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{stack:!0,files:g(`Vertical.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`horizontal`,title:`Horizontal layout`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`orientation='horizontal'` places the dates on a scrollable line with buttons at each end. The selected event (`value`, `x-model`) shows its card below the line. The arrow keys move between dates, and `dateFormat` accepts `Intl.DateTimeFormat` options.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{stack:!0,files:g(`Horizontal.tsx`),runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`content`,title:`Any content`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"An item's `content` adds custom content to its card, in addition to the text. `icon` places a custom icon in the marker. A date includes the time when `dateFormat` specifies it.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{stack:!0,files:g(`Content.tsx`),runover:{},childs:[e(f,{runover:{},childs:[]})]})]});t.controls.add(d);let p=e(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(c,{head:[`Key`,`Description`],rows:y,runover:{},childs:[]})]});t.controls.add(p);let C=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:b,runover:{},childs:[]})]});t.controls.add(C);let w=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:x,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:S,runover:{},childs:[]})]});t.controls.add(w);let T=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:_,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Type`,`Description`],rows:v,runover:{},childs:[]})]});t.controls.add(T)}}})}export{C as default};