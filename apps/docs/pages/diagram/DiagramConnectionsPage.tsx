import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Connections from './examples/Connections';
import Connecting from './examples/Connecting';
import Routes from './examples/Routes';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const RULES = [
    ['Direction', 'A connection runs from an output to an input: an input never connects to an input, and an output never to an output. A port with `direction: \'source\'` is an output, `\'target\'` an input, and `\'both\'` either. On a node without its own ports, the top and left sides are inputs and the right and bottom sides outputs. A drag from an input draws the connection backwards, and a drag from a port that is both takes the direction of the port it ends at.'],
    ['Type', 'A port with a `type` connects only to a port of the same type.'],
    ['Limit', 'A port with `maxConnections` takes no more connections than that.'],
    ['Duplicates', 'Two nodes are not connected twice through the same ports, and a port is not connected to itself.'],
    ['App rule', '`canConnect` is asked last, for every connection the user draws, every end the user moves, and every `connect()` call.'],
];

export default function DiagramConnectionsPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Connections run from an output of a node to an input of another. The user draws them from the ports and moves their ends, and the diagram holds every connection to its rules." />
            </p>

            <Section anchor="connections" title="Lines and markers">
                <p>
                    <Rich text="`edgePath` sets the shape of every line, and a connection can set its own `path`. `sourceMarker` and `targetMarker` set the marks at its ends, `label` the text in its middle, and `dashed` and `animated` the look of the line. A line between two nodes without ports leaves each node by the side that faces the other, and follows the nodes when they move or change size." />
                </p>
                <Example stack files={code('Connections.tsx')}>
                    <Connections />
                </Example>
            </Section>

            <Section anchor="connecting" title="Drawing connections">
                <p>
                    <Rich text="The ports show over a node; outputs are filled and inputs are hollow. Drag from a port to connect it: every port the connection can end at is shown, and dropping on a node takes its nearest one. Select a connection and drag the handle at one of its ends to move that end; the other end stays in place. The diagram refuses a connection that breaks its rules or `canConnect`, and marks the port red while the pointer is over it. A new connection is added to `edges` after `onConnecting`, which can change or cancel it." />
                </p>
                <Example stack files={code('Connecting.tsx')}>
                    <Connecting />
                </Example>
                <ApiTable head={['Rule', 'Description']} rows={RULES} />
            </Section>

            <Section anchor="routes" title="Points and routes">
                <p>
                    <Rich text="`orthogonal` and `rounded-orthogonal` lines turn at right angles around the nodes in their way, with as few turns as they can, and find their way again when a node moves into it or out of it. `step` and `rounded-step` take the shortest right-angled way and do not look at the other nodes." />
                </p>
                <p>
                    <Rich text="A line passes through the `points` of its own. On a selected line, drag the handle in the middle of a run to add a point, drag a point to move it, and double-click it to take it away. On a right-angled line, drag the handle of a run to move it sideways: the line keeps the turns it has then as points of its own, and a double click gives it back to its own way. Each change is a step of the history, after `onEdgeReshaping`, which can cancel it, and before `onEdgeReshaped`. The points move with the line when both of its nodes move." />
                </p>
                <Example stack files={code('Routes.tsx')}>
                    <Routes />
                </Example>
            </Section>
        </>
    );
}
