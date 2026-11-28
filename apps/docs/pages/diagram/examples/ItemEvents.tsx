import { reactive } from '@motifx/core';
import { ContextMenu, Diagram, Stack, type DiagramEdge, type DiagramNode, type MenuItem } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'draft', x: 0, y: 80, text: 'Draft' },
    { id: 'review', x: 240, y: 0, text: 'Review' },
    { id: 'check', x: 240, y: 160, text: 'Check the sources' },
    { id: 'publish', x: 480, y: 80, text: 'Publish' },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'draft', target: 'review' },
    { id: 'e2', source: 'draft', target: 'check' },
    { id: 'e3', source: 'review', target: 'publish' },
    { id: 'e4', source: 'check', target: 'publish' },
];

/**
 * A right click on a node, or the Menu key on the node under the keys, opens the app's menu at `e.at`: Rename opens the
 * text editor (`editText`), Delete takes the node away. A double click marks a node or a connection done, and the line
 * under the diagram names the node under the pointer.
 */
export default function ItemEvents() {
    const s = reactive({ over: '', did: 'Right-click a node for its menu.' });
    let diagram!: Diagram;
    let menu!: ContextMenu;
    let target: DiagramNode | null = null;

    const items: MenuItem[] = [
        { text: '&Rename', click: () => target && diagram.editText(target.id) },
        {
            text: '&Delete',
            beginGroup: true,
            click: () => {
                if (!target) return;
                diagram.select({ nodes: [target.id] });
                if (diagram.deleteSelection()) s.did = `Deleted ${target.text}.`;
            },
        },
    ];

    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Publishing steps"
                autoFit
                nodes={nodes()}
                edges={edges()}
                edgePath="rounded-step"
                onNodeContextMenu={(e) => {
                    target = e.node;
                    menu.open(e.at, diagram);
                }}
                onNodeDblClick={(e) => {
                    const done = e.node.status !== 'done';
                    diagram.setNodeStatus(e.node.id, done ? 'done' : null);
                    s.did = done ? `Marked ${e.node.text} done.` : `Cleared the mark of ${e.node.text}.`;
                }}
                onEdgeDblClick={(e) => {
                    const done = e.edge.status !== 'done';
                    diagram.setEdgeStatus(e.edge.id, done ? 'done' : null);
                    s.did = done ? `Marked the connection ${e.edge.id} done.` : `Cleared the mark of ${e.edge.id}.`;
                }}
                onNodePointerEnter={(e) => (s.over = e.node.text ?? e.node.id)}
                onNodePointerLeave={() => (s.over = '')}
            />
            <ContextMenu ref={(m: ContextMenu) => (menu = m)} target={null} label="Node" items={items} />
            <output>{() => (s.over ? `Over ${s.over}. ` : '') + s.did}</output>
        </Stack>
    );
}
