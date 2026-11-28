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
