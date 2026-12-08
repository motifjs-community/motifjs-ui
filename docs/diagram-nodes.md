# Diagram: Nodes and styles

> Diagram · @motifx-community/ui 0.1.0-beta.27

What a node holds and how it looks: kinds of node of the app’s own with any control of the kit inside, groups, lanes and notes, resizing, and the app’s own classes and styles on top of the design tokens.

## Node kinds and controls

A node names its kind in `kind`, and `kinds` gives each kind its content: any control of the kit, made with JSX or in code, once per node. `update` writes what changed when the node is drawn again, after `refresh()`, an undo or a resize; content bound to reactive fields of the app needs none. A kind also gives the ports, classes, size limits and resizing of its nodes. [Custom nodes](diagram-custom-nodes.md) builds kinds step by step.

A press on a control inside a node belongs to the control, so the node does not move while the user types, clicks or flips a switch. `context.dragHandle(part)` makes one part, such as a title bar, the only place that drags the node; elsewhere a press only selects it.

```tsx
import { reactive } from '@motifx/core';
import { Badge, Button, Diagram, Stack, Switch, TextBox, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A step of the app's own: plain data on the node, which the content binds to through a reactive object. */
interface Step extends DiagramNode {
    data: { name: string; enabled: boolean; runs: number };
}

/** Kinds of node of the app's own: kit controls inside the nodes, ports of the kind, and a title bar that drags the node. */
export default function Kinds() {
    const s = reactive({ said: 'Rename a step, turn it off, or run it. Drag a step by its title.' });
    const step = (id: string, x: number, y: number, name: string, kind = 'step'): Step => ({ id, x, y, kind, width: 240, text: name, data: { name, enabled: true, runs: 0 } });
    const nodes: Step[] = [step('fetch', 0, 0, 'Fetch orders'), step('check', 320, 0, 'Check stock'), step('route', 640, 40, 'In stock?', 'branch')];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'fetch', sourcePort: 'out', target: 'check', targetPort: 'in' },
        { id: 'b', source: 'check', sourcePort: 'out', target: 'route', targetPort: 'in' },
    ];

    const kinds: Record<string, DiagramNodeKind<Step>> = {
        step: {
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'out', side: 'right', direction: 'source' },
            ],
            // Made once per node, with JSX: the controls are the kit's own, bound to the step's fields; what they write goes to `data`.
            content: (context) => {
                const d = reactive(context.node.data);
                // The name a screen reader hears follows the one the user types.
                context.label(() => d.name);
                return (
                    <Stack gap="sm">
                        <Stack orientation="horizontal" justify="space-between" align="center" ref={(head: Stack) => context.dragHandle(head)}>
                            <strong>{() => d.name}</strong>
                            <Badge count={() => d.runs} variant="subtle" />
                        </Stack>
                        <TextBox label="Name" labelMode="hidden" x-model={() => d.name} />
                        <Stack orientation="horizontal" justify="space-between" align="center">
                            <Switch label="On" x-model={() => d.enabled} />
                            <Button
                                text="Run"
                                size="sm"
                                disabled={() => !d.enabled}
                                onclick={() => {
                                    d.runs++;
                                    s.said = `${d.name} ran ${d.runs === 1 ? 'once' : `${d.runs} times`}.`;
                                }}
                            />
                        </Stack>
                    </Stack>
                );
            },
        },
        branch: {
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'yes', side: 'right', offset: 0.3, direction: 'source' },
                { id: 'no', side: 'right', offset: 0.75, direction: 'source' },
            ],
            content: (context) => (
                <Stack gap="sm">
                    <strong>{context.node.text}</strong>
                    <Stack orientation="horizontal" justify="end" gap="lg">
                        <small>Yes</small>
                    </Stack>
                    <Stack orientation="horizontal" justify="end" gap="lg">
                        <small>No</small>
                    </Stack>
                </Stack>
            ),
        },
    };

    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                label="Order steps"
                nodes={nodes}
                edges={edges}
                kinds={kinds}
                autoFit
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
```

## Groups, lanes and notes

Three kinds are built in. A `group` holds other nodes under a header, and a `lane` holds them beside a title that runs down its side; a node names the group it is in with `parent`. Its `x` and `y` stay in diagram units. The user drops a node into a group and drags it out again, and a group moves with everything inside it. A `note` is text on the diagram without ports.

The button in a header collapses the group: the nodes inside leave the surface and the selection, and their connections end at the group until it opens. `setCollapsed(id, collapsed)` does the same from code, and `onNodeToggled` reports both. Deleting, copying or duplicating a group takes the nodes inside it along.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** Lanes, a group inside a lane, and a note: nodes go into a group and out of it with a drag, and a group collapses. */
export default function Groups() {
    const s = reactive({ said: 'Drag “Ship” into Payment, or a node out of its group. Select a lane, the group or the note to resize it.' });
    const nodes: DiagramNode[] = [
        { id: 'customer', x: 0, y: 0, width: 780, height: 140, kind: 'lane', text: 'Customer' },
        { id: 'shop', x: 0, y: 160, width: 780, height: 260, kind: 'lane', text: 'Shop' },
        { id: 'order', x: 80, y: 50, text: 'Place order', parent: 'customer' },
        { id: 'receive', x: 640, y: 50, text: 'Receive parcel', parent: 'customer' },
        { id: 'payment', x: 80, y: 200, width: 400, height: 190, kind: 'group', text: 'Payment', parent: 'shop' },
        { id: 'charge', x: 110, y: 280, text: 'Charge card', parent: 'payment' },
        { id: 'invoice', x: 300, y: 280, text: 'Send invoice', parent: 'payment' },
        { id: 'ship', x: 520, y: 280, text: 'Ship', parent: 'shop' },
        { id: 'tip', x: 820, y: 0, width: 200, height: 110, kind: 'note', text: 'A lane collapses to its title, a group to its header. Their connections end at them meanwhile.' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'order', target: 'charge' },
        { id: 'b', source: 'charge', target: 'invoice' },
        { id: 'c', source: 'invoice', target: 'ship' },
        { id: 'd', source: 'ship', target: 'receive' },
    ];
    const nameOf = (id: string | undefined) => nodes.find((n) => n.id === id)?.text ?? id;
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="Collapse or open Payment" variant="outline" onclick={() => diagram.setCollapsed('payment', !nodes[4].collapsed)} />
                <Button text="Undo" variant="outline" onclick={() => diagram.undo()} />
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Order process"
                nodes={nodes}
                edges={edges}
                autoFit
                onNodesMoved={(e) => {
                    const m = e.moves.find((move) => move.fromParent !== move.toParent);
                    if (m) s.said = m.toParent ? `${m.node.text} is in ${nameOf(m.toParent)} now.` : `${m.node.text} left ${nameOf(m.fromParent)}.`;
                }}
                onNodeToggled={(e) => (s.said = `${e.node.text} ${e.collapsed ? 'collapsed' : 'opened'}${e.byUser ? '' : ' from code'}.`)}
                onNodeResized={(e) => (s.said = `${e.node.kind === 'note' ? 'The note' : e.node.text}: ${Math.round(e.to.width)} × ${Math.round(e.to.height)}.`)}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
```

## Resizing

A selected node whose kind or own `resizable` allows it has a handle at each corner and takes the pointer along each side. A resize writes `x`, `y`, `width` and `height`, keeps the node at least the size its kind allows, snaps to the grid with `snapToGrid`, and is a step of the history; an undo gives back the size the node had, or none. Alt and an arrow key resize the node under the keys. `onNodeResizing` can cancel a resize, and `onNodeResized` reports it.

## Styles

`cssClass` and `style` add the app’s own classes and CSS properties to a node or a connection, and a connection also takes a `color` and a `width`. Change them in place and call `refresh()`: only what changed is written. The look of every part is also set by the design tokens below.

```tsx
import { Component } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** Classes and styles of the app's own on nodes and connections; changed in place, they are written on `refresh()`. */
export default class Styles extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const nodes: DiagramNode[] = [
            { id: 'ok', x: 0, y: 0, text: 'Healthy', style: { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' } },
            { id: 'warn', x: 260, y: 0, text: 'Degraded', style: { background: 'var(--mx-color-caution-subtle)', 'border-color': 'var(--mx-color-caution-solid)' } },
            { id: 'down', x: 520, y: 0, text: 'Down', style: { background: 'var(--mx-color-danger-subtle)', 'border-color': 'var(--mx-color-danger-solid)' } },
        ];
        const edges: DiagramEdge[] = [
            { id: 'a', source: 'ok', target: 'warn', color: 'var(--mx-color-caution-solid)', width: 3 },
            { id: 'b', source: 'warn', target: 'down', color: 'var(--mx-color-danger-solid)', width: 3, dashed: true },
        ];
        const diagram = new Diagram({ label: 'Service health', nodes, edges, autoFit: true });
        const change = new Button({
            text: 'Mark “Down” as recovered',
            variant: 'outline',
            onclick: () => {
                nodes[2].text = 'Recovered';
                nodes[2].style = { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' };
                edges[1].color = 'var(--mx-color-success-solid)';
                edges[1].dashed = false;
                diagram.refresh();
            },
        });
        const stack = new Stack({ gap: 'md' });
        stack.controls.add(change, diagram);
        this.controls.add(stack);
    }
}
```

## Feedback

Loading issues…
