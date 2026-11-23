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
