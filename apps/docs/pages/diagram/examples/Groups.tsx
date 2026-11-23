import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** Lanes, a group inside a lane, and a note: nodes go into a group and out of it with a drag, and a group collapses. */
export default function Groups() {
    const s = reactive({ said: 'Drag “Ship” into Payment, or a node out of its group. Select a lane, the group or the note to resize it.' });
    const nodes: DiagramNode[] = [
        { id: 'customer', x: 0, y: 0, width: 780, height: 140, kind: 'lane', text: 'Customer' },
        { id: 'shop', x: 0, y: 160, width: 780, height: 260, kind: 'lane', text: 'Shop' },
        { id: 'order', x: 80, y: 50, text: 'Place order', parent: 'customer' },
        { id: 'receive', x: 640, y: 50, text: 'Receive parcel', parent: 'customer' },
        { id: 'payment', x: 80, y: 200, width: 400, height: 190, kind: 'group', text: 'Payment', parent: 'shop' },
        { id: 'charge', x: 110, y: 280, text: 'Charge card', parent: 'payment' },
        { id: 'invoice', x: 300, y: 280, text: 'Send invoice', parent: 'payment' },
        { id: 'ship', x: 520, y: 280, text: 'Ship', parent: 'shop' },
        { id: 'tip', x: 820, y: 0, width: 200, height: 110, kind: 'note', text: 'A lane collapses to its title, a group to its header. Their connections end at them meanwhile.' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'order', target: 'charge' },
        { id: 'b', source: 'charge', target: 'invoice' },
        { id: 'c', source: 'invoice', target: 'ship' },
        { id: 'd', source: 'ship', target: 'receive' },
    ];
    const nameOf = (id: string | undefined) => nodes.find((n) => n.id === id)?.text ?? id;
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="Collapse or open Payment" variant="outline" onclick={() => diagram.setCollapsed('payment', !nodes[4].collapsed)} />
                <Button text="Undo" variant="outline" onclick={() => diagram.undo()} />
            </Stack>
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Order process"
                nodes={nodes}
                edges={edges}
                autoFit
                onNodesMoved={(e) => {
                    const m = e.moves.find((move) => move.fromParent !== move.toParent);
                    if (m) s.said = m.toParent ? `${m.node.text} is in ${nameOf(m.toParent)} now.` : `${m.node.text} left ${nameOf(m.fromParent)}.`;
                }}
                onNodeToggled={(e) => (s.said = `${e.node.text} ${e.collapsed ? 'collapsed' : 'opened'}${e.byUser ? '' : ' from code'}.`)}
                onNodeResized={(e) => (s.said = `${e.node.kind === 'note' ? 'The note' : e.node.text}: ${Math.round(e.to.width)} × ${Math.round(e.to.height)}.`)}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
