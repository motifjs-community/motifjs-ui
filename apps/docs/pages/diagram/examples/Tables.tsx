import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramTableNode } from '@motifx-community/ui';

/** A table diagram: a port beside each column, crow's feet that say how many rows each end takes. */
export default function Tables() {
    const s = reactive({ said: 'Drag from a column to a column of another table to relate them.' });
    const nodes: DiagramTableNode[] = [
        {
            id: 'customers',
            x: 0,
            y: 0,
            kind: 'table',
            text: 'customers',
            columns: [
                { name: 'id', type: 'int', primaryKey: true },
                { name: 'name', type: 'text' },
                { name: 'email', type: 'text', unique: true },
            ],
        },
        {
            id: 'orders',
            x: 300,
            y: 40,
            kind: 'table',
            text: 'orders',
            columns: [
                { name: 'id', type: 'int', primaryKey: true },
                { name: 'customer_id', type: 'int', foreignKey: true },
                { name: 'created_at', type: 'timestamp' },
                { name: 'total', type: 'decimal' },
            ],
        },
        {
            id: 'order_items',
            x: 600,
            y: 0,
            kind: 'table',
            text: 'order_items',
            columns: [
                { name: 'order_id', type: 'int', primaryKey: true, foreignKey: true },
                { name: 'product_id', type: 'int', primaryKey: true, foreignKey: true },
                { name: 'quantity', type: 'int' },
            ],
        },
        {
            id: 'products',
            x: 900,
            y: 60,
            kind: 'table',
            text: 'products',
            columns: [
                { name: 'id', type: 'int', primaryKey: true },
                { name: 'name', type: 'text' },
                { name: 'price', type: 'decimal' },
            ],
        },
    ];
    const relation = (id: string, source: string, sourcePort: string, target: string, sourceMarker: DiagramEdge['sourceMarker']): DiagramEdge => ({
        id,
        source,
        sourcePort,
        target,
        targetPort: 'id',
        path: 'rounded-step',
        sourceMarker,
        targetMarker: 'one',
    });
    const edges: DiagramEdge[] = [
        relation('orders-customer', 'orders', 'customer_id', 'customers', 'zero-or-many'),
        relation('items-order', 'order_items', 'order_id', 'orders', 'one-or-many'),
        relation('items-product', 'order_items', 'product_id', 'products', 'zero-or-many'),
    ];
    let diagram!: Diagram;
    const orders = nodes[1];

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button
                    text="Add a column to orders"
                    variant="outline"
                    onclick={() => {
                        orders.columns.push({ name: `note_${orders.columns.length}`, type: 'text' });
                        diagram.refresh();
                    }}
                />
                <Button
                    text="Collapse or open the tables"
                    variant="outline"
                    onclick={() => {
                        const collapse = !nodes.every((n) => n.collapsed);
                        for (const n of nodes) diagram.setCollapsed(n.id, collapse);
                    }}
                />
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Shop database"
                nodes={nodes}
                edges={edges}
                autoFit
                // A relation the user draws: many rows of the table it starts at, one of the table it ends at.
                onConnecting={(e) => {
                    e.edge.path = 'rounded-step';
                    e.edge.sourceMarker = 'zero-or-many';
                    e.edge.targetMarker = 'one';
                }}
                onConnected={(e) => (s.said = `${e.edge.source}.${e.edge.sourcePort} → ${e.edge.target}.${e.edge.targetPort}`)}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
