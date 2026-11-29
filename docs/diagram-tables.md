# Diagram: Tables and classes

> Diagram · @motifx-community/ui 0.1.0-beta.18

Table (entity relationship) and class diagrams with the built-in `table` and `class` kinds, the marks their connections end with, and texts at the ends of a connection.

## Table diagrams

A node of the `table` kind shows its name and a row for each of its `columns`, with its type and its key: `primaryKey`, `foreignKey` or `unique`. Each column has a port named by the column beside its row, on the left and on the right; a connection takes the side that faces its other end, and names the column in `sourcePort` or `targetPort`. The user relates two columns by dragging from one to the other.

Rows are matched by the column’s name, so changing `columns` in place and calling `refresh()` keeps the rows and connections that stay. The button in the header collapses a table to its name.

```tsx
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
```

## Class diagrams

A node of the `class` kind shows its `stereotype` between guillemets over its name, which slants when the class is `abstract`, and its `attributes` and `methods` in two compartments. Each member shows who sees it (`+` public, `-` private, `#` protected, `~` package), its name and its type; a `static` member is underlined and an `abstract` one slants. A class has a port in the middle of each side that connections start and end at, and the button in its header hides its compartments.

`sourceLabel` and `targetLabel` write a text at each end of a connection, beside the line by the node, such as how many objects the end takes.

```tsx
import { Diagram, type DiagramClassNode, type DiagramEdge } from '@motifx-community/ui';

/** A class diagram: inheritance, composition with how many objects each end takes, and a dependency. */
export default function Classes() {
    const nodes: DiagramClassNode[] = [
        {
            id: 'drawing',
            x: 0,
            y: 0,
            kind: 'class',
            text: 'Drawing',
            attributes: [{ name: 'shapes', type: 'Shape[]', visibility: 'private' }],
            methods: [
                { name: 'add(shape: Shape)', type: 'void', visibility: 'public' },
                { name: 'render()', type: 'void', visibility: 'public' },
            ],
        },
        {
            id: 'shape',
            x: 380,
            y: 0,
            kind: 'class',
            text: 'Shape',
            abstract: true,
            attributes: [
                { name: 'name', type: 'string', visibility: 'protected' },
                { name: 'count', type: 'number', visibility: 'private', static: true },
            ],
            methods: [
                { name: 'area()', type: 'number', visibility: 'public', abstract: true },
                { name: 'describe()', type: 'string', visibility: 'public' },
            ],
        },
        { id: 'circle', x: 260, y: 280, kind: 'class', text: 'Circle', attributes: [{ name: 'radius', type: 'number', visibility: 'private' }], methods: [{ name: 'area()', type: 'number', visibility: 'public' }] },
        {
            id: 'rectangle',
            x: 520,
            y: 280,
            kind: 'class',
            text: 'Rectangle',
            attributes: [
                { name: 'width', type: 'number', visibility: 'private' },
                { name: 'height', type: 'number', visibility: 'private' },
            ],
            methods: [{ name: 'area()', type: 'number', visibility: 'public' }],
        },
        { id: 'renderer', x: 0, y: 280, kind: 'class', text: 'Renderer', stereotype: 'interface', methods: [{ name: 'draw(shape: Shape)', type: 'void', visibility: 'public', abstract: true }] },
    ];
    const edges: DiagramEdge[] = [
        { id: 'circle-shape', source: 'circle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },
        { id: 'rectangle-shape', source: 'rectangle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },
        { id: 'drawing-shape', source: 'drawing', target: 'shape', path: 'straight', sourceMarker: 'diamond', targetMarker: 'arrow-open', sourceLabel: '1', targetLabel: '0..*' },
        { id: 'drawing-renderer', source: 'drawing', target: 'renderer', path: 'straight', targetMarker: 'arrow-open', dashed: true, label: 'uses' },
    ];
    return <Diagram class="docs-wide" label="Shapes" nodes={nodes} edges={edges} autoFit />;
}
```

## Marks

`sourceMarker` and `targetMarker` take these marks besides those of a flow. The line stops at the back of a shape that is filled over it or open inside; a crow’s foot stands on a line that reaches the node.

| Mark | Meaning |
| --- | --- |
| ``one`` | Two bars: exactly one row. |
| ``many`` | A crow’s foot: many rows. |
| ``zero-or-one`` | A ring and a bar: no row or one. |
| ``one-or-many`` | A bar and a crow’s foot: one row or more. |
| ``zero-or-many`` | A ring and a crow’s foot: any number of rows. |
| ``triangle-open`` | An open triangle at the class inherited from, or the interface realized. |
| ``diamond`` | A filled diamond at the whole of a composition: its parts go with it. |
| ``diamond-open`` | An open diamond at the whole of an aggregation: its parts live on their own. |
| ``arrow`, `arrow-open`, `circle`, `none`` | The marks of a flow, also for the way an association is read. |

## Feedback

Loading issues…
