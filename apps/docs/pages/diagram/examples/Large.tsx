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
