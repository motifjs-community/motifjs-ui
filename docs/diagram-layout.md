# Diagram: Layout, map and export

> Diagram · @motifx-community/ui 0.1.0-beta.18

Placing the nodes automatically, a map of the whole diagram, saving and loading, and images of the diagram.

## Automatic layout

`layout(options)` places the nodes. `layered` puts them in layers that every connection crosses the same way, `down`, `right`, `up` or `left`: a connection that closes a cycle is turned round, the layers keep the connections as short as they can be, and the order in each layer crosses as few of them as it can. `tree` hangs each node under the first node that reaches it, each node over the middle of its children. `grid` puts them in rows, in the order of `nodes`.

The nodes keep the top left corner of the place they took; with `animate` they glide there, and `fit` brings them into view. A group takes the nodes in it along, and a node that may not be dragged stays where it is. A long connection of a layered layout passes each layer at a point of its own beside the nodes; a right-angled one finds its own way. The layout is one step of the history, cancelled by `onNodesMoving` and told by `onNodesMoved`. Called before the nodes are laid out, it waits for them. `autoLayout` lays nodes given without places out as `layoutOptions` say once they are first laid out, as a part of showing them: neither a step of the history nor told. The `layout` command makes the layout of `layoutOptions`.

```tsx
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
```

Ports count: a connection that leaves a table by a lower row pulls the table it reaches lower, so the lines of a table diagram cross less.

```tsx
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
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'layered' \| 'tree' \| 'grid'` | `'layered'` | Layers the connections run across, a tree, or rows. |
| `direction` | `'down' \| 'right' \| 'up' \| 'left'` | `'down'` | The way the connections of layers and of a tree run. |
| `nodeGap, layerGap` | `number` | `40`, `80` | The room between two nodes side by side, and between two layers or two levels of a tree, in diagram units. A grid takes `nodeGap` both ways. |
| `columns` | `number` | About as wide as high | The nodes in a row of a grid. |
| `nodes` | `readonly string[]` | Every node in no group | The nodes to place; a group takes the nodes in it along. |
| `animate` | `boolean` | `false` | The nodes glide to their places with the motion of the design language. |
| `fit` | `boolean` | `false` | Fits the nodes into view once they are placed. |

## Map

`miniMap` shows a map of the whole diagram in a corner of it: `true`, or the options below. The map shows the nodes, the part in view outlined and the rest dimmed. A click glides the view there, a drag moves it, and the wheel zooms around the point under the pointer; with the keys, the arrows pan and plus and minus zoom. It has no buttons: the app’s own buttons run the diagram’s `zoomIn`, `zoomOut` and `zoomToFit` commands.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramMiniMapPosition, type DiagramNode } from '@motifx-community/ui';

const CORNERS: DiagramMiniMapPosition[] = ['bottom-end', 'bottom-start', 'top-start', 'top-end'];

/** A large diagram with its map in a corner: a click on the map takes the view there, a drag moves it, the wheel zooms. */
export default function MapCorner() {
    const s = reactive({ corner: CORNERS[0], shown: true });
    // A process of 64 steps: each step leads on to one or two, and now and then back to an earlier one.
    const nodes: DiagramNode[] = Array.from({ length: 64 }, (_, k) => ({ id: `s${k}`, text: `Step ${k + 1}`, x: 0, y: 0 }));
    const edges: DiagramEdge[] = [];
    for (let k = 1; k < nodes.length; k++) {
        edges.push({ id: `e${k}`, source: `s${Math.floor((k - 1) / 2)}`, target: `s${k}` });
        if (k % 9 === 0) edges.push({ id: `back${k}`, source: `s${k}`, target: `s${k - 5}`, dashed: true });
    }
    let diagram!: Diagram;
    let started = false;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="Zoom in" variant="outline" onclick={() => diagram.zoomIn({ animate: true })} />
                <Button text="Zoom out" variant="outline" onclick={() => diagram.zoomOut({ animate: true })} />
                <Button text="Fit" variant="outline" onclick={() => diagram.fit({ animate: true })} />
                <Button text="Next corner" variant="outline" onclick={() => (s.corner = CORNERS[(CORNERS.indexOf(s.corner) + 1) % CORNERS.length])} />
                <Button text="Show or hide the map" variant="outline" onclick={() => (s.shown = !s.shown)} />
                <output>{() => `miniMap: { visible: ${s.shown}, position: '${s.corner}' }`}</output>
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Process"
                nodes={nodes}
                edges={edges}
                edgePath="rounded-step"
                autoLayout
                layoutOptions={{ direction: 'right' }}
                miniMap={() => ({ visible: s.shown, position: s.corner })}
                // Once the steps are laid out, the view starts at the first one.
                onContentChanged={() => {
                    if (started || diagram.drawnNodes().length < nodes.length) return;
                    started = true;
                    diagram.centerOn('s0');
                }}
            />
        </Stack>
    );
}
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | `true` | Shows the map. |
| `position` | `'top-start' \| 'top-end' \| 'bottom-start' \| 'bottom-end'` | `'bottom-end'` | The corner it stands in; `start` and `end` follow the direction of the page. |
| `width, height` | `number` | The design language’s | Its size in pixels. |
| `label` | `string` | The kit string “Diagram map” | Its accessible name. |

`DiagramMap` is the same map as a component of its own, for a place outside the diagram, such as a side panel: give it the diagram in `diagram`, and it follows the nodes, the view and the selection.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `diagram` | `Bind<Diagram \| null>` | `null` | The diagram the map shows and moves the view of. |
| `label` | `Bind<string>` | The kit string “Diagram map” | The accessible name of the map. |

## Saving and loading as JSON

`save()` gives copies of the nodes, the connections and the view as plain data, which `JSON.stringify` writes as a JSON text to keep in a file, in storage or on a server. `load(data)` shows such data again, or its JSON text: copies of its nodes and connections fill the same arrays, the view moves to the one saved (the nodes are fitted into view when none was), and the selection and the history are cleared. Data that cannot be read is reported and changes nothing.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The diagram saved as JSON and loaded back. */
export default function SaveLoad() {
    const s = reactive({ saved: '' });
    const nodes: DiagramNode[] = [
        { id: 'new', x: 0, y: 60, text: 'New ticket' },
        { id: 'triage', x: 200, y: 60, text: 'Triage' },
        { id: 'work', x: 400, y: 0, text: 'In progress' },
        { id: 'wait', x: 400, y: 130, text: 'Waiting for reply' },
        { id: 'done', x: 620, y: 60, text: 'Resolved' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'new', target: 'triage' },
        { id: 'b', source: 'triage', target: 'work', label: 'Clear' },
        { id: 'c', source: 'triage', target: 'wait', label: 'Needs more', dashed: true },
        { id: 'd', source: 'wait', target: 'work' },
        { id: 'e', source: 'work', target: 'done' },
    ];
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="Save" variant="outline" onclick={() => (s.saved = JSON.stringify(diagram.save(), null, 2))} />
                <Button text="Load what was saved" variant="outline" disabled={() => !s.saved} onclick={() => diagram.load(s.saved)} />
            </Stack>
            <Diagram ref={(d: Diagram) => (diagram = d)} label="Ticket flow" nodes={nodes} edges={edges} autoFit />
            <p x-wait={() => !s.saved}>Move or delete some nodes, then load what was saved.</p>
            <pre x-wait={() => !s.saved} style={{ maxHeight: '220px', overflow: 'auto' }}>
                {() => s.saved}
            </pre>
        </Stack>
    );
}
```

## Images

`toSVG()` gives the diagram as an SVG document that stands alone, and `toDataURL()` and `toBlob()` give it as a PNG. The image is made of shapes and texts: the lines and their marks, the boxes, borders and texts of the nodes and labels in the colors of the design language, glyphs and pictures; not the selection, the ports or the handles. Shadows and gradients are not drawn, and a PNG has only the fonts installed on the system: a font the page loads from the web is replaced by one of them, kept as wide as on the page.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The diagram drawn as an SVG document and as a PNG. */
export default function Images() {
    const s = reactive({ svg: '', png: '' });
    const nodes: DiagramNode[] = [
        { id: 'new', x: 0, y: 60, text: 'New ticket' },
        { id: 'triage', x: 200, y: 60, text: 'Triage' },
        { id: 'work', x: 400, y: 0, text: 'In progress' },
        { id: 'wait', x: 400, y: 130, text: 'Waiting for reply' },
        { id: 'done', x: 620, y: 60, text: 'Resolved' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'new', target: 'triage' },
        { id: 'b', source: 'triage', target: 'work', label: 'Clear' },
        { id: 'c', source: 'triage', target: 'wait', label: 'Needs more', dashed: true },
        { id: 'd', source: 'wait', target: 'work' },
        { id: 'e', source: 'work', target: 'done' },
    ];
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="Make an SVG" variant="outline" onclick={() => (s.svg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(diagram.toSVG())}`)} />
                <Button text="Make a PNG" variant="outline" onclick={() => diagram.toDataURL().then((url) => (s.png = url))} />
            </Stack>
            <Diagram ref={(d: Diagram) => (diagram = d)} label="Ticket flow to draw" nodes={nodes} edges={edges} autoFit />
            <Stack x-wait={() => !s.svg && !s.png} orientation="horizontal" gap="md" wrap>
                <a x-wait={() => !s.svg} href={() => s.svg} download="ticket-flow.svg">
                    <img alt="The diagram as an SVG document" src={() => s.svg} style={{ maxWidth: '360px' }} />
                </a>
                <a x-wait={() => !s.png} href={() => s.png} download="ticket-flow.png">
                    <img alt="The diagram as a PNG" src={() => s.png} style={{ maxWidth: '360px' }} />
                </a>
            </Stack>
        </Stack>
    );
}
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `readonly string[]` | Every node | The nodes to draw, with the connections between them. |
| `padding` | `number` | `16` | The room around the drawing, in diagram units. |
| `background` | `string` | The color behind the diagram | The background, or `'transparent'` for none. |
| `scale` | `number` | `2` | The pixels of a PNG for a unit of the diagram. A drawing too large for the browser to hold as one image is drawn at a smaller scale. |

## Feedback

Loading issues…
