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
