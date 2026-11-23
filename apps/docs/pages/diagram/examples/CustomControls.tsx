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
