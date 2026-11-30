# Diagram: Connections

> Diagram · @motifx-community/ui 0.1.0-beta.21

Connections run from an output of a node to an input of another. The user draws them from the ports and moves their ends, and the diagram holds every connection to its rules.

## Lines and markers

`edgePath` sets the shape of every line, and a connection can set its own `path`. `sourceMarker` and `targetMarker` set the marks at its ends, `label` the text in its middle, and `dashed` and `animated` the look of the line. A line between two nodes without ports leaves each node by the side that faces the other, and follows the nodes when they move or change size.

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, Diagram, Stack, type DiagramEdge, type DiagramEdgePath, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'a', x: 0, y: 0, text: 'Arrow' },
    { id: 'b', x: 260, y: 90, text: 'Open arrow' },
    { id: 'c', x: 0, y: 200, text: 'Circle' },
    { id: 'd', x: 260, y: 290, text: 'Dashed' },
    { id: 'e', x: 520, y: 0, text: 'Animated' },
    { id: 'f', x: 520, y: 290, text: 'No marks' },
];

const edges = (): DiagramEdge[] => [
    { id: 'ab', source: 'a', target: 'b', label: 'arrow' },
    { id: 'cb', source: 'c', target: 'b', targetMarker: 'arrow-open', label: 'arrow-open' },
    { id: 'cd', source: 'c', target: 'd', sourceMarker: 'circle', targetMarker: 'circle', label: 'circle' },
    { id: 'bd', source: 'b', target: 'd', dashed: true },
    { id: 'be', source: 'b', target: 'e', animated: true },
    { id: 'df', source: 'd', target: 'f', targetMarker: 'none' },
];

/** The shapes of a line, the marks at its ends, labels, dashed and moving lines. */
export default function Connections() {
    const s = reactive({ path: 'curve' as unknown });
    return (
        <Stack gap="md" style="inline-size: 100%">
            <ButtonGroup label="Shape" items={['straight', 'curve', 'step', 'rounded-step']} x-model={() => s.path} />
            <Diagram class="diagram-connections" label="Shapes and marks" autoFit nodes={nodes()} edges={edges()} edgePath={() => s.path as DiagramEdgePath} background="lines" />
        </Stack>
    );
}
```

## Drawing connections

The ports show over a node; outputs are filled and inputs are hollow. Drag from a port to connect it: every port the connection can end at is shown, and dropping on a node takes its nearest one. Select a connection and drag the handle at one of its ends to move that end; the other end stays in place. The diagram refuses a connection that breaks its rules or `canConnect`, and marks the port red while the pointer is over it. A new connection is added to `edges` after `onConnecting`, which can change or cancel it.

```tsx
import { reactive } from '@motifx/core';
import { Diagram, Stack, type DiagramConnection, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes each time the example is shown: the diagram changes the array it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'orders', x: 0, y: 40, text: 'Orders', ports: [{ id: 'out', side: 'right', direction: 'source', type: 'data' }] },
    { id: 'clicks', x: 0, y: 200, text: 'Clicks', ports: [{ id: 'out', side: 'right', direction: 'source', type: 'event' }] },
    {
        id: 'join',
        x: 260,
        y: 110,
        text: 'Join',
        ports: [
            { id: 'left', side: 'left', offset: 0.3, direction: 'target', type: 'data', maxConnections: 1 },
            { id: 'right', side: 'left', offset: 0.7, direction: 'target', type: 'data', maxConnections: 1 },
            { id: 'out', side: 'right', direction: 'source', type: 'data' },
        ],
    },
    { id: 'report', x: 520, y: 40, text: 'Report', ports: [{ id: 'in', side: 'left', direction: 'target', type: 'data' }] },
    { id: 'alerts', x: 520, y: 200, text: 'Alerts', ports: [{ id: 'in', side: 'left', direction: 'target', type: 'event' }] },
];

/**
 * Ports that only start or only end a connection, that join only ports of their type, and that take one connection.
 * Drag from a port to another to connect them; drag an end of a line to move it. A connection into itself is refused.
 */
export default function Connecting() {
    const edges: DiagramEdge[] = [{ id: 'first', source: 'orders', sourcePort: 'out', target: 'join', targetPort: 'left' }];
    const s = reactive({ told: 'Drag from a port to connect.', count: edges.length });
    return (
        <Stack gap="md" style="inline-size: 100%">
            <Diagram
                class="diagram-connecting"
                label="Data flow"
                autoFit
                nodes={nodes()}
                edges={edges}
                edgePath="rounded-step"
                canConnect={(c: DiagramConnection) => c.source !== c.target}
                onConnected={(e) => {
                    s.told = `Connected ${e.edge.source} to ${e.edge.target}.`;
                    s.count = edges.length;
                }}
                onReconnected={(e) => (s.told = `Moved the ${e.end} of ${e.edge.id} to ${e.end === 'source' ? e.edge.source : e.edge.target}.`)}
            />
            <output class="diagram-connecting-told">{() => `${s.told} Connections: ${s.count}.`}</output>
        </Stack>
    );
}
```

| Rule | Description |
| --- | --- |
| `Direction` | A connection runs from an output to an input: an input never connects to an input, and an output never to an output. A port with `direction: 'source'` is an output, `'target'` an input, and `'both'` either. On a node without its own ports, the top and left sides are inputs and the right and bottom sides outputs. A drag from an input draws the connection backwards, and a drag from a port that is both takes the direction of the port it ends at. |
| `Type` | A port with a `type` connects only to a port of the same type. |
| `Limit` | A port with `maxConnections` takes no more connections than that. |
| `Duplicates` | Two nodes are not connected twice through the same ports, and a port is not connected to itself. |
| `App rule` | `canConnect` is asked last, for every connection the user draws, every end the user moves, and every `connect()` call. |

## Points and routes

`orthogonal` and `rounded-orthogonal` lines turn at right angles around the nodes in their way, with as few turns as they can, and find their way again when a node moves into it or out of it. `step` and `rounded-step` take the shortest right-angled way and do not look at the other nodes.

A line passes through the `points` of its own. On a selected line, drag the handle in the middle of a run to add a point, drag a point to move it, and double-click it to take it away. On a right-angled line, drag the handle of a run to move it sideways: the line keeps the turns it has then as points of its own, and a double click gives it back to its own way. Each change is a step of the history, after `onEdgeReshaping`, which can cancel it, and before `onEdgeReshaped`. The points move with the line when both of its nodes move.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramEdgePath, type DiagramNode } from '@motifx-community/ui';

const SHAPES: DiagramEdgePath[] = ['rounded-orthogonal', 'orthogonal', 'rounded-step', 'curve', 'straight'];

/** Lines that find their way around the nodes, and points of a line's own that the user adds, moves and takes away. */
export default function Routes() {
    const s = reactive({ shape: SHAPES[0], said: 'Select a line to change it. Drag the store between the others: the lines go around it.' });
    const nodes: DiagramNode[] = [
        { id: 'order', x: 0, y: 120, text: 'Order' },
        { id: 'store', x: 260, y: 60, width: 120, height: 160, text: 'Store' },
        { id: 'pack', x: 560, y: 0, text: 'Pack' },
        { id: 'ship', x: 560, y: 240, text: 'Ship' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'order-pack', source: 'order', sourcePort: 'right', target: 'pack', targetPort: 'left' },
        { id: 'order-ship', source: 'order', sourcePort: 'right', target: 'ship', targetPort: 'left' },
        { id: 'store-pack', source: 'store', sourcePort: 'right', target: 'pack', targetPort: 'top', dashed: true, points: [{ x: 460, y: 140 }, { x: 460, y: -40 }, { x: 610, y: -40 }] },
    ];

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="Next shape" variant="outline" onclick={() => (s.shape = SHAPES[(SHAPES.indexOf(s.shape) + 1) % SHAPES.length])} />
                <output>{() => `edgePath: '${s.shape}'`}</output>
            </Stack>
            <Diagram
                label="Order routes"
                nodes={nodes}
                edges={edges}
                edgePath={() => s.shape}
                autoFit
                onEdgeReshaped={(e) => (s.said = e.edge.points ? `${e.edge.id}: ${e.edge.points.length} points of its own.` : `${e.edge.id} finds its own way again.`)}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
```

## Feedback

Loading issues…
