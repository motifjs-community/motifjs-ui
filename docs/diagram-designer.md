# Diagram: Build your own flow designer

> Diagram · @motifx-community/ui 0.1.0-beta.20

A small flow designer, from a kind of step to a run of the flow: its card, the form of its settings, the data it reads from the steps before it, the checks, the definition a server reads, and the run. The designer is on this page with its code, and each section below takes one piece of it.

## The designer

Select a step to set it up, add one after it, join the ports, and run the flow. Its code is three files: `DesignerSteps.ts` has the kinds of step, `DesignerFlow.ts` what the flow means, and `Designer.tsx` the view. Copy them, and write your own kinds.

```tsx
import { expression, type jsonSchema } from '@motifx-community/data';
import type { DiagramCardNode, DiagramPort } from '@motifx-community/ui';

/** A step of the flow: a card, with the settings of its kind. It is plain data, but for the icon. */
export interface StepNode extends DiagramCardNode {
    kind: string;
    settings: Record<string, unknown>;
}

/** A kind of step: everything the designer knows about it. */
export interface StepKind {
    title: string;
    /** The name of its icon, one of the kit's. */
    icon: string;
    ports: DiagramPort[];
    /** The schema of its settings: the form is made from it, and the settings are checked against it. */
    settings: jsonSchema.JsonSchema;
    /** The type of what it gives, which the steps after it read as `steps.<id>`. */
    gives: expression.Type;
    /** What it is set to, in the line under its title. */
    line: (settings: Record<string, unknown>) => string;
    /** Its work, with its settings worked out. Here it is made up; on a server it reads, calls and sends. */
    run: (settings: Record<string, unknown>) => unknown;
}

const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', maxConnections: 1 };
const OUT: DiagramPort = { id: 'out', side: 'right', direction: 'source', maxConnections: 1 };

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const orders: StepKind = {
    title: 'Read orders',
    icon: 'table',
    ports: [OUT],
    settings: {
        type: 'object',
        required: ['state'],
        properties: {
            state: { type: 'string', title: 'State', enum: ['open', 'paid'], default: 'open' },
        },
    },
    gives: expression.type('{ rows: list<{ customer: text, total: number }> }'),
    line: (settings) => `The ${text(settings.state)} ones`,
    run: () => ({
        rows: [
            { customer: 'Elif', total: 120 },
            { customer: 'Tom', total: 80 },
        ],
    }),
};

const discount: StepKind = {
    title: 'Discount',
    icon: 'star',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['amount', 'percent'],
        properties: {
            amount: {
                type: 'string',
                title: 'Amount',
                'x-editor': 'expression',
                'x-editorProps': { expect: 'number' },
            },
            percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },
        },
    },
    gives: expression.type('{ amount: number, saved: number }'),
    line: (settings) => `${Number(settings.percent)}% off`,
    run: (settings) => {
        const amount = settings.amount as number;
        const saved = (amount * (settings.percent as number)) / 100;
        return { amount: amount - saved, saved };
    },
};

const message: StepKind = {
    title: 'Write a message',
    icon: 'send',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['text'],
        properties: {
            text: {
                type: 'string',
                title: 'Text',
                'x-editor': 'template',
                'x-editorProps': { multiline: true, rows: 3 },
            },
        },
    },
    gives: expression.type('{ text: text }'),
    line: (settings) => text(settings.text),
    run: (settings) => ({ text: settings.text }),
};

/** The kinds of the designer, by the name a step gives in `kind`. A new kind is one more entry: the rest reads this. */
export const STEPS: Record<string, StepKind> = { orders, discount, message };
```

## A kind of step, from scratch

A kind is one object that says everything about its steps. `Discount` takes an amount and gives a smaller one; write it in this order.

### 1. Its settings

The settings are a plain object, and its schema says what is in it. A value the user types is a type with its bounds and its default. A value that comes from the data is an expression (`x-editor: 'expression'`), and a text with data in it a template (`x-editor: 'template'`); `expect` is the type the value is wanted as.

```tsx
settings: {
    type: 'object',
    required: ['amount', 'percent'],
    properties: {
        amount: {
            type: 'string',
            title: 'Amount',
            'x-editor': 'expression',
            'x-editorProps': { expect: 'number' },
        },
        percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },
    },
},
```

### 2. What it gives

The type of its result, as `expression.type` reads it. The steps after it read the result as `steps.discount1`; the type is what the editor offers and what the checks go by.

```tsx
gives: expression.type('{ amount: number, saved: number }'),
```

### 3. Its ports

A way in and a way out, with one connection each. A kind that decides has two ways out with a `label`, such as Yes and No.

```tsx
const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', maxConnections: 1 };
const OUT: DiagramPort = { id: 'out', side: 'right', direction: 'source', maxConnections: 1 };
```

### 4. Its work

`run` is given the settings worked out: the expression is the number it gave. What it returns is of the type in `gives`. In the page the work is made up, so a run shows how the data goes; a server does the real work of the same kind.

```tsx
run: (settings) => {
    const amount = settings.amount as number;
    const saved = (amount * (settings.percent as number)) / 100;
    return { amount: amount - saved, saved };
},
```

### 5. The kind

The whole kind, and its entry in `STEPS`. The toolbar, the card, the form, the names, the checks, the definition and the run all read `STEPS`, so a new kind needs nothing else.

```tsx
const discount: StepKind = {
    title: 'Discount',
    icon: 'star',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['amount', 'percent'],
        properties: {
            amount: {
                type: 'string',
                title: 'Amount',
                'x-editor': 'expression',
                'x-editorProps': { expect: 'number' },
            },
            percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },
        },
    },
    gives: expression.type('{ amount: number, saved: number }'),
    line: (settings) => `${Number(settings.percent)}% off`,
    run: (settings) => {
        const amount = settings.amount as number;
        const saved = (amount * (settings.percent as number)) / 100;
        return { amount: amount - saved, saved };
    },
};

export const STEPS: Record<string, StepKind> = { orders, discount, message };
```

## Its card

`cardKind` makes the kind of the node: the header with the icon, the step’s name and the line under it, and a row for each port with a label. A node gives its kind’s name in `kind`, and keeps its settings with it.

```tsx
const kinds: Record<string, DiagramNodeKind<StepNode>> = {};
for (const [name, kind] of Object.entries(STEPS)) {
    kinds[name] = cardKind<StepNode>({ ports: kind.ports, subtitle: (node) => kind.line(node.settings) });
}
```

## Its form

`schemaItems` makes the form from the schema, on the settings of the step themselves: what is typed shows on the card with `refresh`. The names go to the editors as a function, so a connection drawn or taken away changes what they offer. When focus leaves the form, what changed becomes one step of the diagram’s history, and Ctrl+Z puts it back.

```tsx
const formOf = (node: StepNode) => {
    let form: FormLayout<Settings> | null = null;
    let before = JSON.stringify(node.settings);
    const write = (settings: string) => {
        for (const name of Object.keys(node.settings)) delete node.settings[name];
        Object.assign(node.settings, JSON.parse(settings));
        before = settings;
        form?.refresh();
    };
    const record = () => {
        const was = before;
        const now = JSON.stringify(node.settings);
        if (now === was) return;
        before = now;
        diagram.record({ undo: () => write(was), redo: () => write(now), nodes: [node] });
    };
    // The names are a function: the editors follow the connections.
    const names = () => {
        void s.revision;
        return namesOf(flow, node.id);
    };
    const editorProps = { expression: { schema: names }, template: { schema: names } };
    return (
        <FormLayout<Settings>
            ref={(f: FormLayout<Settings>) => (form = f)}
            label={node.text}
            readOnly={() => s.running}
            data={node.settings}
            items={schemaItems(STEPS[node.kind].settings, { editorProps })}
            onFieldChanged={() => diagram.refresh()}
            onfocusout={record}
        />
    );
};
```

## The data of the other steps

A step reads only what has surely run before it. Here a step has one way in, so those are the steps on the way back; in a flow with branches, they are the steps every way to it passes, and in a loop there is also its item. The names and their types go to the editor, to the check and to the run alike.

```tsx
export function stepsBefore(flow: Flow, id: string): StepNode[] {
    const found: StepNode[] = [];
    for (let at = id; ; ) {
        const way = flow.edges.find((edge) => edge.target === at);
        const step = way && flow.nodes.find((node) => node.id === way.source);
        if (!step || found.includes(step)) return found;
        found.push(step);
        at = step.id;
    }
}

export function namesOf(flow: Flow, id: string): expression.Schema {
    const fields: Record<string, expression.Type> = {};
    for (const step of stepsBefore(flow, id)) fields[step.id] = STEPS[step.kind].gives;
    return { steps: { name: 'object', fields } };
}
```

## Its checks

Three checks say whether the flow runs: the connections (a step nothing leads to), the settings against their schema with `jsonSchema.validate`, and the expressions against the names with `expression.check`. Each problem names its step, so a click can show it. `expressionProblemText` gives a problem in the kit’s language.

```tsx
export function problemsOf(flow: Flow): { node: string; text: string }[] {
    const found: { node: string; text: string }[] = [];
    for (const node of flow.nodes) {
        const kind = STEPS[node.kind];
        const add = (text: string) => found.push({ node: node.id, text: `${node.text}: ${text}` });
        const wantsIn = kind.ports.some((port) => port.direction === 'target');
        if (wantsIn && !flow.edges.some((edge) => edge.target === node.id)) add('Nothing leads to it.');
        for (const problem of jsonSchema.validate(kind.settings, node.settings).problems) add(problem.message);
        const names = namesOf(flow, node.id);
        for (const [name, field] of Object.entries(kind.settings.properties ?? {})) {
            const read = readingOf(field, node.settings[name]);
            if (!read) continue;
            const { expect } = (field['x-editorProps'] ?? {}) as { expect?: string };
            const { problems } = read.tree ? expression.check(read.tree, names, { expect }) : read;
            for (const problem of problems) add(`${field.title}: ${expressionProblemText(problem)}`);
        }
    }
    return found;
}
```

## The definition

The definition is what the flow does and nothing of how it looks: no places, no statuses. It carries a `format` and a `version`, so whatever reads it knows what it is. An expression is kept as its tree, which a server works out without reading the text again; its `source` opens it in the editor.

```tsx
export function define(flow: Flow): FlowDefinition {
    return {
        format: 'my-flow',
        version: 1,
        steps: flow.nodes.map((node) => {
            const fields = STEPS[node.kind].settings.properties ?? {};
            const settings: Record<string, unknown> = {};
            for (const [name, value] of Object.entries(node.settings)) {
                settings[name] = readingOf(fields[name], value)?.tree ?? value;
            }
            return { id: node.id, kind: node.kind, name: node.text ?? '', settings };
        }),
        transitions: flow.edges.map((edge) => ({ from: edge.source, to: edge.target })),
    };
}
```

```tsx
{
  "format": "my-flow",
  "version": 1,
  "steps": [
    { "id": "orders1", "kind": "orders", "name": "Read orders", "settings": { "state": "open" } },
    { "id": "discount1", "kind": "discount", "name": "Discount", "settings": {
      "amount": { "version": 1, "source": "sum(steps.orders1.rows, r => r.total)", "root": { "kind": "call", "name": "sum", "args": [ … ] } },
      "percent": 10
    } }
  ],
  "transitions": [{ "from": "orders1", "to": "discount1" }]
}
```

- A step’s `id` is the name the expressions read, so renaming a step changes its `name` and never its `id`.

- What is secret never enters the definition: a step names a connection, and the server knows its address and its password.

- Read again, the definition gives the same flow (`flowOf`), and its definition is the same; the layout places its steps.

## A run

The run works on the definition alone, as a server’s would. It goes from step to step along the transitions, works out the settings with what the steps before gave, and tells each step’s status, which the diagram shows. A step that fails keeps its reason in the status, and the run ends there.

```tsx
export async function runFlow(definition: FlowDefinition, options: RunOptions): Promise<Record<string, unknown>> {
    const { show, pause = 600 } = options;
    const given: Record<string, unknown> = {};
    const reached = new Set(definition.transitions.map((way) => way.to));
    let at = definition.steps.find((step) => !reached.has(step.id));
    while (at) {
        const step = at;
        show(step.id, 'running');
        await new Promise((done) => setTimeout(done, pause));
        try {
            const settings = turned(step.settings, (tree) => expression.evaluate(tree, { steps: given }));
            given[step.id] = STEPS[step.kind].run(settings);
            show(step.id, 'done');
        } catch (error) {
            show(step.id, 'error', error instanceof Error ? error.message : String(error));
            break;
        }
        const way = definition.transitions.find((one) => one.from === step.id);
        at = definition.steps.find((one) => one.id === way?.to);
    }
    return given;
}
```

## From here

The automations of [FlowStudio](showcase-flowstudio.md) are the same pieces on a larger scale: decisions and loops, connections by name, the query of a table diagram as a step, rules with their codes, a definition that is exported, and a run with sample rows.

| Piece | Page | What it does here |
| --- | --- | --- |
| `cardKind, DiagramPort` | [Flow nodes](diagram-flow.md) | The card of a step, its ports, its status. |
| `schemaItems` | [FormLayout: From a schema](formlayout-schema.md) | The form of a step’s settings. |
| `jsonSchema` | [FormLayout: From a schema](formlayout-schema.md#checks) | The check of the settings, in the page and on a server. |
| `ExpressionEditor` | [ExpressionEditor](expressioneditor.md) | The editors of expressions and templates, with the names they read. |
| `expression` | [Expression language](expressions.md) | Reading, checking and working out expressions; the types of what steps give. |
| `record, refresh, setNodeStatus` | [API reference](diagram-api.md) | The history, drawing again, and the statuses of a run. |

## Feedback

Loading issues…

## Example files

`Designer.tsx`

```tsx
import { reactive, untracked } from '@motifx/core';
import { jsonSchema } from '@motifx-community/data';
import { Button, Diagram, FormLayout, Stack, cardKind, schemaItems, type DiagramNodeKind } from '@motifx-community/ui';
import { define, namesOf, problemsOf, runFlow, wayOf, type Flow } from './DesignerFlow';
import { STEPS, type StepNode } from './DesignerSteps';

type Settings = Record<string, unknown>;

/** A glyph of the kit, drawn by the design language in use. */
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;

/** The kinds of the diagram, one for each kind of step: a card with its ports, and what it is set to under its title. */
const kinds: Record<string, DiagramNodeKind<StepNode>> = {};
for (const [name, kind] of Object.entries(STEPS)) {
    kinds[name] = cardKind<StepNode>({ ports: kind.ports, subtitle: (node) => kind.line(node.settings) });
}

/** A step of a kind, with its icon. */
function stepOf(id: string, kind: string, settings: Settings): StepNode {
    return { id, x: 0, y: 0, kind, text: STEPS[kind].title, icon: glyph(STEPS[kind].icon), settings };
}

/** The flow the designer starts with. */
const startFlow = (): Flow => ({
    nodes: [
        stepOf('orders1', 'orders', { state: 'open' }),
        stepOf('discount1', 'discount', { amount: 'sum(steps.orders1.rows, r => r.total)', percent: 10 }),
        stepOf('message1', 'message', {
            text: '{{ count(steps.orders1.rows) }} orders, {{ steps.discount1.amount }} in all.',
        }),
    ],
    edges: [wayOf('orders1', 'discount1'), wayOf('discount1', 'message1')],
});

/** A designer of small flows: its steps are cards, their settings a form, and what it makes a definition that runs. */
export default function Designer() {
    const s = reactive({
        selected: null as string | null,
        revision: 0,
        running: false,
        shown: 'Select a step, or run the flow.',
    });
    const flow = startFlow();
    let diagram!: Diagram<StepNode>;

    /** Adds a step after the one selected, as a step of the history. */
    const add = (kind: string) => {
        const after = flow.nodes.find((node) => node.id === s.selected);
        const free = after && !flow.edges.some((edge) => edge.source === after.id);
        const takes = STEPS[kind].ports.some((port) => port.id === 'in');
        let n = 1;
        while (flow.nodes.some((node) => node.id === `${kind}${n}`)) n++;
        const node = stepOf(`${kind}${n}`, kind, jsonSchema.defaults(STEPS[kind].settings) as Settings);
        node.x = after ? after.x + (diagram.nodeRect(after.id)?.width ?? 0) + 80 : 0;
        node.y = after ? after.y : 120;
        const way = free && takes ? wayOf(after.id, node.id) : null;
        const redo = () => {
            flow.nodes.push(node);
            if (way) flow.edges.push(way);
        };
        const undo = () => {
            flow.nodes.splice(flow.nodes.indexOf(node), 1);
            if (way) flow.edges.splice(flow.edges.indexOf(way), 1);
        };
        redo();
        diagram.refresh();
        diagram.record({ undo, redo, nodes: [node] });
        diagram.select({ nodes: [node.id] });
        diagram.centerOn(node.id, { animate: true });
    };

    /** The form of a step: what is typed shows on its card at once, and the form left makes it one step of the history. */
    const formOf = (node: StepNode) => {
        let form: FormLayout<Settings> | null = null;
        let before = JSON.stringify(node.settings);
        const write = (settings: string) => {
            for (const name of Object.keys(node.settings)) delete node.settings[name];
            Object.assign(node.settings, JSON.parse(settings));
            before = settings;
            form?.refresh();
        };
        const record = () => {
            const was = before;
            const now = JSON.stringify(node.settings);
            if (now === was) return;
            before = now;
            diagram.record({ undo: () => write(was), redo: () => write(now), nodes: [node] });
        };
        // The names are a function: the editors follow the connections.
        const names = () => {
            void s.revision;
            return namesOf(flow, node.id);
        };
        const editorProps = { expression: { schema: names }, template: { schema: names } };
        return (
            <FormLayout<Settings>
                ref={(f: FormLayout<Settings>) => (form = f)}
                label={node.text}
                readOnly={() => s.running}
                data={node.settings}
                items={schemaItems(STEPS[node.kind].settings, { editorProps })}
                onFieldChanged={() => diagram.refresh()}
                onfocusout={record}
            />
        );
    };

    const run = async () => {
        for (const node of flow.nodes) diagram.setNodeStatus(node.id, null);
        const [problem] = problemsOf(flow);
        if (problem) {
            s.shown = problem.text;
            diagram.select({ nodes: [problem.node] });
            return;
        }
        s.running = true;
        const given = await runFlow(define(flow), {
            show: (id, status, text) => diagram.setNodeStatus(id, status, text),
        });
        s.running = false;
        s.shown = JSON.stringify(given, null, 2);
    };

    const showDefinition = () => {
        s.shown = JSON.stringify(define(flow), null, 2);
    };

    return (
        <Stack gap="md" class="docs-wide docs-designer">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                {Object.entries(STEPS).map(([name, kind]) => (
                    <Button
                        key={name}
                        text={kind.title}
                        icon={() => glyph('plus')}
                        variant="outline"
                        disabled={() => s.running}
                        onclick={() => add(name)}
                    />
                ))}
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />
                <Button text="Show the definition" variant="outline" onclick={showDefinition} />
            </Stack>
            <Diagram
                ref={(d: Diagram<StepNode>) => (diagram = d)}
                label="Flow"
                nodes={flow.nodes}
                edges={flow.edges}
                kinds={kinds}
                edgePath="curve"
                autoLayout
                layoutOptions={{ direction: 'right' }}
                autoFit
                readOnly={() => s.running}
                onSelectionChanged={(e) => (s.selected = e.nodes.length === 1 ? e.nodes[0].id : null)}
                onHistoryChanged={() => s.revision++}
            />
            {() => {
                const node = flow.nodes.find((one) => one.id === s.selected);
                return node ? untracked(() => formOf(node)) : <p>Select a step to set it up.</p>;
            }}
            <pre class="docs-designer-shown" tabindex="0" aria-label="What the flow gives">
                {() => s.shown}
            </pre>
        </Stack>
    );
}
```

`DesignerFlow.ts`

```tsx
import { expression, jsonSchema } from '@motifx-community/data';
import { expressionProblemText, type DiagramEdge, type DiagramNodeStatus } from '@motifx-community/ui';
import { STEPS, type StepNode } from './DesignerSteps';

export interface Flow {
    nodes: StepNode[];
    edges: DiagramEdge[];
}

/** What the flow does, without how it looks: what a server reads. */
export interface FlowDefinition {
    format: 'my-flow';
    version: 1;
    steps: { id: string; kind: string; name: string; settings: Record<string, unknown> }[];
    transitions: { from: string; to: string }[];
}

/** The way from a step to the one after it. */
export const wayOf = (from: string, to: string): DiagramEdge => ({
    id: `${from}-${to}`,
    source: from,
    sourcePort: 'out',
    target: to,
    targetPort: 'in',
});

/** The steps that surely ran before a step, the nearest first. Each step has one way in, so it is the way back. */
export function stepsBefore(flow: Flow, id: string): StepNode[] {
    const found: StepNode[] = [];
    for (let at = id; ; ) {
        const way = flow.edges.find((edge) => edge.target === at);
        const step = way && flow.nodes.find((node) => node.id === way.source);
        if (!step || found.includes(step)) return found;
        found.push(step);
        at = step.id;
    }
}

/** The names a step's expressions read, and their types. */
export function namesOf(flow: Flow, id: string): expression.Schema {
    const fields: Record<string, expression.Type> = {};
    for (const step of stepsBefore(flow, id)) fields[step.id] = STEPS[step.kind].gives;
    return { steps: { name: 'object', fields } };
}

/** The reading of a setting written as an expression or a template; `null` for a setting that is a plain value. */
function readingOf(field: jsonSchema.JsonSchema | undefined, value: unknown): expression.ParseResult | null {
    const editor = field?.['x-editor'];
    if (typeof value !== 'string' || (editor !== 'expression' && editor !== 'template')) return null;
    return editor === 'template' ? expression.parseTemplate(value) : expression.parse(value);
}

/** What keeps the flow from running, and at which step. */
export function problemsOf(flow: Flow): { node: string; text: string }[] {
    const found: { node: string; text: string }[] = [];
    for (const node of flow.nodes) {
        const kind = STEPS[node.kind];
        const add = (text: string) => found.push({ node: node.id, text: `${node.text}: ${text}` });
        const wantsIn = kind.ports.some((port) => port.direction === 'target');
        if (wantsIn && !flow.edges.some((edge) => edge.target === node.id)) add('Nothing leads to it.');
        for (const problem of jsonSchema.validate(kind.settings, node.settings).problems) add(problem.message);
        const names = namesOf(flow, node.id);
        for (const [name, field] of Object.entries(kind.settings.properties ?? {})) {
            const read = readingOf(field, node.settings[name]);
            if (!read) continue;
            const { expect } = (field['x-editorProps'] ?? {}) as { expect?: string };
            const { problems } = read.tree ? expression.check(read.tree, names, { expect }) : read;
            for (const problem of problems) add(`${field.title}: ${expressionProblemText(problem)}`);
        }
    }
    return found;
}

/** The definition of a flow with no problem: an expression is kept as its tree, which a server works out. */
export function define(flow: Flow): FlowDefinition {
    return {
        format: 'my-flow',
        version: 1,
        steps: flow.nodes.map((node) => {
            const fields = STEPS[node.kind].settings.properties ?? {};
            const settings: Record<string, unknown> = {};
            for (const [name, value] of Object.entries(node.settings)) {
                settings[name] = readingOf(fields[name], value)?.tree ?? value;
            }
            return { id: node.id, kind: node.kind, name: node.text ?? '', settings };
        }),
        transitions: flow.edges.map((edge) => ({ from: edge.source, to: edge.target })),
    };
}

const isTree = (value: unknown): value is expression.Tree =>
    typeof value === 'object' && value !== null && 'root' in value && 'source' in value;

/** Settings with each expression turned into something else: its text, or its value. */
function turned(settings: Record<string, unknown>, into: (tree: expression.Tree) => unknown): Record<string, unknown> {
    return Object.fromEntries(Object.entries(settings).map(([name, value]) => [name, isTree(value) ? into(value) : value]));
}

/** The flow of a definition, to open it again: an expression as its text. Its steps have no place yet, so lay them out. */
export function flowOf(definition: FlowDefinition): Flow {
    return {
        nodes: definition.steps.map((step) => ({
            id: step.id,
            x: 0,
            y: 0,
            kind: step.kind,
            text: step.name,
            settings: turned(step.settings, (tree) => tree.source),
        })),
        edges: definition.transitions.map((way) => wayOf(way.from, way.to)),
    };
}

/** What a run tells as it goes: each step's status, and what it gave. */
export interface RunOptions {
    show: (id: string, status: DiagramNodeStatus, text?: string) => void;
    /** How long a step shows before it does its work, in milliseconds. */
    pause?: number;
}

/** Runs a definition from the step nothing leads to, and gives what each step gave. A step that fails ends it. */
export async function runFlow(definition: FlowDefinition, options: RunOptions): Promise<Record<string, unknown>> {
    const { show, pause = 600 } = options;
    const given: Record<string, unknown> = {};
    const reached = new Set(definition.transitions.map((way) => way.to));
    let at = definition.steps.find((step) => !reached.has(step.id));
    while (at) {
        const step = at;
        show(step.id, 'running');
        await new Promise((done) => setTimeout(done, pause));
        try {
            const settings = turned(step.settings, (tree) => expression.evaluate(tree, { steps: given }));
            given[step.id] = STEPS[step.kind].run(settings);
            show(step.id, 'done');
        } catch (error) {
            show(step.id, 'error', error instanceof Error ? error.message : String(error));
            break;
        }
        const way = definition.transitions.find((one) => one.from === step.id);
        at = definition.steps.find((one) => one.id === way?.to);
    }
    return given;
}
```

`DesignerSteps.ts`

```tsx
import { expression, type jsonSchema } from '@motifx-community/data';
import type { DiagramCardNode, DiagramPort } from '@motifx-community/ui';

/** A step of the flow: a card, with the settings of its kind. It is plain data, but for the icon. */
export interface StepNode extends DiagramCardNode {
    kind: string;
    settings: Record<string, unknown>;
}

/** A kind of step: everything the designer knows about it. */
export interface StepKind {
    title: string;
    /** The name of its icon, one of the kit's. */
    icon: string;
    ports: DiagramPort[];
    /** The schema of its settings: the form is made from it, and the settings are checked against it. */
    settings: jsonSchema.JsonSchema;
    /** The type of what it gives, which the steps after it read as `steps.<id>`. */
    gives: expression.Type;
    /** What it is set to, in the line under its title. */
    line: (settings: Record<string, unknown>) => string;
    /** Its work, with its settings worked out. Here it is made up; on a server it reads, calls and sends. */
    run: (settings: Record<string, unknown>) => unknown;
}

const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', maxConnections: 1 };
const OUT: DiagramPort = { id: 'out', side: 'right', direction: 'source', maxConnections: 1 };

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const orders: StepKind = {
    title: 'Read orders',
    icon: 'table',
    ports: [OUT],
    settings: {
        type: 'object',
        required: ['state'],
        properties: {
            state: { type: 'string', title: 'State', enum: ['open', 'paid'], default: 'open' },
        },
    },
    gives: expression.type('{ rows: list<{ customer: text, total: number }> }'),
    line: (settings) => `The ${text(settings.state)} ones`,
    run: () => ({
        rows: [
            { customer: 'Elif', total: 120 },
            { customer: 'Tom', total: 80 },
        ],
    }),
};

const discount: StepKind = {
    title: 'Discount',
    icon: 'star',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['amount', 'percent'],
        properties: {
            amount: {
                type: 'string',
                title: 'Amount',
                'x-editor': 'expression',
                'x-editorProps': { expect: 'number' },
            },
            percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },
        },
    },
    gives: expression.type('{ amount: number, saved: number }'),
    line: (settings) => `${Number(settings.percent)}% off`,
    run: (settings) => {
        const amount = settings.amount as number;
        const saved = (amount * (settings.percent as number)) / 100;
        return { amount: amount - saved, saved };
    },
};

const message: StepKind = {
    title: 'Write a message',
    icon: 'send',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['text'],
        properties: {
            text: {
                type: 'string',
                title: 'Text',
                'x-editor': 'template',
                'x-editorProps': { multiline: true, rows: 3 },
            },
        },
    },
    gives: expression.type('{ text: text }'),
    line: (settings) => text(settings.text),
    run: (settings) => ({ text: settings.text }),
};

/** The kinds of the designer, by the name a step gives in `kind`. A new kind is one more entry: the rest reads this. */
export const STEPS: Record<string, StepKind> = { orders, discount, message };
```
