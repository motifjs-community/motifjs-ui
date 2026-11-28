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
