import { reactive } from '@motifx/core';
import { ButtonGroup, Diagram, Stack, type DiagramEdge, type DiagramEdgePath, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'a', x: 0, y: 0, text: 'Arrow' },
    { id: 'b', x: 260, y: 90, text: 'Open arrow' },
    { id: 'c', x: 0, y: 200, text: 'Circle' },
    { id: 'd', x: 260, y: 290, text: 'Dashed' },
    { id: 'e', x: 520, y: 0, text: 'Animated' },
    { id: 'f', x: 520, y: 290, text: 'No marks' },
];

const edges = (): DiagramEdge[] => [
    { id: 'ab', source: 'a', target: 'b', label: 'arrow' },
    { id: 'cb', source: 'c', target: 'b', targetMarker: 'arrow-open', label: 'arrow-open' },
    { id: 'cd', source: 'c', target: 'd', sourceMarker: 'circle', targetMarker: 'circle', label: 'circle' },
    { id: 'bd', source: 'b', target: 'd', dashed: true },
    { id: 'be', source: 'b', target: 'e', animated: true },
    { id: 'df', source: 'd', target: 'f', targetMarker: 'none' },
];

/** The shapes of a line, the marks at its ends, labels, dashed and moving lines. */
export default function Connections() {
    const s = reactive({ path: 'curve' as unknown });
    return (
        <Stack gap="md" style="inline-size: 100%">
            <ButtonGroup label="Shape" items={['straight', 'curve', 'step', 'rounded-step']} x-model={() => s.path} />
            <Diagram class="diagram-connections" label="Shapes and marks" autoFit nodes={nodes()} edges={edges()} edgePath={() => s.path as DiagramEdgePath} background="lines" />
        </Stack>
    );
}
