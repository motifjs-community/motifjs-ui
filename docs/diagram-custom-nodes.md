# Diagram: Custom nodes

> Diagram · @motifx-community/ui 0.1.0-beta.23

A node of the app’s own is a node kind: the node names it in `kind`, and the diagram’s `kinds` says what the nodes of that kind hold, which ports they have, how they look and how large they are. These recipes build kinds step by step, from a card that shows data to nodes with controls, ports of their own and content made without JSX.

## A first kind

A kind takes four steps. Give the node’s data a type that extends `DiagramNode`; name the kind in each node’s `kind`; give `kinds` the kind’s `content`, which makes the content of each node once and returns a component made with JSX or in code, or a text; and give the kind a `cssClass` for its look.

```tsx
interface Person extends DiagramNode {
    data: { role: string };
}

const kinds: Record<string, DiagramNodeKind<Person>> = {
    person: {
        cssClass: 'org-person',
        content: (context) => (
            <Stack orientation="horizontal" gap="sm" align="center">
                <Avatar name={context.node.text ?? ''} tone="auto" size="sm" />
                <strong>{context.node.text}</strong>
            </Stack>
        ),
    },
};

const nodes: Person[] = [
    { id: 'ada', x: 0, y: 0, kind: 'person', text: 'Ada Lovelace', data: { role: 'Head of engineering' } },
];

<Diagram label="Team" nodes={nodes} edges={edges} kinds={kinds} />
```

The content takes the place of the node’s text on the surface, but `text` is still what a screen reader calls the node: give it the node’s name. A name the user changes inside the content is given with `context.label(() => d.name)`, and the node follows it as the data changes. The node keeps its frame, its ports, its selection and its keys from the diagram; the class adds to them. `[data-selected]` marks a selected node, `[data-active]` the node under the keys.

```tsx
.mx-diagram__node.org-person {
    border-inline-start: 4px solid var(--mx-color-accent-solid);
}

.mx-diagram__node.org-person[data-selected] {
    background: var(--mx-color-accent-subtle);
}
```

```tsx
import { reactive, type ComponentBase } from '@motifx/core';
import { Avatar, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A node of the app's own: `text` is the person's name, on the card and to a screen reader, and `data` the rest. */
interface Person extends DiagramNode {
    data: { role: string };
}

/** What each card shows, by the node's content area: `update` copies the node's fields into it. */
const shown = new WeakMap<ComponentBase, { name: string; role: string }>();

/** A kind of node: a card made once per node, its look from a class of the app, written again on `refresh()`. */
const kinds: Record<string, DiagramNodeKind<Person>> = {
    person: {
        cssClass: 'org-person',
        content: (context) => {
            const card = reactive({ name: context.node.text ?? '', role: context.node.data.role });
            shown.set(context.host, card);
            return (
                <Stack orientation="horizontal" gap="sm" align="center">
                    <Avatar name={() => card.name} tone="auto" size="sm" />
                    <Stack gap="xxs">
                        <strong>{() => card.name}</strong>
                        <small>{() => card.role}</small>
                    </Stack>
                </Stack>
            );
        },
        update: (context) => {
            const card = shown.get(context.host)!;
            card.name = context.node.text ?? '';
            card.role = context.node.data.role;
        },
    },
};

export default function CustomFirst() {
    const nodes: Person[] = [
        { id: 'ada', x: 0, y: 70, kind: 'person', text: 'Ada Lovelace', data: { role: 'Head of engineering' } },
        { id: 'grace', x: 300, y: 0, kind: 'person', text: 'Grace Hopper', data: { role: 'Compilers' } },
        { id: 'alan', x: 300, y: 140, kind: 'person', text: 'Alan Turing', data: { role: 'Research' } },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'ada', target: 'grace' },
        { id: 'b', source: 'ada', target: 'alan' },
    ];
    let diagram!: Diagram<Person>;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button
                    text="Promote Alan"
                    variant="outline"
                    onclick={() => {
                        // Plain data changed in code: `refresh()` draws the node again, and `update` writes it.
                        nodes[2].data.role = 'Head of research';
                        diagram.refresh();
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<Person>) => (diagram = d)} label="Team" nodes={nodes} edges={edges} kinds={kinds} autoFit />
        </Stack>
    );
}
```

## Data that changes

Data the app changes in code, as it comes from a server, is written by the kind’s `update`. The diagram calls it whenever it draws the node again: after `refresh()`, `reState()`, an undo or a resize. Keep what the content shows in a reactive object of its own, and let `update` copy the node’s fields into it; the bindings write only what changed. Promote Alan in the team above works this way.

```tsx
const shown = new WeakMap<ComponentBase, { role: string }>();

person: {
    content: (context) => {
        const card = reactive({ role: context.node.data.role });
        shown.set(context.host, card);
        return <small>{() => card.role}</small>;
    },
    update: (context) => {
        shown.get(context.host)!.role = context.node.data.role;
    },
}

// Elsewhere, when the data comes:
nodes[2].data.role = 'Head of research';
diagram.refresh();
```

Data the user changes inside the node is simplest as a reactive object: `reactive(context.node.data)` gives the same object for the same data each time, and what it is given is written to the node’s own `data`. The controls bind to it, and neither `update` nor `refresh()` is needed. Another part of the page shares the data the same way, with `reactive(node.data)`.

```tsx
content: (context) => {
    const d = reactive(context.node.data);
    return <NumberBox label="In stock" min={0} x-model={() => d.stock} />;
}
```

Keep `data` plain: numbers, texts, lists and objects. `save()`, the clipboard, duplicating and `load()` copy nodes through JSON, so a copy or a loaded node has plain data of its own, and its content makes its own reactive object. A function, a class instance or a component kept in `data` does not survive the copy.

## Controls inside a node

Any control of the kit goes inside a node. A press on a control belongs to the control, so the node does not move while the user clicks, types or flips a switch. The keys typed in a text field belong to the field: undo, select all, the clipboard and Delete work on its text, and the commands of the diagram wait until focus leaves it.

`context.dragHandle(part)` makes one part, such as a title bar, the only place a press drags the node from; elsewhere a press only selects it. `context.selected` tells whether the node is selected when its content is made or written, and `context.diagram` is the diagram, to call its methods.

```tsx
import { reactive } from '@motifx/core';
import { Badge, Button, Diagram, NumberBox, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A shelf of a store: plain data on the node, which `save()`, a copy and `load()` carry as it is. */
interface Shelf extends DiagramNode {
    data: { stock: number; reorderAt: number };
}

/** Controls of the kit inside the nodes, bound to the node's own data through a reactive object, and a title bar that drags the node. */
const kinds: Record<string, DiagramNodeKind<Shelf>> = {
    shelf: {
        ports: [
            { id: 'in', side: 'left', direction: 'target' },
            { id: 'out', side: 'right', direction: 'source' },
        ],
        content: (context) => {
            // The same object for the same data, wherever it is asked for; what it is given is written to `data`.
            const d = reactive(context.node.data);
            return (
                <Stack gap="sm">
                    <Stack orientation="horizontal" justify="space-between" align="center" ref={(head: Stack) => context.dragHandle(head)}>
                        <strong>{context.node.text}</strong>
                        <Badge count={() => d.stock} showZero variant="subtle" tone={() => (d.stock < d.reorderAt ? 'danger' : 'success')} />
                    </Stack>
                    <NumberBox label="In stock" min={0} x-model={() => d.stock} />
                    <Button text="Sell one" size="sm" disabled={() => d.stock === 0} onclick={() => d.stock--} />
                </Stack>
            );
        },
    },
};

export default function CustomControls() {
    const s = reactive({ saved: '' });
    const shelf = (id: string, x: number, text: string, stock: number): Shelf => ({ id, x, y: 0, kind: 'shelf', text, width: 200, data: { stock, reorderAt: 5 } });
    const nodes: Shelf[] = [shelf('back', 0, 'Back room', 40), shelf('front', 300, 'Front shelf', 6)];
    const edges: DiagramEdge[] = [{ id: 'a', source: 'back', sourcePort: 'out', target: 'front', targetPort: 'in' }];
    let diagram!: Diagram<Shelf>;

    return (
        <Stack gap="md" class="docs-wide">
            <Diagram ref={(d: Diagram<Shelf>) => (diagram = d)} label="Store shelves" nodes={nodes} edges={edges} kinds={kinds} autoFit />
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="Show the saved data" variant="outline" onclick={() => (s.saved = JSON.stringify(diagram.save().nodes.map((n) => ({ id: n.id, ...n.data }))))} />
                <small>Sell from a shelf, type a number, or select a shelf and press Ctrl+D: the copy has data of its own.</small>
            </Stack>
            <output x-wait={() => !s.saved}>{() => s.saved}</output>
        </Stack>
    );
}
```

## Ports

A kind gives its nodes their ports in `ports`: a list for every node of the kind, or a function that makes them from the node, read again whenever the node is drawn. A port has an `id`, a `side` or several, an `offset` along the side, a `direction` (`source` starts connections, `target` ends them, `both` does both), a `type` that joins only ports of the same type, and `maxConnections`. A node’s own `ports` take the place of its kind’s.

`context.anchor(id, part)` stands a port beside a part of the content, such as a row of a list, and keeps it there as the content changes; `null` gives the port back to its `offset`. In the switch below each case is a row with a port of its own: Add a case adds a case to the data and calls `refresh()`, which reads the ports again.

```tsx
import { reactive, type ComponentBase } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A node of a flow: a switch carries its cases in `data`, and has a port for each. */
interface FlowNode extends DiagramNode {
    data?: { cases: { id: string; text: string }[] };
}

/** Ports a function makes from the node, each standing beside the row of its case. */
const kinds: Record<string, DiagramNodeKind<FlowNode>> = {
    switch: {
        // Read again whenever the node is drawn: after `refresh()`, a case added has its port.
        ports: (node) => [{ id: 'in', side: 'left', direction: 'target' }, ...(node.data?.cases ?? []).map((c) => ({ id: c.id, side: 'right' as const, direction: 'source' as const }))],
        content: (context) => {
            const d = reactive(context.node.data!);
            return (
                <Stack gap="xs">
                    <strong ref={(head: ComponentBase) => context.dragHandle(head)}>{context.node.text}</strong>
                    {d.cases.map((c) => (
                        <div key={c.id} ref={(row: ComponentBase) => context.anchor(c.id, row)}>
                            {c.text}
                        </div>
                    ))}
                </Stack>
            );
        },
    },
};

export default function CustomPorts() {
    const nodes: FlowNode[] = [
        { id: 'pay', x: 0, y: 40, kind: 'switch', text: 'Payment', data: { cases: [{ id: 'card', text: 'Card' }, { id: 'transfer', text: 'Bank transfer' }] } },
        { id: 'charge', x: 320, y: 0, text: 'Charge the card' },
        { id: 'wait', x: 320, y: 110, text: 'Wait for the transfer' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'pay', sourcePort: 'card', target: 'charge' },
        { id: 'b', source: 'pay', sourcePort: 'transfer', target: 'wait' },
    ];
    const pay = reactive(nodes[0].data!);
    let diagram!: Diagram<FlowNode>;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button
                    text="Add a case"
                    variant="outline"
                    disabled={() => pay.cases.length >= 5}
                    onclick={() => {
                        const n = pay.cases.length + 1;
                        pay.cases.push({ id: `case-${n}`, text: `Case ${n}` });
                        diagram.refresh();
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<FlowNode>) => (diagram = d)} label="Payment flow" nodes={nodes} edges={edges} kinds={kinds} autoFit />
        </Stack>
    );
}
```

## Size, resizing and groups

Without `width` and `height` a node takes the size of its content; with them it keeps that size. A kind with `resizable` lets the user resize its nodes by the handles of a selected node, no smaller than `minWidth` and `minHeight`, and `update` runs after each resize. A kind with `group` holds other nodes, and one with `collapsible` collapses to its header, as the built-in kinds in [Groups, lanes and notes](diagram-nodes.md#groups) do. A kind of the app’s own with the name of a built-in one takes its place.

## Content made in code

Without JSX, `content` makes the content in code: it returns a control of the kit, or adds controls to `context.host.controls` and returns nothing. A property of a control takes a function, which keeps it bound to reactive data, as in JSX.

```tsx
import { Component, reactive } from '@motifx/core';
import { Avatar, Badge, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A worker of a queue: `text` is its name, `data` how many jobs it ran. */
interface Worker extends DiagramNode {
    data: { jobs: number };
}

/** The content of a kind made in code, without JSX: controls of the kit, their properties bound to the node's data with functions. */
const kinds: Record<string, DiagramNodeKind<Worker>> = {
    worker: {
        content: (context) => {
            const d = reactive(context.node.data);
            const row = new Stack({ orientation: 'horizontal', gap: 'sm', align: 'center' });
            row.controls.add(
                new Avatar({ name: context.node.text ?? '', tone: 'auto', size: 'sm' }),
                new Badge({ count: () => d.jobs, showZero: true, variant: 'subtle' }),
                new Button({ text: 'Run a job', size: 'sm', variant: 'outline', onclick: () => d.jobs++ }),
            );
            // Added to the content area, nothing is returned; returning `row` does the same.
            context.host.controls.add(row);
        },
    },
};

export default class CustomInCode extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const worker = (id: string, x: number, y: number, text: string): Worker => ({ id, x, y, kind: 'worker', text, data: { jobs: 0 } });
        const nodes: Worker[] = [worker('north', 0, 0, 'North worker'), worker('south', 0, 110, 'South worker')];
        const edges: DiagramEdge[] = [{ id: 'a', source: 'north', target: 'south', dashed: true }];
        this.controls.add(new Diagram<Worker>({ label: 'Queue workers', nodes, edges, kinds, autoFit: true }));
    }
}
```

## Feedback

Loading issues…
