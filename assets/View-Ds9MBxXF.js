var e=`import { Diagram, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'order', x: 0, y: 90, text: 'Order received' },\r
    { id: 'stock', x: 220, y: 0, text: 'Check the stock' },\r
    { id: 'payment', x: 220, y: 180, text: 'Take the payment' },\r
    { id: 'ship', x: 460, y: 90, text: 'Ship the order' },\r
    { id: 'notify', x: 680, y: 70, width: 170, text: 'Send the tracking number to the customer' },\r
];\r
\r
const edges = (): DiagramEdge[] => [\r
    { id: 'e1', source: 'order', target: 'stock' },\r
    { id: 'e2', source: 'order', target: 'payment' },\r
    { id: 'e3', source: 'stock', target: 'ship', label: 'In stock' },\r
    { id: 'e4', source: 'payment', target: 'ship', label: 'Paid' },\r
    { id: 'e5', source: 'ship', target: 'notify' },\r
];\r
\r
/** Nodes and the connections between them, fitted into view once they are laid out. */\r
export default function Basic() {\r
    return <Diagram class="diagram-basic" label="Order flow" autoFit nodes={nodes()} edges={edges()} />;\r
}\r
`,t=`import { Diagram, type DiagramClassNode, type DiagramEdge } from '@motifx-community/ui';\r
\r
/** A class diagram: inheritance, composition with how many objects each end takes, and a dependency. */\r
export default function Classes() {\r
    const nodes: DiagramClassNode[] = [\r
        {\r
            id: 'drawing',\r
            x: 0,\r
            y: 0,\r
            kind: 'class',\r
            text: 'Drawing',\r
            attributes: [{ name: 'shapes', type: 'Shape[]', visibility: 'private' }],\r
            methods: [\r
                { name: 'add(shape: Shape)', type: 'void', visibility: 'public' },\r
                { name: 'render()', type: 'void', visibility: 'public' },\r
            ],\r
        },\r
        {\r
            id: 'shape',\r
            x: 380,\r
            y: 0,\r
            kind: 'class',\r
            text: 'Shape',\r
            abstract: true,\r
            attributes: [\r
                { name: 'name', type: 'string', visibility: 'protected' },\r
                { name: 'count', type: 'number', visibility: 'private', static: true },\r
            ],\r
            methods: [\r
                { name: 'area()', type: 'number', visibility: 'public', abstract: true },\r
                { name: 'describe()', type: 'string', visibility: 'public' },\r
            ],\r
        },\r
        { id: 'circle', x: 260, y: 280, kind: 'class', text: 'Circle', attributes: [{ name: 'radius', type: 'number', visibility: 'private' }], methods: [{ name: 'area()', type: 'number', visibility: 'public' }] },\r
        {\r
            id: 'rectangle',\r
            x: 520,\r
            y: 280,\r
            kind: 'class',\r
            text: 'Rectangle',\r
            attributes: [\r
                { name: 'width', type: 'number', visibility: 'private' },\r
                { name: 'height', type: 'number', visibility: 'private' },\r
            ],\r
            methods: [{ name: 'area()', type: 'number', visibility: 'public' }],\r
        },\r
        { id: 'renderer', x: 0, y: 280, kind: 'class', text: 'Renderer', stereotype: 'interface', methods: [{ name: 'draw(shape: Shape)', type: 'void', visibility: 'public', abstract: true }] },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'circle-shape', source: 'circle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },\r
        { id: 'rectangle-shape', source: 'rectangle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },\r
        { id: 'drawing-shape', source: 'drawing', target: 'shape', path: 'straight', sourceMarker: 'diamond', targetMarker: 'arrow-open', sourceLabel: '1', targetLabel: '0..*' },\r
        { id: 'drawing-renderer', source: 'drawing', target: 'renderer', path: 'straight', targetMarker: 'arrow-open', dashed: true, label: 'uses' },\r
    ];\r
    return <Diagram class="docs-wide" label="Shapes" nodes={nodes} edges={edges} autoFit />;\r
}\r
`,n=`import { Component } from '@motifx/core';\r
import { Diagram, Stack, Toolbar, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/**\r
 * A toolbar of the app that names the diagram's commands. The diagram holds its commands to this editor\r
 * (\`commandScope\`): the toolbar runs this diagram's, and the keys work while focus is anywhere in the editor.\r
 */\r
export default class Commands extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        this.class.add('docs-wide');\r
        const nodes: DiagramNode[] = [\r
            { id: 'idea', x: 0, y: 40, text: 'Idea' },\r
            { id: 'draft', x: 220, y: 0, text: 'Draft' },\r
            { id: 'review', x: 440, y: 70, text: 'Review' },\r
            { id: 'publish', x: 660, y: 30, text: 'Publish' },\r
        ];\r
        const edges: DiagramEdge[] = [\r
            { id: 'e1', source: 'idea', target: 'draft' },\r
            { id: 'e2', source: 'draft', target: 'review' },\r
            { id: 'e3', source: 'review', target: 'publish' },\r
        ];\r
        const toolbar = new Toolbar({\r
            label: 'Diagram',\r
            items: [\r
                { command: 'undo' },\r
                { command: 'redo' },\r
                { type: 'separator' },\r
                { command: 'cut' },\r
                { command: 'copy' },\r
                { command: 'paste' },\r
                { command: 'duplicate' },\r
                { command: 'delete' },\r
                { type: 'separator' },\r
                { command: 'alignTop' },\r
                { command: 'alignMiddle' },\r
                { command: 'alignBottom' },\r
                { command: 'alignLeft' },\r
                { command: 'alignCenter' },\r
                { command: 'alignRight' },\r
                { type: 'separator' },\r
                { command: 'zoomIn' },\r
                { command: 'zoomOut' },\r
                { command: 'zoomToFit' },\r
            ],\r
        });\r
        const diagram = new Diagram({ label: 'Publishing flow', nodes, edges, autoFit: true, edgePath: 'rounded-step', commandScope: this });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(toolbar, diagram);\r
        this.controls.add(stack);\r
    }\r
}\r
`,r=`import { reactive } from '@motifx/core';\r
import { Diagram, Stack, type DiagramConnection, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes each time the example is shown: the diagram changes the array it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'orders', x: 0, y: 40, text: 'Orders', ports: [{ id: 'out', side: 'right', direction: 'source', type: 'data' }] },\r
    { id: 'clicks', x: 0, y: 200, text: 'Clicks', ports: [{ id: 'out', side: 'right', direction: 'source', type: 'event' }] },\r
    {\r
        id: 'join',\r
        x: 260,\r
        y: 110,\r
        text: 'Join',\r
        ports: [\r
            { id: 'left', side: 'left', offset: 0.3, direction: 'target', type: 'data', maxConnections: 1 },\r
            { id: 'right', side: 'left', offset: 0.7, direction: 'target', type: 'data', maxConnections: 1 },\r
            { id: 'out', side: 'right', direction: 'source', type: 'data' },\r
        ],\r
    },\r
    { id: 'report', x: 520, y: 40, text: 'Report', ports: [{ id: 'in', side: 'left', direction: 'target', type: 'data' }] },\r
    { id: 'alerts', x: 520, y: 200, text: 'Alerts', ports: [{ id: 'in', side: 'left', direction: 'target', type: 'event' }] },\r
];\r
\r
/**\r
 * Ports that only start or only end a connection, that join only ports of their type, and that take one connection.\r
 * Drag from a port to another to connect them; drag an end of a line to move it. A connection into itself is refused.\r
 */\r
export default function Connecting() {\r
    const edges: DiagramEdge[] = [{ id: 'first', source: 'orders', sourcePort: 'out', target: 'join', targetPort: 'left' }];\r
    const s = reactive({ told: 'Drag from a port to connect.', count: edges.length });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Diagram\r
                class="diagram-connecting"\r
                label="Data flow"\r
                autoFit\r
                nodes={nodes()}\r
                edges={edges}\r
                edgePath="rounded-step"\r
                canConnect={(c: DiagramConnection) => c.source !== c.target}\r
                onConnected={(e) => {\r
                    s.told = \`Connected \${e.edge.source} to \${e.edge.target}.\`;\r
                    s.count = edges.length;\r
                }}\r
                onReconnected={(e) => (s.told = \`Moved the \${e.end} of \${e.edge.id} to \${e.end === 'source' ? e.edge.source : e.edge.target}.\`)}\r
            />\r
            <output class="diagram-connecting-told">{() => \`\${s.told} Connections: \${s.count}.\`}</output>\r
        </Stack>\r
    );\r
}\r
`,i=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, Diagram, Stack, type DiagramEdge, type DiagramEdgePath, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'a', x: 0, y: 0, text: 'Arrow' },\r
    { id: 'b', x: 260, y: 90, text: 'Open arrow' },\r
    { id: 'c', x: 0, y: 200, text: 'Circle' },\r
    { id: 'd', x: 260, y: 290, text: 'Dashed' },\r
    { id: 'e', x: 520, y: 0, text: 'Animated' },\r
    { id: 'f', x: 520, y: 290, text: 'No marks' },\r
];\r
\r
const edges = (): DiagramEdge[] => [\r
    { id: 'ab', source: 'a', target: 'b', label: 'arrow' },\r
    { id: 'cb', source: 'c', target: 'b', targetMarker: 'arrow-open', label: 'arrow-open' },\r
    { id: 'cd', source: 'c', target: 'd', sourceMarker: 'circle', targetMarker: 'circle', label: 'circle' },\r
    { id: 'bd', source: 'b', target: 'd', dashed: true },\r
    { id: 'be', source: 'b', target: 'e', animated: true },\r
    { id: 'df', source: 'd', target: 'f', targetMarker: 'none' },\r
];\r
\r
/** The shapes of a line, the marks at its ends, labels, dashed and moving lines. */\r
export default function Connections() {\r
    const s = reactive({ path: 'curve' as unknown });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <ButtonGroup label="Shape" items={['straight', 'curve', 'step', 'rounded-step']} x-model={() => s.path} />\r
            <Diagram class="diagram-connections" label="Shapes and marks" autoFit nodes={nodes()} edges={edges()} edgePath={() => s.path as DiagramEdgePath} background="lines" />\r
        </Stack>\r
    );\r
}\r
`,a=`import { reactive } from '@motifx/core';\r
import { Badge, Button, Diagram, NumberBox, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A shelf of a store: plain data on the node, which \`save()\`, a copy and \`load()\` carry as it is. */\r
interface Shelf extends DiagramNode {\r
    data: { stock: number; reorderAt: number };\r
}\r
\r
/** Controls of the kit inside the nodes, bound to the node's own data through a reactive object, and a title bar that drags the node. */\r
const kinds: Record<string, DiagramNodeKind<Shelf>> = {\r
    shelf: {\r
        ports: [\r
            { id: 'in', side: 'left', direction: 'target' },\r
            { id: 'out', side: 'right', direction: 'source' },\r
        ],\r
        content: (context) => {\r
            // The same object for the same data, wherever it is asked for; what it is given is written to \`data\`.\r
            const d = reactive(context.node.data);\r
            return (\r
                <Stack gap="sm">\r
                    <Stack orientation="horizontal" justify="space-between" align="center" ref={(head: Stack) => context.dragHandle(head)}>\r
                        <strong>{context.node.text}</strong>\r
                        <Badge count={() => d.stock} showZero variant="subtle" tone={() => (d.stock < d.reorderAt ? 'danger' : 'success')} />\r
                    </Stack>\r
                    <NumberBox label="In stock" min={0} x-model={() => d.stock} />\r
                    <Button text="Sell one" size="sm" disabled={() => d.stock === 0} onclick={() => d.stock--} />\r
                </Stack>\r
            );\r
        },\r
    },\r
};\r
\r
export default function CustomControls() {\r
    const s = reactive({ saved: '' });\r
    const shelf = (id: string, x: number, text: string, stock: number): Shelf => ({ id, x, y: 0, kind: 'shelf', text, width: 200, data: { stock, reorderAt: 5 } });\r
    const nodes: Shelf[] = [shelf('back', 0, 'Back room', 40), shelf('front', 300, 'Front shelf', 6)];\r
    const edges: DiagramEdge[] = [{ id: 'a', source: 'back', sourcePort: 'out', target: 'front', targetPort: 'in' }];\r
    let diagram!: Diagram<Shelf>;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Diagram ref={(d: Diagram<Shelf>) => (diagram = d)} label="Store shelves" nodes={nodes} edges={edges} kinds={kinds} autoFit />\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                <Button text="Show the saved data" variant="outline" onclick={() => (s.saved = JSON.stringify(diagram.save().nodes.map((n) => ({ id: n.id, ...n.data }))))} />\r
                <small>Sell from a shelf, type a number, or select a shelf and press Ctrl+D: the copy has data of its own.</small>\r
            </Stack>\r
            <output x-wait={() => !s.saved}>{() => s.saved}</output>\r
        </Stack>\r
    );\r
}\r
`,o=`import { reactive, type ComponentBase } from '@motifx/core';\r
import { Avatar, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A node of the app's own: \`text\` is the person's name, on the card and to a screen reader, and \`data\` the rest. */\r
interface Person extends DiagramNode {\r
    data: { role: string };\r
}\r
\r
/** What each card shows, by the node's content area: \`update\` copies the node's fields into it. */\r
const shown = new WeakMap<ComponentBase, { name: string; role: string }>();\r
\r
/** A kind of node: a card made once per node, its look from a class of the app, written again on \`refresh()\`. */\r
const kinds: Record<string, DiagramNodeKind<Person>> = {\r
    person: {\r
        cssClass: 'org-person',\r
        content: (context) => {\r
            const card = reactive({ name: context.node.text ?? '', role: context.node.data.role });\r
            shown.set(context.host, card);\r
            return (\r
                <Stack orientation="horizontal" gap="sm" align="center">\r
                    <Avatar name={() => card.name} tone="auto" size="sm" />\r
                    <Stack gap="xxs">\r
                        <strong>{() => card.name}</strong>\r
                        <small>{() => card.role}</small>\r
                    </Stack>\r
                </Stack>\r
            );\r
        },\r
        update: (context) => {\r
            const card = shown.get(context.host)!;\r
            card.name = context.node.text ?? '';\r
            card.role = context.node.data.role;\r
        },\r
    },\r
};\r
\r
export default function CustomFirst() {\r
    const nodes: Person[] = [\r
        { id: 'ada', x: 0, y: 70, kind: 'person', text: 'Ada Lovelace', data: { role: 'Head of engineering' } },\r
        { id: 'grace', x: 300, y: 0, kind: 'person', text: 'Grace Hopper', data: { role: 'Compilers' } },\r
        { id: 'alan', x: 300, y: 140, kind: 'person', text: 'Alan Turing', data: { role: 'Research' } },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'ada', target: 'grace' },\r
        { id: 'b', source: 'ada', target: 'alan' },\r
    ];\r
    let diagram!: Diagram<Person>;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button\r
                    text="Promote Alan"\r
                    variant="outline"\r
                    onclick={() => {\r
                        // Plain data changed in code: \`refresh()\` draws the node again, and \`update\` writes it.\r
                        nodes[2].data.role = 'Head of research';\r
                        diagram.refresh();\r
                    }}\r
                />\r
            </Stack>\r
            <Diagram ref={(d: Diagram<Person>) => (diagram = d)} label="Team" nodes={nodes} edges={edges} kinds={kinds} autoFit />\r
        </Stack>\r
    );\r
}\r
`,s=`import { Component, reactive } from '@motifx/core';\r
import { Avatar, Badge, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A worker of a queue: \`text\` is its name, \`data\` how many jobs it ran. */\r
interface Worker extends DiagramNode {\r
    data: { jobs: number };\r
}\r
\r
/** The content of a kind made in code, without JSX: controls of the kit, their properties bound to the node's data with functions. */\r
const kinds: Record<string, DiagramNodeKind<Worker>> = {\r
    worker: {\r
        content: (context) => {\r
            const d = reactive(context.node.data);\r
            const row = new Stack({ orientation: 'horizontal', gap: 'sm', align: 'center' });\r
            row.controls.add(\r
                new Avatar({ name: context.node.text ?? '', tone: 'auto', size: 'sm' }),\r
                new Badge({ count: () => d.jobs, showZero: true, variant: 'subtle' }),\r
                new Button({ text: 'Run a job', size: 'sm', variant: 'outline', onclick: () => d.jobs++ }),\r
            );\r
            // Added to the content area, nothing is returned; returning \`row\` does the same.\r
            context.host.controls.add(row);\r
        },\r
    },\r
};\r
\r
export default class CustomInCode extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        this.class.add('docs-wide');\r
        const worker = (id: string, x: number, y: number, text: string): Worker => ({ id, x, y, kind: 'worker', text, data: { jobs: 0 } });\r
        const nodes: Worker[] = [worker('north', 0, 0, 'North worker'), worker('south', 0, 110, 'South worker')];\r
        const edges: DiagramEdge[] = [{ id: 'a', source: 'north', target: 'south', dashed: true }];\r
        this.controls.add(new Diagram<Worker>({ label: 'Queue workers', nodes, edges, kinds, autoFit: true }));\r
    }\r
}\r
`,c=`import { reactive, type ComponentBase } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A node of a flow: a switch carries its cases in \`data\`, and has a port for each. */\r
interface FlowNode extends DiagramNode {\r
    data?: { cases: { id: string; text: string }[] };\r
}\r
\r
/** Ports a function makes from the node, each standing beside the row of its case. */\r
const kinds: Record<string, DiagramNodeKind<FlowNode>> = {\r
    switch: {\r
        // Read again whenever the node is drawn: after \`refresh()\`, a case added has its port.\r
        ports: (node) => [{ id: 'in', side: 'left', direction: 'target' }, ...(node.data?.cases ?? []).map((c) => ({ id: c.id, side: 'right' as const, direction: 'source' as const }))],\r
        content: (context) => {\r
            const d = reactive(context.node.data!);\r
            return (\r
                <Stack gap="xs">\r
                    <strong ref={(head: ComponentBase) => context.dragHandle(head)}>{context.node.text}</strong>\r
                    {d.cases.map((c) => (\r
                        <div key={c.id} ref={(row: ComponentBase) => context.anchor(c.id, row)}>\r
                            {c.text}\r
                        </div>\r
                    ))}\r
                </Stack>\r
            );\r
        },\r
    },\r
};\r
\r
export default function CustomPorts() {\r
    const nodes: FlowNode[] = [\r
        { id: 'pay', x: 0, y: 40, kind: 'switch', text: 'Payment', data: { cases: [{ id: 'card', text: 'Card' }, { id: 'transfer', text: 'Bank transfer' }] } },\r
        { id: 'charge', x: 320, y: 0, text: 'Charge the card' },\r
        { id: 'wait', x: 320, y: 110, text: 'Wait for the transfer' },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'pay', sourcePort: 'card', target: 'charge' },\r
        { id: 'b', source: 'pay', sourcePort: 'transfer', target: 'wait' },\r
    ];\r
    const pay = reactive(nodes[0].data!);\r
    let diagram!: Diagram<FlowNode>;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button\r
                    text="Add a case"\r
                    variant="outline"\r
                    disabled={() => pay.cases.length >= 5}\r
                    onclick={() => {\r
                        const n = pay.cases.length + 1;\r
                        pay.cases.push({ id: \`case-\${n}\`, text: \`Case \${n}\` });\r
                        diagram.refresh();\r
                    }}\r
                />\r
            </Stack>\r
            <Diagram ref={(d: Diagram<FlowNode>) => (diagram = d)} label="Payment flow" nodes={nodes} edges={edges} kinds={kinds} autoFit />\r
        </Stack>\r
    );\r
}\r
`,l=`import { reactive, untracked } from '@motifx/core';\r
import { jsonSchema } from '@motifx-community/data';\r
import { Button, Diagram, FormLayout, Stack, cardKind, schemaItems, type DiagramNodeKind } from '@motifx-community/ui';\r
import { define, namesOf, problemsOf, runFlow, wayOf, type Flow } from './DesignerFlow';\r
import { STEPS, type StepNode } from './DesignerSteps';\r
\r
type Settings = Record<string, unknown>;\r
\r
/** A glyph of the kit, drawn by the design language in use. */\r
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;\r
\r
/** The kinds of the diagram, one for each kind of step: a card with its ports, and what it is set to under its title. */\r
const kinds: Record<string, DiagramNodeKind<StepNode>> = {};\r
for (const [name, kind] of Object.entries(STEPS)) {\r
    kinds[name] = cardKind<StepNode>({ ports: kind.ports, subtitle: (node) => kind.line(node.settings) });\r
}\r
\r
/** A step of a kind, with its icon. */\r
function stepOf(id: string, kind: string, settings: Settings): StepNode {\r
    return { id, x: 0, y: 0, kind, text: STEPS[kind].title, icon: glyph(STEPS[kind].icon), settings };\r
}\r
\r
/** The flow the designer starts with. */\r
const startFlow = (): Flow => ({\r
    nodes: [\r
        stepOf('orders1', 'orders', { state: 'open' }),\r
        stepOf('discount1', 'discount', { amount: 'sum(steps.orders1.rows, r => r.total)', percent: 10 }),\r
        stepOf('message1', 'message', {\r
            text: '{{ count(steps.orders1.rows) }} orders, {{ steps.discount1.amount }} in all.',\r
        }),\r
    ],\r
    edges: [wayOf('orders1', 'discount1'), wayOf('discount1', 'message1')],\r
});\r
\r
/** A designer of small flows: its steps are cards, their settings a form, and what it makes a definition that runs. */\r
export default function Designer() {\r
    const s = reactive({\r
        selected: null as string | null,\r
        revision: 0,\r
        running: false,\r
        shown: 'Select a step, or run the flow.',\r
    });\r
    const flow = startFlow();\r
    let diagram!: Diagram<StepNode>;\r
\r
    /** Adds a step after the one selected, as a step of the history. */\r
    const add = (kind: string) => {\r
        const after = flow.nodes.find((node) => node.id === s.selected);\r
        const free = after && !flow.edges.some((edge) => edge.source === after.id);\r
        const takes = STEPS[kind].ports.some((port) => port.id === 'in');\r
        let n = 1;\r
        while (flow.nodes.some((node) => node.id === \`\${kind}\${n}\`)) n++;\r
        const node = stepOf(\`\${kind}\${n}\`, kind, jsonSchema.defaults(STEPS[kind].settings) as Settings);\r
        node.x = after ? after.x + (diagram.nodeRect(after.id)?.width ?? 0) + 80 : 0;\r
        node.y = after ? after.y : 120;\r
        const way = free && takes ? wayOf(after.id, node.id) : null;\r
        const redo = () => {\r
            flow.nodes.push(node);\r
            if (way) flow.edges.push(way);\r
        };\r
        const undo = () => {\r
            flow.nodes.splice(flow.nodes.indexOf(node), 1);\r
            if (way) flow.edges.splice(flow.edges.indexOf(way), 1);\r
        };\r
        redo();\r
        diagram.refresh();\r
        diagram.record({ undo, redo, nodes: [node] });\r
        diagram.select({ nodes: [node.id] });\r
        diagram.centerOn(node.id, { animate: true });\r
    };\r
\r
    /** The form of a step: what is typed shows on its card at once, and the form left makes it one step of the history. */\r
    const formOf = (node: StepNode) => {\r
        let form: FormLayout<Settings> | null = null;\r
        let before = JSON.stringify(node.settings);\r
        const write = (settings: string) => {\r
            for (const name of Object.keys(node.settings)) delete node.settings[name];\r
            Object.assign(node.settings, JSON.parse(settings));\r
            before = settings;\r
            form?.refresh();\r
        };\r
        const record = () => {\r
            const was = before;\r
            const now = JSON.stringify(node.settings);\r
            if (now === was) return;\r
            before = now;\r
            diagram.record({ undo: () => write(was), redo: () => write(now), nodes: [node] });\r
        };\r
        // The names are a function: the editors follow the connections.\r
        const names = () => {\r
            void s.revision;\r
            return namesOf(flow, node.id);\r
        };\r
        const editorProps = { expression: { schema: names }, template: { schema: names } };\r
        return (\r
            <FormLayout<Settings>\r
                ref={(f: FormLayout<Settings>) => (form = f)}\r
                label={node.text}\r
                readOnly={() => s.running}\r
                data={node.settings}\r
                items={schemaItems(STEPS[node.kind].settings, { editorProps })}\r
                onFieldChanged={() => diagram.refresh()}\r
                onfocusout={record}\r
            />\r
        );\r
    };\r
\r
    const run = async () => {\r
        for (const node of flow.nodes) diagram.setNodeStatus(node.id, null);\r
        const [problem] = problemsOf(flow);\r
        if (problem) {\r
            s.shown = problem.text;\r
            diagram.select({ nodes: [problem.node] });\r
            return;\r
        }\r
        s.running = true;\r
        const given = await runFlow(define(flow), {\r
            show: (id, status, text) => diagram.setNodeStatus(id, status, text),\r
        });\r
        s.running = false;\r
        s.shown = JSON.stringify(given, null, 2);\r
    };\r
\r
    const showDefinition = () => {\r
        s.shown = JSON.stringify(define(flow), null, 2);\r
    };\r
\r
    return (\r
        <Stack gap="md" class="docs-wide docs-designer">\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                {Object.entries(STEPS).map(([name, kind]) => (\r
                    <Button\r
                        key={name}\r
                        text={kind.title}\r
                        icon={() => glyph('plus')}\r
                        variant="outline"\r
                        disabled={() => s.running}\r
                        onclick={() => add(name)}\r
                    />\r
                ))}\r
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />\r
                <Button text="Show the definition" variant="outline" onclick={showDefinition} />\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram<StepNode>) => (diagram = d)}\r
                label="Flow"\r
                nodes={flow.nodes}\r
                edges={flow.edges}\r
                kinds={kinds}\r
                edgePath="curve"\r
                autoLayout\r
                layoutOptions={{ direction: 'right' }}\r
                autoFit\r
                readOnly={() => s.running}\r
                onSelectionChanged={(e) => (s.selected = e.nodes.length === 1 ? e.nodes[0].id : null)}\r
                onHistoryChanged={() => s.revision++}\r
            />\r
            {() => {\r
                const node = flow.nodes.find((one) => one.id === s.selected);\r
                return node ? untracked(() => formOf(node)) : <p>Select a step to set it up.</p>;\r
            }}\r
            <pre class="docs-designer-shown" tabindex="0" aria-label="What the flow gives">\r
                {() => s.shown}\r
            </pre>\r
        </Stack>\r
    );\r
}\r
`,u=`import { expression, jsonSchema } from '@motifx-community/data';\r
import { expressionProblemText, type DiagramEdge, type DiagramNodeStatus } from '@motifx-community/ui';\r
import { STEPS, type StepNode } from './DesignerSteps';\r
\r
export interface Flow {\r
    nodes: StepNode[];\r
    edges: DiagramEdge[];\r
}\r
\r
/** What the flow does, without how it looks: what a server reads. */\r
export interface FlowDefinition {\r
    format: 'my-flow';\r
    version: 1;\r
    steps: { id: string; kind: string; name: string; settings: Record<string, unknown> }[];\r
    transitions: { from: string; to: string }[];\r
}\r
\r
/** The way from a step to the one after it. */\r
export const wayOf = (from: string, to: string): DiagramEdge => ({\r
    id: \`\${from}-\${to}\`,\r
    source: from,\r
    sourcePort: 'out',\r
    target: to,\r
    targetPort: 'in',\r
});\r
\r
/** The steps that surely ran before a step, the nearest first. Each step has one way in, so it is the way back. */\r
export function stepsBefore(flow: Flow, id: string): StepNode[] {\r
    const found: StepNode[] = [];\r
    for (let at = id; ; ) {\r
        const way = flow.edges.find((edge) => edge.target === at);\r
        const step = way && flow.nodes.find((node) => node.id === way.source);\r
        if (!step || found.includes(step)) return found;\r
        found.push(step);\r
        at = step.id;\r
    }\r
}\r
\r
/** The names a step's expressions read, and their types. */\r
export function namesOf(flow: Flow, id: string): expression.Schema {\r
    const fields: Record<string, expression.Type> = {};\r
    for (const step of stepsBefore(flow, id)) fields[step.id] = STEPS[step.kind].gives;\r
    return { steps: { name: 'object', fields } };\r
}\r
\r
/** The reading of a setting written as an expression or a template; \`null\` for a setting that is a plain value. */\r
function readingOf(field: jsonSchema.JsonSchema | undefined, value: unknown): expression.ParseResult | null {\r
    const editor = field?.['x-editor'];\r
    if (typeof value !== 'string' || (editor !== 'expression' && editor !== 'template')) return null;\r
    return editor === 'template' ? expression.parseTemplate(value) : expression.parse(value);\r
}\r
\r
/** What keeps the flow from running, and at which step. */\r
export function problemsOf(flow: Flow): { node: string; text: string }[] {\r
    const found: { node: string; text: string }[] = [];\r
    for (const node of flow.nodes) {\r
        const kind = STEPS[node.kind];\r
        const add = (text: string) => found.push({ node: node.id, text: \`\${node.text}: \${text}\` });\r
        const wantsIn = kind.ports.some((port) => port.direction === 'target');\r
        if (wantsIn && !flow.edges.some((edge) => edge.target === node.id)) add('Nothing leads to it.');\r
        for (const problem of jsonSchema.validate(kind.settings, node.settings).problems) add(problem.message);\r
        const names = namesOf(flow, node.id);\r
        for (const [name, field] of Object.entries(kind.settings.properties ?? {})) {\r
            const read = readingOf(field, node.settings[name]);\r
            if (!read) continue;\r
            const { expect } = (field['x-editorProps'] ?? {}) as { expect?: string };\r
            const { problems } = read.tree ? expression.check(read.tree, names, { expect }) : read;\r
            for (const problem of problems) add(\`\${field.title}: \${expressionProblemText(problem)}\`);\r
        }\r
    }\r
    return found;\r
}\r
\r
/** The definition of a flow with no problem: an expression is kept as its tree, which a server works out. */\r
export function define(flow: Flow): FlowDefinition {\r
    return {\r
        format: 'my-flow',\r
        version: 1,\r
        steps: flow.nodes.map((node) => {\r
            const fields = STEPS[node.kind].settings.properties ?? {};\r
            const settings: Record<string, unknown> = {};\r
            for (const [name, value] of Object.entries(node.settings)) {\r
                settings[name] = readingOf(fields[name], value)?.tree ?? value;\r
            }\r
            return { id: node.id, kind: node.kind, name: node.text ?? '', settings };\r
        }),\r
        transitions: flow.edges.map((edge) => ({ from: edge.source, to: edge.target })),\r
    };\r
}\r
\r
const isTree = (value: unknown): value is expression.Tree =>\r
    typeof value === 'object' && value !== null && 'root' in value && 'source' in value;\r
\r
/** Settings with each expression turned into something else: its text, or its value. */\r
function turned(settings: Record<string, unknown>, into: (tree: expression.Tree) => unknown): Record<string, unknown> {\r
    return Object.fromEntries(Object.entries(settings).map(([name, value]) => [name, isTree(value) ? into(value) : value]));\r
}\r
\r
/** The flow of a definition, to open it again: an expression as its text. Its steps have no place yet, so lay them out. */\r
export function flowOf(definition: FlowDefinition): Flow {\r
    return {\r
        nodes: definition.steps.map((step) => ({\r
            id: step.id,\r
            x: 0,\r
            y: 0,\r
            kind: step.kind,\r
            text: step.name,\r
            settings: turned(step.settings, (tree) => tree.source),\r
        })),\r
        edges: definition.transitions.map((way) => wayOf(way.from, way.to)),\r
    };\r
}\r
\r
/** What a run tells as it goes: each step's status, and what it gave. */\r
export interface RunOptions {\r
    show: (id: string, status: DiagramNodeStatus, text?: string) => void;\r
    /** How long a step shows before it does its work, in milliseconds. */\r
    pause?: number;\r
}\r
\r
/** Runs a definition from the step nothing leads to, and gives what each step gave. A step that fails ends it. */\r
export async function runFlow(definition: FlowDefinition, options: RunOptions): Promise<Record<string, unknown>> {\r
    const { show, pause = 600 } = options;\r
    const given: Record<string, unknown> = {};\r
    const reached = new Set(definition.transitions.map((way) => way.to));\r
    let at = definition.steps.find((step) => !reached.has(step.id));\r
    while (at) {\r
        const step = at;\r
        show(step.id, 'running');\r
        await new Promise((done) => setTimeout(done, pause));\r
        try {\r
            const settings = turned(step.settings, (tree) => expression.evaluate(tree, { steps: given }));\r
            given[step.id] = STEPS[step.kind].run(settings);\r
            show(step.id, 'done');\r
        } catch (error) {\r
            show(step.id, 'error', error instanceof Error ? error.message : String(error));\r
            break;\r
        }\r
        const way = definition.transitions.find((one) => one.from === step.id);\r
        at = definition.steps.find((one) => one.id === way?.to);\r
    }\r
    return given;\r
}\r
`,d=`import { expression, type jsonSchema } from '@motifx-community/data';\r
import type { DiagramCardNode, DiagramPort } from '@motifx-community/ui';\r
\r
/** A step of the flow: a card, with the settings of its kind. It is plain data, but for the icon. */\r
export interface StepNode extends DiagramCardNode {\r
    kind: string;\r
    settings: Record<string, unknown>;\r
}\r
\r
/** A kind of step: everything the designer knows about it. */\r
export interface StepKind {\r
    title: string;\r
    /** The name of its icon, one of the kit's. */\r
    icon: string;\r
    ports: DiagramPort[];\r
    /** The schema of its settings: the form is made from it, and the settings are checked against it. */\r
    settings: jsonSchema.JsonSchema;\r
    /** The type of what it gives, which the steps after it read as \`steps.<id>\`. */\r
    gives: expression.Type;\r
    /** What it is set to, in the line under its title. */\r
    line: (settings: Record<string, unknown>) => string;\r
    /** Its work, with its settings worked out. Here it is made up; on a server it reads, calls and sends. */\r
    run: (settings: Record<string, unknown>) => unknown;\r
}\r
\r
const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', maxConnections: 1 };\r
const OUT: DiagramPort = { id: 'out', side: 'right', direction: 'source', maxConnections: 1 };\r
\r
const text = (value: unknown) => (typeof value === 'string' ? value : '');\r
\r
const orders: StepKind = {\r
    title: 'Read orders',\r
    icon: 'table',\r
    ports: [OUT],\r
    settings: {\r
        type: 'object',\r
        required: ['state'],\r
        properties: {\r
            state: { type: 'string', title: 'State', enum: ['open', 'paid'], default: 'open' },\r
        },\r
    },\r
    gives: expression.type('{ rows: list<{ customer: text, total: number }> }'),\r
    line: (settings) => \`The \${text(settings.state)} ones\`,\r
    run: () => ({\r
        rows: [\r
            { customer: 'Elif', total: 120 },\r
            { customer: 'Tom', total: 80 },\r
        ],\r
    }),\r
};\r
\r
const discount: StepKind = {\r
    title: 'Discount',\r
    icon: 'star',\r
    ports: [IN, OUT],\r
    settings: {\r
        type: 'object',\r
        required: ['amount', 'percent'],\r
        properties: {\r
            amount: {\r
                type: 'string',\r
                title: 'Amount',\r
                'x-editor': 'expression',\r
                'x-editorProps': { expect: 'number' },\r
            },\r
            percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },\r
        },\r
    },\r
    gives: expression.type('{ amount: number, saved: number }'),\r
    line: (settings) => \`\${Number(settings.percent)}% off\`,\r
    run: (settings) => {\r
        const amount = settings.amount as number;\r
        const saved = (amount * (settings.percent as number)) / 100;\r
        return { amount: amount - saved, saved };\r
    },\r
};\r
\r
const message: StepKind = {\r
    title: 'Write a message',\r
    icon: 'send',\r
    ports: [IN, OUT],\r
    settings: {\r
        type: 'object',\r
        required: ['text'],\r
        properties: {\r
            text: {\r
                type: 'string',\r
                title: 'Text',\r
                'x-editor': 'template',\r
                'x-editorProps': { multiline: true, rows: 3 },\r
            },\r
        },\r
    },\r
    gives: expression.type('{ text: text }'),\r
    line: (settings) => text(settings.text),\r
    run: (settings) => ({ text: settings.text }),\r
};\r
\r
/** The kinds of the designer, by the name a step gives in \`kind\`. A new kind is one more entry: the rest reads this. */\r
export const STEPS: Record<string, StepKind> = { orders, discount, message };\r
`,f=`import { reactive } from '@motifx/core';\r
import { Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'plan', x: 0, y: 80, text: 'Plan' },\r
    { id: 'write', x: 220, y: 0, text: 'Write' },\r
    { id: 'send', x: 220, y: 160, text: 'Send' },\r
];\r
\r
const edges = (): DiagramEdge[] => [\r
    { id: 'e1', source: 'plan', target: 'write' },\r
    { id: 'e2', source: 'plan', target: 'send' },\r
];\r
\r
/**\r
 * Double-click a node's text, or press F2 on the node under the keys, to edit it in place; Enter or leaving the editor\r
 * writes the text, Escape keeps the old one. \`onTextChanging\` trims the text and refuses an empty one.\r
 */\r
export default function EditText() {\r
    const s = reactive({ last: 'No text changed yet.' });\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Diagram\r
                label="Steps"\r
                autoFit\r
                nodes={nodes()}\r
                edges={edges()}\r
                textEditable\r
                onTextChanging={(e) => {\r
                    e.text = e.text.trim();\r
                    if (!e.text) e.cancel = true;\r
                }}\r
                onTextChanged={(e) => (s.last = \`\${e.previous} is now \${e.text}.\`)}\r
            />\r
            <output>{() => s.last}</output>\r
        </Stack>\r
    );\r
}\r
`,p=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, Switch, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'start', x: 0, y: 100, text: 'Start' },\r
    { id: 'review', x: 220, y: 20, text: 'Review the request' },\r
    { id: 'approve', x: 220, y: 180, text: 'Approve' },\r
    { id: 'archive', x: 480, y: 100, text: 'Archive (fixed in place)', draggable: false },\r
];\r
\r
const edges = (): DiagramEdge[] => [\r
    { id: 'e1', source: 'start', target: 'review' },\r
    { id: 'e2', source: 'review', target: 'approve' },\r
    { id: 'e3', source: 'approve', target: 'archive' },\r
];\r
\r
/**\r
 * Drag a node to move it, with the other selected nodes. Click to select, Shift or Ctrl to add, Shift and a drag of the\r
 * surface to select inside a rectangle, Delete to delete. Ctrl and the arrows move the selection.\r
 */\r
export default function Editing() {\r
    const s = reactive({ snap: true, told: 'Nothing selected.' });\r
    let diagram: Diagram | null = null;\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Switch text="Snap to the grid" x-model={() => s.snap} />\r
                <Button text="Select all" variant="outline" onclick={() => diagram?.selectAll()} />\r
                <Button text="Delete the selection" variant="outline" onclick={() => diagram?.deleteSelection()} />\r
            </Stack>\r
            <Diagram\r
                class="diagram-editing"\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Approval flow"\r
                autoFit\r
                nodes={nodes()}\r
                edges={edges()}\r
                edgePath="rounded-step"\r
                snapToGrid={() => s.snap}\r
                onSelectionChanged={(e) => (s.told = e.nodes.length || e.edges.length ? \`Selected: \${[...e.nodes.map((n) => n.text), ...e.edges.map((edge) => edge.id)].join(', ')}.\` : 'Nothing selected.')}\r
                onNodesMoved={(e) => (s.told = \`Moved \${e.moves.map((m) => \`\${m.node.text} to \${m.to.x}, \${m.to.y}\`).join('; ')}.\`)}\r
            />\r
            <output class="diagram-editing-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`,m=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, cardKind, type DiagramCardNode, type DiagramEdge, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A glyph of the kit, drawn by the design language in use. */\r
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;\r
\r
/** A run through a flow of cards: each step and the connection the run takes show their statuses, and the next steps are the nodes its connections go to. */\r
export default function FlowRun() {\r
    const s = reactive({ said: 'Run the flow to see each step take its status.', running: false, answer: 'yes' as 'yes' | 'no' });\r
\r
    // Kinds made from the card: the ports are labeled rows, and a decision goes out by the port of its answer.\r
    const kinds: Record<string, DiagramNodeKind<DiagramCardNode>> = {\r
        trigger: cardKind({ ports: [{ id: 'out', side: 'right', direction: 'source', label: 'Then' }] }),\r
        action: cardKind({\r
            ports: [\r
                { id: 'in', side: 'left', direction: 'target' },\r
                { id: 'out', side: 'right', direction: 'source' },\r
            ],\r
        }),\r
        decision: cardKind({\r
            ports: [\r
                { id: 'in', side: 'left', direction: 'target' },\r
                { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },\r
                { id: 'no', side: 'right', direction: 'source', label: 'No' },\r
            ],\r
            body: () => <em>{() => \`Answers \${s.answer}\`}</em>,\r
        }),\r
    };\r
    const nodes: DiagramCardNode[] = [\r
        { id: 'timer', x: 0, y: 60, kind: 'trigger', text: 'Every morning', subtitle: 'At 08:00', icon: glyph('clock') },\r
        { id: 'query', x: 260, y: 60, kind: 'action', text: 'Read late orders', subtitle: 'Shop database', icon: glyph('table') },\r
        { id: 'any', x: 520, y: 40, kind: 'decision', text: 'Any rows?', icon: glyph('split') },\r
        { id: 'mail', x: 800, y: 0, kind: 'action', text: 'Send a reminder', subtitle: 'sales account', icon: glyph('send') },\r
        { id: 'log', x: 800, y: 150, kind: 'action', text: 'Write to the log', icon: glyph('file') },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'timer', sourcePort: 'out', target: 'query', targetPort: 'in' },\r
        { id: 'b', source: 'query', sourcePort: 'out', target: 'any', targetPort: 'in' },\r
        { id: 'c', source: 'any', sourcePort: 'yes', target: 'mail', targetPort: 'in' },\r
        { id: 'd', source: 'any', sourcePort: 'no', target: 'log', targetPort: 'in' },\r
    ];\r
    let diagram!: Diagram<DiagramCardNode>;\r
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));\r
\r
    const run = async () => {\r
        s.running = true;\r
        for (const node of nodes) diagram.setNodeStatus(node.id, 'waiting');\r
        for (const edge of edges) diagram.setEdgeStatus(edge.id, 'waiting');\r
        let at: DiagramCardNode | undefined = nodes[0];\r
        while (at) {\r
            diagram.setNodeStatus(at.id, 'running');\r
            s.said = \`\${at.text} is running.\`;\r
            await wait(700);\r
            diagram.setNodeStatus(at.id, 'done', at.id === 'query' ? '3 rows' : undefined);\r
            // A decision goes out by the port of its answer, and the ways it does not take are skipped.\r
            const decision = at.kind === 'decision';\r
            const port = decision ? s.answer : undefined;\r
            const next = diagram.nodesOf(at.id, { direction: 'out', port });\r
            if (decision) {\r
                for (const other of diagram.nodesOf(at.id, { direction: 'out' })) if (!next.includes(other)) diagram.setNodeStatus(other.id, 'skipped');\r
                for (const edge of diagram.edgesOf(at.id, { direction: 'out' })) if (edge.sourcePort !== port) diagram.setEdgeStatus(edge.id, 'skipped');\r
            }\r
            // The connection the run takes moves while it carries the step's result, then it is done too.\r
            const taken = next.length ? diagram.edgesOf(at.id, { direction: 'out', port }).find((edge) => edge.target === next[0].id) : undefined;\r
            if (taken) {\r
                const carried = at.id === 'query' ? '3 rows' : undefined;\r
                diagram.setEdgeStatus(taken.id, 'running', carried);\r
                await wait(400);\r
                diagram.setEdgeStatus(taken.id, 'done', carried);\r
            }\r
            at = next[0];\r
        }\r
        s.said = 'The run reached the end.';\r
        s.running = false;\r
    };\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />\r
                <Button text={() => \`Answer \${s.answer === 'yes' ? 'no' : 'yes'}\`} variant="outline" disabled={() => s.running} onclick={() => (s.answer = s.answer === 'yes' ? 'no' : 'yes')} />\r
                <Button\r
                    text="Clear the statuses"\r
                    variant="outline"\r
                    disabled={() => s.running}\r
                    onclick={() => {\r
                        for (const node of nodes) diagram.setNodeStatus(node.id, null);\r
                        for (const edge of edges) diagram.setEdgeStatus(edge.id, null);\r
                        s.said = 'Run the flow to see each step take its status.';\r
                    }}\r
                />\r
            </Stack>\r
            <Diagram ref={(d: Diagram<DiagramCardNode>) => (diagram = d)} label="Late orders" nodes={nodes} edges={edges} kinds={kinds} edgePath="curve" autoFit />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,h=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** Lanes, a group inside a lane, and a note: nodes go into a group and out of it with a drag, and a group collapses. */\r
export default function Groups() {\r
    const s = reactive({ said: 'Drag “Ship” into Payment, or a node out of its group. Select a lane, the group or the note to resize it.' });\r
    const nodes: DiagramNode[] = [\r
        { id: 'customer', x: 0, y: 0, width: 780, height: 140, kind: 'lane', text: 'Customer' },\r
        { id: 'shop', x: 0, y: 160, width: 780, height: 260, kind: 'lane', text: 'Shop' },\r
        { id: 'order', x: 80, y: 50, text: 'Place order', parent: 'customer' },\r
        { id: 'receive', x: 640, y: 50, text: 'Receive parcel', parent: 'customer' },\r
        { id: 'payment', x: 80, y: 200, width: 400, height: 190, kind: 'group', text: 'Payment', parent: 'shop' },\r
        { id: 'charge', x: 110, y: 280, text: 'Charge card', parent: 'payment' },\r
        { id: 'invoice', x: 300, y: 280, text: 'Send invoice', parent: 'payment' },\r
        { id: 'ship', x: 520, y: 280, text: 'Ship', parent: 'shop' },\r
        { id: 'tip', x: 820, y: 0, width: 200, height: 110, kind: 'note', text: 'A lane collapses to its title, a group to its header. Their connections end at them meanwhile.' },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'order', target: 'charge' },\r
        { id: 'b', source: 'charge', target: 'invoice' },\r
        { id: 'c', source: 'invoice', target: 'ship' },\r
        { id: 'd', source: 'ship', target: 'receive' },\r
    ];\r
    const nameOf = (id: string | undefined) => nodes.find((n) => n.id === id)?.text ?? id;\r
    let diagram!: Diagram;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button text="Collapse or open Payment" variant="outline" onclick={() => diagram.setCollapsed('payment', !nodes[4].collapsed)} />\r
                <Button text="Undo" variant="outline" onclick={() => diagram.undo()} />\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Order process"\r
                nodes={nodes}\r
                edges={edges}\r
                autoFit\r
                onNodesMoved={(e) => {\r
                    const m = e.moves.find((move) => move.fromParent !== move.toParent);\r
                    if (m) s.said = m.toParent ? \`\${m.node.text} is in \${nameOf(m.toParent)} now.\` : \`\${m.node.text} left \${nameOf(m.fromParent)}.\`;\r
                }}\r
                onNodeToggled={(e) => (s.said = \`\${e.node.text} \${e.collapsed ? 'collapsed' : 'opened'}\${e.byUser ? '' : ' from code'}.\`)}\r
                onNodeResized={(e) => (s.said = \`\${e.node.kind === 'note' ? 'The note' : e.node.text}: \${Math.round(e.to.width)} × \${Math.round(e.to.height)}.\`)}\r
            />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,g=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The diagram drawn as an SVG document and as a PNG. */\r
export default function Images() {\r
    const s = reactive({ svg: '', png: '' });\r
    const nodes: DiagramNode[] = [\r
        { id: 'new', x: 0, y: 60, text: 'New ticket' },\r
        { id: 'triage', x: 200, y: 60, text: 'Triage' },\r
        { id: 'work', x: 400, y: 0, text: 'In progress' },\r
        { id: 'wait', x: 400, y: 130, text: 'Waiting for reply' },\r
        { id: 'done', x: 620, y: 60, text: 'Resolved' },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'new', target: 'triage' },\r
        { id: 'b', source: 'triage', target: 'work', label: 'Clear' },\r
        { id: 'c', source: 'triage', target: 'wait', label: 'Needs more', dashed: true },\r
        { id: 'd', source: 'wait', target: 'work' },\r
        { id: 'e', source: 'work', target: 'done' },\r
    ];\r
    let diagram!: Diagram;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button text="Make an SVG" variant="outline" onclick={() => (s.svg = \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(diagram.toSVG())}\`)} />\r
                <Button text="Make a PNG" variant="outline" onclick={() => diagram.toDataURL().then((url) => (s.png = url))} />\r
            </Stack>\r
            <Diagram ref={(d: Diagram) => (diagram = d)} label="Ticket flow to draw" nodes={nodes} edges={edges} autoFit />\r
            <Stack x-wait={() => !s.svg && !s.png} orientation="horizontal" gap="md" wrap>\r
                <a x-wait={() => !s.svg} href={() => s.svg} download="ticket-flow.svg">\r
                    <img alt="The diagram as an SVG document" src={() => s.svg} style={{ maxWidth: '360px' }} />\r
                </a>\r
                <a x-wait={() => !s.png} href={() => s.png} download="ticket-flow.png">\r
                    <img alt="The diagram as a PNG" src={() => s.png} style={{ maxWidth: '360px' }} />\r
                </a>\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`,_=`import { reactive } from '@motifx/core';\r
import { ContextMenu, Diagram, Stack, type DiagramEdge, type DiagramNode, type MenuItem } from '@motifx-community/ui';\r
\r
/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'draft', x: 0, y: 80, text: 'Draft' },\r
    { id: 'review', x: 240, y: 0, text: 'Review' },\r
    { id: 'check', x: 240, y: 160, text: 'Check the sources' },\r
    { id: 'publish', x: 480, y: 80, text: 'Publish' },\r
];\r
\r
const edges = (): DiagramEdge[] => [\r
    { id: 'e1', source: 'draft', target: 'review' },\r
    { id: 'e2', source: 'draft', target: 'check' },\r
    { id: 'e3', source: 'review', target: 'publish' },\r
    { id: 'e4', source: 'check', target: 'publish' },\r
];\r
\r
/**\r
 * A right click on a node, or the Menu key on the node under the keys, opens the app's menu at \`e.at\`: Rename opens the\r
 * text editor (\`editText\`), Delete takes the node away. A double click marks a node or a connection done, and the line\r
 * under the diagram names the node under the pointer.\r
 */\r
export default function ItemEvents() {\r
    const s = reactive({ over: '', did: 'Right-click a node for its menu.' });\r
    let diagram!: Diagram;\r
    let menu!: ContextMenu;\r
    let target: DiagramNode | null = null;\r
\r
    const items: MenuItem[] = [\r
        { text: '&Rename', click: () => target && diagram.editText(target.id) },\r
        {\r
            text: '&Delete',\r
            beginGroup: true,\r
            click: () => {\r
                if (!target) return;\r
                diagram.select({ nodes: [target.id] });\r
                if (diagram.deleteSelection()) s.did = \`Deleted \${target.text}.\`;\r
            },\r
        },\r
    ];\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Publishing steps"\r
                autoFit\r
                nodes={nodes()}\r
                edges={edges()}\r
                edgePath="rounded-step"\r
                onNodeContextMenu={(e) => {\r
                    target = e.node;\r
                    menu.open(e.at, diagram);\r
                }}\r
                onNodeDblClick={(e) => {\r
                    const done = e.node.status !== 'done';\r
                    diagram.setNodeStatus(e.node.id, done ? 'done' : null);\r
                    s.did = done ? \`Marked \${e.node.text} done.\` : \`Cleared the mark of \${e.node.text}.\`;\r
                }}\r
                onEdgeDblClick={(e) => {\r
                    const done = e.edge.status !== 'done';\r
                    diagram.setEdgeStatus(e.edge.id, done ? 'done' : null);\r
                    s.did = done ? \`Marked the connection \${e.edge.id} done.\` : \`Cleared the mark of \${e.edge.id}.\`;\r
                }}\r
                onNodePointerEnter={(e) => (s.over = e.node.text ?? e.node.id)}\r
                onNodePointerLeave={() => (s.over = '')}\r
            />\r
            <ContextMenu ref={(m: ContextMenu) => (menu = m)} target={null} label="Node" items={items} />\r
            <output>{() => (s.over ? \`Over \${s.over}. \` : '') + s.did}</output>\r
        </Stack>\r
    );\r
}\r
`,v=`import { reactive } from '@motifx/core';\r
import { Badge, Button, Diagram, Stack, Switch, TextBox, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';\r
\r
/** A step of the app's own: plain data on the node, which the content binds to through a reactive object. */\r
interface Step extends DiagramNode {\r
    data: { name: string; enabled: boolean; runs: number };\r
}\r
\r
/** Kinds of node of the app's own: kit controls inside the nodes, ports of the kind, and a title bar that drags the node. */\r
export default function Kinds() {\r
    const s = reactive({ said: 'Rename a step, turn it off, or run it. Drag a step by its title.' });\r
    const step = (id: string, x: number, y: number, name: string, kind = 'step'): Step => ({ id, x, y, kind, width: 240, text: name, data: { name, enabled: true, runs: 0 } });\r
    const nodes: Step[] = [step('fetch', 0, 0, 'Fetch orders'), step('check', 320, 0, 'Check stock'), step('route', 640, 40, 'In stock?', 'branch')];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'fetch', sourcePort: 'out', target: 'check', targetPort: 'in' },\r
        { id: 'b', source: 'check', sourcePort: 'out', target: 'route', targetPort: 'in' },\r
    ];\r
\r
    const kinds: Record<string, DiagramNodeKind<Step>> = {\r
        step: {\r
            ports: [\r
                { id: 'in', side: 'left', direction: 'target' },\r
                { id: 'out', side: 'right', direction: 'source' },\r
            ],\r
            // Made once per node, with JSX: the controls are the kit's own, bound to the step's fields; what they write goes to \`data\`.\r
            content: (context) => {\r
                const d = reactive(context.node.data);\r
                // The name a screen reader hears follows the one the user types.\r
                context.label(() => d.name);\r
                return (\r
                    <Stack gap="sm">\r
                        <Stack orientation="horizontal" justify="space-between" align="center" ref={(head: Stack) => context.dragHandle(head)}>\r
                            <strong>{() => d.name}</strong>\r
                            <Badge count={() => d.runs} variant="subtle" />\r
                        </Stack>\r
                        <TextBox label="Name" labelMode="hidden" x-model={() => d.name} />\r
                        <Stack orientation="horizontal" justify="space-between" align="center">\r
                            <Switch label="On" x-model={() => d.enabled} />\r
                            <Button\r
                                text="Run"\r
                                size="sm"\r
                                disabled={() => !d.enabled}\r
                                onclick={() => {\r
                                    d.runs++;\r
                                    s.said = \`\${d.name} ran \${d.runs === 1 ? 'once' : \`\${d.runs} times\`}.\`;\r
                                }}\r
                            />\r
                        </Stack>\r
                    </Stack>\r
                );\r
            },\r
        },\r
        branch: {\r
            ports: [\r
                { id: 'in', side: 'left', direction: 'target' },\r
                { id: 'yes', side: 'right', offset: 0.3, direction: 'source' },\r
                { id: 'no', side: 'right', offset: 0.75, direction: 'source' },\r
            ],\r
            content: (context) => (\r
                <Stack gap="sm">\r
                    <strong>{context.node.text}</strong>\r
                    <Stack orientation="horizontal" justify="end" gap="lg">\r
                        <small>Yes</small>\r
                    </Stack>\r
                    <Stack orientation="horizontal" justify="end" gap="lg">\r
                        <small>No</small>\r
                    </Stack>\r
                </Stack>\r
            ),\r
        },\r
    };\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Diagram\r
                label="Order steps"\r
                nodes={nodes}\r
                edges={edges}\r
                kinds={kinds}\r
                autoFit\r
            />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,y=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** Rows of steps, each leading to the next and now and then to the step below: as many as asked for. */\r
function steps(count: number): { nodes: DiagramNode[]; edges: DiagramEdge[] } {\r
    const columns = Math.ceil(Math.sqrt(count * 2));\r
    const nodes: DiagramNode[] = [];\r
    const edges: DiagramEdge[] = [];\r
    for (let k = 0; k < count; k++) {\r
        nodes.push({ id: \`n\${k}\`, text: \`Step \${k + 1}\`, x: (k % columns) * 200, y: Math.floor(k / columns) * 110 });\r
        if (k % columns && k > 0) edges.push({ id: \`r\${k}\`, source: \`n\${k - 1}\`, target: \`n\${k}\` });\r
        if (k >= columns && k % 3 === 0) edges.push({ id: \`d\${k}\`, source: \`n\${k - columns}\`, target: \`n\${k}\`, sourcePort: 'bottom', targetPort: 'top' });\r
    }\r
    return { nodes, edges };\r
}\r
\r
/** A large diagram: the time from loading the nodes to their first frame, and a map to find the way. */\r
export default function Large() {\r
    const s = reactive({ said: 'Load a diagram of many nodes.' });\r
    let diagram!: Diagram;\r
    let waiting: { count: number; from: number } | null = null;\r
    let laying = 0;\r
    const show = (count: number) => {\r
        waiting = { count, from: performance.now() };\r
        s.said = \`Loading \${count.toLocaleString()} nodes…\`;\r
        diagram.load({ ...steps(count), viewport: { x: 24, y: 24, zoom: 1 } });\r
    };\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                <Button text="100 nodes" variant="outline" onclick={() => show(100)} />\r
                <Button text="1,000 nodes" variant="outline" onclick={() => show(1000)} />\r
                <Button text="10,000 nodes" variant="outline" onclick={() => show(10000)} />\r
                <Button\r
                    text="Lay out"\r
                    variant="outline"\r
                    onclick={() => {\r
                        laying = performance.now();\r
                        s.said = 'Laying out…';\r
                        diagram.layout({ direction: 'right', fit: true });\r
                    }}\r
                />\r
                <Button\r
                    text="Make an SVG"\r
                    variant="outline"\r
                    onclick={() => {\r
                        const from = performance.now();\r
                        const svg = diagram.toSVG();\r
                        const nodes = svg.match(/>Step \\d+</g)?.length ?? 0;\r
                        s.said = \`An SVG of \${nodes.toLocaleString()} nodes, \${Math.round(svg.length / 1024).toLocaleString()} KB, in \${Math.round(performance.now() - from)} ms.\`;\r
                    }}\r
                />\r
                <output>{() => s.said}</output>\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Many steps"\r
                miniMap\r
                onNodesMoved={() => {\r
                    if (!laying) return;\r
                    s.said = \`\${diagram.nodes.length.toLocaleString()} nodes laid out in \${Math.round(performance.now() - laying)} ms.\`;\r
                    laying = 0;\r
                }}\r
                // The time it took: the nodes, laid out, on the screen with their lines.\r
                onContentChanged={() => {\r
                    if (!waiting || diagram.nodes.length !== waiting.count) return;\r
                    const took = Math.round(performance.now() - waiting.from);\r
                    s.said = \`\${waiting.count.toLocaleString()} nodes in \${took} ms.\`;\r
                    waiting = null;\r
                }}\r
            />\r
        </Stack>\r
    );\r
}\r
`,b=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramLayoutOptions, type DiagramNode } from '@motifx-community/ui';\r
\r
const LAYOUTS: { text: string; options: DiagramLayoutOptions }[] = [\r
    { text: 'Layers down', options: { type: 'layered', direction: 'down' } },\r
    { text: 'Layers right', options: { type: 'layered', direction: 'right' } },\r
    { text: 'Layers up', options: { type: 'layered', direction: 'up' } },\r
    { text: 'Layers left', options: { type: 'layered', direction: 'left' } },\r
    { text: 'Tree', options: { type: 'tree', direction: 'down' } },\r
    { text: 'Grid', options: { type: 'grid' } },\r
];\r
\r
/** A flow laid out by the diagram: in layers four ways, as a tree, or in rows. The nodes glide to their places. */\r
export default function Layout() {\r
    const s = reactive({ said: 'Pick a layout. Undo puts the nodes back.' });\r
    // The nodes come without places: the diagram lays them out once they are laid out (\`autoLayout\`).\r
    const nodes: DiagramNode[] = [\r
        ['received', 'Order received'],\r
        ['stock', 'Check stock'],\r
        ['charge', 'Charge card'],\r
        ['supplier', 'Order from supplier'],\r
        ['wait', 'Wait for delivery'],\r
        ['pick', 'Pick items'],\r
        ['notify', 'Tell the customer'],\r
        ['invoice', 'Send invoice'],\r
        ['pack', 'Pack'],\r
        ['cancel', 'Cancel order'],\r
        ['ship', 'Ship'],\r
        ['delivered', 'Delivered'],\r
    ].map(([id, text]) => ({ id, text, x: 0, y: 0 }));\r
    const edge = (source: string, target: string, label?: string): DiagramEdge => ({ id: \`\${source}-\${target}\`, source, target, label });\r
    const edges: DiagramEdge[] = [\r
        edge('received', 'stock'),\r
        edge('received', 'charge'),\r
        edge('stock', 'pick', 'In stock'),\r
        edge('stock', 'supplier', 'Out of stock'),\r
        edge('supplier', 'wait'),\r
        edge('wait', 'stock'),\r
        edge('charge', 'pick'),\r
        edge('charge', 'notify', 'Declined'),\r
        edge('notify', 'cancel'),\r
        edge('charge', 'invoice'),\r
        edge('pick', 'pack'),\r
        edge('pack', 'ship'),\r
        edge('ship', 'delivered'),\r
        edge('invoice', 'delivered'),\r
    ];\r
    let diagram!: Diagram;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                {LAYOUTS.map((layout) => (\r
                    <Button key={layout.text} text={layout.text} variant="outline" onclick={() => diagram.layout({ ...layout.options, animate: true, fit: true })} />\r
                ))}\r
                <Button text="Undo" variant="ghost" onclick={() => diagram.undo()} />\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Order handling"\r
                nodes={nodes}\r
                edges={edges}\r
                autoLayout\r
                autoFit\r
                onNodesMoved={(e) => (s.said = \`\${e.moves.length} nodes moved.\`)}\r
            />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,x=`import { Button, Diagram, Stack, type DiagramEdge, type DiagramTableColumn, type DiagramTableNode } from '@motifx-community/ui';\r
\r
/** A database laid out from the left: a relation from a lower row pulls the table it reaches lower, so the lines cross less. */\r
export default function LayoutTables() {\r
    const table = (id: string, columns: DiagramTableColumn[]): DiagramTableNode => ({ id, text: id, kind: 'table', x: 0, y: 0, columns });\r
    const nodes: DiagramTableNode[] = [\r
        table('order_items', [\r
            { name: 'order_id', type: 'int', primaryKey: true, foreignKey: true },\r
            { name: 'product_id', type: 'int', primaryKey: true, foreignKey: true },\r
            { name: 'quantity', type: 'int' },\r
        ]),\r
        table('orders', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'customer_id', type: 'int', foreignKey: true },\r
            { name: 'address_id', type: 'int', foreignKey: true },\r
            { name: 'created_at', type: 'timestamp' },\r
        ]),\r
        table('payments', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'order_id', type: 'int', foreignKey: true },\r
            { name: 'amount', type: 'decimal' },\r
        ]),\r
        table('products', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'category_id', type: 'int', foreignKey: true },\r
            { name: 'supplier_id', type: 'int', foreignKey: true },\r
            { name: 'price', type: 'decimal' },\r
        ]),\r
        table('customers', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'name', type: 'text' },\r
        ]),\r
        table('addresses', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'customer_id', type: 'int', foreignKey: true },\r
            { name: 'city', type: 'text' },\r
        ]),\r
        table('categories', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'name', type: 'text' },\r
        ]),\r
        table('suppliers', [\r
            { name: 'id', type: 'int', primaryKey: true },\r
            { name: 'name', type: 'text' },\r
        ]),\r
    ];\r
    const relation = (source: string, sourcePort: string, target: string): DiagramEdge => ({\r
        id: \`\${source}.\${sourcePort}\`,\r
        source,\r
        sourcePort,\r
        target,\r
        targetPort: 'id',\r
        sourceMarker: 'zero-or-many',\r
        targetMarker: 'one',\r
    });\r
    const edges: DiagramEdge[] = [\r
        relation('order_items', 'order_id', 'orders'),\r
        relation('order_items', 'product_id', 'products'),\r
        relation('orders', 'customer_id', 'customers'),\r
        relation('orders', 'address_id', 'addresses'),\r
        relation('payments', 'order_id', 'orders'),\r
        relation('products', 'category_id', 'categories'),\r
        relation('products', 'supplier_id', 'suppliers'),\r
        relation('addresses', 'customer_id', 'customers'),\r
    ];\r
    let diagram!: Diagram;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button text="From the left" variant="outline" onclick={() => diagram.layout({ direction: 'right', animate: true, fit: true })} />\r
                <Button text="From the top" variant="outline" onclick={() => diagram.layout({ direction: 'down', animate: true, fit: true })} />\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Shop database"\r
                nodes={nodes}\r
                edges={edges}\r
                edgePath="rounded-orthogonal"\r
                autoLayout\r
                layoutOptions={{ direction: 'right' }}\r
                autoFit\r
            />\r
        </Stack>\r
    );\r
}\r
`,S=`import { Diagram, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The nodes each time the example is shown: the diagram changes the array it is given. */\r
const nodes = (): DiagramNode[] => [\r
    { id: 'north', x: 160, y: 0, text: 'North' },\r
    { id: 'west', x: 0, y: 120, text: 'West' },\r
    { id: 'east', x: 320, y: 120, text: 'East' },\r
    { id: 'south', x: 160, y: 240, text: 'South' },\r
];\r
\r
/** The view stays over the nodes' area, between half and twice the actual size. */\r
export default function Limits() {\r
    return <Diagram class="diagram-limits" label="Compass" autoFit nodes={nodes()} minZoom={0.5} maxZoom={2} bounds={{ x: -80, y: -80, width: 600, height: 440 }} background="lines" />;\r
}\r
`,C=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramMiniMapPosition, type DiagramNode } from '@motifx-community/ui';\r
\r
const CORNERS: DiagramMiniMapPosition[] = ['bottom-end', 'bottom-start', 'top-start', 'top-end'];\r
\r
/** A large diagram with its map in a corner: a click on the map takes the view there, a drag moves it, the wheel zooms. */\r
export default function MapCorner() {\r
    const s = reactive({ corner: CORNERS[0], shown: true });\r
    // A process of 64 steps: each step leads on to one or two, and now and then back to an earlier one.\r
    const nodes: DiagramNode[] = Array.from({ length: 64 }, (_, k) => ({ id: \`s\${k}\`, text: \`Step \${k + 1}\`, x: 0, y: 0 }));\r
    const edges: DiagramEdge[] = [];\r
    for (let k = 1; k < nodes.length; k++) {\r
        edges.push({ id: \`e\${k}\`, source: \`s\${Math.floor((k - 1) / 2)}\`, target: \`s\${k}\` });\r
        if (k % 9 === 0) edges.push({ id: \`back\${k}\`, source: \`s\${k}\`, target: \`s\${k - 5}\`, dashed: true });\r
    }\r
    let diagram!: Diagram;\r
    let started = false;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                <Button text="Zoom in" variant="outline" onclick={() => diagram.zoomIn({ animate: true })} />\r
                <Button text="Zoom out" variant="outline" onclick={() => diagram.zoomOut({ animate: true })} />\r
                <Button text="Fit" variant="outline" onclick={() => diagram.fit({ animate: true })} />\r
                <Button text="Next corner" variant="outline" onclick={() => (s.corner = CORNERS[(CORNERS.indexOf(s.corner) + 1) % CORNERS.length])} />\r
                <Button text="Show or hide the map" variant="outline" onclick={() => (s.shown = !s.shown)} />\r
                <output>{() => \`miniMap: { visible: \${s.shown}, position: '\${s.corner}' }\`}</output>\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Process"\r
                nodes={nodes}\r
                edges={edges}\r
                edgePath="rounded-step"\r
                autoLayout\r
                layoutOptions={{ direction: 'right' }}\r
                miniMap={() => ({ visible: s.shown, position: s.corner })}\r
                // Once the steps are laid out, the view starts at the first one.\r
                onContentChanged={() => {\r
                    if (started || diagram.drawnNodes().length < nodes.length) return;\r
                    started = true;\r
                    diagram.centerOn('s0');\r
                }}\r
            />\r
        </Stack>\r
    );\r
}\r
`,w=`import { Component } from '@motifx/core';\r
import { Button, Diagram, Stack } from '@motifx-community/ui';\r
\r
/** A diagram created programmatically. A node added to the array is drawn on \`refresh()\`. */\r
export default class Programmatic extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        this.class.add('docs-wide');\r
        const nodes = [{ id: 'first', x: 0, y: 0, text: 'First' }];\r
        const diagram = new Diagram({ label: 'Programmatic diagram', nodes, autoFit: true, background: 'cross' });\r
        const add = new Button({\r
            text: 'Add a node',\r
            variant: 'outline',\r
            onclick: () => {\r
                nodes.push({ id: \`node-\${nodes.length + 1}\`, x: nodes.length * 200, y: (nodes.length % 2) * 100, text: \`Node \${nodes.length + 1}\` });\r
                diagram.refresh();\r
                diagram.fit({ animate: true });\r
            },\r
        });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(add, diagram);\r
        this.controls.add(stack);\r
    }\r
}\r
`,T=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramEdgePath, type DiagramNode } from '@motifx-community/ui';\r
\r
const SHAPES: DiagramEdgePath[] = ['rounded-orthogonal', 'orthogonal', 'rounded-step', 'curve', 'straight'];\r
\r
/** Lines that find their way around the nodes, and points of a line's own that the user adds, moves and takes away. */\r
export default function Routes() {\r
    const s = reactive({ shape: SHAPES[0], said: 'Select a line to change it. Drag the store between the others: the lines go around it.' });\r
    const nodes: DiagramNode[] = [\r
        { id: 'order', x: 0, y: 120, text: 'Order' },\r
        { id: 'store', x: 260, y: 60, width: 120, height: 160, text: 'Store' },\r
        { id: 'pack', x: 560, y: 0, text: 'Pack' },\r
        { id: 'ship', x: 560, y: 240, text: 'Ship' },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'order-pack', source: 'order', sourcePort: 'right', target: 'pack', targetPort: 'left' },\r
        { id: 'order-ship', source: 'order', sourcePort: 'right', target: 'ship', targetPort: 'left' },\r
        { id: 'store-pack', source: 'store', sourcePort: 'right', target: 'pack', targetPort: 'top', dashed: true, points: [{ x: 460, y: 140 }, { x: 460, y: -40 }, { x: 610, y: -40 }] },\r
    ];\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap align="center">\r
                <Button text="Next shape" variant="outline" onclick={() => (s.shape = SHAPES[(SHAPES.indexOf(s.shape) + 1) % SHAPES.length])} />\r
                <output>{() => \`edgePath: '\${s.shape}'\`}</output>\r
            </Stack>\r
            <Diagram\r
                label="Order routes"\r
                nodes={nodes}\r
                edges={edges}\r
                edgePath={() => s.shape}\r
                autoFit\r
                onEdgeReshaped={(e) => (s.said = e.edge.points ? \`\${e.edge.id}: \${e.edge.points.length} points of its own.\` : \`\${e.edge.id} finds its own way again.\`)}\r
            />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,E=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** The diagram saved as JSON and loaded back. */\r
export default function SaveLoad() {\r
    const s = reactive({ saved: '' });\r
    const nodes: DiagramNode[] = [\r
        { id: 'new', x: 0, y: 60, text: 'New ticket' },\r
        { id: 'triage', x: 200, y: 60, text: 'Triage' },\r
        { id: 'work', x: 400, y: 0, text: 'In progress' },\r
        { id: 'wait', x: 400, y: 130, text: 'Waiting for reply' },\r
        { id: 'done', x: 620, y: 60, text: 'Resolved' },\r
    ];\r
    const edges: DiagramEdge[] = [\r
        { id: 'a', source: 'new', target: 'triage' },\r
        { id: 'b', source: 'triage', target: 'work', label: 'Clear' },\r
        { id: 'c', source: 'triage', target: 'wait', label: 'Needs more', dashed: true },\r
        { id: 'd', source: 'wait', target: 'work' },\r
        { id: 'e', source: 'work', target: 'done' },\r
    ];\r
    let diagram!: Diagram;\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button text="Save" variant="outline" onclick={() => (s.saved = JSON.stringify(diagram.save(), null, 2))} />\r
                <Button text="Load what was saved" variant="outline" disabled={() => !s.saved} onclick={() => diagram.load(s.saved)} />\r
            </Stack>\r
            <Diagram ref={(d: Diagram) => (diagram = d)} label="Ticket flow" nodes={nodes} edges={edges} autoFit />\r
            <p x-wait={() => !s.saved}>Move or delete some nodes, then load what was saved.</p>\r
            <pre x-wait={() => !s.saved} style={{ maxHeight: '220px', overflow: 'auto' }}>\r
                {() => s.saved}\r
            </pre>\r
        </Stack>\r
    );\r
}\r
`,D=`import { Component } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';\r
\r
/** Classes and styles of the app's own on nodes and connections; changed in place, they are written on \`refresh()\`. */\r
export default class Styles extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        this.class.add('docs-wide');\r
        const nodes: DiagramNode[] = [\r
            { id: 'ok', x: 0, y: 0, text: 'Healthy', style: { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' } },\r
            { id: 'warn', x: 260, y: 0, text: 'Degraded', style: { background: 'var(--mx-color-caution-subtle)', 'border-color': 'var(--mx-color-caution-solid)' } },\r
            { id: 'down', x: 520, y: 0, text: 'Down', style: { background: 'var(--mx-color-danger-subtle)', 'border-color': 'var(--mx-color-danger-solid)' } },\r
        ];\r
        const edges: DiagramEdge[] = [\r
            { id: 'a', source: 'ok', target: 'warn', color: 'var(--mx-color-caution-solid)', width: 3 },\r
            { id: 'b', source: 'warn', target: 'down', color: 'var(--mx-color-danger-solid)', width: 3, dashed: true },\r
        ];\r
        const diagram = new Diagram({ label: 'Service health', nodes, edges, autoFit: true });\r
        const change = new Button({\r
            text: 'Mark “Down” as recovered',\r
            variant: 'outline',\r
            onclick: () => {\r
                nodes[2].text = 'Recovered';\r
                nodes[2].style = { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' };\r
                edges[1].color = 'var(--mx-color-success-solid)';\r
                edges[1].dashed = false;\r
                diagram.refresh();\r
            },\r
        });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(change, diagram);\r
        this.controls.add(stack);\r
    }\r
}\r
`,O=`import { reactive } from '@motifx/core';\r
import { Button, Diagram, Stack, type DiagramEdge, type DiagramTableNode } from '@motifx-community/ui';\r
\r
/** A table diagram: a port beside each column, crow's feet that say how many rows each end takes. */\r
export default function Tables() {\r
    const s = reactive({ said: 'Drag from a column to a column of another table to relate them.' });\r
    const nodes: DiagramTableNode[] = [\r
        {\r
            id: 'customers',\r
            x: 0,\r
            y: 0,\r
            kind: 'table',\r
            text: 'customers',\r
            columns: [\r
                { name: 'id', type: 'int', primaryKey: true },\r
                { name: 'name', type: 'text' },\r
                { name: 'email', type: 'text', unique: true },\r
            ],\r
        },\r
        {\r
            id: 'orders',\r
            x: 300,\r
            y: 40,\r
            kind: 'table',\r
            text: 'orders',\r
            columns: [\r
                { name: 'id', type: 'int', primaryKey: true },\r
                { name: 'customer_id', type: 'int', foreignKey: true },\r
                { name: 'created_at', type: 'timestamp' },\r
                { name: 'total', type: 'decimal' },\r
            ],\r
        },\r
        {\r
            id: 'order_items',\r
            x: 600,\r
            y: 0,\r
            kind: 'table',\r
            text: 'order_items',\r
            columns: [\r
                { name: 'order_id', type: 'int', primaryKey: true, foreignKey: true },\r
                { name: 'product_id', type: 'int', primaryKey: true, foreignKey: true },\r
                { name: 'quantity', type: 'int' },\r
            ],\r
        },\r
        {\r
            id: 'products',\r
            x: 900,\r
            y: 60,\r
            kind: 'table',\r
            text: 'products',\r
            columns: [\r
                { name: 'id', type: 'int', primaryKey: true },\r
                { name: 'name', type: 'text' },\r
                { name: 'price', type: 'decimal' },\r
            ],\r
        },\r
    ];\r
    const relation = (id: string, source: string, sourcePort: string, target: string, sourceMarker: DiagramEdge['sourceMarker']): DiagramEdge => ({\r
        id,\r
        source,\r
        sourcePort,\r
        target,\r
        targetPort: 'id',\r
        path: 'rounded-step',\r
        sourceMarker,\r
        targetMarker: 'one',\r
    });\r
    const edges: DiagramEdge[] = [\r
        relation('orders-customer', 'orders', 'customer_id', 'customers', 'zero-or-many'),\r
        relation('items-order', 'order_items', 'order_id', 'orders', 'one-or-many'),\r
        relation('items-product', 'order_items', 'product_id', 'products', 'zero-or-many'),\r
    ];\r
    let diagram!: Diagram;\r
    const orders = nodes[1];\r
\r
    return (\r
        <Stack gap="md" class="docs-wide">\r
            <Stack orientation="horizontal" gap="sm" wrap>\r
                <Button\r
                    text="Add a column to orders"\r
                    variant="outline"\r
                    onclick={() => {\r
                        orders.columns.push({ name: \`note_\${orders.columns.length}\`, type: 'text' });\r
                        diagram.refresh();\r
                    }}\r
                />\r
                <Button\r
                    text="Collapse or open the tables"\r
                    variant="outline"\r
                    onclick={() => {\r
                        const collapse = !nodes.every((n) => n.collapsed);\r
                        for (const n of nodes) diagram.setCollapsed(n.id, collapse);\r
                    }}\r
                />\r
            </Stack>\r
            <Diagram\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Shop database"\r
                nodes={nodes}\r
                edges={edges}\r
                autoFit\r
                // A relation the user draws: many rows of the table it starts at, one of the table it ends at.\r
                onConnecting={(e) => {\r
                    e.edge.path = 'rounded-step';\r
                    e.edge.sourceMarker = 'zero-or-many';\r
                    e.edge.targetMarker = 'one';\r
                }}\r
                onConnected={(e) => (s.said = \`\${e.edge.source}.\${e.edge.sourcePort} → \${e.edge.target}.\${e.edge.targetPort}\`)}\r
            />\r
            <output>{() => s.said}</output>\r
        </Stack>\r
    );\r
}\r
`,k=`import { reactive } from '@motifx/core';\r
import { Button, ButtonGroup, Diagram, Stack, type DiagramBackground, type DiagramNode, type DiagramViewport } from '@motifx-community/ui';\r
\r
/** The nodes each time the example is shown: the diagram changes the array it is given. */\r
const nodes = (): DiagramNode[] => Array.from({ length: 12 }, (_, i) => ({ id: \`step-\${i + 1}\`, x: (i % 4) * 220, y: Math.floor(i / 4) * 140, text: \`Step \${i + 1}\` }));\r
\r
/** The view moved from code: zoom, fit and center on a node, each gliding there; the marks of the surface. */\r
export default function View() {\r
    const s = reactive({ background: 'dots' as unknown, viewport: { x: 0, y: 0, zoom: 1 } as DiagramViewport });\r
    let diagram: Diagram | null = null;\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Zoom in" variant="outline" onclick={() => diagram?.zoomIn({ animate: true })} />\r
                <Button text="Zoom out" variant="outline" onclick={() => diagram?.zoomOut({ animate: true })} />\r
                <Button text="Fit" variant="outline" onclick={() => diagram?.fit({ animate: true })} />\r
                <Button text="Center on step 6" variant="outline" onclick={() => diagram?.centerOn('step-6', { zoom: 1.5, animate: true })} />\r
                <ButtonGroup label="Background" items={['dots', 'lines', 'cross', 'none']} x-model={() => s.background} />\r
            </Stack>\r
            <Diagram\r
                class="diagram-view"\r
                ref={(d: Diagram) => (diagram = d)}\r
                label="Steps"\r
                autoFit\r
                nodes={nodes()}\r
                background={() => s.background as DiagramBackground}\r
                onViewportChanged={(e) => (s.viewport = e.viewport)}\r
            />\r
            <output class="diagram-view-told">{() => \`x \${Math.round(s.viewport.x)}, y \${Math.round(s.viewport.y)}, zoom \${s.viewport.zoom.toFixed(2)}\`}</output>\r
        </Stack>\r
    );\r
}\r
`;export{e as A,s as C,r as D,i as E,n as O,c as S,a as T,p as _,T as a,u as b,S as c,y as d,v as f,m as g,h,E as i,t as k,x as l,g as m,O as n,w as o,_ as p,D as r,C as s,k as t,b as u,f as v,o as w,l as x,d as y};