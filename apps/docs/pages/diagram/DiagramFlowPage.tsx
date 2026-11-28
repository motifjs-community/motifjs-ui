import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import FlowRun from './examples/FlowRun';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const CARD = [
    ['body(context)', 'Makes the body under the header, once per node, as a kind’s `content` does; `context.host` is the body.'],
    ['update(context)', 'Writes what changed in the body when the node is drawn again.'],
    ['icon(node), subtitle(node)', 'Where the icon and the line under the title come from. Default: the node’s `icon` and `subtitle`.'],
    ['ports, cssClass, resizable, minWidth, minHeight', 'As a kind’s own: the ports of a node that names none, more classes, and resizing.'],
];

const STATUSES = [
    ['running', 'The step runs now.'],
    ['done', 'It finished.'],
    ['error', 'It failed; `statusText` says why.'],
    ['waiting', 'It waits for something: its turn, an answer, a time.'],
    ['skipped', 'The run did not take it.'],
];

const MEMBERS = [
    ['setNodeStatus(id, status, text?)', '`boolean`', 'Shows what a node is doing; `null` takes the status away. A screen reader hears it with the node’s name. Not a step of the history. Returns whether it changed.'],
    ['setEdgeStatus(id, status, text?)', '`boolean`', 'Shows what a connection is doing; `null` takes the status away. A screen reader hears it with the connection’s two nodes. Not a step of the history. Returns whether it changed.'],
    ['edgesOf(id, options?)', '`DiagramEdge[]`', 'The connections of a node: `direction` `\'in\'`, `\'out\'` or `\'both\'`, and `port`, a port of the node. Followed in a getter.'],
    ['nodesOf(id, options?)', '`DiagramNode[]`', 'The nodes at the other ends of those connections, each once. Followed in a getter.'],
    ['cardKind(options?)', '`DiagramNodeKind`', 'A kind of node made from the card: a header with an icon, a title and a line under it, a body of its own, and a row for each labeled port.'],
];

export default function DiagramFlowPage() {
    return (
        <>
            <p class="lead">
                <Rich text="The pieces of a flow designer: the card, a kind of node to start one’s own from, ports with labels, the status a run shows on each node, and the connections of a node and the nodes at their other ends, for an app that walks the flow." />
            </p>

            <Section anchor="run" title="A run through a flow">
                <p>
                    <Rich text="The steps are cards. Run walks the flow: each step is `running`, then `done`, and the next steps are the nodes its connections go to (`nodesOf`); a decision goes out by the port of its answer, and the way it does not take is `skipped`." />
                </p>
                <p>
                    <Rich text="The connection the run takes shows a status of its own: `setEdgeStatus`, the twin of `setNodeStatus`, paints its line and its marks in the status’s color, unless the connection has a `color` of its own, moves the line while it is `running`, dashes it while `waiting` and fades it when `skipped`. `statusText` stands in the line’s tip, such as how many rows went along, and a screen reader hears the status with the connection’s two nodes." />
                </p>
                <Example stack files={code('FlowRun.tsx')}>
                    <FlowRun />
                </Example>
            </Section>

            <Section anchor="card" title="The card">
                <p>
                    <Rich text="A node of the built-in `card` kind has a header with its `icon`, its `text` as the title and its `subtitle` under it. `cardKind(options)` makes a kind of one’s own from it: a body under the header, and the ports of the kind. A port on the left or the right with a `label` gets a row, the port beside it: the ways in on the left, the ways out on the right." />
                </p>
                <ApiTable head={['Option', 'Description']} rows={CARD} />
                <Code
                    code={`
const kinds = {
    decision: cardKind({
        ports: [
            { id: 'in', side: 'left', direction: 'target' },
            { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },
            { id: 'no', side: 'right', direction: 'source', label: 'No' },
        ],
        body: (context) => <code>{context.node.condition}</code>,
    }),
};
`}
                />
                <p>
                    <Rich text="On any other kind, a port’s `label` is its tip." />
                </p>
            </Section>

            <Section anchor="status" title="Status">
                <p>
                    <Rich text="A node’s `status` shows as a mark on its corner and a ring around it, in the colors of the design language; `statusText` says more, in the mark’s tip. `setNodeStatus` changes both, draws only that node and says it to a screen reader with the node’s name; a node read again with `refresh()` shows the status it carries." />
                </p>
                <ApiTable head={['Status', 'Meaning']} rows={STATUSES} />
            </Section>

            <Section anchor="links" title="The connections of a node">
                <p>
                    <Rich text="`edgesOf` gives the connections of a node and `nodesOf` the nodes at their other ends, by `direction` and by `port`. Read in a getter, they follow the connections as they are drawn, moved and taken away, so a panel that shows what feeds a step stays true." />
                </p>
                <Code
                    code={`
// The steps before this one, in a getter: they follow the connections.
const before = () => diagram.nodesOf(step.id, { direction: 'in' }).map((node) => node.text).join(', ');
// The way out of a decision for its answer.
const next = diagram.nodesOf('check', { direction: 'out', port: 'yes' });
`}
                />
            </Section>

            <Section anchor="api" title="API reference">
                <ApiTable head={['Member', 'Returns', 'Description']} rows={MEMBERS} />
            </Section>
        </>
    );
}
