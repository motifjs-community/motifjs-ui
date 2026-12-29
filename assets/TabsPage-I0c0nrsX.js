import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{n as d,t as f}from"./Tabs-DhSDEb3N.js";import{t as p}from"./DataGrid-CVjz1WHt.js";import{t as m}from"./Stack-C8j7XL47.js";import{t as h}from"./TextBox-CvilYyPJ.js";import{t as g}from"./kit-texts-D59sa6Q8.js";var _=()=>e(`svg`,{__isSvgElement:!0,initializeComponent:t=>{t.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let n=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M2.5 7.5L8 3l5.5 4.5M4 6.5v6.5h8V6.5`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.3`,"stroke-linejoin":`round`})}});t.controls.add(n)}});function v(){let i=t({keepDraft:!0});return n({initializeComponent:t=>{{let n=e(r,{text:()=>i.keepDraft?`Draft is protected`:`Draft can close`,variant:`outline`,size:`sm`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.keepDraft,e=>{let t=i;t!=null&&typeof t.keepDraft!=`function`&&(t.keepDraft=e)})}},childs:[]});t.controls.add(n);let a=e(f,{label:`Documents`,closable:!0,onClose:e=>{e.tab.key===`draft`&&i.keepDraft&&(e.cancel=!0)},runover:{},childs:[e(d,{title:`Home`,icon:()=>e(_,{runover:{},childs:[]}),closable:!1,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Home cannot be closed.`)}},1);t.controls.add(n)}},1)]}),e(d,{indexkey:()=>`draft`,title:`Draft`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Closing is cancelled while the draft is protected.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Notes`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Notes.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Ideas`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Ideas.`)}},1);t.controls.add(n)}},1)]})]});t.controls.add(a)}}})}var y=Array.from({length:500},(e,t)=>({id:t+1,customer:`Customer ${t%40+1}`,total:t*37%900+100})),b=[{field:`id`,title:`No.`,type:`number`,width:80},{field:`customer`,title:`Customer`,flex:1},{field:`total`,title:`Total`,type:`number`,format:{style:`currency`,currency:`EUR`},width:130}],x=[`Orders are shipped within two working days of payment.`,`A parcel that arrives damaged is replaced at no cost when it is reported within fourteen days.`,`Returns are accepted within thirty days, in the original packaging.`,`Refunds go back to the card or account that paid, within five working days of the return.`,`Prices include tax. Shipping is free above a total of 50 euros.`,`An order can be changed or cancelled until it is shipped.`,`Invoices are sent by email when the order ships.`,`Questions about an order go to the support team, who answer within one working day.`,`A gift card is valid for two years and can pay for part of an order.`,`Items on pre-order ship together on the date shown on the product page, unless the order is split at the customer’s request.`,`Personal data is used only to handle the order and is kept for as long as the law asks.`,`These terms change only with thirty days’ notice, sent to the email address on the account.`];function S(){return e(f,{label:`Orders`,style:`block-size: 22rem`,runover:{},childs:[e(d,{title:`Orders`,runover:{},childs:[e(p,{rows:y,rowKey:`id`,columns:b,label:`Orders`,locale:`en`,runover:{},childs:[]})]}),e(d,{title:`Terms`,runover:{},childs:[e(`div`,{initializeComponent:t=>{let n=e({initializeComponent:t=>{t.bindings.list(()=>x??[],t=>e(`p`,{indexkey:()=>t,initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(r)}}))}});t.controls.add(n)}},1)]}),e(d,{title:`Notes`,padding:`xl`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`This panel is given a wider padding of its own.`)}},1);t.controls.add(n)}},1)]})]})}function C(){let i=t({page:`general`,name:``,log:``}),a=0,o=new f({label:`Reports`,closable:!0});o.add(new d({title:`Summary`,content:()=>e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The summary, built when it was first shown.`)}},1);t.controls.add(n)}},1)})),o.onSelectionChanged(e=>i.log=e.tab?`Selected “${e.tab.title}”${e.byUser?` by the user`:` programmatically`}.`:`No tab left.`);let s=()=>{let t=++a,n=o.add(new d({title:`Report ${t}`,content:()=>e(`p`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.setText(`Report `)}},1);n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(i);let a=e(`text`,{initializeComponent:e=>{e.setText(`.`)}},1);n.controls.add(a)}},1)}));o.select(n)};return n({initializeComponent:t=>{{let n=e(f,{label:`Settings`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.page,e=>{let t=i;t!=null&&typeof t.page!=`function`&&(t.page=e)})}},childs:[e(d,{indexkey:()=>`general`,title:`&General`,runover:{},childs:[e(h,{label:`Name`,helpText:`Its text stays while you switch tabs.`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.name,e=>{let t=i;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]})]}),e(d,{indexkey:()=>`advanced`,title:`&Advanced`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Advanced settings.`)}},1);t.controls.add(n)}},1)]}),e(d,{indexkey:()=>`about`,title:`A&bout`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Version 1.0.`)}},1);t.controls.add(n)}},1)]})]});t.controls.add(n);let a=e(`output`,{initializeComponent:e=>{e.class.add(`tabs-page`),e.bindings.method(()=>`value: "${i.page}"`)}},1);t.controls.add(a);let c=e(m,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a report programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`tabs-log`),e.bindings.method(()=>i.log)}},1)]});t.controls.add(c);let l=e(m,{orientation:`horizontal`,wrap:!0,align:`center`,class:`tabs-coded`,style:`inline-size: 100%`,runover:{onBuilt:e=>e.controls.add(o)},childs:[]});t.controls.add(l)}}})}var w=()=>e(`svg`,{__isSvgElement:!0,initializeComponent:t=>{t.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let n=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M2.5 4h11v8h-11zM2.5 4.5L8 8.5l5.5-4`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.3`,"stroke-linejoin":`round`})}});t.controls.add(n)}});function T(){let n=t({unread:3});return e(f,{label:`Mail`,runover:{},childs:[e(d,{title:`Inbox`,icon:()=>e(w,{runover:{},childs:[]}),badge:()=>n.unread?n.unread:null,hint:`Mail you have not read`,runover:{},childs:[e(r,{text:`Read one`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.unread=Math.max(0,n.unread-1))}},childs:[]})]}),e(d,{title:`Sent`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Sent mail.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Archive`,enabled:!1,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Archive.`)}},1);t.controls.add(n)}},1)]})]})}function E(){let r=t({builds:0}),i=new f({label:`Lazy panels`});return i.add(new d({title:`First`,content:()=>e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Always here.`)}},1);t.controls.add(n)}},1)})),i.add(new d({title:`Kept`,content:()=>(r.builds++,e(h,{label:`Type, switch tabs, come back`,runover:{},childs:[]}))})),i.add(new d({title:`Made each time`,keepAlive:!1,content:()=>(r.builds++,e(h,{label:`This one starts empty each time`,runover:{},childs:[]}))})),n({initializeComponent:t=>{{let n=e(m,{style:`inline-size: 100%`,runover:{onBuilt:e=>e.controls.add(i)},childs:[]});t.controls.add(n);let a=e(`output`,{initializeComponent:e=>{e.class.add(`tabs-builds`),e.bindings.method(()=>`Panels built: ${r.builds}`)}},1);t.controls.add(a)}}})}function D(){let n=t({lang:`en`}),a=()=>{n.lang=n.lang===`en`?`tr`:`en`,i.use(n.lang)};return e(m,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:()=>n.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The close button reads `)}},1);t.controls.add(n);let r=e(`output`,{initializeComponent:e=>{e.class.add(`tabs-close-name`),e.bindings.method(()=>g.strings.close)}},1);t.controls.add(r)}},1)]})}function O(){return e(f,{label:`Manual`,class:`tabs-manual`,activation:`manual`,runover:{},childs:[e(d,{title:`One`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`One.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Two`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Two.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Three`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Three.`)}},1);t.controls.add(n)}},1)]})]})}var k=[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`];function A(){let i=t({scrollButtons:!0}),a=new f({label:`Months`,scrollButtons:()=>i.scrollButtons});for(let t of k)a.add(new d({title:t,content:()=>e(`p`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.setText(`: nothing planned yet.`)}},1);n.controls.add(i)}},1)}));return n({initializeComponent:t=>{{let n=e(r,{text:`Scroll buttons`,variant:`outline`,size:`sm`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.scrollButtons,e=>{let t=i;t!=null&&typeof t.scrollButtons!=`function`&&(t.scrollButtons=e)})}},childs:[]});t.controls.add(n);let o=e(m,{class:`tabs-months`,style:`inline-size: 100%; max-inline-size: 28rem`,runover:{onBuilt:e=>e.controls.add(a)},childs:[]});t.controls.add(o)}}})}var j=[`top`,`bottom`,`start`,`end`];function M(){let i=t({placement:`top`});return n({initializeComponent:t=>{{let n=e(m,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Placement`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>j??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.placement===t?`solid`:`ghost`,"aria-pressed":()=>i.placement===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.placement=t)}},childs:[]}))}})]});t.controls.add(n);let a=e(f,{label:`Placement`,class:`tabs-placement`,placement:()=>i.placement,runover:{},childs:[e(d,{title:`Profile`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Profile.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Security`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Security.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Billing`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Billing.`)}},1);t.controls.add(n)}},1)]})]});t.controls.add(a)}}})}var N=[`line`,`pill`];function P(){let i=t({variant:`line`,stretch:!1});return n({initializeComponent:t=>{{let n=e(m,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>N??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.variant===t?`solid`:`ghost`,"aria-pressed":()=>i.variant===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.variant=t)}},childs:[]}))}}),e(r,{text:`Stretch`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.stretch,e=>{let t=i;t!=null&&typeof t.stretch!=`function`&&(t.stretch=e)})}},childs:[]})]});t.controls.add(n),t.bindings.list(()=>[`sm`,`md`,`lg`],t=>e(f,{indexkey:()=>t,label:`Size ${t}`,size:t,variant:()=>i.variant,stretch:()=>i.stretch,runover:{},childs:[e(d,{title:`Day`,runover:{},childs:[e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`Size ${t}.`)}},1)]}),e(d,{title:`Week`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Week.`)}},1);t.controls.add(n)}},1)]}),e(d,{title:`Month`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Month.`)}},1);t.controls.add(n)}},1)]})]}))}}})}var F=u(Object.assign({"./examples/Closable.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Tab, Tabs } from '@motifx-community/ui';\r
\r
const HomeIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M2.5 7.5L8 3l5.5 4.5M4 6.5v6.5h8V6.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />\r
  </svg>\r
);\r
\r
/** A close button on every tab but Home; onClose keeps the draft open while it is protected. */\r
export default function Closable() {\r
  const s = reactive({ keepDraft: true });\r
  return (\r
    <>\r
      <Button\r
        text={() => (s.keepDraft ? 'Draft is protected' : 'Draft can close')}\r
        variant="outline"\r
        size="sm"\r
        toggle\r
        x-model={() => s.keepDraft}\r
      />\r
      <Tabs\r
        label="Documents"\r
        closable\r
        onClose={(e) => {\r
          if (e.tab.key === 'draft' && s.keepDraft) e.cancel = true;\r
        }}\r
      >\r
        <Tab title="Home" icon={() => <HomeIcon />} closable={false}>\r
          <p>Home cannot be closed.</p>\r
        </Tab>\r
        <Tab key="draft" title="Draft">\r
          <p>Closing is cancelled while the draft is protected.</p>\r
        </Tab>\r
        <Tab title="Notes">\r
          <p>Notes.</p>\r
        </Tab>\r
        <Tab title="Ideas">\r
          <p>Ideas.</p>\r
        </Tab>\r
      </Tabs>\r
    </>\r
  );\r
}\r
`,"./examples/FillingPanels.tsx":`import { DataGrid, Tab, Tabs } from '@motifx-community/ui';\r
import type { GridColumn } from '@motifx-community/ui';\r
\r
type Order = { id: number; customer: string; total: number };\r
\r
const orders: Order[] = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, customer: \`Customer \${(i % 40) + 1}\`, total: ((i * 37) % 900) + 100 }));\r
\r
const columns: GridColumn<Order>[] = [\r
  { field: 'id', title: 'No.', type: 'number', width: 80 },\r
  { field: 'customer', title: 'Customer', flex: 1 },\r
  { field: 'total', title: 'Total', type: 'number', format: { style: 'currency', currency: 'EUR' }, width: 130 },\r
];\r
\r
const TERMS = [\r
  'Orders are shipped within two working days of payment.',\r
  'A parcel that arrives damaged is replaced at no cost when it is reported within fourteen days.',\r
  'Returns are accepted within thirty days, in the original packaging.',\r
  'Refunds go back to the card or account that paid, within five working days of the return.',\r
  'Prices include tax. Shipping is free above a total of 50 euros.',\r
  'An order can be changed or cancelled until it is shipped.',\r
  'Invoices are sent by email when the order ships.',\r
  'Questions about an order go to the support team, who answer within one working day.',\r
  'A gift card is valid for two years and can pay for part of an order.',\r
  'Items on pre-order ship together on the date shown on the product page, unless the order is split at the customer’s request.',\r
  'Personal data is used only to handle the order and is kept for as long as the law asks.',\r
  'These terms change only with thirty days’ notice, sent to the email address on the account.',\r
];\r
\r
/** Tabs given a height: the grid fills its panel to the edges, the long text scrolls in its panel, and the last panel keeps the padding it is given. */\r
export default function FillingPanels() {\r
  return (\r
    <Tabs label="Orders" style="block-size: 22rem">\r
      <Tab title="Orders">\r
        <DataGrid rows={orders} rowKey="id" columns={columns} label="Orders" locale="en" />\r
      </Tab>\r
      <Tab title="Terms">\r
        <div>\r
          {TERMS.map((term) => (\r
            <p key={term}>{term}</p>\r
          ))}\r
        </div>\r
      </Tab>\r
      <Tab title="Notes" padding="xl">\r
        <p>This panel is given a wider padding of its own.</p>\r
      </Tab>\r
    </Tabs>\r
  );\r
}\r
`,"./examples/IconsAndBadges.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Tab, Tabs } from '@motifx-community/ui';\r
\r
const MailIcon = () => (\r
  <svg viewBox="0 0 16 16" aria-hidden="true">\r
    <path d="M2.5 4h11v8h-11zM2.5 4.5L8 8.5l5.5-4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />\r
  </svg>\r
);\r
\r
/** A tab with an icon, a count that follows state and a tooltip, and a disabled tab. */\r
export default function IconsAndBadges() {\r
  const s = reactive({ unread: 3 });\r
  return (\r
    <Tabs label="Mail">\r
      <Tab title="Inbox" icon={() => <MailIcon />} badge={() => (s.unread ? s.unread : null)} hint="Mail you have not read">\r
        <Button text="Read one" variant="outline" onclick={() => (s.unread = Math.max(0, s.unread - 1))} />\r
      </Tab>\r
      <Tab title="Sent">\r
        <p>Sent mail.</p>\r
      </Tab>\r
      <Tab title="Archive" enabled={false}>\r
        <p>Archive.</p>\r
      </Tab>\r
    </Tabs>\r
  );\r
}\r
`,"./examples/LazyPanels.tsx":`import { reactive } from '@motifx/core';\r
import { Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';\r
\r
/** Panels created when first shown: one is kept, and one is recreated each time it is shown. */\r
export default function LazyPanels() {\r
  const s = reactive({ builds: 0 });\r
\r
  const tabs = new Tabs({ label: 'Lazy panels' });\r
  tabs.add(new Tab({ title: 'First', content: () => <p>Always here.</p> }));\r
  tabs.add(\r
    new Tab({\r
      title: 'Kept',\r
      content: () => {\r
        s.builds++;\r
        return <TextBox label="Type, switch tabs, come back" />;\r
      },\r
    }),\r
  );\r
  tabs.add(\r
    new Tab({\r
      title: 'Made each time',\r
      keepAlive: false,\r
      content: () => {\r
        s.builds++;\r
        return <TextBox label="This one starts empty each time" />;\r
      },\r
    }),\r
  );\r
\r
  return (\r
    <>\r
      <Stack style="inline-size: 100%" onBuilt={(c) => c.controls.add(tabs)} />\r
      <output class="tabs-builds">{() => \`Panels built: \${s.builds}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of every component on the page, the tabs' close button included. */\r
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
        The close button reads <output class="tabs-close-name">{() => kitTexts.strings.close}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/ManualActivation.tsx":`import { Tab, Tabs } from '@motifx-community/ui';\r
\r
/** Arrow keys move focus only; Enter or Space selects. */\r
export default function ManualActivation() {\r
  return (\r
    <Tabs label="Manual" class="tabs-manual" activation="manual">\r
      <Tab title="One">\r
        <p>One.</p>\r
      </Tab>\r
      <Tab title="Two">\r
        <p>Two.</p>\r
      </Tab>\r
      <Tab title="Three">\r
        <p>Three.</p>\r
      </Tab>\r
    </Tabs>\r
  );\r
}\r
`,"./examples/ManyTabs.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Tab, Tabs } from '@motifx-community/ui';\r
\r
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];\r
\r
/** Twelve tabs in a narrow strip, with scroll buttons that can be turned off. */\r
export default function ManyTabs() {\r
  const s = reactive({ scrollButtons: true });\r
\r
  const months = new Tabs({ label: 'Months', scrollButtons: () => s.scrollButtons });\r
  for (const month of MONTHS) months.add(new Tab({ title: month, content: () => <p>{month}: nothing planned yet.</p> }));\r
\r
  return (\r
    <>\r
      <Button text="Scroll buttons" variant="outline" size="sm" toggle x-model={() => s.scrollButtons} />\r
      <Stack class="tabs-months" style="inline-size: 100%; max-inline-size: 28rem" onBuilt={(c) => c.controls.add(months)} />\r
    </>\r
  );\r
}\r
`,"./examples/Placement.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Tab, Tabs, type TabsPlacement } from '@motifx-community/ui';\r
\r
const PLACEMENTS: TabsPlacement[] = ['top', 'bottom', 'start', 'end'];\r
\r
/** The strip above, below, or beside the panel. */\r
export default function Placement() {\r
  const s = reactive({ placement: 'top' as TabsPlacement });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Placement">\r
        {PLACEMENTS.map((placement) => (\r
          <Button\r
            key={placement}\r
            text={placement}\r
            size="sm"\r
            variant={() => (s.placement === placement ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.placement === placement}\r
            onclick={() => (s.placement = placement)}\r
          />\r
        ))}\r
      </Stack>\r
      <Tabs label="Placement" class="tabs-placement" placement={() => s.placement}>\r
        <Tab title="Profile">\r
          <p>Profile.</p>\r
        </Tab>\r
        <Tab title="Security">\r
          <p>Security.</p>\r
        </Tab>\r
        <Tab title="Billing">\r
          <p>Billing.</p>\r
        </Tab>\r
      </Tabs>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';\r
\r
/** Tabs from JSX bound with x-model, and tabs created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ page: 'general' as string | number, name: '', log: '' });\r
  let added = 0;\r
\r
  const reports = new Tabs({ label: 'Reports', closable: true });\r
  reports.add(new Tab({ title: 'Summary', content: () => <p>The summary, built when it was first shown.</p> }));\r
  reports.onSelectionChanged((e) => (s.log = e.tab ? \`Selected “\${e.tab.title}”\${e.byUser ? ' by the user' : ' programmatically'}.\` : 'No tab left.'));\r
\r
  const addReport = () => {\r
    const n = ++added;\r
    const tab = reports.add(new Tab({ title: \`Report \${n}\`, content: () => <p>Report {n}.</p> }));\r
    reports.select(tab);\r
  };\r
\r
  return (\r
    <>\r
      <Tabs label="Settings" x-model={() => s.page}>\r
        <Tab key="general" title="&General">\r
          <TextBox label="Name" x-model={() => s.name} helpText="Its text stays while you switch tabs." />\r
        </Tab>\r
        <Tab key="advanced" title="&Advanced">\r
          <p>Advanced settings.</p>\r
        </Tab>\r
        <Tab key="about" title="A&bout">\r
          <p>Version 1.0.</p>\r
        </Tab>\r
      </Tabs>\r
      <output class="tabs-page">{() => \`value: "\${s.page}"\`}</output>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a report programmatically" variant="outline" onclick={addReport} />\r
        <output class="tabs-log">{() => s.log}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" class="tabs-coded" style="inline-size: 100%" onBuilt={(c) => c.controls.add(reports)} />\r
    </>\r
  );\r
}\r
`,"./examples/VariantsAndSizes.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Tab, Tabs, type TabsVariant } from '@motifx-community/ui';\r
\r
const VARIANTS: TabsVariant[] = ['line', 'pill'];\r
\r
/** Both variants in the three sizes, stretched or not. */\r
export default function VariantsAndSizes() {\r
  const s = reactive({ variant: 'line' as TabsVariant, stretch: false });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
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
        <Button text="Stretch" size="sm" variant="outline" toggle x-model={() => s.stretch} />\r
      </Stack>\r
      {(['sm', 'md', 'lg'] as const).map((size) => (\r
        <Tabs key={size} label={\`Size \${size}\`} size={size} variant={() => s.variant} stretch={() => s.stretch}>\r
          <Tab title="Day">\r
            <p>{\`Size \${size}.\`}</p>\r
          </Tab>\r
          <Tab title="Week">\r
            <p>Week.</p>\r
          </Tab>\r
          <Tab title="Month">\r
            <p>Month.</p>\r
          </Tab>\r
        </Tabs>\r
      ))}\r
    </>\r
  );\r
}\r
`})),I=[[`value`,"`Bind<string | number | null>`",`The first tab`,"The `key` of the selected tab, or its index. `x-model` provides two-way binding."],[`selectedIndex`,"`Bind<number>`","`0`","The index of the selected tab in `tabs`."],[`label`,"`Bind<string>`","`''`","The accessible name of the tab list (`aria-label`). This is the same property as `text`."],[`activation`,"`Bind<'auto' | 'manual'>`","`'auto'`","With `auto`, an arrow key selects the tab it moves to. With `manual`, arrow keys only move focus, and Enter or Space selects."],[`placement`,"`Bind<TabsPlacement>`","`'top'`","`top`, `bottom`, `start` or `end`. `start` and `end` stack the tabs vertically."],[`variant`,"`Bind<TabsVariant>`","`'line'`","`line` shows a bar on the selected tab. `pill` places the tabs on a tray and raises the selected one."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`, from the density tokens."],[`stretch`,"`Bind<boolean>`","`false`",`Makes the tabs share the full width.`],[`scrollButtons`,"`Bind<boolean>`","`true`",`Shows arrow buttons at the ends of the strip when tabs do not fit. When off, a thin scrollbar appears.`],[`closable`,"`Bind<boolean>`","`false`","Adds a close button to every tab. A tab's own `closable` takes precedence."],[`lazy`,"`Bind<boolean>`","`true`","Creates a panel the first time it is shown and then keeps it. A tab's own `lazy` takes precedence."],[`keepAlive`,"`Bind<boolean>`","`true`","With `false`, content created by a tab's `content` is disposed while hidden and recreated when shown. A tab's own `keepAlive` takes precedence."],[`padding`,"`Bind<LayoutSpace>`",`The theme's`,"The space inside every panel's edges, one to four values as in CSS. A tab's own `padding` takes precedence. See [Filling the panel](#fill)."],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,"Properties shared by all controls. `tabStop={false}` removes the tab strip from the Tab order."]],L=[[`title`,"`Bind<string>`","`''`","The caption. `&General` makes Alt+G select the tab. This is the same property as `text`."],[`key`,"`Bind<string>`","`''`","Identifies the tab in `value`. The JSX `key` also works."],[`icon`,"`Bind<IconSource | null>`",`—`,`An icon before the title.`],[`badge`,"`Bind<string | number | null>`",`—`,"Short text after the title, such as a count. An empty value or `null` hides it."],[`hint`,"`Bind<string>`","`''`",`The tooltip text.`],[`closable`,"`Bind<boolean | undefined>`",`From Tabs`,`Shows a close button on this tab.`],[`lazy, keepAlive`,"`Bind<boolean | undefined>`",`From Tabs`,`This tab's own setting.`],[`padding`,"`Bind<LayoutSpace | undefined>`",`From Tabs`,`The space inside this panel's edges, one to four values as in CSS.`],[`content`,"`() => ComponentBase | ComponentBase[]`",`—`,`Creates the panel content when the panel is created, either instead of or after the JSX children.`],[`enabled`,"`Bind<boolean>`","`true`","`false` means the tab cannot be selected and the arrow keys skip it."],[`visible`,"`Bind<boolean>`","`true`","`false` removes the tab. If it is selected, the selection moves to an adjacent tab."]],R=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`tabs`,`read-only, reactive`,`The tabs in strip order.`],[`selectedTab`,`read-only, reactive`,"The selected `Tab`, or `null` if there is none."],[`Tab.isSelected, Tab.isClosable`,`read-only, reactive`,`Indicate whether the tab is selected and whether it shows a close button.`],[`Tab.contentBuilt`,`read-only`,`Indicates whether its panel has been created.`],[`Tab.owner, Tab.headerPart`,`read-only`,"Its `Tabs` and its button in the strip. A tab's own element is its panel."]],z=[[`add(tab)`,"`Tab`","Adds a tab at the end. A tab from another `Tabs` moves here."],[`insert(index, tab)`,"`Tab`",`Adds a tab at an index.`],[`remove(tab)`,"`boolean`","Removes the tab and disposes it, without raising `onClose`. Selection and focus move to an adjacent tab."],[`select(tab | index)`,"`boolean`","Selects a tab programmatically. Returns `false` if it is hidden or missing."],[`close(tab)`,"`boolean`","Closes a tab as its close button does, so `onClose` can cancel it."],[`focus()`,"`boolean`",`Sets focus on the selected tab.`],[`Tab.select(), Tab.close(), Tab.focus()`,"`boolean`",`Same as the methods above, called on the tab.`]],B=[[`onSelecting(e)`,"Occurs before the user selects a tab. `e`: `{ tab, index, previousTab, previousIndex, cancel, source, event }`. Set `e.cancel = true` to keep the current tab."],[`onSelectionChanged(e)`,"Occurs after the selected tab changes. `e`: `{ tab, index, previousTab, previousIndex, byUser, source, event? }`."],[`onClose(e)`,"Occurs before a tab closes, from its button, Delete, a middle-click or `close()`. `e`: `{ tab, index, byUser, cancel, source, event? }`."]],V=[[`Tab`,`Moves focus to the selected tab, then into its panel.`],[`Left / Right`,"Moves to the previous or next tab, wrapping at the ends (reversed for right-to-left text). With `start` and `end` placement, use Up and Down."],[`Home / End`,`Moves to the first or last tab.`],[`Enter / Space`,'Selects the focused tab (with `activation="manual"`).'],[`Delete`,`Closes the focused tab if it is closable.`],["Alt + key (`&General`)",`Selects that tab and moves focus to it (Control + Option + key on Apple platforms).`]],H=[[`Roles`,'`tablist`, `tab` (a `<button>`) and `tabpanel`, with `aria-orientation="vertical"` for `start` and `end` placement.'],[`State`,"`aria-selected` on the tabs. `aria-controls` links a tab to its panel, and `aria-labelledby` names the panel after its tab."],[`Focus`,'The strip has one Tab stop, on the selected tab. A panel with no focusable content receives focus itself (`tabindex="0"`), so its text can be reached.'],[`Disabled tabs`,'`aria-disabled="true"`. The arrow keys skip these tabs.'],[`Close button`,'Not a Tab stop and hidden from screen readers, because a button inside a tab would be a control within a control. Delete closes the tab, and `aria-keyshortcuts="Delete"` announces it. Its tooltip comes from `uiLocale`.'],[`Scroll buttons`,`These are for pointer use only and are hidden from screen readers. The arrow keys reach every tab and scroll it into view.`]],U=[[`.mx-tabs`,"The root. `data-placement`, `data-variant`, `data-size`, `data-stretch`, `data-overflow`, `data-scroll-buttons`, `data-disabled`."],[`.mx-tabs__strip, .mx-tabs__list`,`The strip and its tab list, which is the scrolling box.`],[`.mx-tabs__tab`,"A tab: `aria-selected`, `aria-disabled`, `data-closable`."],[`.mx-tabs__icon, .mx-tabs__label, .mx-tabs__badge, .mx-tabs__close`,`The parts of a tab.`],[`.mx-tabs__scroll`,"A scroll button: `data-direction` (`back`, `forward`), and `data-end` when it cannot scroll further."],[`.mx-tabs__panels, .mx-tabs__panel`,`The panels and a panel (the tab's own element).`]],W=[[`tabs.container, tabs.strip, tabs.list, tabs.scroll, tabs.scroll-icon`,"Units: the root, the strip with its line along the panel (`bottom`, `start`, `end`; the pill tray: `pill`, `pill-bottom` …), the tab row, the scroll buttons and their glyph."],[`tabs.tab, tabs.label, tabs.icon, tabs.badge, tabs.close, tabs.close-icon`,"Units: a tab in each state (`hover`, `pressed`, `selected`, `disabled`, `focus`; in the pill variant `pill`, `pill-hover` …) and its parts."],[`tabs.indicator, tabs.separator, tabs.panel`,"Units: the line variant indicator (`vertical`, `hover`, `selected`, `selected-disabled`), a divider between tabs, and the panel (`pill`, `pill-across`, `focus`)."],[`tabs.height.*, tabs.pill-height.*, tabs.padding.*, tabs.font-size.*, tabs.line-height.*, tabs.indicator-inset.*`,`Sizes per size class.`],[`tabs.pill-gap, tabs.tab-overlap, tabs.indicator-offset, tabs.indicator-inset-vertical, tabs.close-pull, tabs.vertical-width`,`Layout measurements: the gap between pills, the offset over the strip line, the indicator, the close button, and the width of a vertical strip.`],[`tabs.curve-display, tabs.curve-size, tabs.curve-frame-width, tabs.curve-frame-color`,`Outward curves at the corners of the selected tab on the panel side, in its fill color.`]];function G(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`Tabs display one panel at a time below a tab strip. You can define them in JSX or programmatically, and they support closable tabs, icons and badges, scroll buttons when tabs overflow, four placements, and panels that are created on first display.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { Tabs, Tab } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The children of a `<Tab>` are its panel. `value` is the `key` of the selected tab, or its index, and `x-model` provides two-way binding. When you create the component with `new`, add, insert and remove tabs programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`closable`,title:`Closable tabs`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`closable` adds a close button to every tab, and a tab's own `closable` takes precedence. Delete or a middle-click closes the focused or hovered tab. `onClose` can cancel the action, for example to confirm unsaved changes.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`Closable.tsx`),stack:!0,runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`overflow`,title:`Overflow`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"When tabs do not fit, arrow buttons scroll the strip (`scrollButtons`, on by default). The selected tab and the focused tab scroll into view.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`ManyTabs.tsx`),stack:!0,runover:{},childs:[e(A,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`fill`,title:`Filling the panel`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"In tabs given a height, the shown panel fills the room under the strip, and content longer than the panel scrolls inside it, so the scroll bar stands at the panel's edge. A panel that holds only a part that scrolls by itself (`DataGrid`, `PivotGrid`, `TreeView`, `ScrollView`, `Scheduler`, `Chat`, `Diagram`, `TabDocumentManager`, `SplitContainer`, `DockPanel`, `TileView` or a scrolling `Panel`) drops its padding and gives the part all its room, so the part's own scroll bar is at the edge too. `padding` on the tabs or on a tab sets the space for any content and takes precedence.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"With other content beside it, or in tabs without a height, a control with `flush` sits on the panel's edges over the padding, right under the tabs, and what stands beside it keeps the padding (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`FillingPanels.tsx`),stack:!0,runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`placement`,title:`Placement`,runover:{},childs:[e(o,{files:F(`Placement.tsx`),stack:!0,runover:{},childs:[e(M,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`activation`,title:`Manual activation`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:'By default, an arrow key selects the tab it moves to. With `activation="manual"`, it only moves focus, and Enter or Space selects the tab. This works better when a panel is slow to display.',runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`ManualActivation.tsx`),runover:{},childs:[e(O,{runover:{},childs:[]})]})]});t.controls.add(m);let h=e(a,{anchor:`content`,title:`Icons, badges and disabled tabs`,runover:{},childs:[e(o,{files:F(`IconsAndBadges.tsx`),stack:!0,runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(h);let g=e(a,{anchor:`look`,title:`Variants and sizes`,runover:{},childs:[e(o,{files:F(`VariantsAndSizes.tsx`),stack:!0,runover:{},childs:[e(P,{runover:{},childs:[]})]})]});t.controls.add(g);let _=e(a,{anchor:`lazy`,title:`Lazy panels`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A panel is created the first time it is shown and then kept, so user input is preserved (`lazy`, on by default). `lazy={false}` creates every panel immediately. A tab with a `content` factory and `keepAlive={false}` has its content disposed while hidden and recreated when shown. JSX children are created once by the page, so they are always kept.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`LazyPanels.tsx`),stack:!0,runover:{},childs:[e(E,{runover:{},childs:[]})]})]});t.controls.add(_);let y=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:V,runover:{},childs:[]})]});t.controls.add(y);let b=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:H,runover:{},childs:[]})]});t.controls.add(b);let x=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Tabs have one string of their own, the close button tooltip `uiLocale.strings.close`. Every tab updates immediately when it changes.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:F(`Localization.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(x);let w=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:U,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:W,runover:{},childs:[]})]});t.controls.add(w);let k=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Tabs props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:I,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Tab props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:L,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:R,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:z,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:B,runover:{},childs:[]})]});t.controls.add(k)}}})}export{G as default};