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
