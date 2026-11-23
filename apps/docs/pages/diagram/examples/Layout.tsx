import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramLayoutOptions, type DiagramNode } from '@motifx-community/ui';

const LAYOUTS: { text: string; options: DiagramLayoutOptions }[] = [
    { text: 'Layers down', options: { type: 'layered', direction: 'down' } },
    { text: 'Layers right', options: { type: 'layered', direction: 'right' } },
    { text: 'Layers up', options: { type: 'layered', direction: 'up' } },
    { text: 'Layers left', options: { type: 'layered', direction: 'left' } },
    { text: 'Tree', options: { type: 'tree', direction: 'down' } },
    { text: 'Grid', options: { type: 'grid' } },
];

/** A flow laid out by the diagram: in layers four ways, as a tree, or in rows. The nodes glide to their places. */
export default function Layout() {
    const s = reactive({ said: 'Pick a layout. Undo puts the nodes back.' });
    // The nodes come without places: the diagram lays them out once they are laid out (`autoLayout`).
    const nodes: DiagramNode[] = [
        ['received', 'Order received'],
        ['stock', 'Check stock'],
        ['charge', 'Charge card'],
        ['supplier', 'Order from supplier'],
        ['wait', 'Wait for delivery'],
        ['pick', 'Pick items'],
        ['notify', 'Tell the customer'],
        ['invoice', 'Send invoice'],
        ['pack', 'Pack'],
        ['cancel', 'Cancel order'],
        ['ship', 'Ship'],
        ['delivered', 'Delivered'],
    ].map(([id, text]) => ({ id, text, x: 0, y: 0 }));
    const edge = (source: string, target: string, label?: string): DiagramEdge => ({ id: `${source}-${target}`, source, target, label });
    const edges: DiagramEdge[] = [
        edge('received', 'stock'),
        edge('received', 'charge'),
        edge('stock', 'pick', 'In stock'),
        edge('stock', 'supplier', 'Out of stock'),
        edge('supplier', 'wait'),
        edge('wait', 'stock'),
        edge('charge', 'pick'),
        edge('charge', 'notify', 'Declined'),
        edge('notify', 'cancel'),
        edge('charge', 'invoice'),
        edge('pick', 'pack'),
        edge('pack', 'ship'),
        edge('ship', 'delivered'),
        edge('invoice', 'delivered'),
    ];
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                {LAYOUTS.map((layout) => (
                    <Button key={layout.text} text={layout.text} variant="outline" onclick={() => diagram.layout({ ...layout.options, animate: true, fit: true })} />
                ))}
                <Button text="Undo" variant="ghost" onclick={() => diagram.undo()} />
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Order handling"
                nodes={nodes}
                edges={edges}
                autoLayout
                autoFit
                onNodesMoved={(e) => (s.said = `${e.moves.length} nodes moved.`)}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
