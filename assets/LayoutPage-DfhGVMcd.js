import{$n as e,At as t,Bt as n,C as r,Ht as i,I as a,It as o,J as s,Mt as c,N as l,Ot as u,P as d,Rn as f,U as p,Vt as m,Xn as h,at as g,ct as ee,er as _,et as v,it as te,jt as y,lr as ne,n as b,rr as x,st as S,tr as C}from"./next-id-CYBuPU0a.js";import{t as w}from"./TextBox-B6d7I4pk.js";import{t as re}from"./CheckBox-DZUXAL_t.js";import{t as ie}from"./DropDown-CCdO3BwL.js";import{n as T,r as ae}from"./PanelContent-NKQo0m4j.js";import{t as oe}from"./Slider-CjZX8d1V.js";import{n as E,t as D}from"./responsive-DqomrxZx.js";import{t as O}from"./Panel-Ds4lEJ-R.js";import{n as k,r as A,t as j}from"./Stack-B4tMrwbN.js";import{t as M}from"./SplitContainer-BInbWdW1.js";import{i as N,n as P,o as se,r as F,t as I}from"./docs-DzjEcYzO.js";import{t as ce}from"./sources-BXVvOiIY.js";import{t as le}from"./kit-texts-CnXgDQ7M.js";function ue(e){let t=[],n=0,r=``;for(let i of e)i===`(`?n++:i===`)`&&n--,/\s/.test(i)&&n===0?(r&&t.push(r),r=``):r+=i;return r&&t.push(r),t}function de(e){if(typeof e==`number`||/^-?\d*\.?\d+$/.test(e))return`${e}px`;let t=/^(\d*\.?\d*)\*$/.exec(e);return t?`${t[1]||`1`}fr`:e}function L(e){return e==null?``:typeof e==`number`?e>0?`repeat(${Math.floor(e)}, minmax(0, 1fr))`:``:(typeof e==`string`?ue(e.trim()):e).map(de).join(` `)}var fe=[`rows`,`columns`,`gap`,`rowGap`,`columnGap`,`padding`,`autoRows`,`autoColumns`,`flow`,`align`,`justify`,`inline`],R=[`row`,`column`,`rowSpan`,`columnSpan`],pe=[`grid-row-start`,`grid-row-end`,`grid-column-start`,`grid-column-end`],z=Symbol(`mx.grid`),me=Symbol(`mx.grid.breakpoints`),B={rows:(e,t)=>u(e,`grid-template-rows`,L(t)),columns:(e,t)=>u(e,`grid-template-columns`,L(t)),autoRows:(e,t)=>u(e,`grid-auto-rows`,L(typeof t==`number`?[t]:t)),autoColumns:(e,t)=>u(e,`grid-auto-columns`,L(typeof t==`number`?[t]:t)),gap:(e,t)=>k(e,`--_gap`,t),rowGap:(e,t)=>k(e,`--_row-gap`,t),columnGap:(e,t)=>k(e,`--_column-gap`,t),padding:(e,t)=>T(e,t),flow:(e,t)=>u(e,`grid-auto-flow`,t??``),align:(e,t)=>c(e,`data-align`,t??`stretch`),justify:(e,t)=>c(e,`data-justify`,t??`stretch`)},V=Object.keys(B);function H(e){return typeof e==`number`||typeof e==`string`?String(e):``}function U(e){let t=Number(e);return t>1?`span ${Math.floor(t)}`:``}var W=class extends r{constructor(e){super(`div`,e);let t=this.props??{};this.class.add(`mx-grid`);for(let e of V)this.observeProperty(e,t=>B[e](this,this.at(t)));this.observeProperty(`inline`,e=>y(this,`data-inline`,!!e));for(let e of fe)t[e]!==void 0&&this.bindProperty(e,t[e]);this.settings,this.childs?.length&&this.controls.add(...this.childs)}get rows(){return this.getProperty(`rows`)}set rows(e){this.assignProperty(`rows`,e)}get columns(){return this.getProperty(`columns`)}set columns(e){this.assignProperty(`columns`,e)}get gap(){return this.getProperty(`gap`)}set gap(e){this.assignProperty(`gap`,e)}get rowGap(){return this.getProperty(`rowGap`)}set rowGap(e){this.assignProperty(`rowGap`,e)}get columnGap(){return this.getProperty(`columnGap`)}set columnGap(e){this.assignProperty(`columnGap`,e)}get padding(){return this.getProperty(`padding`)}set padding(e){this.assignProperty(`padding`,e)}get autoRows(){return this.getProperty(`autoRows`)}set autoRows(e){this.assignProperty(`autoRows`,e)}get autoColumns(){return this.getProperty(`autoColumns`)}set autoColumns(e){this.assignProperty(`autoColumns`,e)}get flow(){return this.getProperty(`flow`)??`row`}set flow(e){this.assignProperty(`flow`,e)}get align(){return this.getProperty(`align`)??`stretch`}set align(e){this.assignProperty(`align`,e)}get justify(){return this.getProperty(`justify`)??`stretch`}set justify(e){this.assignProperty(`justify`,e)}get inline(){return!!this.getProperty(`inline`)}set inline(e){this.assignProperty(`inline`,e,Boolean)}get breakpoint(){return this.breakpoints.breakpoint}cellOf(e){let t={};for(let n of R){let r=this.settings.get(e,n);r!==void 0&&(t[n]=r)}return t}setCell(e,t){for(let n of R)t[n]!==void 0&&this.settings.set(e,n,t[n])}get settings(){let e=this;return e[z]?e[z]:(e[z]=new A(this,R,{changed:e=>this.placeChild(e),left:e=>{for(let t of pe)u(e,t,``)}}),e[z].addPresent())}placeChild(e){let t=t=>this.at(this.settings.get(e,t));u(e,`grid-row-start`,H(t(`row`))),u(e,`grid-row-end`,U(t(`rowSpan`))),u(e,`grid-column-start`,H(t(`column`))),u(e,`grid-column-end`,U(t(`columnSpan`)))}at(e){return E(e)?this.breakpoints.pick(e):e}get breakpoints(){let e=this;return e[me]??=new D(this,()=>this.redraw())}redraw(){for(let e of V){let t=this.peekProperty(e);E(t)&&B[e](this,this.at(t))}for(let e of this.settings.children)this.placeChild(e)}},he=[`collapsible`,`collapsed`,`padding`,`gap`,`variant`],ge=Symbol(`mx.group-box`),_e=Symbol(`mx.group-box.breakpoints`),G=class extends r{constructor(e){super(`fieldset`,e);let t=this.props??{},n=this.parts;t.text===void 0&&t.title!==void 0&&this.bindProperty(`text`,t.title),this.observeProperty(`text`,e=>this.renderTitle(e)),this.observeProperty(`padding`,e=>T(this,this.at(e))),this.observeProperty(`gap`,e=>k(this,`--_gap`,this.at(e))),this.observeProperty(`variant`,e=>c(this,`data-variant`,e??`outline`)),this.observeProperty(`collapsible`,()=>this.renderToggle()),this.observeProperty(`collapsed`,e=>{this.renderCollapsed(),n.ready&&this.peekProperty(`collapsible`)&&n.toggled.fire({collapsed:!!e,byUser:n.byUser,source:this})});for(let e of he)t[e]!==void 0&&this.bindProperty(e,t[e]);t.onToggled&&this.onToggled(t.onToggled),n.ready=!0,this.childs?.length&&this.controls.add(...this.childs),this.motif.setDisposable(()=>n.toggled.dispose())}get title(){return this.text}set title(e){this.text=e}get collapsible(){return!!this.getProperty(`collapsible`)}set collapsible(e){this.assignProperty(`collapsible`,e,Boolean)}get collapsed(){return!!this.getProperty(`collapsed`)}set collapsed(e){this.assignProperty(`collapsed`,e,Boolean)}get padding(){return this.getProperty(`padding`)}set padding(e){this.assignProperty(`padding`,e)}get gap(){return this.getProperty(`gap`)}set gap(e){this.assignProperty(`gap`,e)}get breakpoint(){return this.breakpoints.breakpoint}get variant(){return this.getProperty(`variant`)??`outline`}set variant(e){this.assignProperty(`variant`,e)}get onToggled(){return this.parts.toggled.event}get legendPart(){return this.parts.legend}get canFocus(){return this.isEnabled&&ee(this)&&(!!this.parts.toggle||te(this))}focus(){if(!this.isEnabled)return!1;this.isCollapsed&&this.change(!1);let e=this.parts;return this.focusFirstStop(this.controls.items)?!0:e.toggle?(v(e.toggle),S(e.toggle)):!1}onAccessKey(){return this.focus()}get isCollapsed(){return!!this.peekProperty(`collapsible`)&&!!this.peekProperty(`collapsed`)}get parts(){let e=this;return e[ge]??=this.createParts()}createParts(){this.class.add(`mx-group-box`);let e=m(this,this.controls.items[0]??null,`legend`,`mx-group-box__legend`);return{legend:e,title:n(e,`span`,`mx-group-box__title`),toggle:null,byUser:!1,ready:!1,toggled:new h}}focusFirstStop(e){for(let t of e)if(!(t===this.parts.legend||t instanceof r&&t.isWindow)&&(f(t.element)?this.focusStop(t):this.focusFirstStop(t.controls.items)))return!0;return!1}focusStop(e){return(!(e instanceof r)||ne(()=>e.tabStop))&&p(e)&&(v(e),S(e))?!0:s(e,`stop`)}change(e){let t=this.parts;t.byUser=!0;try{this.changeProperty(`collapsed`,e)}finally{t.byUser=!1}}at(e){return E(e)?this.breakpoints.pick(e):e}get breakpoints(){let e=this;return e[_e]??=new D(this,()=>this.redraw())}redraw(){T(this,this.at(this.peekProperty(`padding`))),k(this,`--_gap`,this.at(this.peekProperty(`gap`)))}renderTitle(e){let n=l(e??``);this.setAccessKey(n.key),d(this.parts.title,n),t(this.parts.legend,!!n.text)}renderToggle(){let e=this.parts,t=!!this.peekProperty(`collapsible`);if(y(this,`data-collapsible`,t),t&&!e.toggle){let t=n(e.legend,`button`,`mx-group-box__toggle`);t.attr.add({type:`button`}),o(t,`chevron-down`,`mx-group-box__chevron`),t.controls.add(e.title),t.motif.on(`click`,()=>this.change(!this.peekProperty(`collapsed`))),e.toggle=t}else!t&&e.toggle&&(e.legend.controls.add(e.title),i(e.toggle),e.toggle=null);this.renderCollapsed()}renderCollapsed(){let e=this.parts,t=this.isCollapsed;t&&e.toggle&&g(this)&&!g(e.legend)&&v(e.toggle),y(this,`data-collapsed`,t),e.toggle&&c(e.toggle,`aria-expanded`,String(!t))}},ve=[`gap`,`padding`],ye=[`dock`,`left`,`top`,`right`,`bottom`],be=new Set([`top`,`bottom`,`start`,`end`,`fill`,`float`]),K=[[`left`,`left`],[`top`,`inset-block-start`],[`right`,`right`],[`bottom`,`inset-block-end`]],q={top:`margin-block-end`,bottom:`margin-block-start`,start:`margin-inline-end`,end:`margin-inline-start`},J=Symbol(`mx.dock-panel`),xe=Symbol(`mx.dock-panel.breakpoints`);function Se(e){return typeof e==`number`?`${e}px`:typeof e==`string`?e:``}var Y=class extends r{constructor(e){super(`div`,e);let t=this.props??{};this.class.add(`mx-dock-panel`),this.observeProperty(`gap`,()=>this.arrange()),this.observeProperty(`padding`,e=>T(this,this.at(e)));for(let e of ve)t[e]!==void 0&&this.bindProperty(e,t[e]);this.settings,this.childs?.length&&this.controls.add(...this.childs)}get gap(){return this.getProperty(`gap`)}set gap(e){this.assignProperty(`gap`,e)}get padding(){return this.getProperty(`padding`)}set padding(e){this.assignProperty(`padding`,e)}get breakpoint(){return this.breakpoints.breakpoint}dockOf(e){let t=this.at(this.settings.get(e,`dock`));return t&&be.has(t)?t:`fill`}setDock(e,t){this.settings.set(e,`dock`,t)}setAnchors(e,t){for(let[n]of K)t[n]!==void 0&&this.settings.set(e,n,t[n])}get settings(){let e=this;return e[J]?e[J]:(e[J]=new A(this,ye,{changed:()=>this.arrange(),left:e=>{this.clear(e),this.arrange()}}),e[J].addPresent())}arrange(){let e=this.settings.children,t=e.map(e=>this.dockOf(e)),n=e=>t.filter(t=>t===e).length,[r,i,a,o]=[n(`top`),n(`bottom`),n(`start`),n(`end`)],s=(e,t)=>[...Array(e).fill(`auto`),`minmax(0, 1fr)`,...Array(t).fill(`auto`)].join(` `);u(this,`grid-template-rows`,s(r,i)),u(this,`grid-template-columns`,s(a,o));let l=ae(this.at(this.peekProperty(`gap`))),[d,f,p,m]=[0,0,0,0];e.forEach((e,n)=>{let s=t[n],u=(e,t)=>`${e+1} / ${-(t+1)}`,h=``,g=``;s===`top`?[h,g]=[`${d+1} / ${++d+1}`,u(p,m)]:s===`bottom`?[h,g]=[`${-(f+2)} / ${-++f}`,u(p,m)]:s===`start`?[h,g]=[u(d,f),`${p+1} / ${++p+1}`]:s===`end`?[h,g]=[u(d,f),`${-(m+2)} / ${-++m}`]:s===`fill`&&([h,g]=[u(r,i),u(a,o)]),c(e,`data-mx-dock`,s),this.write(e,`grid-row`,h),this.write(e,`grid-column`,g);for(let[t,n]of Object.entries(q))this.write(e,n,t===s?l:``);for(let[t,n]of K)this.write(e,n,s===`float`?Se(this.at(this.settings.get(e,t))):``)})}clear(e){c(e,`data-mx-dock`,null);for(let t of[`grid-row`,`grid-column`,...Object.values(q),...K.map(([,e])=>e)])this.write(e,t,``)}write(e,t,n){u(e,t,n)}at(e){return E(e)?this.breakpoints.pick(e):e}get breakpoints(){let e=this;return e[xe]??=new D(this,()=>this.redraw())}redraw(){T(this,this.at(this.peekProperty(`padding`))),this.arrange()}},Ce=`import { reactive } from '@motifx/core';\r
import { Button, DockPanel, Panel, Stack, TextBox, type Dock } from '@motifx-community/ui';\r
\r
const FOLDERS = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam', 'Trash'];\r
const FRAME = 'border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);';\r
const BAR = 'background: var(--mx-color-bg-bar);';\r
const LAYER = 'background: var(--mx-color-bg-layer);';\r
\r
/** A mail app laid out with DockPanel: a header, a sidebar that changes sides, a status bar, a float button and a panel added programmatically. */\r
export default function AppShell() {\r
  const s = reactive({ side: 'start' as Dock, messages: 3 });\r
  let shell: DockPanel | null = null;\r
  let notes: Panel | null = null;\r
\r
  const toggleNotes = () => {\r
    if (notes) {\r
      shell?.controls.remove(notes);\r
      notes = null;\r
      return;\r
    }\r
    notes = new Panel({ dock: 'end', padding: 'sm' });\r
    notes.element.setAttribute('style', \`inline-size: 9rem; \${LAYER}\`);\r
    notes.element.classList.add('layout-notes');\r
    notes.controls.add(<span>Notes, added programmatically.</span>);\r
    shell?.controls.add(notes);\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text={() => \`Sidebar: \${s.side}\`} size="sm" variant="outline" onclick={() => (s.side = s.side === 'start' ? 'end' : 'start')} />\r
        <Button text="Notes panel programmatically" size="sm" variant="outline" onclick={toggleNotes} />\r
      </Stack>\r
      <DockPanel class="layout-shell" ref={(c: DockPanel) => (shell = c)} style={\`block-size: 22rem; inline-size: 100%; overflow: hidden; \${FRAME}\`}>\r
        <Stack dock="top" orientation="horizontal" align="center" gap="sm" padding="xs sm" style={BAR}>\r
          <strong>Mail</strong>\r
          <TextBox label="Search mail" labelMode="hidden" placeholder="Search" grow />\r
          <Button text="New" tone="accent" onclick={() => s.messages++} />\r
        </Stack>\r
        <Panel class="layout-side" dock={() => s.side} scrollable="vertical" padding="xs" text="Mailboxes" style={\`inline-size: 11rem; \${LAYER}\`}>\r
          <Stack gap="xxs">\r
            {FOLDERS.map((f) => (\r
              <Button key={f} text={f} variant="ghost" stretch />\r
            ))}\r
          </Stack>\r
        </Panel>\r
        <Stack class="layout-status" dock="bottom" orientation="horizontal" justify="space-between" padding="xxs sm" style={BAR}>\r
          <span>Ready</span>\r
          <span>{() => \`\${s.messages} messages\`}</span>\r
        </Stack>\r
        <Panel class="layout-content" text="Message" scrollable padding="md">\r
          <h3 style="margin-block-start: 0">Welcome</h3>\r
          <p>The header, the folders and the status bar are docked; this panel fills the rest and scrolls on its own.</p>\r
          <p>Switch the sidebar to the other side, or add a panel programmatically: the layout follows at once.</p>\r
        </Panel>\r
        <Button class="layout-help" dock="float" right={16} bottom={48} text="Help" variant="outline" />\r
      </DockPanel>\r
    </>\r
  );\r
}\r
`,we=`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, DropDown, Stack, TextBox, type StackAlign } from '@motifx-community/ui';\r
\r
const ALIGNS: StackAlign[] = ['control', 'center', 'end'];\r
\r
/** A row of fields, a check box and a button on the controls' line, and the same row aligned in the middle or at the end. */\r
export default function ControlLine() {\r
  const s = reactive({ align: 'control' as StackAlign, help: true });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Align">\r
        {ALIGNS.map((a) => (\r
          <Button key={a} text={a} size="sm" variant={() => (s.align === a ? 'solid' : 'ghost')} aria-pressed={() => s.align === a} onclick={() => (s.align = a)} />\r
        ))}\r
        <Button text="help text" size="sm" toggle x-model={() => s.help} variant="outline" />\r
      </Stack>\r
      <Stack orientation="horizontal" gap="sm" align={() => s.align}>\r
        <TextBox label="Customer" placeholder="Name or city" helpText={() => (s.help ? 'Two letters at least' : '')} grow />\r
        <DropDown label="Status" items={['Open', 'Shipped', 'Closed']} value="Open" />\r
        <CheckBox label="Archived too" />\r
        <Button text="Search" />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,Te=`import { reactive } from '@motifx/core';\r
import { Button, Grid, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A form on a Grid whose column count follows state; Street and the buttons span columns. */\r
export default function GridForm() {\r
  const s = reactive({ columns: 2 });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Columns">\r
        {[1, 2, 3].map((n) => (\r
          <Button key={n} text={\`\${n} column\${n > 1 ? 's' : ''}\`} size="sm" variant={() => (s.columns === n ? 'solid' : 'ghost')} aria-pressed={() => s.columns === n} onclick={() => (s.columns = n)} />\r
        ))}\r
      </Stack>\r
      <Grid class="layout-form" columns={() => s.columns} gap="sm" align="end" style="inline-size: 100%">\r
        <TextBox label="First name" stretch />\r
        <TextBox label="Last name" stretch />\r
        <TextBox label="Street" stretch column={1} columnSpan={() => Math.min(2, s.columns)} />\r
        <TextBox label="City" stretch />\r
        <TextBox label="Postal code" stretch />\r
        <Stack orientation="horizontal" justify="end" gap="xs" column="1" columnSpan={() => s.columns}>\r
          <Button text="Cancel" variant="ghost" />\r
          <Button text="Save" tone="accent" />\r
        </Stack>\r
      </Grid>\r
    </>\r
  );\r
}\r
`,Ee=`import { Grid, Panel } from '@motifx-community/ui';\r
\r
/** A fixed column and two flexible ones, a fixed row, and a child placed by row and column. */\r
export default function GridTracks() {\r
  return (\r
    <Grid class="layout-tracks" columns="120 * 2*" rows="auto 4rem" gap="xs" style="inline-size: 100%">\r
      <Panel variant="card" padding="xs">120px</Panel>\r
      <Panel variant="card" padding="xs">1fr</Panel>\r
      <Panel variant="card" padding="xs">2fr</Panel>\r
      <Panel variant="card" padding="xs" column={2} columnSpan={2}>\r
        row 2, columns 2–3\r
      </Panel>\r
    </Grid>\r
  );\r
}\r
`,De=`import { reactive } from '@motifx/core';\r
import { Button, Grid, GroupBox, TextBox } from '@motifx-community/ui';\r
\r
/** A group with an access key that is enabled from state, and one that opens and closes. */\r
export default function GroupBoxes() {\r
  const s = reactive({ editing: true });\r
  return (\r
    <>\r
      <Button text="Enabled" size="sm" variant="outline" toggle x-model={() => s.editing} />\r
      <Grid columns="* *" gap="md" style="inline-size: 100%" align="start">\r
        <GroupBox title="&Address" enabled={() => s.editing}>\r
          <TextBox label="Street" stretch />\r
          <TextBox label="City" stretch />\r
        </GroupBox>\r
        <GroupBox title="More &options" collapsible collapsed>\r
          <TextBox label="Coupon" stretch />\r
          <TextBox label="Gift note" stretch />\r
        </GroupBox>\r
      </Grid>\r
    </>\r
  );\r
}\r
`,Oe=`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of the kit; the splitters on the page take the new name at once. */\r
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
        The splitter is named <output class="layout-resize">{() => kitTexts.strings.resize}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,ke=`import { reactive } from '@motifx/core';\r
import { Button, Panel, SplitContainer, Stack, type SplitPanel, type SplitPosition } from '@motifx-community/ui';\r
\r
const FOLDERS = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam', 'Trash'];\r
const FRAME = 'border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);';\r
const LAYER = 'background: var(--mx-color-bg-layer);';\r
\r
/** A split container inside another: a position bound with x-model, minimum sizes, a fixed pane, and hiding a pane programmatically. */\r
export default function NestedSplit() {\r
  const s = reactive({ tree: 180 as SplitPosition, fixed: 'first' as SplitPanel, log: '' });\r
  let outer: SplitContainer | null = null;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Hide folders" size="sm" variant="outline" onclick={() => outer?.collapse('first')} />\r
        <Button text="Restore" size="sm" variant="outline" onclick={() => outer?.restore()} />\r
        <Button text={() => \`fixedPanel: \${s.fixed}\`} size="sm" variant="outline" onclick={() => (s.fixed = s.fixed === 'first' ? 'none' : 'first')} />\r
        <output class="layout-split-out">{() => \`position: \${s.tree}\`}</output>\r
        <output class="layout-split-log">{() => s.log}</output>\r
      </Stack>\r
      <SplitContainer\r
        class="layout-split"\r
        ref={(c: SplitContainer) => (outer = c)}\r
        position={180}\r
        fixedPanel={() => s.fixed}\r
        firstMinSize={120}\r
        secondMinSize={200}\r
        x-model={() => s.tree}\r
        onSplitterMoved={(e: { position: SplitPosition; byUser: boolean; collapsed: SplitPanel }) => (s.log = \`moved\${e.byUser ? ' by you' : ''}\${e.collapsed !== 'none' ? \`, \${e.collapsed} hidden\` : ''}\`)}\r
        style={\`block-size: 20rem; inline-size: 100%; \${FRAME}\`}\r
      >\r
        <Panel text="Folders" scrollable padding="sm" style={LAYER}>\r
          <Stack gap="xxs">\r
            {FOLDERS.map((f) => (\r
              <Button key={f} text={f} variant="ghost" stretch />\r
            ))}\r
          </Stack>\r
        </Panel>\r
        <SplitContainer orientation="vertical" position="65%" secondMinSize={48}>\r
          <Panel text="Editor" scrollable padding="sm">\r
            <p>Drag the splitters, or Tab to one and use the arrow keys, Home, End and Enter.</p>\r
          </Panel>\r
          <Panel text="Output" scrollable padding="sm" style={LAYER}>\r
            <code>Build finished in 1.2 s.</code>\r
          </Panel>\r
        </SplitContainer>\r
      </SplitContainer>\r
    </>\r
  );\r
}\r
`,Ae=`import { Panel, Stack } from '@motifx-community/ui';\r
\r
/** A named panel that scrolls, a card and an outline. */\r
export default function Panels() {\r
  return (\r
    <>\r
      <Panel class="layout-scroll" text="Terms" scrollable="vertical" padding="md" variant="outline" style="block-size: 8rem; inline-size: 18rem">\r
        <Stack gap="sm">\r
          <span>1. The service is offered as it is.</span>\r
          <span>2. You keep the rights to what you upload.</span>\r
          <span>3. We may change these terms with a notice of 30 days.</span>\r
          <span>4. Either side may end the agreement at any time.</span>\r
          <span>5. The law of the place you live in applies.</span>\r
        </Stack>\r
      </Panel>\r
      <Panel variant="card" padding="md">\r
        A card\r
      </Panel>\r
      <Panel variant="outline" padding="md">\r
        An outline\r
      </Panel>\r
    </>\r
  );\r
}\r
`,je=`import type { Component } from '@motifx/core';\r
import { Button, Grid, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** Buttons added to a Stack with \`controls.add\`, and a Grid built with \`new\`. */\r
export default function Programmatic() {\r
  let added = 0;\r
  let bar: Stack | null = null;\r
\r
  const addButton = () => bar?.controls.add(new Button({ text: \`Button \${++added}\`, variant: 'outline', grow: added % 3 === 0 }));\r
\r
  const buildProgrammatic = (host: Component<HTMLDivElement>) => {\r
    const grid = new Grid({ columns: '* *', gap: 'xs' });\r
    grid.element.classList.add('layout-coded');\r
    grid.controls.add(\r
      new TextBox({ label: 'From', stretch: true }),\r
      new TextBox({ label: 'To', stretch: true }),\r
      new TextBox({ label: 'Subject', stretch: true, columnSpan: 2 }),\r
    );\r
    host.controls.add(grid);\r
  };\r
\r
  return (\r
    <>\r
      <Stack ref={(c: Stack) => (bar = c)} orientation="horizontal" gap="sm" wrap align="center" style="inline-size: 100%">\r
        <Button text="Add a button" tone="accent" onclick={addButton} />\r
      </Stack>\r
      <div style="inline-size: 100%" ref={(c: Component<HTMLDivElement>) => buildProgrammatic(c)} />\r
    </>\r
  );\r
}\r
`,Me=`import { createSignal, reactive } from '@motifx/core';\r
import { Button, DockPanel, Grid, Panel, Slider, Stack } from '@motifx-community/ui';\r
\r
/**\r
 * A page laid out by its own width, not the window's: drag the width (wider than the page's column, it scrolls sideways).\r
 * The folders move from the side to the top, the cards go from three columns to one, the first card spans the row in\r
 * between, and the gaps narrow.\r
 */\r
export default function ResponsiveLayout() {\r
  const s = reactive({ width: 1000 });\r
  const cards = createSignal<Grid | null>(null);\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control" gap="md">\r
        <Slider label="Width" x-model={() => s.width} min={320} max={1200} step={10} style="inline-size: 16rem" />\r
        <output class="layout-breakpoint">{() => \`\${s.width} px, the cards at \${cards.value?.breakpoint ?? '…'}\`}</output>\r
      </Stack>\r
      <Panel scrollable="horizontal" text="Responsive page" style="inline-size: 100%">\r
        <Panel variant="outline" class="layout-responsive" style={() => \`inline-size: \${s.width}px\`}>\r
          <DockPanel gap={{ xs: 'xs', md: 'sm' }} padding="sm">\r
            <Stack dock={{ xs: 'top', md: 'start' }} orientation={{ xs: 'horizontal', md: 'vertical' }} wrap={{ xs: true, md: false }} gap="xs" role="group" aria-label="Folders">\r
              <Button text="Inbox" size="sm" variant="outline" />\r
              <Button text="Drafts" size="sm" variant="outline" />\r
              <Button text="Sent" size="sm" variant="outline" />\r
              <Button text="Archive" size="sm" variant="outline" />\r
            </Stack>\r
            <Grid columns={{ xs: 1, sm: 2, lg: 3 }} gap={{ xs: 'xs', md: 'sm' }} ref={(grid: Grid) => (cards.value = grid)}>\r
              <Panel variant="card" padding="sm" columnSpan={{ xs: 1, sm: 2, lg: 1 }}>\r
                <Stack gap="xs">\r
                  <strong>Orders</strong>\r
                  <span>128 this week, 12 waiting to ship.</span>\r
                </Stack>\r
              </Panel>\r
              <Panel variant="card" padding="sm">\r
                <Stack gap="xs">\r
                  <strong>Returns</strong>\r
                  <span>4 open, 2 of them waiting for the parcel.</span>\r
                </Stack>\r
              </Panel>\r
              <Panel variant="card" padding="sm">\r
                <Stack gap="xs">\r
                  <strong>Reviews</strong>\r
                  <span>31 new, the average is 4.6 stars.</span>\r
                </Stack>\r
              </Panel>\r
              <Panel variant="card" padding="sm">\r
                <Stack gap="xs">\r
                  <strong>Stock</strong>\r
                  <span>6 products are below their reorder level.</span>\r
                </Stack>\r
              </Panel>\r
              <Panel variant="card" padding="sm">\r
                <Stack gap="xs">\r
                  <strong>Support</strong>\r
                  <span>9 tickets open, the oldest is 2 days old.</span>\r
                </Stack>\r
              </Panel>\r
            </Grid>\r
          </DockPanel>\r
        </Panel>\r
      </Panel>\r
    </>\r
  );\r
}\r
`,Ne=`import { reactive } from '@motifx/core';\r
import { Button, Grid, Panel, Stack } from '@motifx-community/ui';\r
\r
const STEPS = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;\r
const FRAME = 'border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);';\r
\r
/** A gap from the spacing steps, a gap in pixels with a two-value padding, and a gap as a CSS length. */\r
export default function Spacing() {\r
  const s = reactive({ gap: 'sm' as string });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Gap">\r
        {STEPS.map((step) => (\r
          <Button key={step} text={step} size="sm" variant={() => (s.gap === step ? 'solid' : 'ghost')} aria-pressed={() => s.gap === step} onclick={() => (s.gap = step)} />\r
        ))}\r
      </Stack>\r
      <Stack class="layout-gap-demo" orientation="horizontal" gap={() => s.gap} padding="xs">\r
        <Panel variant="card" padding="sm">A</Panel>\r
        <Panel variant="card" padding="sm">B</Panel>\r
        <Panel variant="card" padding="sm">C</Panel>\r
      </Stack>\r
      <Stack orientation="horizontal" gap={12} padding="xs md" style={FRAME}>\r
        <Panel variant="card" padding="sm">12 pixels apart</Panel>\r
        <Panel variant="card" padding="sm">padding xs md</Panel>\r
      </Stack>\r
      <Grid columns="* *" gap="1.5rem" style="inline-size: 100%">\r
        <Panel variant="card" padding="sm">1.5rem apart</Panel>\r
        <Panel variant="card" padding="sm">in a Grid</Panel>\r
      </Grid>\r
    </>\r
  );\r
}\r
`,Pe=`import { reactive } from '@motifx/core';\r
import { Button, Panel, Stack, TextBox, type LayoutAlign, type StackJustify } from '@motifx-community/ui';\r
\r
const ALIGNS: LayoutAlign[] = ['start', 'center', 'end', 'stretch', 'baseline'];\r
const JUSTIFIES: StackJustify[] = ['start', 'center', 'end', 'space-between', 'space-evenly'];\r
const FRAME = 'border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);';\r
\r
/** A Stack's orientation, align, justify, wrap and reverse, and a child that grows. */\r
export default function StackOptions() {\r
  const s = reactive({\r
    orientation: 'horizontal' as 'horizontal' | 'vertical',\r
    align: 'center' as LayoutAlign,\r
    justify: 'start' as StackJustify,\r
    wrap: false,\r
    reverse: false,\r
  });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Orientation">\r
        {(['horizontal', 'vertical'] as const).map((o) => (\r
          <Button key={o} text={o} size="sm" variant={() => (s.orientation === o ? 'solid' : 'ghost')} aria-pressed={() => s.orientation === o} onclick={() => (s.orientation = o)} />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Align">\r
        {ALIGNS.map((a) => (\r
          <Button key={a} text={a} size="sm" variant={() => (s.align === a ? 'solid' : 'ghost')} aria-pressed={() => s.align === a} onclick={() => (s.align = a)} />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Justify">\r
        {JUSTIFIES.map((j) => (\r
          <Button key={j} text={j} size="sm" variant={() => (s.justify === j ? 'solid' : 'ghost')} aria-pressed={() => s.justify === j} onclick={() => (s.justify = j)} />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="wrap" size="sm" toggle x-model={() => s.wrap} variant="outline" />\r
        <Button text="reverse" size="sm" toggle x-model={() => s.reverse} variant="outline" />\r
      </Stack>\r
      <Stack\r
        class="layout-stack-demo"\r
        orientation={() => s.orientation}\r
        align={() => s.align}\r
        justify={() => s.justify}\r
        wrap={() => s.wrap}\r
        reverse={() => s.reverse}\r
        gap="sm"\r
        padding="sm"\r
        style={\`inline-size: 100%; min-block-size: 10rem; \${FRAME}\`}\r
      >\r
        <Panel variant="card" padding="sm">One</Panel>\r
        <Panel variant="card" padding="md">Two, taller</Panel>\r
        <Panel variant="card" padding="sm">Three</Panel>\r
        <TextBox label="Grows" labelMode="hidden" placeholder="I grow" grow />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,Fe=[`Inbox`,`Drafts`,`Sent`,`Archive`,`Spam`,`Trash`],Ie=`border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);`,X=`background: var(--mx-color-bg-bar);`,Z=`background: var(--mx-color-bg-layer);`;function Le(){let e=x({side:`start`,messages:3}),t=null,n=null,r=()=>{if(n){t?.controls.remove(n),n=null;return}n=new O({dock:`end`,padding:`sm`}),n.element.setAttribute(`style`,`inline-size: 9rem; ${Z}`),n.element.classList.add(`layout-notes`),n.controls.add(_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Notes, added programmatically.`)}},1);e.controls.add(t)}},1)),t?.controls.add(n)};return C({initializeComponent:n=>{{let i=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[_(b,{text:()=>`Sidebar: ${e.side}`,size:`sm`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.side=e.side===`start`?`end`:`start`)}},childs:[]}),_(b,{text:`Notes panel programmatically`,size:`sm`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,r)}},childs:[]})]});n.controls.add(i);let a=_(Y,{class:`layout-shell`,ref:e=>t=e,style:`block-size: 22rem; inline-size: 100%; overflow: hidden; ${Ie}`,runover:{},childs:[_(j,{dock:`top`,orientation:`horizontal`,align:`center`,gap:`sm`,padding:`xs sm`,style:X,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Mail`)}},1);e.controls.add(t)}},1),_(w,{label:`Search mail`,labelMode:`hidden`,placeholder:`Search`,grow:!0,runover:{},childs:[]}),_(b,{text:`New`,tone:`accent`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.messages++)}},childs:[]})]}),_(O,{class:`layout-side`,dock:()=>e.side,scrollable:`vertical`,padding:`xs`,text:`Mailboxes`,style:`inline-size: 11rem; ${Z}`,runover:{},childs:[_(j,{gap:`xxs`,runover:{},childs:[_({initializeComponent:e=>{e.bindings.list(()=>Fe??[],e=>_(b,{indexkey:()=>e,text:e,variant:`ghost`,stretch:!0,runover:{},childs:[]}))}})]})]}),_(j,{class:`layout-status`,dock:`bottom`,orientation:`horizontal`,justify:`space-between`,padding:`xxs sm`,style:X,runover:{},childs:[_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Ready`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:t=>{t.bindings.method(()=>`${e.messages} messages`)}},1)]}),_(O,{class:`layout-content`,text:`Message`,scrollable:!0,padding:`md`,runover:{},childs:[_(`h3`,{initializeComponent:e=>{e.style(`margin-block-start: 0`);let t=_(`text`,{initializeComponent:e=>{e.setText(`Welcome`)}},1);e.controls.add(t)}},1),_(`p`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`The header, the folders and the status bar are docked; this panel fills the rest and scrolls on its own.`)}},1);e.controls.add(t)}},1),_(`p`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Switch the sidebar to the other side, or add a panel programmatically: the layout follows at once.`)}},1);e.controls.add(t)}},1)]}),_(b,{class:`layout-help`,dock:`float`,right:16,bottom:48,text:`Help`,variant:`outline`,runover:{},childs:[]})]});n.controls.add(a)}}})}var Re=[`control`,`center`,`end`];function ze(){let e=x({align:`control`,help:!0});return C({initializeComponent:t=>{{let n=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Align`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>Re??[],t=>_(b,{indexkey:()=>t,text:t,size:`sm`,variant:()=>e.align===t?`solid`:`ghost`,"aria-pressed":()=>e.align===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.align=t)}},childs:[]}))}}),_(b,{text:`help text`,size:`sm`,toggle:!0,variant:`outline`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.help,t=>{let n=e;n!=null&&typeof n.help!=`function`&&(n.help=t)})}},childs:[]})]});t.controls.add(n);let r=_(j,{orientation:`horizontal`,gap:`sm`,align:()=>e.align,runover:{},childs:[_(w,{label:`Customer`,placeholder:`Name or city`,helpText:()=>e.help?`Two letters at least`:``,grow:!0,runover:{},childs:[]}),_(ie,{label:`Status`,items:[`Open`,`Shipped`,`Closed`],value:`Open`,runover:{},childs:[]}),_(re,{label:`Archived too`,runover:{},childs:[]}),_(b,{text:`Search`,runover:{},childs:[]})]});t.controls.add(r)}}})}function Be(){let e=0,t=null,n=()=>t?.controls.add(new b({text:`Button ${++e}`,variant:`outline`,grow:e%3==0})),r=e=>{let t=new W({columns:`* *`,gap:`xs`});t.element.classList.add(`layout-coded`),t.controls.add(new w({label:`From`,stretch:!0}),new w({label:`To`,stretch:!0}),new w({label:`Subject`,stretch:!0,columnSpan:2})),e.controls.add(t)};return C({initializeComponent:e=>{{let i=_(j,{ref:e=>t=e,orientation:`horizontal`,gap:`sm`,wrap:!0,align:`center`,style:`inline-size: 100%`,runover:{},childs:[_(b,{text:`Add a button`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,n)}},childs:[]})]});e.controls.add(i);let a=_(`div`,{ref:e=>r(e),initializeComponent:e=>{e.style(`inline-size: 100%`)}});e.controls.add(a)}}})}function Ve(){let t=x({width:1e3}),n=e(null);return C({initializeComponent:e=>{{let r=_(j,{orientation:`horizontal`,wrap:!0,align:`control`,gap:`md`,runover:{},childs:[_(oe,{label:`Width`,min:320,max:1200,step:10,style:`inline-size: 16rem`,runover:{initializeComponent:e=>{e.bindings.model(()=>t.width,e=>{let n=t;n!=null&&typeof n.width!=`function`&&(n.width=e)})}},childs:[]}),_(`output`,{initializeComponent:e=>{e.class.add(`layout-breakpoint`),e.bindings.method(()=>`${t.width} px, the cards at ${n.value?.breakpoint??`…`}`)}},1)]});e.controls.add(r);let i=_(O,{scrollable:`horizontal`,text:`Responsive page`,style:`inline-size: 100%`,runover:{},childs:[_(O,{variant:`outline`,class:`layout-responsive`,style:()=>`inline-size: ${t.width}px`,runover:{},childs:[_(Y,{gap:{xs:`xs`,md:`sm`},padding:`sm`,runover:{},childs:[_(j,{dock:{xs:`top`,md:`start`},orientation:{xs:`horizontal`,md:`vertical`},wrap:{xs:!0,md:!1},gap:`xs`,role:`group`,"aria-label":`Folders`,runover:{},childs:[_(b,{text:`Inbox`,size:`sm`,variant:`outline`,runover:{},childs:[]}),_(b,{text:`Drafts`,size:`sm`,variant:`outline`,runover:{},childs:[]}),_(b,{text:`Sent`,size:`sm`,variant:`outline`,runover:{},childs:[]}),_(b,{text:`Archive`,size:`sm`,variant:`outline`,runover:{},childs:[]})]}),_(W,{columns:{xs:1,sm:2,lg:3},gap:{xs:`xs`,md:`sm`},ref:e=>n.value=e,runover:{},childs:[_(O,{variant:`card`,padding:`sm`,columnSpan:{xs:1,sm:2,lg:1},runover:{},childs:[_(j,{gap:`xs`,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Orders`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`128 this week, 12 waiting to ship.`)}},1);e.controls.add(t)}},1)]})]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(j,{gap:`xs`,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Returns`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`4 open, 2 of them waiting for the parcel.`)}},1);e.controls.add(t)}},1)]})]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(j,{gap:`xs`,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Reviews`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`31 new, the average is 4.6 stars.`)}},1);e.controls.add(t)}},1)]})]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(j,{gap:`xs`,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Stock`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`6 products are below their reorder level.`)}},1);e.controls.add(t)}},1)]})]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(j,{gap:`xs`,runover:{},childs:[_(`strong`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Support`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`9 tickets open, the oldest is 2 days old.`)}},1);e.controls.add(t)}},1)]})]})]})]})]})]});e.controls.add(i)}}})}function He(){let e=x({columns:2});return C({initializeComponent:t=>{{let n=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Columns`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>[1,2,3],t=>_(b,{indexkey:()=>t,text:`${t} column${t>1?`s`:``}`,size:`sm`,variant:()=>e.columns===t?`solid`:`ghost`,"aria-pressed":()=>e.columns===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.columns=t)}},childs:[]}))}})]});t.controls.add(n);let r=_(W,{class:`layout-form`,columns:()=>e.columns,gap:`sm`,align:`end`,style:`inline-size: 100%`,runover:{},childs:[_(w,{label:`First name`,stretch:!0,runover:{},childs:[]}),_(w,{label:`Last name`,stretch:!0,runover:{},childs:[]}),_(w,{label:`Street`,stretch:!0,column:1,columnSpan:()=>Math.min(2,e.columns),runover:{},childs:[]}),_(w,{label:`City`,stretch:!0,runover:{},childs:[]}),_(w,{label:`Postal code`,stretch:!0,runover:{},childs:[]}),_(j,{orientation:`horizontal`,justify:`end`,gap:`xs`,column:`1`,columnSpan:()=>e.columns,runover:{},childs:[_(b,{text:`Cancel`,variant:`ghost`,runover:{},childs:[]}),_(b,{text:`Save`,tone:`accent`,runover:{},childs:[]})]})]});t.controls.add(r)}}})}function Ue(){return _(W,{class:`layout-tracks`,columns:`120 * 2*`,rows:`auto 4rem`,gap:`xs`,style:`inline-size: 100%`,runover:{},childs:[_(O,{variant:`card`,padding:`xs`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`120px`)}},1)]}),_(O,{variant:`card`,padding:`xs`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`1fr`)}},1)]}),_(O,{variant:`card`,padding:`xs`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`2fr`)}},1)]}),_(O,{variant:`card`,padding:`xs`,column:2,columnSpan:2,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`row 2, columns 2–3`)}},1)]})]})}function We(){let e=x({editing:!0});return C({initializeComponent:t=>{{let n=_(b,{text:`Enabled`,size:`sm`,variant:`outline`,toggle:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.editing,t=>{let n=e;n!=null&&typeof n.editing!=`function`&&(n.editing=t)})}},childs:[]});t.controls.add(n);let r=_(W,{columns:`* *`,gap:`md`,style:`inline-size: 100%`,align:`start`,runover:{},childs:[_(G,{title:`&Address`,enabled:()=>e.editing,runover:{},childs:[_(w,{label:`Street`,stretch:!0,runover:{},childs:[]}),_(w,{label:`City`,stretch:!0,runover:{},childs:[]})]}),_(G,{title:`More &options`,collapsible:!0,collapsed:!0,runover:{},childs:[_(w,{label:`Coupon`,stretch:!0,runover:{},childs:[]}),_(w,{label:`Gift note`,stretch:!0,runover:{},childs:[]})]})]});t.controls.add(r)}}})}function Ge(){let e=x({lang:`en`}),t=()=>{e.lang=e.lang===`en`?`tr`:`en`,a.use(e.lang)};return _(j,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[_(b,{text:()=>e.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,t)}},childs:[]}),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`The splitter is named `)}},1);e.controls.add(t);let n=_(`output`,{initializeComponent:e=>{e.class.add(`layout-resize`),e.bindings.method(()=>le.strings.resize)}},1);e.controls.add(n)}},1)]})}var Ke=[`Inbox`,`Drafts`,`Sent`,`Archive`,`Spam`,`Trash`],qe=`border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);`,Q=`background: var(--mx-color-bg-layer);`;function Je(){let e=x({tree:180,fixed:`first`,log:``}),t=null;return C({initializeComponent:n=>{{let r=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[_(b,{text:`Hide folders`,size:`sm`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t?.collapse(`first`))}},childs:[]}),_(b,{text:`Restore`,size:`sm`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>t?.restore())}},childs:[]}),_(b,{text:()=>`fixedPanel: ${e.fixed}`,size:`sm`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.fixed=e.fixed===`first`?`none`:`first`)}},childs:[]}),_(`output`,{initializeComponent:t=>{t.class.add(`layout-split-out`),t.bindings.method(()=>`position: ${e.tree}`)}},1),_(`output`,{initializeComponent:t=>{t.class.add(`layout-split-log`),t.bindings.method(()=>e.log)}},1)]});n.controls.add(r);let i=_(M,{class:`layout-split`,ref:e=>t=e,position:180,fixedPanel:()=>e.fixed,firstMinSize:120,secondMinSize:200,onSplitterMoved:t=>e.log=`moved${t.byUser?` by you`:``}${t.collapsed===`none`?``:`, ${t.collapsed} hidden`}`,style:`block-size: 20rem; inline-size: 100%; ${qe}`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.tree,t=>{let n=e;n!=null&&typeof n.tree!=`function`&&(n.tree=t)})}},childs:[_(O,{text:`Folders`,scrollable:!0,padding:`sm`,style:Q,runover:{},childs:[_(j,{gap:`xxs`,runover:{},childs:[_({initializeComponent:e=>{e.bindings.list(()=>Ke??[],e=>_(b,{indexkey:()=>e,text:e,variant:`ghost`,stretch:!0,runover:{},childs:[]}))}})]})]}),_(M,{orientation:`vertical`,position:`65%`,secondMinSize:48,runover:{},childs:[_(O,{text:`Editor`,scrollable:!0,padding:`sm`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Drag the splitters, or Tab to one and use the arrow keys, Home, End and Enter.`)}},1);e.controls.add(t)}},1)]}),_(O,{text:`Output`,scrollable:!0,padding:`sm`,style:Q,runover:{},childs:[_(`code`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`Build finished in 1.2 s.`)}},1);e.controls.add(t)}},1)]})]})]});n.controls.add(i)}}})}function Ye(){return C({initializeComponent:e=>{{let t=_(O,{class:`layout-scroll`,text:`Terms`,scrollable:`vertical`,padding:`md`,variant:`outline`,style:`block-size: 8rem; inline-size: 18rem`,runover:{},childs:[_(j,{gap:`sm`,runover:{},childs:[_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`1. The service is offered as it is.`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`2. You keep the rights to what you upload.`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`3. We may change these terms with a notice of 30 days.`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`4. Either side may end the agreement at any time.`)}},1);e.controls.add(t)}},1),_(`span`,{initializeComponent:e=>{let t=_(`text`,{initializeComponent:e=>{e.setText(`5. The law of the place you live in applies.`)}},1);e.controls.add(t)}},1)]})]});e.controls.add(t);let n=_(O,{variant:`card`,padding:`md`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`A card`)}},1)]});e.controls.add(n);let r=_(O,{variant:`outline`,padding:`md`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`An outline`)}},1)]});e.controls.add(r)}}})}var Xe=[`xxs`,`xs`,`sm`,`md`,`lg`,`xl`,`xxl`],Ze=`border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);`;function Qe(){let e=x({gap:`sm`});return C({initializeComponent:t=>{{let n=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Gap`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>Xe??[],t=>_(b,{indexkey:()=>t,text:t,size:`sm`,variant:()=>e.gap===t?`solid`:`ghost`,"aria-pressed":()=>e.gap===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.gap=t)}},childs:[]}))}})]});t.controls.add(n);let r=_(j,{class:`layout-gap-demo`,orientation:`horizontal`,gap:()=>e.gap,padding:`xs`,runover:{},childs:[_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`A`)}},1)]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`B`)}},1)]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`C`)}},1)]})]});t.controls.add(r);let i=_(j,{orientation:`horizontal`,gap:12,padding:`xs md`,style:Ze,runover:{},childs:[_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`12 pixels apart`)}},1)]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`padding xs md`)}},1)]})]});t.controls.add(i);let a=_(W,{columns:`* *`,gap:`1.5rem`,style:`inline-size: 100%`,runover:{},childs:[_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`1.5rem apart`)}},1)]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`in a Grid`)}},1)]})]});t.controls.add(a)}}})}var $e=[`start`,`center`,`end`,`stretch`,`baseline`],et=[`start`,`center`,`end`,`space-between`,`space-evenly`],tt=`border: var(--mx-border-width-1) solid var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg);`;function nt(){let e=x({orientation:`horizontal`,align:`center`,justify:`start`,wrap:!1,reverse:!1});return C({initializeComponent:t=>{{let n=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Orientation`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>[`horizontal`,`vertical`],t=>_(b,{indexkey:()=>t,text:t,size:`sm`,variant:()=>e.orientation===t?`solid`:`ghost`,"aria-pressed":()=>e.orientation===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.orientation=t)}},childs:[]}))}})]});t.controls.add(n);let r=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Align`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>$e??[],t=>_(b,{indexkey:()=>t,text:t,size:`sm`,variant:()=>e.align===t?`solid`:`ghost`,"aria-pressed":()=>e.align===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.align=t)}},childs:[]}))}})]});t.controls.add(r);let i=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Justify`,runover:{},childs:[_({initializeComponent:t=>{t.bindings.list(()=>et??[],t=>_(b,{indexkey:()=>t,text:t,size:`sm`,variant:()=>e.justify===t?`solid`:`ghost`,"aria-pressed":()=>e.justify===t,runover:{initializeComponent:n=>{n.motif.on(`click`,()=>e.justify=t)}},childs:[]}))}})]});t.controls.add(i);let a=_(j,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[_(b,{text:`wrap`,size:`sm`,toggle:!0,variant:`outline`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.wrap,t=>{let n=e;n!=null&&typeof n.wrap!=`function`&&(n.wrap=t)})}},childs:[]}),_(b,{text:`reverse`,size:`sm`,toggle:!0,variant:`outline`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.reverse,t=>{let n=e;n!=null&&typeof n.reverse!=`function`&&(n.reverse=t)})}},childs:[]})]});t.controls.add(a);let o=_(j,{class:`layout-stack-demo`,orientation:()=>e.orientation,align:()=>e.align,justify:()=>e.justify,wrap:()=>e.wrap,reverse:()=>e.reverse,gap:`sm`,padding:`sm`,style:`inline-size: 100%; min-block-size: 10rem; ${tt}`,runover:{},childs:[_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`One`)}},1)]}),_(O,{variant:`card`,padding:`md`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`Two, taller`)}},1)]}),_(O,{variant:`card`,padding:`sm`,runover:{},childs:[_(`text`,{initializeComponent:e=>{e.setText(`Three`)}},1)]}),_(w,{label:`Grows`,labelMode:`hidden`,placeholder:`I grow`,grow:!0,runover:{},childs:[]})]});t.controls.add(o)}}})}var $=ce(Object.assign({"./examples/AppShell.tsx":Ce,"./examples/ControlLine.tsx":we,"./examples/GridForm.tsx":Te,"./examples/GridTracks.tsx":Ee,"./examples/GroupBoxes.tsx":De,"./examples/Localization.tsx":Oe,"./examples/NestedSplit.tsx":ke,"./examples/Panels.tsx":Ae,"./examples/Programmatic.tsx":je,"./examples/ResponsiveLayout.tsx":Me,"./examples/Spacing.tsx":Ne,"./examples/StackOptions.tsx":Pe})),rt=[[`'xxs' … 'xxl'`,"A step from the spacing scale: `xxs`, `xs`, `sm`, `md`, `lg`, `xl` or `xxl`, from the `layout.space.*` tokens (the design system `space.1` … `space.12`). Density and themes apply to them."],[`12`,`A number is in pixels.`],[`'1.5rem'`,`Any CSS length.`],[`'xs md'`,`Padding accepts one to four values, as in CSS (block-start, inline-end, block-end, inline-start), and can mix steps and lengths. The values follow the reading direction.`]],it=[[`'auto 1fr 2fr 120'`,`CSS grid tracks. A bare number is in pixels.`],[`'* 2*'`,"`*` means `1fr`, and `2*` means `2fr`."],[`'minmax(8rem, 1fr) auto'`,`Any CSS track, including functions.`],[`['auto', 120, '*']`,`The same tracks as a list.`],[`3`,`A number creates that many equal columns or rows.`]],at=[[`orientation`,"`Bind<Responsive<'horizontal' | 'vertical'>>`","`'vertical'`","`horizontal` follows the reading direction."],[`gap`,"`Bind<Responsive<LayoutSpace>>`","`layout.gap`",`The space between children.`],[`padding`,"`Bind<Responsive<LayoutSpace>>`",`—`,`The space inside the edges.`],[`align`,"`Bind<Responsive<StackAlign>>`","`'stretch'`","Alignment across the direction: `start`, `center`, `end`, `stretch`, `baseline`, or `control` for a row of controls on one line."],[`justify`,"`Bind<Responsive<StackJustify>>`","`'start'`","Alignment along the direction: `start`, `center`, `end`, `space-between`, `space-around` or `space-evenly`."],[`wrap`,"`Bind<Responsive<boolean>>`","`false`",'Moves children that do not fit to a new line. With `align="control"` the row wraps only when its children do not fit on one line.'],[`reverse`,"`Bind<Responsive<boolean>>`","`false`",`Lays out children from the opposite end. The Tab order stays in document order.`],[`inline`,"`Bind<boolean>`","`false`",`Flows within a line of text, as wide as its children.`]],ot=[[`columns, rows`,"`Bind<Responsive<GridTracks>>`",`One column`,`See Tracks.`],[`gap`,"`Bind<Responsive<LayoutSpace>>`","`layout.gap`",`The gap between rows and columns.`],[`rowGap, columnGap`,"`Bind<Responsive<LayoutSpace>>`","`gap`",`The gap in one direction only.`],[`padding`,"`Bind<Responsive<LayoutSpace>>`",`—`,`The space inside the edges.`],[`autoRows, autoColumns`,"`Bind<Responsive<number | string>>`","`'auto'`",`The size of implicit tracks. A number is in pixels.`],[`flow`,"`Bind<Responsive<GridFlow>>`","`'row'`","How children without a position fill the grid: `row`, `column`, `row dense` or `column dense`."],[`align`,"`Bind<Responsive<LayoutAlign>>`","`'stretch'`",`The vertical alignment of children in their cells.`],[`justify`,"`Bind<Responsive<GridJustify>>`","`'stretch'`",`The horizontal alignment of children in their cells.`],[`inline`,"`Bind<boolean>`","`false`",`Flows within a line of text.`]],st=[[`scrollable`,"`Bind<boolean | 'vertical' | 'horizontal' | 'both'>`","`false`",`Scrolls its content. It then becomes a Tab stop, so the keyboard can scroll it.`],[`padding`,"`Bind<Responsive<LayoutSpace>>`",`—`,`The space inside the edges.`],[`variant`,"`Bind<PanelVariant>`","`'plain'`","`plain`, `outline` (a border) or `card` (a card surface)."],[`text`,"`Bind<string>`","`''`",`Names the panel, which makes it a region landmark with that name.`]],ct=[[`title`,"`Bind<string>`","`''`","The legend. `&Address` makes Alt+A move focus to the first control inside. This is the same property as `text`."],[`collapsible`,"`Bind<boolean>`","`false`",`Makes the title a button that shows and hides the content.`],[`collapsed`,"`Bind<boolean>`","`false`","Hides the content (with `collapsible`)."],[`padding`,"`Bind<Responsive<LayoutSpace>>`","`layout.group-box.padding`",`The space inside the frame.`],[`gap`,"`Bind<Responsive<LayoutSpace>>`","`layout.group-box.gap`",`The space between children, which stack in a column.`],[`variant`,"`Bind<GroupBoxVariant>`","`'outline'`","`outline` (a frame with the title on its edge) or `plain` (the title above the content)."]],lt=[[`gap`,"`Bind<Responsive<LayoutSpace>>`",`—`,`The space between a docked child and the remaining area.`],[`padding`,"`Bind<Responsive<LayoutSpace>>`",`—`,`The space inside the edges.`]],ut=[[`orientation`,"`Bind<Responsive<'horizontal' | 'vertical'>>`","`'horizontal'`","`horizontal` places the panes side by side, as in Stack, and `vertical` stacks them."],[`position`,"`Bind<SplitPosition>`","`'50%'`",'The size of the pane that keeps its size (the first pane with `fixedPanel="none"`), in pixels, as a share, or as a CSS length. `x-model` binds it.'],[`fixedPanel`,"`Bind<'none' | 'first' | 'second'>`","`'none'`","The pane that keeps its size when the container is resized. With `none`, both grow and the position is kept as a share."],[`firstMinSize, secondMinSize`,"`Bind<Responsive<number>>`","`0`",`The minimum size of each pane, in pixels. When the room cannot hold both, the panes share it in their proportion.`],[`collapsed`,"`Bind<'none' | 'first' | 'second'>`","`'none'`",`The collapsed pane. The other pane takes all the space.`],[`resizable`,"`Bind<boolean>`","`true`",`Lets the pointer and keyboard move the splitter.`],[`collapsible`,"`Bind<boolean>`","`true`",`Enter and a double-click collapse and restore the first pane.`],[`step`,"`Bind<number>`","`10`",`The distance an arrow key moves the splitter, in pixels.`],[`splitterLabel`,"`Bind<string>`","`uiLocale.strings.resize`",`The accessible name of the splitter.`]],dt=[[`grow`,`Stack`,"`Bind<Responsive<boolean | number>>`",`Takes the free space along the direction. Numbers share it proportionally.`],[`row, column`,`Grid`,"`Bind<Responsive<number | string>>`","The starting line, counted from 1. A string is passed to CSS as is (`-1`)."],[`rowSpan, columnSpan`,`Grid`,"`Bind<Responsive<number>>`",`The number of tracks it spans.`],[`dock`,`DockPanel`,"`Bind<Responsive<Dock>>`","`top`, `bottom`, `start`, `end`, `fill` (the default) or `float`."],[`left, top, right, bottom`,`DockPanel`,"`Bind<Responsive<number | string>>`","The anchors of a `float` child. A number is in pixels, and `left` plus `right` stretches it."]],ft=[[`xs`,`Narrower than 560 px`,`A phone held upright.`],[`sm`,`560 px and wider`,`A large phone, a narrow pane.`],[`md`,`768 px and wider`,`A tablet held upright.`],[`lg`,`1024 px and wider`,`A tablet on its side, a small desktop.`],[`xl`,`1440 px and wider`,`A wide desktop.`]],pt=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`SplitContainer.first, second`,`read-only`,"The two panes, as `Panel` objects: `split.first.controls.add(…)`, `split.second.scrollable = true`."],[`SplitContainer.splitterPart`,`read-only`,'The `role="separator"` part.'],[`SplitContainer.value`,`read/write`,"Maps to `position` for `x-model`."],[`GroupBox.legendPart`,`read-only`,"The `<legend>` part."],[`breakpoint`,`read-only`,"The breakpoint of the room the container is laid out in (`xs`, `sm`, `md`, `lg` or `xl`), by which its values per breakpoint are picked. See [Responsive layouts](#responsive)."]],mt=[[`Stack.setGrow(child, grow), growOf(child)`,"`void`, value","Sets a child's `grow` programmatically, with a value or a function."],[`Grid.setCell(child, cell), cellOf(child)`,"`void`, `GridCell`","Sets a child's `row`, `column`, `rowSpan` and `columnSpan` programmatically."],[`DockPanel.setDock(child, dock), dockOf(child)`,"`void`, `Dock`","Sets a child's `dock` programmatically."],[`DockPanel.setAnchors(child, anchors)`,"`void`","Sets the `left`, `top`, `right` and `bottom` of a `float` child."],[`SplitContainer.collapse(pane?), restore()`,"`void`",`Collapses a pane (the first by default), or shows both panes again.`],[`GroupBox.focus()`,"`boolean`",`Sets focus on the first control inside, expanding a collapsed box if needed.`]],ht=[[`SplitContainer.onSplitterMoved(e)`,"Occurs when the splitter moves (at the end of a drag), or when a pane is collapsed or restored. `e`: `{ position, collapsed, byUser, source }`."],[`GroupBox.onToggled(e)`,"Occurs when the content is shown or hidden. `e`: `{ collapsed, byUser, source }`."]],gt=[[`Tab`,"The splitter is one Tab stop between the panes, and a scrolling `Panel` is its own Tab stop."],[`Left / Right (side by side), Up / Down (one over the other)`,"Moves the splitter by `step`. Left and Right follow the visual direction on right-to-left pages."],[`Home / End`,`Sets the first pane to its smallest or largest size.`],[`Enter`,`Collapses the first pane, or restores the splitter to its previous position.`],["Alt + key (`&Address`)","Moves focus to the first control in a `GroupBox` (Control + Option + key on Apple platforms)."],[`Arrows, Page Up / Down`,"Scrolls a focused scrolling `Panel`, using the browser's default behavior."]],_t=[[`Splitter`,'`role="separator"`, focusable, with `aria-valuenow` (the share of the first pane, 0 to 100), `aria-valuemin`, `aria-valuemax`, `aria-orientation` and `aria-controls` for the first pane. It is named by `splitterLabel` or `uiLocale`, following the ARIA window splitter pattern.'],[`Hidden pane`,"`inert`, so it is out of reach of Tab and screen readers. Focus inside moves to the splitter."],[`GroupBox`,"A native `<fieldset>` named by its `<legend>`. When disabled, it disables the native controls inside. A collapsible group box has a button with `aria-expanded`."],[`Panel`,"With `text`, a region landmark with that name. When scrolling, it is a Tab stop."],[`Order`,`Stack, Grid and DockPanel position children with CSS only. Tab and screen readers follow document order, so write children in reading order.`]],vt=[[`.mx-stack`,"`data-orientation`, `data-align`, `data-justify`, `data-wrap`, `data-reverse`, `data-inline`. A growing child gets `data-mx-grow`."],[`.mx-grid`,"`data-align`, `data-justify`, `data-inline`. Tracks and child positions are inline grid properties."],[`.mx-panel`,"`data-variant`, `data-scroll`."],[`.mx-group-box`,"`data-variant`, `data-collapsible`, `data-collapsed`, `data-disabled`; `.mx-group-box__legend`, `__title`, `__toggle`, `__chevron`."],[`.mx-dock-panel`,"Each child gets `data-mx-dock`. Its position and the `gap`, a margin on the side facing the remaining area, are set inline."],[`.mx-split-container`,"`data-orientation`, `data-collapsed`, `data-resizable`, `data-dragging`; `.mx-split-container__pane` (`data-pane`), `__splitter`."],[`--_gap, --_row-gap, --_column-gap`,"Set inline from `gap`, `rowGap` and `columnGap` (Stack, Grid, GroupBox)."]],yt=[[`layout.space.xxs … xxl`,"The spacing steps of `gap` and `padding`."],[`layout.gap`,`The default gap of Stack and Grid.`],[`layout.panel`,"Unit: a panel (`outline` for a frame, `card` for a raised surface)."],[`layout.group, layout.group-caption, layout.group-toggle, layout.group-chevron`,"Units: a group box (`plain`, `collapsed`), its label, the collapse button and its chevron."],[`layout.group-box.gap, layout.group-box.legend-float`,`The default gap inside a group box, and the position of its label.`],[`layout.splitter-handle, layout.splitter-line, layout.splitter-grip`,"Units: the splitter (`focus`), its line and its grip (`active`, `disabled`)."],[`layout.splitter.*`,"`size` (the pointer target area), `line-width`, `active-width`, `grip-length`, `grip-thickness`."]];function bt(){return C({initializeComponent:e=>{{let t=_(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=_(F,{text:"Container controls for arranging other controls: `Stack` (a row or column), `Grid` (rows and columns), `Panel` (a plain box that can scroll), `GroupBox` (a titled frame), `DockPanel` (children docked to its edges) and `SplitContainer` (two panes with a splitter). All of them are controls, so they can disable and hide their content, and they lay out children added at any time.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=_(N,{anchor:`import`,title:`Import`,runover:{},childs:[_(se,{code:`
import { Stack, Grid, Panel, GroupBox, DockPanel, SplitContainer, type LayoutSpace, type Responsive } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let r=_(N,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Children can be declared in JSX or added later with `controls.add`, and the container handles both. A child sets its own layout options through its props (`grow`, `row`, `dock`…), whatever type of component it is.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{files:$(`Programmatic.tsx`),stack:!0,runover:{},childs:[_(Be,{runover:{},childs:[]})]})]});e.controls.add(r);let i=_(N,{anchor:`stack`,title:`Stack`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"A row or column with a gap. `align` positions children across the direction, and `justify` positions them along it. `wrap` starts a new line when they do not fit, and a child with `grow` takes the free space.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{files:$(`StackOptions.tsx`),stack:!0,runover:{},childs:[_(nt,{runover:{},childs:[]})]}),_(`p`,{initializeComponent:e=>{let t=_(F,{text:"`align=\"control\"` puts a row of controls on one line, as a form does: the labels above the fields share a line, every box, button and check box sits on the line under it, and a field's help text or error stays under its box. A child with `grow` still takes the free space. With `wrap` the row stays on that line while its children fit on one line, and wraps when they do not; a row that wraps onto more lines, or runs from the end with `reverse`, cannot share lines, and there the children's bottom edges meet instead.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{title:`Controls on one line`,files:$(`ControlLine.tsx`),stack:!0,runover:{},childs:[_(ze,{runover:{},childs:[]})]})]});e.controls.add(i);let a=_(N,{anchor:`spacing`,title:`Spacing`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"`gap` and `padding` accept a step from the spacing scale, a number of pixels, or any CSS length.",runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Value`,`Meaning`],rows:rt,runover:{},childs:[]}),_(P,{files:$(`Spacing.tsx`),stack:!0,runover:{},childs:[_(Qe,{runover:{},childs:[]})]})]});e.controls.add(a);let o=_(N,{anchor:`grid`,title:`Grid`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Rows and columns defined in a CSS-like syntax. Children fill the cells in order, or set their position with `row`, `column`, `rowSpan` and `columnSpan`, counted from 1.",runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Tracks`,`Meaning`],rows:it,runover:{},childs:[]}),_(P,{title:`Form layout`,files:$(`GridForm.tsx`),stack:!0,runover:{},childs:[_(He,{runover:{},childs:[]})]}),_(P,{title:`Fixed and flexible tracks`,files:$(`GridTracks.tsx`),runover:{},childs:[_(Ue,{runover:{},childs:[]})]})]});e.controls.add(o);let s=_(N,{anchor:`panel`,title:`Panel`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"A plain box with padding, an optional frame and its own scrolling. A scrolling panel is a Tab stop, so it can be scrolled with the keyboard, and `text` provides its name.",runover:{},childs:[]});e.controls.add(t)}},1),_(`p`,{initializeComponent:e=>{let t=_(F,{text:"A child with `flush` sits on the panel's edges over its padding. A panel with a frame keeps it, and the child takes the corners inside it (see [Control](/control#flush)).",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{files:$(`Panels.tsx`),runover:{},childs:[_(Ye,{runover:{},childs:[]})]})]});e.controls.add(s);let c=_(N,{anchor:`groupbox`,title:`GroupBox`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"A titled frame around related controls. It is a `<fieldset>`, so screen readers announce the group by its title and disabling it disables its content. The `&` key in the title moves focus to the first control, and `collapsible` lets the title show and hide the content.",runover:{},childs:[]});e.controls.add(t)}},1),_(`p`,{initializeComponent:e=>{let t=_(F,{text:"A child with `flush` sits on the group's edges over its padding, under the title (see [Control](/control#flush)).",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{files:$(`GroupBoxes.tsx`),stack:!0,runover:{},childs:[_(We,{runover:{},childs:[]})]})]});e.controls.add(c);let l=_(N,{anchor:`dock`,title:`DockPanel`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Children dock to the edges in the order they appear: `top`, `bottom`, `start` and `end` (the last two follow the reading direction), and `fill` takes the remaining space. A `float` child sits over the others at its own `left`, `top`, `right` and `bottom`. The layout uses CSS grid, so no code runs when the size changes.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{title:`Application shell`,files:$(`AppShell.tsx`),stack:!0,runover:{},childs:[_(Le,{runover:{},childs:[]})]})]});e.controls.add(l);let u=_(N,{anchor:`split`,title:`SplitContainer`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Two panes, `first` and `second`, separated by a splitter that can be dragged or moved with the keyboard. `fixedPanel` preserves the size of one pane when the container is resized, and the minimum sizes are enforced. Enter collapses the first pane and restores it. Split containers can be nested.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{title:`Nested split containers`,files:$(`NestedSplit.tsx`),stack:!0,runover:{},childs:[_(Je,{runover:{},childs:[]})]})]});e.controls.add(u);let d=_(N,{anchor:`responsive`,title:`Responsive layouts`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Every layout prop of `Stack`, `Grid`, `DockPanel`, `Panel` and `GroupBox`, the `orientation`, `firstMinSize` and `secondMinSize` of `SplitContainer`, and the children's `grow`, cells, `dock` and anchors also take values per breakpoint: `columns={{ xs: 1, md: 2, xl: 4 }}`. A value holds from its breakpoint up to the next one given, and below the narrowest one given the default applies. A plain value works as before.",runover:{},childs:[]});e.controls.add(t)}},1),_(`p`,{initializeComponent:e=>{let t=_(F,{text:"The breakpoint is that of the room the container is laid out in, its parent's content box, not the window: a layout in a narrow pane, a split or a window changes even on a wide screen, and a sidebar docked at the side of a wide page still counts as wide. The widths are the design system's `breakpoint` scale, through the `layout.breakpoint.sm`, `md`, `lg` and `xl` tokens, which a theme can change. Only a container given a value per breakpoint follows its width, with the size observer; its first frame already uses the window's width, and `breakpoint` tells the one it is at.",runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Breakpoint`,`Width`,`Typically`],rows:ft,runover:{},childs:[]}),_(P,{files:$(`ResponsiveLayout.tsx`),stack:!0,runover:{},childs:[_(Ve,{runover:{},childs:[]})]})]});e.controls.add(d);let f=_(N,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[_(I,{head:[`Key`,`Description`],rows:gt,runover:{},childs:[]})]});e.controls.add(f);let p=_(N,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[_(I,{head:[`Topic`,`Details`],rows:_t,runover:{},childs:[]})]});e.controls.add(p);let m=_(N,{anchor:`i18n`,title:`Localization`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"The only string these containers display is the splitter name, `uiLocale.strings.resize`, unless `splitterLabel` is set.",runover:{},childs:[]});e.controls.add(t)}},1),_(P,{files:$(`Localization.tsx`),runover:{},childs:[_(Ge,{runover:{},childs:[]})]})]});e.controls.add(m);let h=_(N,{anchor:`styling`,title:`Styling`,runover:{},childs:[_(I,{head:[`Hook`,`Description`],rows:vt,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Token`,`Description`],rows:yt,runover:{},childs:[]})]});e.controls.add(h);let g=_(N,{anchor:`api`,title:`API reference`,runover:{},childs:[_(`p`,{initializeComponent:e=>{let t=_(F,{text:"Every container also has the properties shared by `Control`: `enabled` and `disabled` (which apply to everything inside), `visible`, `tabStop` and `tabIndex`.",runover:{},childs:[]});e.controls.add(t)}},1),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Stack props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:at,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Grid props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:ot,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Panel props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:st,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`GroupBox props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:ct,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`DockPanel props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:lt,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`SplitContainer props`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Type`,`Default`,`Description`],rows:ut,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Props a child sets for its container`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Prop`,`Used by`,`Type`,`Description`],rows:dt,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Property`,`Access`,`Description`],rows:pt,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Methods`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Method`,`Returns`,`Description`],rows:mt,runover:{},childs:[]}),_(`h3`,{initializeComponent:e=>{let t=_(F,{text:`Events`,runover:{},childs:[]});e.controls.add(t)}},1),_(I,{head:[`Event`,`When`],rows:ht,runover:{},childs:[]}),_(`p`,{initializeComponent:e=>{let t=_(F,{text:"`ChildSettings`, which reads a child's settings from its props and tracks children added later, is exported for use in your own containers.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(g)}}})}export{bt as default};