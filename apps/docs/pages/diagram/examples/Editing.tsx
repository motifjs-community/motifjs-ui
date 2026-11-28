import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, Switch, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'start', x: 0, y: 100, text: 'Start' },
    { id: 'review', x: 220, y: 20, text: 'Review the request' },
    { id: 'approve', x: 220, y: 180, text: 'Approve' },
    { id: 'archive', x: 480, y: 100, text: 'Archive (fixed in place)', draggable: false },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'start', target: 'review' },
    { id: 'e2', source: 'review', target: 'approve' },
    { id: 'e3', source: 'approve', target: 'archive' },
];

/**
 * Drag a node to move it, with the other selected nodes. Click to select, Shift or Ctrl to add, Shift and a drag of the
 * surface to select inside a rectangle, Delete to delete. Ctrl and the arrows move the selection.
 */
export default function Editing() {
    const s = reactive({ snap: true, told: 'Nothing selected.' });
    let diagram: Diagram | null = null;
    return (
        <Stack gap="md" style="inline-size: 100%">
            <Stack orientation="horizontal" wrap align="center">
                <Switch text="Snap to the grid" x-model={() => s.snap} />
                <Button text="Select all" variant="outline" onclick={() => diagram?.selectAll()} />
                <Button text="Delete the selection" variant="outline" onclick={() => diagram?.deleteSelection()} />
            </Stack>
            <Diagram
                class="diagram-editing"
                ref={(d: Diagram) => (diagram = d)}
                label="Approval flow"
                autoFit
                nodes={nodes()}
                edges={edges()}
                edgePath="rounded-step"
                snapToGrid={() => s.snap}
                onSelectionChanged={(e) => (s.told = e.nodes.length || e.edges.length ? `Selected: ${[...e.nodes.map((n) => n.text), ...e.edges.map((edge) => edge.id)].join(', ')}.` : 'Nothing selected.')}
                onNodesMoved={(e) => (s.told = `Moved ${e.moves.map((m) => `${m.node.text} to ${m.to.x}, ${m.to.y}`).join('; ')}.`)}
            />
            <output class="diagram-editing-told">{() => s.told}</output>
        </Stack>
    );
}
