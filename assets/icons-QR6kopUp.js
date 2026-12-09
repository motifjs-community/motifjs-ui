import{er as e}from"./next-id-CYBuPU0a.js";var t=`import { reactive } from '@motifx/core';\r
import { Button, Stack, Toolbar, type ToolbarCustomization, type ToolbarItem } from '@motifx-community/ui';\r
import { BoldIcon, ImageIcon, ItalicIcon, LinkIcon, RedoIcon, UnderlineIcon, UndoIcon } from './icons';\r
\r
/** Right-click an item, or press Shift+F10 on it, to hide, move or rename it; what the user changed is one object to save. */\r
export default function CustomizableToolbar() {\r
  const s = reactive({ saved: null as ToolbarCustomization | null, told: 'Nothing yet.' });\r
  const run = (what: string) => () => (s.told = what);\r
  let bar!: Toolbar;\r
\r
  const items: ToolbarItem[] = [\r
    { key: 'undo', text: '&Undo', icon: UndoIcon, display: 'icon', click: run('Undo') },\r
    { key: 'redo', text: '&Redo', icon: RedoIcon, display: 'icon', click: run('Redo') },\r
    { key: 'edit-line', type: 'separator' },\r
    { key: 'bold', type: 'toggle', text: '&Bold', icon: BoldIcon, display: 'icon' },\r
    { key: 'italic', type: 'toggle', text: '&Italic', icon: ItalicIcon, display: 'icon' },\r
    { key: 'underline', type: 'toggle', text: 'U&nderline', icon: UnderlineIcon, display: 'icon' },\r
    { key: 'insert-line', type: 'separator' },\r
    { key: 'link', text: 'Insert &link', icon: LinkIcon, click: run('Insert link') },\r
    { key: 'image', text: 'Insert i&mage', icon: ImageIcon, click: run('Insert image') },\r
    { key: 'publish', text: '&Publish', tone: 'accent', customizable: false, click: run('Publish') },\r
  ];\r
  // Commands the user can add from the customizer.\r
  const offered: ToolbarItem[] = [\r
    { key: 'print', text: '&Print', click: run('Print') },\r
    { key: 'share', text: 'S&hare', click: run('Share') },\r
    { key: 'spelling', text: 'Check &spelling', click: run('Check spelling') },\r
  ];\r
\r
  return (\r
    <Stack gap="md">\r
      <Toolbar\r
        ref={(b: Toolbar) => (bar = b)}\r
        label="Format"\r
        items={items}\r
        commands={offered}\r
        customizable\r
        onCustomized={(e) => (s.saved = e.customization)}\r
        style="inline-size: 100%"\r
      />\r
      <output class="tb-custom-told">{() => s.told}</output>\r
      <pre class="tb-custom-saved">{() => JSON.stringify(s.saved ?? {}, null, 2)}</pre>\r
      <Stack orientation="horizontal" gap="sm" wrap>\r
        <Button text="Customize…" variant="outline" onclick={() => bar.openCustomizer()} />\r
        <Button text="Forget the changes" variant="outline" onclick={() => (bar.customization = null)} />\r
        <Button text="Restore the saved changes" variant="outline" onclick={() => (bar.customization = s.saved)} />\r
      </Stack>\r
    </Stack>\r
  );\r
}\r
`,n=`import { Toolbar } from '@motifx-community/ui';\r
import { draft } from './draft';\r
import { editorItems } from './editor-items';\r
\r
/** An editor toolbar from \`items\`: buttons, toggles, an alignment group, a menu, and a button kept out of the “more” menu. */\r
export default function Editor() {\r
  const preview = () =>\r
    \`font-weight: \${draft.bold ? 600 : 400}; font-style: \${draft.italic ? 'italic' : 'normal'}; text-decoration: \${draft.underline ? 'underline' : 'none'}; text-align: \${draft.align}; inline-size: 100%; margin: 0\`;\r
  return (\r
    <>\r
      <Toolbar label="Format" items={editorItems()} style="inline-size: 100%" />\r
      <p style={preview}>The quick brown fox jumps over the lazy dog.</p>\r
      <output class="tb-log">{() => draft.log}</output>\r
    </>\r
  );\r
}\r
`,r=`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of the kit; the “more” buttons take the new name at once. */\r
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
        The “more” button is named <output class="tb-more-name">{() => kitTexts.strings.moreOptions}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,i=`import { reactive } from '@motifx/core';\r
import { Button, Stack, Toolbar, type ToolbarOverflow } from '@motifx-community/ui';\r
import { editorItems } from './editor-items';\r
\r
const OVERFLOWS: ToolbarOverflow[] = ['menu', 'wrap', 'scroll'];\r
\r
/** The editor toolbar in less room: a “more” menu, a second row, or a bar that scrolls. */\r
export default function Overflow() {\r
  const s = reactive({ width: 100, overflow: 'menu' as ToolbarOverflow });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Width">\r
        {[100, 70, 45, 25].map((width) => (\r
          <Button key={width} text={\`\${width}%\`} size="sm" variant={() => (s.width === width ? 'solid' : 'ghost')} aria-pressed={() => s.width === width} onclick={() => (s.width = width)} />\r
        ))}\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Overflow">\r
        {OVERFLOWS.map((mode) => (\r
          <Button key={mode} text={mode} size="sm" variant={() => (s.overflow === mode ? 'solid' : 'ghost')} aria-pressed={() => s.overflow === mode} onclick={() => (s.overflow = mode)} />\r
        ))}\r
      </Stack>\r
      <div class="tb-frame" style={() => \`inline-size: \${s.width}%\`}>\r
        <Toolbar label="Format (narrow)" items={editorItems()} overflow={() => s.overflow} />\r
      </div>\r
    </>\r
  );\r
}\r
`,a=`import { reactive, type Component } from '@motifx/core';\r
import { Button, Toolbar } from '@motifx-community/ui';\r
\r
/** A toolbar created with \`new\` and filled with \`controls.add\`. */\r
export default function Programmatic() {\r
  const s = reactive({ log: '' });\r
  let added = 0;\r
\r
  const bar = new Toolbar({ label: 'Actions', size: 'sm' });\r
  bar.controls.add(new Button({ text: 'First', onclick: () => (s.log = 'First pressed') }));\r
\r
  const addProgrammatic = () => {\r
    const n = ++added;\r
    bar.controls.add(new Button({ text: \`Button \${n}\`, onclick: () => (s.log = \`Button \${n} pressed\`) }));\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Add a button programmatically" variant="outline" onclick={addProgrammatic} />\r
      <div style="inline-size: 100%" ref={(c: Component<HTMLDivElement>) => c.controls.add(bar)} />\r
      <output>{() => s.log}</output>\r
    </>\r
  );\r
}\r
`,o=`import { reactive, type Component } from '@motifx/core';\r
import { ContextMenu, MenuBar, Stack, Toolbar, commands, type ToolbarCustomization } from '@motifx-community/ui';\r
import { RedoIcon, UndoIcon } from './icons';\r
\r
const SHEET = 'padding: var(--mx-space-4); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg)';\r
\r
/**\r
 * Right-click a command in a menu to add it to the “Quick access” toolbar, or to take it away again: in the menu bar, or\r
 * in the page's own menu, opened with a right-click on the page. The menu items and the toolbar buttons name the same\r
 * commands of the app; the toolbar keeps only their keys.\r
 */\r
export default function SendToToolbar() {\r
  const s = reactive({ told: 'Nothing yet.', saved: null as ToolbarCustomization | null });\r
  const run = (what: string) => () => (s.told = what);\r
  let sheet: Component<HTMLDivElement> | null = null;\r
\r
  return (\r
    <Stack\r
      gap="md"\r
      ref={(host: Stack) => {\r
        // Limited to this example (\`scope\`), and taken away with it.\r
        commands.add({ key: 'doc.new', text: '&New', scope: host, run: run('New') });\r
        commands.add({ key: 'doc.open', text: '&Open…', scope: host, run: run('Open') });\r
        commands.add({ key: 'doc.save', text: '&Save', scope: host, run: run('Save') });\r
        commands.add({ key: 'doc.print', text: '&Print…', scope: host, run: run('Print') });\r
        commands.add({ key: 'doc.undo', text: '&Undo', icon: UndoIcon, scope: host, run: run('Undo') });\r
        commands.add({ key: 'doc.redo', text: '&Redo', icon: RedoIcon, scope: host, run: run('Redo') });\r
        commands.add({ key: 'doc.find', text: '&Find', scope: host, run: run('Find') });\r
      }}\r
    >\r
      <MenuBar\r
        label="Document"\r
        items={[\r
          { key: 'file', text: '&File', items: [{ command: 'doc.new' }, { command: 'doc.open' }, { command: 'doc.save' }, { command: 'doc.print', beginGroup: true }] },\r
          { key: 'edit', text: '&Edit', items: [{ command: 'doc.undo' }, { command: 'doc.redo' }, { command: 'doc.find', beginGroup: true }] },\r
        ]}\r
      />\r
      <Toolbar\r
        label="Quick access"\r
        items={[\r
          { key: 'save', command: 'doc.save' },\r
          { key: 'undo', command: 'doc.undo', display: 'icon' },\r
        ]}\r
        customizable\r
        onCustomized={(e) => (s.saved = e.customization)}\r
      />\r
      <div class="tb-send-sheet" tabindex="0" style={SHEET} ref={(c: Component<HTMLDivElement>) => (sheet = c)}>\r
        The page: right-click here, then right-click a command of its menu.\r
      </div>\r
      <ContextMenu target={() => sheet} label="Page" items={[{ command: 'doc.find' }, { command: 'doc.redo' }, { command: 'doc.new', beginGroup: true }]} />\r
      <output class="tb-send-told">{() => s.told}</output>\r
      <pre class="tb-send-saved">{() => JSON.stringify(s.saved ?? {}, null, 2)}</pre>\r
    </Stack>\r
  );\r
}\r
`,s=`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextBox, Toolbar, type ControlSize } from '@motifx-community/ui';\r
import { ImageIcon, LinkIcon, RedoIcon, UndoIcon } from './icons';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
\r
/** A size given to the controls inside, a text field in a toolbar, and a toolbar that turns vertical. */\r
export default function SizeAndOrientation() {\r
  const s = reactive({ size: 'md' as ControlSize, vertical: false, log: '' });\r
  const did = (what: string) => (s.log = what);\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Size">\r
        {SIZES.map((size) => (\r
          <Button key={size} text={size} size="sm" variant={() => (s.size === size ? 'solid' : 'ghost')} aria-pressed={() => s.size === size} onclick={() => (s.size = size)} />\r
        ))}\r
        <Button text="Vertical" size="sm" toggle x-model={() => s.vertical} />\r
      </Stack>\r
      <Toolbar label="Find" size={() => s.size}>\r
        <Button text="Previous" onclick={() => did('Previous')} />\r
        <TextBox label="Find" labelMode="hidden" placeholder="Find" />\r
        <Button text="Next" onclick={() => did('Next')} />\r
      </Toolbar>\r
      <Toolbar\r
        label="Tools"\r
        size={() => s.size}\r
        orientation={() => (s.vertical ? 'vertical' : 'horizontal')}\r
        items={[\r
          { icon: () => <UndoIcon />, hint: 'Undo', click: () => did('Undo') },\r
          { icon: () => <RedoIcon />, hint: 'Redo', click: () => did('Redo') },\r
          { type: 'separator' },\r
          { icon: () => <LinkIcon />, hint: 'Link', click: () => did('Link') },\r
          { icon: () => <ImageIcon />, hint: 'Image', enabled: false },\r
        ]}\r
      />\r
      <output>{() => s.log}</output>\r
    </>\r
  );\r
}\r
`,c=`import { Button, Toolbar, ToolbarSeparator } from '@motifx-community/ui';\r
import { draft } from './draft';\r
import { BoldIcon, ItalicIcon } from './icons';\r
\r
/** Toggle buttons as JSX children, bound with x-model, and a separator before a plain button. */\r
export default function ToggleGroups() {\r
  return (\r
    <Toolbar label="Text">\r
      <Button icon={() => <BoldIcon />} aria-label="Bold" toggle x-model={() => draft.bold} />\r
      <Button icon={() => <ItalicIcon />} aria-label="Italic" toggle x-model={() => draft.italic} />\r
      <ToolbarSeparator />\r
      <Button\r
        text="Clear"\r
        onclick={() => {\r
          draft.bold = draft.italic = draft.underline = false;\r
        }}\r
      />\r
    </Toolbar>\r
  );\r
}\r
`,l=`import { reactive } from '@motifx/core';\r
\r
/** The text the toolbars on this page format: one state, so every toolbar shows the same. */\r
export const draft = reactive({\r
  bold: true,\r
  italic: false,\r
  underline: false,\r
  align: 'left' as 'left' | 'center' | 'right',\r
  log: 'Nothing yet.',\r
});\r
`,u=`import type { ToolbarItem } from '@motifx-community/ui';\r
import { draft } from './draft';\r
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ImageIcon, ItalicIcon, LinkIcon, RedoIcon, UnderlineIcon, UndoIcon } from './icons';\r
\r
const did = (what: string) => (draft.log = what);\r
\r
const align = (value: 'left' | 'center' | 'right', hint: string, Icon: typeof BoldIcon): ToolbarItem => ({\r
  type: 'toggle',\r
  icon: () => <Icon />,\r
  hint,\r
  pressed: () => draft.align === value,\r
  click: () => (draft.align = value),\r
});\r
\r
/** The items of the editor toolbar, bound to the draft. */\r
export function editorItems(): ToolbarItem[] {\r
  return [\r
    { icon: () => <UndoIcon />, hint: 'Undo', click: () => did('Undo') },\r
    { icon: () => <RedoIcon />, hint: 'Redo', click: () => did('Redo') },\r
    { type: 'separator' },\r
    { type: 'toggle', icon: () => <BoldIcon />, hint: 'Bold', pressed: () => draft.bold, click: () => (draft.bold = !draft.bold) },\r
    { type: 'toggle', icon: () => <ItalicIcon />, hint: 'Italic', pressed: () => draft.italic, click: () => (draft.italic = !draft.italic) },\r
    { type: 'toggle', icon: () => <UnderlineIcon />, hint: 'Underline', pressed: () => draft.underline, click: () => (draft.underline = !draft.underline) },\r
    { type: 'separator' },\r
    align('left', 'Align left', AlignLeftIcon),\r
    align('center', 'Center', AlignCenterIcon),\r
    align('right', 'Align right', AlignRightIcon),\r
    { type: 'separator' },\r
    {\r
      type: 'menu',\r
      text: 'Insert',\r
      menu: [\r
        { text: '&Link', icon: () => <LinkIcon />, shortcut: 'Ctrl+K', click: () => did('Insert link') },\r
        { text: '&Image', icon: () => <ImageIcon />, click: () => did('Insert image') },\r
        { text: '&Table', items: [2, 3, 4].map((n) => ({ text: \`\${n} × \${n}\`, click: () => did(\`Insert a \${n} × \${n} table\`) })) },\r
      ],\r
    },\r
    { text: '&Publish', click: () => did('Publish'), overflow: 'never' },\r
  ];\r
}\r
`,d=`/** A small outline icon drawn from one path. */\r
function icon(d: string) {\r
  return () => (\r
    <svg viewBox="0 0 16 16" aria-hidden="true">\r
      <path d={d} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />\r
    </svg>\r
  );\r
}\r
\r
export const BoldIcon = icon('M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z');\r
export const ItalicIcon = icon('M7 3h5M4 13h5M10 3L6 13');\r
export const UnderlineIcon = icon('M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3.5 14h9');\r
export const AlignLeftIcon = icon('M2.5 4h11M2.5 8h7M2.5 12h9');\r
export const AlignCenterIcon = icon('M2.5 4h11M4.5 8h7M3.5 12h9');\r
export const AlignRightIcon = icon('M2.5 4h11M6.5 8h7M4.5 12h9');\r
export const UndoIcon = icon('M5.5 3.5L2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7h-2');\r
export const RedoIcon = icon('M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7h2');\r
export const LinkIcon = icon('M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75');\r
export const ImageIcon = icon('M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6.25v.1');\r
`;function f(t){return()=>e(`svg`,{__isSvgElement:!0,initializeComponent:n=>{n.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let r=e(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:t,fill:`none`,stroke:`currentColor`,"stroke-width":`1.5`,"stroke-linecap":`round`,"stroke-linejoin":`round`})}});n.controls.add(r)}})}var p=f(`M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z`),m=f(`M7 3h5M4 13h5M10 3L6 13`),h=f(`M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3.5 14h9`),g=f(`M2.5 4h11M2.5 8h7M2.5 12h9`),_=f(`M2.5 4h11M4.5 8h7M3.5 12h9`),v=f(`M2.5 4h11M6.5 8h7M4.5 12h9`),y=f(`M5.5 3.5L2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7h-2`),b=f(`M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7h2`),x=f(`M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75`),S=f(`M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6.25v.1`);export{a as _,S as a,n as b,b as c,d,u as f,o as g,s as h,p as i,h as l,c as m,g as n,m as o,l as p,v as r,x as s,_ as t,y as u,i as v,t as x,r as y};