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
