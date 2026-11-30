# Diagram

> Diagram · @motifx-community/ui 0.1.0-beta.20

Nodes and the connections between them on a surface that the user pans and zooms. The user draws connections between the ports of nodes and moves their ends. The diagram is only the surface: toolbars and menus belong to the app, which uses the diagram’s methods.

## Import

```tsx
import { Diagram } from '@motifx-community/ui';
```

## Nodes and connections

Each node has an `id` and a position in diagram units. A node without a size takes the size of its content. Each connection joins two nodes by their `id`. `autoFit` fits the nodes into view once they are laid out. Drag the surface to pan, and hold Ctrl while turning the wheel to zoom.

```tsx
import { Diagram, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'order', x: 0, y: 90, text: 'Order received' },
    { id: 'stock', x: 220, y: 0, text: 'Check the stock' },
    { id: 'payment', x: 220, y: 180, text: 'Take the payment' },
    { id: 'ship', x: 460, y: 90, text: 'Ship the order' },
    { id: 'notify', x: 680, y: 70, width: 170, text: 'Send the tracking number to the customer' },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'order', target: 'stock' },
    { id: 'e2', source: 'order', target: 'payment' },
    { id: 'e3', source: 'stock', target: 'ship', label: 'In stock' },
    { id: 'e4', source: 'payment', target: 'ship', label: 'Paid' },
    { id: 'e5', source: 'ship', target: 'notify' },
];

/** Nodes and the connections between them, fitted into view once they are laid out. */
export default function Basic() {
    return <Diagram class="diagram-basic" label="Order flow" autoFit nodes={nodes()} edges={edges()} />;
}
```

## Moving the view

`zoomIn`, `zoomOut`, `fit` and `centerOn` move the view from code, and `animate` glides it with the motion of the design language. `onViewportChanged` reports every move. `background` sets the marks on the surface.

```tsx
import { reactive } from '@motifx/core';
import { Button, ButtonGroup, Diagram, Stack, type DiagramBackground, type DiagramNode, type DiagramViewport } from '@motifx-community/ui';

/** The nodes each time the example is shown: the diagram changes the array it is given. */
const nodes = (): DiagramNode[] => Array.from({ length: 12 }, (_, i) => ({ id: `step-${i + 1}`, x: (i % 4) * 220, y: Math.floor(i / 4) * 140, text: `Step ${i + 1}` }));

/** The view moved from code: zoom, fit and center on a node, each gliding there; the marks of the surface. */
export default function View() {
    const s = reactive({ background: 'dots' as unknown, viewport: { x: 0, y: 0, zoom: 1 } as DiagramViewport });
    let diagram: Diagram | null = null;
    return (
        <Stack gap="md" style="inline-size: 100%">
            <Stack orientation="horizontal" wrap align="center">
                <Button text="Zoom in" variant="outline" onclick={() => diagram?.zoomIn({ animate: true })} />
                <Button text="Zoom out" variant="outline" onclick={() => diagram?.zoomOut({ animate: true })} />
                <Button text="Fit" variant="outline" onclick={() => diagram?.fit({ animate: true })} />
                <Button text="Center on step 6" variant="outline" onclick={() => diagram?.centerOn('step-6', { zoom: 1.5, animate: true })} />
                <ButtonGroup label="Background" items={['dots', 'lines', 'cross', 'none']} x-model={() => s.background} />
            </Stack>
            <Diagram
                class="diagram-view"
                ref={(d: Diagram) => (diagram = d)}
                label="Steps"
                autoFit
                nodes={nodes()}
                background={() => s.background as DiagramBackground}
                onViewportChanged={(e) => (s.viewport = e.viewport)}
            />
            <output class="diagram-view-told">{() => `x ${Math.round(s.viewport.x)}, y ${Math.round(s.viewport.y)}, zoom ${s.viewport.zoom.toFixed(2)}`}</output>
        </Stack>
    );
}
```

## Limits

`minZoom` and `maxZoom` limit the zoom. `bounds` keeps the view over an area of the diagram, and centers the area when it is smaller than the view.

```tsx
import { Diagram, type DiagramNode } from '@motifx-community/ui';

/** The nodes each time the example is shown: the diagram changes the array it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'north', x: 160, y: 0, text: 'North' },
    { id: 'west', x: 0, y: 120, text: 'West' },
    { id: 'east', x: 320, y: 120, text: 'East' },
    { id: 'south', x: 160, y: 240, text: 'South' },
];

/** The view stays over the nodes' area, between half and twice the actual size. */
export default function Limits() {
    return <Diagram class="diagram-limits" label="Compass" autoFit nodes={nodes()} minZoom={0.5} maxZoom={2} bounds={{ x: -80, y: -80, width: 600, height: 440 }} background="lines" />;
}
```

## Large diagrams

A diagram of more nodes than `detailLimit` (400 by default) keeps on the page only the nodes and lines in view and near it: a node is made when it first comes into view, a few hundred a frame at most, and leaves the page with its content kept when it goes out of view. A node not laid out yet takes the size of the nodes of its kind laid out so far, and its lines are drawn to it; it takes its own size once it comes into view. With more nodes in view than `detailLimit`, the diagram draws a sketch of them, each node a box and each line a plain line, until fewer are in view.

`layout` and the images put every node on the page for a moment, to lay them out. Load ten thousand nodes below: they come at once, and panning, zooming and dragging stay as smooth as in a small diagram.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** Rows of steps, each leading to the next and now and then to the step below: as many as asked for. */
function steps(count: number): { nodes: DiagramNode[]; edges: DiagramEdge[] } {
    const columns = Math.ceil(Math.sqrt(count * 2));
    const nodes: DiagramNode[] = [];
    const edges: DiagramEdge[] = [];
    for (let k = 0; k < count; k++) {
        nodes.push({ id: `n${k}`, text: `Step ${k + 1}`, x: (k % columns) * 200, y: Math.floor(k / columns) * 110 });
        if (k % columns && k > 0) edges.push({ id: `r${k}`, source: `n${k - 1}`, target: `n${k}` });
        if (k >= columns && k % 3 === 0) edges.push({ id: `d${k}`, source: `n${k - columns}`, target: `n${k}`, sourcePort: 'bottom', targetPort: 'top' });
    }
    return { nodes, edges };
}

/** A large diagram: the time from loading the nodes to their first frame, and a map to find the way. */
export default function Large() {
    const s = reactive({ said: 'Load a diagram of many nodes.' });
    let diagram!: Diagram;
    let waiting: { count: number; from: number } | null = null;
    let laying = 0;
    const show = (count: number) => {
        waiting = { count, from: performance.now() };
        s.said = `Loading ${count.toLocaleString()} nodes…`;
        diagram.load({ ...steps(count), viewport: { x: 24, y: 24, zoom: 1 } });
    };

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="100 nodes" variant="outline" onclick={() => show(100)} />
                <Button text="1,000 nodes" variant="outline" onclick={() => show(1000)} />
                <Button text="10,000 nodes" variant="outline" onclick={() => show(10000)} />
                <Button
                    text="Lay out"
                    variant="outline"
                    onclick={() => {
                        laying = performance.now();
                        s.said = 'Laying out…';
                        diagram.layout({ direction: 'right', fit: true });
                    }}
                />
                <Button
                    text="Make an SVG"
                    variant="outline"
                    onclick={() => {
                        const from = performance.now();
                        const svg = diagram.toSVG();
                        const nodes = svg.match(/>Step \d+</g)?.length ?? 0;
                        s.said = `An SVG of ${nodes.toLocaleString()} nodes, ${Math.round(svg.length / 1024).toLocaleString()} KB, in ${Math.round(performance.now() - from)} ms.`;
                    }}
                />
                <output>{() => s.said}</output>
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Many steps"
                miniMap
                onNodesMoved={() => {
                    if (!laying) return;
                    s.said = `${diagram.nodes.length.toLocaleString()} nodes laid out in ${Math.round(performance.now() - laying)} ms.`;
                    laying = 0;
                }}
                // The time it took: the nodes, laid out, on the screen with their lines.
                onContentChanged={() => {
                    if (!waiting || diagram.nodes.length !== waiting.count) return;
                    const took = Math.round(performance.now() - waiting.from);
                    s.said = `${waiting.count.toLocaleString()} nodes in ${took} ms.`;
                    waiting = null;
                }}
            />
        </Stack>
    );
}
```

## Programmatic use

`new Diagram(props)` creates the diagram without JSX. Each prop is also a property. A change made to the nodes in place is drawn on `refresh()` or on `reState()`.

```tsx
import { Component } from '@motifx/core';
import { Button, Diagram, Stack } from '@motifx-community/ui';

/** A diagram created programmatically. A node added to the array is drawn on `refresh()`. */
export default class Programmatic extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const nodes = [{ id: 'first', x: 0, y: 0, text: 'First' }];
        const diagram = new Diagram({ label: 'Programmatic diagram', nodes, autoFit: true, background: 'cross' });
        const add = new Button({
            text: 'Add a node',
            variant: 'outline',
            onclick: () => {
                nodes.push({ id: `node-${nodes.length + 1}`, x: nodes.length * 200, y: (nodes.length % 2) * 100, text: `Node ${nodes.length + 1}` });
                diagram.refresh();
                diagram.fit({ animate: true });
            },
        });
        const stack = new Stack({ gap: 'md' });
        stack.controls.add(add, diagram);
        this.controls.add(stack);
    }
}
```

## Feedback

Loading issues…
