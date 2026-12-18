var e=`import { reactive } from '@motifx/core';\r
import { DropDown, RibbonMenu, Stack, type RibbonTab } from '@motifx-community/ui';\r
\r
const COLORS = [\r
    { key: 'ink', text: 'Ink', color: '#1f2937' },\r
    { key: 'sea', text: 'Sea', color: '#0e7490' },\r
    { key: 'leaf', text: 'Leaf', color: '#15803d' },\r
    { key: 'sun', text: 'Sun', color: '#b45309' },\r
    { key: 'rose', text: 'Rose', color: '#be123c' },\r
    { key: 'dusk', text: 'Dusk', color: '#6d28d9' }\r
];\r
\r
/** Every size and type of command, in one tab. It does not give way, so every command keeps its size; what does not fit scrolls. */\r
export default function CommandTypes() {\r
    const s = reactive({ told: 'nothing yet', bold: false, wrap: true, color: 'sea', zoom: '100%' });\r
    const run = (what: string) => () => (s.told = what);\r
\r
    const items: RibbonTab[] = [\r
        {\r
            key: 'commands',\r
            text: '&Commands',\r
            groups: [\r
                {\r
                    text: 'Sizes',\r
                    commands: [\r
                        { text: 'Large', glyph: 'star', size: 'large', click: run('large') },\r
                        { text: 'Medium', glyph: 'star', click: run('medium') },\r
                        { text: 'Medium too', glyph: 'star', click: run('medium too') },\r
                        { text: 'Small', glyph: 'star', size: 'small', click: run('small') }\r
                    ]\r
                },\r
                {\r
                    text: 'Types',\r
                    commands: [\r
                        { text: 'Split', glyph: 'save', size: 'large', type: 'split', click: run('split'), menu: [{ text: 'Save a copy', click: run('save a copy') }] },\r
                        { text: 'Bold', glyph: 'pencil', type: 'toggle', pressed: () => s.bold, click: () => (s.bold = !s.bold) },\r
                        { text: 'Wrap', glyph: 'columns', type: 'toggle', pressed: () => s.wrap, click: () => (s.wrap = !s.wrap) },\r
                        { text: 'Export', glyph: 'download', type: 'menu', menu: [{ text: 'As a PDF', click: run('pdf') }, { text: 'As a picture', click: run('picture') }] },\r
                        { type: 'separator' },\r
                        { type: 'row', commands: [{ text: 'Undo', glyph: 'undo', click: run('undo') }, { text: 'Repeat', glyph: 'repeat', click: run('repeat') }, { text: 'Delete', glyph: 'trash', click: run('delete') }] },\r
                        { type: 'content', content: () => <DropDown label="Zoom" labelMode="hidden" size="sm" style="inline-size: 7rem" items={['50%', '100%', '200%']} x-model={() => s.zoom} /> }\r
                    ]\r
                },\r
                {\r
                    text: 'Gallery',\r
                    priority: 1,\r
                    commands: [\r
                        {\r
                            type: 'gallery',\r
                            text: 'Colors',\r
                            columns: 3,\r
                            value: () => s.color,\r
                            items: COLORS.map(c => ({ key: c.key, text: c.text, icon: () => <span class="rb-swatch" style={\`display: block; inline-size: 1.25rem; block-size: 1.25rem; border-radius: 50%; background: \${c.color}\`} /> })),\r
                            click: e => {\r
                                s.color = String(e.item?.key);\r
                                s.told = \`color: \${e.item?.text}\`;\r
                            }\r
                        }\r
                    ]\r
                }\r
            ]\r
        }\r
    ];\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <RibbonMenu class="rb-types" items={items} layoutSwitch={false} adaptive={false} />\r
            <output class="rb-types-told">{() => \`Last command: \${s.told}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,t=`import { reactive } from '@motifx/core';\r
import { Button, RibbonMenu, Stack, type RibbonMenuCustomization } from '@motifx-community/ui';\r
import { documentTabs } from './document-tabs';\r
\r
const KEY = 'docs.ribbon.customization';\r
\r
function load(): RibbonMenuCustomization | null {\r
    try {\r
        return JSON.parse(localStorage.getItem(KEY) ?? 'null') as RibbonMenuCustomization | null;\r
    } catch {\r
        return null;\r
    }\r
}\r
\r
/** What the user changes with the context menu is saved, and given back when the page opens again. */\r
export default function Customize() {\r
    const s = reactive({ saved: load(), told: 'nothing yet' });\r
    const run = (what: string) => () => (s.told = what);\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <RibbonMenu\r
                class="rb-customize"\r
                items={documentTabs(run)}\r
                customization={() => s.saved}\r
                onCustomized={e => {\r
                    localStorage.setItem(KEY, JSON.stringify(e.customization));\r
                    s.saved = e.customization;\r
                }}\r
            />\r
            <Stack orientation="horizontal" gap="md" wrap align="center">\r
                <Button\r
                    text="Forget the changes"\r
                    variant="outline"\r
                    onclick={() => {\r
                        localStorage.removeItem(KEY);\r
                        s.saved = {};\r
                    }}\r
                />\r
                <output class="rb-customize-told">{() => \`Last command: \${s.told}\`}</output>\r
            </Stack>\r
            <pre class="rb-customize-json" style="margin: 0; white-space: pre-wrap">{() => JSON.stringify(s.saved ?? {}, null, 2)}</pre>\r
        </Stack>\r
    );\r
}\r
`,n=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, RibbonMenu, Stack, Switch, type RibbonCommand, type RibbonMenuDisplay, type RibbonQuickBarPosition } from '@motifx-community/ui';\r
import { documentTabs } from './document-tabs';\r
\r
/** How the menu is shown, the button before the tabs, the quick commands and the key hints. */\r
export default function Display() {\r
    const s = reactive({ display: 'always' as RibbonMenuDisplay, quick: 'start' as RibbonQuickBarPosition, hints: true, told: 'nothing yet' });\r
    const run = (what: string) => () => (s.told = what);\r
    const quick: RibbonCommand[] = [\r
        { key: 'save', text: 'Save', glyph: 'save', click: run('save') },\r
        { key: 'undo', text: 'Undo', glyph: 'undo', click: run('undo') }\r
    ];\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" gap="lg" wrap align="center">\r
                <ButtonGroup\r
                    label="Show the commands"\r
                    x-model={() => s.display}\r
                    items={[\r
                        { value: 'always', text: 'Always' },\r
                        { value: 'tabs', text: 'Only the tabs' },\r
                        { value: 'auto', text: 'Hide automatically' }\r
                    ]}\r
                />\r
                <ButtonGroup\r
                    label="Quick commands"\r
                    x-model={() => s.quick}\r
                    items={[\r
                        { value: 'start', text: 'In the row of tabs' },\r
                        { value: 'below', text: 'Under the commands' },\r
                        { value: 'hidden', text: 'Hidden' }\r
                    ]}\r
                />\r
                <Switch label="Key hints" x-model={() => s.hints} />\r
            </Stack>\r
            <RibbonMenu\r
                class="rb-display"\r
                items={documentTabs(run)}\r
                display={() => s.display}\r
                quickBar={() => s.quick}\r
                keyHints={() => s.hints}\r
                quickCommands={quick}\r
                appButton="&File"\r
                onAppButton={run('the File button')}\r
                onDisplayChanged={e => (s.display = e.display)}\r
            />\r
            <output class="rb-display-told">{() => \`Last command: \${s.told}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,r=`import { reactive } from '@motifx/core';\r
import { AppMenu, Button, DropDown, NumberBox, RibbonMenu, Stack, Switch, TextBox, type RibbonCommand, type RibbonTab } from '@motifx-community/ui';\r
\r
const FONTS = ['Sans', 'Serif', 'Mono'];\r
\r
const STYLES = [\r
    { key: 'normal', text: 'Normal', look: 'font-size: 0.875rem' },\r
    { key: 'heading1', text: 'Heading 1', look: 'font-size: 1.125rem; font-weight: 700' },\r
    { key: 'heading2', text: 'Heading 2', look: 'font-size: 1rem; font-weight: 600' },\r
    { key: 'title', text: 'Title', look: 'font-size: 1.25rem' },\r
    { key: 'quote', text: 'Quote', look: 'font-style: italic' },\r
    { key: 'code', text: 'Code', look: 'font-family: monospace' }\r
];\r
\r
const letter = (text: string, style: string) => () => <span class="rb-letter" style={style}>{text}</span>;\r
\r
/** The commands of a document editor: every tab, group and command is given by the app. */\r
export default function Editor() {\r
    const s = reactive({ style: 'normal', menu: false, tab: 'home', told: 'nothing yet', bold: false, italic: false, underline: false, ruler: true, grid: false, picture: false, font: 'Sans', size: 11 });\r
    const run = (what: string) => () => (s.told = what);\r
\r
    const items: RibbonTab[] = [\r
        {\r
            key: 'home',\r
            text: '&Home',\r
            groups: [\r
                {\r
                    text: 'Clipboard',\r
                    glyph: 'file',\r
                    more: run('clipboard options'),\r
                    commands: [\r
                        { text: 'Paste', glyph: 'file', size: 'large', type: 'split', click: run('paste'), menu: [{ text: 'Keep source look', click: run('paste: keep look') }, { text: 'Keep text only', click: run('paste: text only') }] },\r
                        { text: 'Cut', glyph: 'trash', click: run('cut') },\r
                        { text: 'Copy', glyph: 'file', click: run('copy') },\r
                        { text: 'Copy look', glyph: 'eyedropper', click: run('copy look') }\r
                    ]\r
                },\r
                {\r
                    text: 'Font',\r
                    glyph: 'pencil',\r
                    more: run('font options'),\r
                    commands: [\r
                        { type: 'content', content: () => <DropDown label="Font" labelMode="hidden" size="sm" style="inline-size: 9rem" items={FONTS} x-model={() => s.font} /> },\r
                        { type: 'content', content: () => <NumberBox label="Size" labelMode="hidden" size="sm" style="inline-size: 6.5rem" min={6} max={96} x-model={() => s.size} /> },\r
                        {\r
                            type: 'row',\r
                            commands: [\r
                                { text: 'Bold', icon: letter('B', 'font-weight: 700'), type: 'toggle', pressed: () => s.bold, click: () => (s.bold = !s.bold) },\r
                                { text: 'Italic', icon: letter('I', 'font-style: italic'), type: 'toggle', pressed: () => s.italic, click: () => (s.italic = !s.italic) },\r
                                { text: 'Underline', icon: letter('U', 'text-decoration: underline'), type: 'toggle', pressed: () => s.underline, click: () => (s.underline = !s.underline) }\r
                            ]\r
                        }\r
                    ]\r
                },\r
                {\r
                    text: 'Styles',\r
                    glyph: 'star',\r
                    priority: 2,\r
                    commands: [\r
                        {\r
                            type: 'gallery',\r
                            text: 'Styles',\r
                            columns: 3,\r
                            value: () => s.style,\r
                            items: STYLES.map(st => ({ key: st.key, text: st.text, icon: () => <span class="rb-style" style={st.look}>Aa</span> })),\r
                            click: e => {\r
                                s.style = String(e.item?.key);\r
                                s.told = \`style: \${e.item?.text}\`;\r
                            }\r
                        }\r
                    ]\r
                },\r
                {\r
                    text: 'Editing',\r
                    glyph: 'search',\r
                    priority: 1,\r
                    commands: [\r
                        { text: 'Find', glyph: 'search', click: run('find') },\r
                        { text: 'Replace', glyph: 'pencil', click: run('replace') },\r
                        { text: 'Select', glyph: 'check', type: 'menu', menu: [{ text: 'Select all', click: run('select all') }, { text: 'Select similar', click: run('select similar') }] }\r
                    ]\r
                }\r
            ]\r
        },\r
        {\r
            key: 'insert',\r
            text: '&Insert',\r
            groups: [\r
                {\r
                    text: 'Tables',\r
                    commands: [{ text: 'Table', glyph: 'table', size: 'large', type: 'menu', menu: [{ text: 'Insert a table', click: run('insert table') }, { text: 'Draw a table', click: run('draw table') }] }]\r
                },\r
                {\r
                    text: 'Illustrations',\r
                    commands: [\r
                        { text: 'Chart', glyph: 'chart', size: 'large', click: run('chart') },\r
                        { type: 'separator' },\r
                        { text: 'Picture', glyph: 'file', click: run('picture') },\r
                        { text: 'Date', glyph: 'calendar', click: run('date') },\r
                        { text: 'Time', glyph: 'clock', click: run('time') }\r
                    ]\r
                }\r
            ]\r
        },\r
        {\r
            key: 'view',\r
            text: '&View',\r
            groups: [\r
                {\r
                    text: 'Show',\r
                    commands: [\r
                        { text: 'Ruler', glyph: 'columns', type: 'toggle', pressed: () => s.ruler, click: () => (s.ruler = !s.ruler) },\r
                        { text: 'Grid', glyph: 'table', type: 'toggle', pressed: () => s.grid, click: () => (s.grid = !s.grid) }\r
                    ]\r
                },\r
                { text: 'Zoom', commands: [{ text: 'Zoom out', glyph: 'zoom-out', size: 'large', click: run('zoom out') }] }\r
            ]\r
        },\r
        {\r
            key: 'picture',\r
            text: 'Picture &format',\r
            context: 'Picture',\r
            visible: () => s.picture,\r
            groups: [\r
                {\r
                    text: 'Adjust',\r
                    commands: [\r
                        { text: 'Crop', glyph: 'split', size: 'large', click: run('crop') },\r
                        { text: 'Rotate', glyph: 'repeat', click: run('rotate') },\r
                        { text: 'Lock', glyph: 'lock', click: run('lock') }\r
                    ]\r
                }\r
            ]\r
        }\r
    ];\r
\r
    const quick: RibbonCommand[] = [\r
        { key: 'save', text: 'Save', glyph: 'save', click: run('save') },\r
        { key: 'undo', text: 'Undo', glyph: 'undo', click: run('undo') }\r
    ];\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <RibbonMenu\r
                class="rb-editor"\r
                items={items}\r
                x-model={() => s.tab}\r
                appButton="&File"\r
                onAppButton={() => (s.menu = true)}\r
                quickCommands={quick}\r
                barEnd={\r
                    <Stack orientation="horizontal" gap="sm" align="center">\r
                        <TextBox label="Search" labelMode="hidden" placeholder="Search" size="sm" style="inline-size: 12rem" />\r
                        <Button text="Share" size="sm" onclick={run('share')} />\r
                    </Stack>\r
                }\r
            />\r
            <Stack orientation="horizontal" gap="md" wrap align="center">\r
                <Switch label="A picture is chosen" x-model={() => s.picture} />\r
                <output class="rb-editor-told">{() => \`Last command: \${s.told}\`}</output>\r
            </Stack>\r
            <AppMenu\r
                label="File"\r
                x-model={() => s.menu}\r
                items={[\r
                    { key: 'info', text: '&Info', glyph: 'info', page: () => <p>Quarterly report.docx</p> },\r
                    { key: 'save', text: '&Save', glyph: 'save', click: run('save') }\r
                ]}\r
            />\r
        </Stack>\r
    );\r
}\r
`,i=`import { reactive } from '@motifx/core';\r
import { Button, RibbonMenu, Stack } from '@motifx-community/ui';\r
import { documentTabs } from './document-tabs';\r
\r
/** Tabs, groups and commands added, removed, moved and changed by path. */\r
export default function Programmatic() {\r
    const s = reactive({ told: 'nothing yet', changes: 0, extra: 0, dateShown: true });\r
    const run = (what: string) => () => (s.told = what);\r
    let menu!: RibbonMenu;\r
\r
    const addTab = () =>\r
        menu.addTab({\r
            key: 'review',\r
            text: '&Review',\r
            groups: [{ key: 'proofing', text: 'Proofing', commands: [{ key: 'spelling', text: 'Spelling', glyph: 'check', size: 'large', click: run('spelling') }] }]\r
        });\r
    const addCommand = () => {\r
        s.extra++;\r
        menu.addCommand('home/clipboard', { key: \`extra\${s.extra}\`, text: \`Extra \${s.extra}\`, glyph: 'star', click: run(\`extra \${s.extra}\`) });\r
    };\r
    const toggleDate = () => {\r
        s.dateShown = !s.dateShown;\r
        menu.update('home/insert/date', { visible: s.dateShown });\r
    };\r
    const reset = () => {\r
        menu.items = documentTabs(run);\r
        s.extra = 0;\r
        s.dateShown = true;\r
    };\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button text="Add a tab" variant="outline" onclick={addTab} />\r
                <Button text="Add a command" variant="outline" onclick={addCommand} />\r
                <Button text="Rename Cut" variant="outline" onclick={() => menu.update('home/clipboard/cut', { text: 'Cut out' })} />\r
                <Button text="Hide or show Date" variant="outline" onclick={toggleDate} />\r
                <Button text="Move Editing first" variant="outline" onclick={() => menu.move('home/editing', 0)} />\r
                <Button text="Remove Insert" variant="outline" onclick={() => menu.remove('home/insert')} />\r
                <Button text="Start again" variant="outline" onclick={reset} />\r
            </Stack>\r
            <RibbonMenu class="rb-programmatic" ref={(m: RibbonMenu) => (menu = m)} items={documentTabs(run)} onItemsChanged={() => s.changes++} />\r
            <output class="rb-programmatic-told">{() => \`\${s.changes} changes · last command: \${s.told}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,a=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, RibbonMenu, Slider, Stack, Switch, type RibbonMenuLayout } from '@motifx-community/ui';\r
import { documentTabs } from './document-tabs';\r
\r
/** The same menu in less and less room: the groups give way, then the commands scroll. */\r
export default function Room() {\r
    const s = reactive({ width: 720, layout: 'classic' as RibbonMenuLayout, adaptive: true, told: 'nothing yet' });\r
    const run = (what: string) => () => (s.told = what);\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" gap="lg" wrap align="control">\r
                <Slider label="Width" min={220} max={900} step={10} x-model={() => s.width} style="inline-size: 16rem" />\r
                <ButtonGroup\r
                    label="Layout"\r
                    x-model={() => s.layout}\r
                    items={[\r
                        { value: 'classic', text: 'Classic' },\r
                        { value: 'simple', text: 'Simplified' }\r
                    ]}\r
                />\r
                <Switch label="Give way" x-model={() => s.adaptive} />\r
            </Stack>\r
            <RibbonMenu class="rb-room" items={documentTabs(run)} style={() => \`inline-size: \${s.width}px\`} layout={() => s.layout} adaptive={() => s.adaptive} onLayoutChanged={e => (s.layout = e.layout)} />\r
            <output class="rb-room-told">{() => \`\${s.width} pixels · last command: \${s.told}\`}</output>\r
        </Stack>\r
    );\r
}\r
`,o=`import type { RibbonTab } from '@motifx-community/ui';\r
\r
/** The tabs of a document editor, shared by the examples; \`run\` reports the command pressed. Paste is fixed: it cannot be hidden or moved. */\r
export function documentTabs(run: (what: string) => () => void): RibbonTab[] {\r
    return [\r
        {\r
            key: 'home',\r
            text: '&Home',\r
            groups: [\r
                {\r
                    key: 'clipboard',\r
                    text: 'Clipboard',\r
                    glyph: 'file',\r
                    commands: [\r
                        { key: 'paste', text: 'Paste', glyph: 'file', size: 'large', type: 'split', fixed: true, click: run('paste'), menu: [{ text: 'Keep text only', click: run('paste: text only') }] },\r
                        { key: 'cut', text: 'Cut', glyph: 'trash', click: run('cut') },\r
                        { key: 'copy', text: 'Copy', glyph: 'file', click: run('copy') }\r
                    ]\r
                },\r
                {\r
                    key: 'insert',\r
                    text: 'Insert',\r
                    glyph: 'plus',\r
                    commands: [\r
                        { key: 'table', text: 'Table', glyph: 'table', size: 'large', click: run('table') },\r
                        { key: 'chart', text: 'Chart', glyph: 'chart', size: 'large', click: run('chart') },\r
                        { key: 'date', text: 'Date', glyph: 'calendar', click: run('date') },\r
                        { key: 'time', text: 'Time', glyph: 'clock', click: run('time') }\r
                    ]\r
                },\r
                {\r
                    key: 'editing',\r
                    text: 'Editing',\r
                    glyph: 'search',\r
                    priority: 1,\r
                    commands: [\r
                        { key: 'find', text: 'Find', glyph: 'search', click: run('find') },\r
                        { key: 'replace', text: 'Replace', glyph: 'pencil', click: run('replace') },\r
                        { key: 'filter', text: 'Filter', glyph: 'filter', click: run('filter') }\r
                    ]\r
                }\r
            ]\r
        },\r
        {\r
            key: 'view',\r
            text: '&View',\r
            groups: [\r
                {\r
                    key: 'show',\r
                    text: 'Show',\r
                    commands: [\r
                        { key: 'columns', text: 'Columns', glyph: 'columns', size: 'large', click: run('columns') },\r
                        { key: 'zoom', text: 'Zoom out', glyph: 'zoom-out', click: run('zoom out') },\r
                        { key: 'full', text: 'Full screen', glyph: 'maximize', click: run('full screen') }\r
                    ]\r
                }\r
            ]\r
        }\r
    ];\r
}\r
`;export{n as a,r as i,a as n,t as o,i as r,e as s,o as t};