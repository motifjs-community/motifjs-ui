# Diagram: Flow nodes

> Diagram · @motifx-community/ui 0.1.0-beta.21

The pieces of a flow designer: the card, a kind of node to start one’s own from, ports with labels, the status a run shows on each node, and the connections of a node and the nodes at their other ends, for an app that walks the flow.

## A run through a flow

The steps are cards. Run walks the flow: each step is `running`, then `done`, and the next steps are the nodes its connections go to (`nodesOf`); a decision goes out by the port of its answer, and the way it does not take is `skipped`.

The connection the run takes shows a status of its own: `setEdgeStatus`, the twin of `setNodeStatus`, paints its line and its marks in the status’s color, unless the connection has a `color` of its own, moves the line while it is `running`, dashes it while `waiting` and fades it when `skipped`. `statusText` stands in the line’s tip, such as how many rows went along, and a screen reader hears the status with the connection’s two nodes.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, cardKind, type DiagramCardNode, type DiagramEdge, type DiagramNodeKind } from '@motifx-community/ui';

/** A glyph of the kit, drawn by the design language in use. */
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;

/** A run through a flow of cards: each step and the connection the run takes show their statuses, and the next steps are the nodes its connections go to. */
export default function FlowRun() {
    const s = reactive({ said: 'Run the flow to see each step take its status.', running: false, answer: 'yes' as 'yes' | 'no' });

    // Kinds made from the card: the ports are labeled rows, and a decision goes out by the port of its answer.
    const kinds: Record<string, DiagramNodeKind<DiagramCardNode>> = {
        trigger: cardKind({ ports: [{ id: 'out', side: 'right', direction: 'source', label: 'Then' }] }),
        action: cardKind({
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'out', side: 'right', direction: 'source' },
            ],
        }),
        decision: cardKind({
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },
                { id: 'no', side: 'right', direction: 'source', label: 'No' },
            ],
            body: () => <em>{() => `Answers ${s.answer}`}</em>,
        }),
    };
    const nodes: DiagramCardNode[] = [
        { id: 'timer', x: 0, y: 60, kind: 'trigger', text: 'Every morning', subtitle: 'At 08:00', icon: glyph('clock') },
        { id: 'query', x: 260, y: 60, kind: 'action', text: 'Read late orders', subtitle: 'Shop database', icon: glyph('table') },
        { id: 'any', x: 520, y: 40, kind: 'decision', text: 'Any rows?', icon: glyph('split') },
        { id: 'mail', x: 800, y: 0, kind: 'action', text: 'Send a reminder', subtitle: 'sales account', icon: glyph('send') },
        { id: 'log', x: 800, y: 150, kind: 'action', text: 'Write to the log', icon: glyph('file') },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'timer', sourcePort: 'out', target: 'query', targetPort: 'in' },
        { id: 'b', source: 'query', sourcePort: 'out', target: 'any', targetPort: 'in' },
        { id: 'c', source: 'any', sourcePort: 'yes', target: 'mail', targetPort: 'in' },
        { id: 'd', source: 'any', sourcePort: 'no', target: 'log', targetPort: 'in' },
    ];
    let diagram!: Diagram<DiagramCardNode>;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

    const run = async () => {
        s.running = true;
        for (const node of nodes) diagram.setNodeStatus(node.id, 'waiting');
        for (const edge of edges) diagram.setEdgeStatus(edge.id, 'waiting');
        let at: DiagramCardNode | undefined = nodes[0];
        while (at) {
            diagram.setNodeStatus(at.id, 'running');
            s.said = `${at.text} is running.`;
            await wait(700);
            diagram.setNodeStatus(at.id, 'done', at.id === 'query' ? '3 rows' : undefined);
            // A decision goes out by the port of its answer, and the ways it does not take are skipped.
            const decision = at.kind === 'decision';
            const port = decision ? s.answer : undefined;
            const next = diagram.nodesOf(at.id, { direction: 'out', port });
            if (decision) {
                for (const other of diagram.nodesOf(at.id, { direction: 'out' })) if (!next.includes(other)) diagram.setNodeStatus(other.id, 'skipped');
                for (const edge of diagram.edgesOf(at.id, { direction: 'out' })) if (edge.sourcePort !== port) diagram.setEdgeStatus(edge.id, 'skipped');
            }
            // The connection the run takes moves while it carries the step's result, then it is done too.
            const taken = next.length ? diagram.edgesOf(at.id, { direction: 'out', port }).find((edge) => edge.target === next[0].id) : undefined;
            if (taken) {
                const carried = at.id === 'query' ? '3 rows' : undefined;
                diagram.setEdgeStatus(taken.id, 'running', carried);
                await wait(400);
                diagram.setEdgeStatus(taken.id, 'done', carried);
            }
            at = next[0];
        }
        s.said = 'The run reached the end.';
        s.running = false;
    };

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />
                <Button text={() => `Answer ${s.answer === 'yes' ? 'no' : 'yes'}`} variant="outline" disabled={() => s.running} onclick={() => (s.answer = s.answer === 'yes' ? 'no' : 'yes')} />
                <Button
                    text="Clear the statuses"
                    variant="outline"
                    disabled={() => s.running}
                    onclick={() => {
                        for (const node of nodes) diagram.setNodeStatus(node.id, null);
                        for (const edge of edges) diagram.setEdgeStatus(edge.id, null);
                        s.said = 'Run the flow to see each step take its status.';
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<DiagramCardNode>) => (diagram = d)} label="Late orders" nodes={nodes} edges={edges} kinds={kinds} edgePath="curve" autoFit />
            <output>{() => s.said}</output>
        </Stack>
    );
}
```

## The card

A node of the built-in `card` kind has a header with its `icon`, its `text` as the title and its `subtitle` under it. `cardKind(options)` makes a kind of one’s own from it: a body under the header, and the ports of the kind. A port on the left or the right with a `label` gets a row, the port beside it: the ways in on the left, the ways out on the right.

| Option | Description |
| --- | --- |
| `body(context)` | Makes the body under the header, once per node, as a kind’s `content` does; `context.host` is the body. |
| `update(context)` | Writes what changed in the body when the node is drawn again. |
| `icon(node), subtitle(node)` | Where the icon and the line under the title come from. Default: the node’s `icon` and `subtitle`. |
| `ports, cssClass, resizable, minWidth, minHeight` | As a kind’s own: the ports of a node that names none, more classes, and resizing. |

```tsx
const kinds = {
    decision: cardKind({
        ports: [
            { id: 'in', side: 'left', direction: 'target' },
            { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },
            { id: 'no', side: 'right', direction: 'source', label: 'No' },
        ],
        body: (context) => <code>{context.node.condition}</code>,
    }),
};
```

On any other kind, a port’s `label` is its tip.

## Status

A node’s `status` shows as a mark on its corner and a ring around it, in the colors of the design language; `statusText` says more, in the mark’s tip. `setNodeStatus` changes both, draws only that node and says it to a screen reader with the node’s name; a node read again with `refresh()` shows the status it carries.

| Status | Meaning |
| --- | --- |
| `running` | The step runs now. |
| `done` | It finished. |
| `error` | It failed; `statusText` says why. |
| `waiting` | It waits for something: its turn, an answer, a time. |
| `skipped` | The run did not take it. |

## The connections of a node

`edgesOf` gives the connections of a node and `nodesOf` the nodes at their other ends, by `direction` and by `port`. Read in a getter, they follow the connections as they are drawn, moved and taken away, so a panel that shows what feeds a step stays true.

```tsx
// The steps before this one, in a getter: they follow the connections.
const before = () => diagram.nodesOf(step.id, { direction: 'in' }).map((node) => node.text).join(', ');
// The way out of a decision for its answer.
const next = diagram.nodesOf('check', { direction: 'out', port: 'yes' });
```

## API reference

| Member | Returns | Description |
| --- | --- | --- |
| `setNodeStatus(id, status, text?)` | `boolean` | Shows what a node is doing; `null` takes the status away. A screen reader hears it with the node’s name. Not a step of the history. Returns whether it changed. |
| `setEdgeStatus(id, status, text?)` | `boolean` | Shows what a connection is doing; `null` takes the status away. A screen reader hears it with the connection’s two nodes. Not a step of the history. Returns whether it changed. |
| `edgesOf(id, options?)` | `DiagramEdge[]` | The connections of a node: `direction` `'in'`, `'out'` or `'both'`, and `port`, a port of the node. Followed in a getter. |
| `nodesOf(id, options?)` | `DiagramNode[]` | The nodes at the other ends of those connections, each once. Followed in a getter. |
| `cardKind(options?)` | `DiagramNodeKind` | A kind of node made from the card: a header with an icon, a title and a line under it, a body of its own, and a row for each labeled port. |

## Feedback

Loading issues…
