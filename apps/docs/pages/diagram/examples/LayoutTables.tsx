import { Button, Diagram, Stack, type DiagramEdge, type DiagramTableColumn, type DiagramTableNode } from '@motifx-community/ui';

/** A database laid out from the left: a relation from a lower row pulls the table it reaches lower, so the lines cross less. */
export default function LayoutTables() {
    const table = (id: string, columns: DiagramTableColumn[]): DiagramTableNode => ({ id, text: id, kind: 'table', x: 0, y: 0, columns });
    const nodes: DiagramTableNode[] = [
        table('order_items', [
            { name: 'order_id', type: 'int', primaryKey: true, foreignKey: true },
            { name: 'product_id', type: 'int', primaryKey: true, foreignKey: true },
            { name: 'quantity', type: 'int' },
        ]),
        table('orders', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'customer_id', type: 'int', foreignKey: true },
            { name: 'address_id', type: 'int', foreignKey: true },
            { name: 'created_at', type: 'timestamp' },
        ]),
        table('payments', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'order_id', type: 'int', foreignKey: true },
            { name: 'amount', type: 'decimal' },
        ]),
        table('products', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'category_id', type: 'int', foreignKey: true },
            { name: 'supplier_id', type: 'int', foreignKey: true },
            { name: 'price', type: 'decimal' },
        ]),
        table('customers', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'name', type: 'text' },
        ]),
        table('addresses', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'customer_id', type: 'int', foreignKey: true },
            { name: 'city', type: 'text' },
        ]),
        table('categories', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'name', type: 'text' },
        ]),
        table('suppliers', [
            { name: 'id', type: 'int', primaryKey: true },
            { name: 'name', type: 'text' },
        ]),
    ];
    const relation = (source: string, sourcePort: string, target: string): DiagramEdge => ({
        id: `${source}.${sourcePort}`,
        source,
        sourcePort,
        target,
        targetPort: 'id',
        sourceMarker: 'zero-or-many',
        targetMarker: 'one',
    });
    const edges: DiagramEdge[] = [
        relation('order_items', 'order_id', 'orders'),
        relation('order_items', 'product_id', 'products'),
        relation('orders', 'customer_id', 'customers'),
        relation('orders', 'address_id', 'addresses'),
        relation('payments', 'order_id', 'orders'),
        relation('products', 'category_id', 'categories'),
        relation('products', 'supplier_id', 'suppliers'),
        relation('addresses', 'customer_id', 'customers'),
    ];
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="From the left" variant="outline" onclick={() => diagram.layout({ direction: 'right', animate: true, fit: true })} />
                <Button text="From the top" variant="outline" onclick={() => diagram.layout({ direction: 'down', animate: true, fit: true })} />
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Shop database"
                nodes={nodes}
                edges={edges}
                edgePath="rounded-orthogonal"
                autoLayout
                layoutOptions={{ direction: 'right' }}
                autoFit
            />
        </Stack>
    );
}
