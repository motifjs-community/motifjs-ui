import { reactive, type ComponentBase } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A node of a flow: a switch carries its cases in `data`, and has a port for each. */
interface FlowNode extends DiagramNode {
    data?: { cases: { id: string; text: string }[] };
}

/** Ports a function makes from the node, each standing beside the row of its case. */
const kinds: Record<string, DiagramNodeKind<FlowNode>> = {
    switch: {
        // Read again whenever the node is drawn: after `refresh()`, a case added has its port.
        ports: (node) => [{ id: 'in', side: 'left', direction: 'target' }, ...(node.data?.cases ?? []).map((c) => ({ id: c.id, side: 'right' as const, direction: 'source' as const }))],
        content: (context) => {
            const d = reactive(context.node.data!);
            return (
                <Stack gap="xs">
                    <strong ref={(head: ComponentBase) => context.dragHandle(head)}>{context.node.text}</strong>
                    {d.cases.map((c) => (
                        <div key={c.id} ref={(row: ComponentBase) => context.anchor(c.id, row)}>
                            {c.text}
                        </div>
                    ))}
                </Stack>
            );
        },
    },
};

export default function CustomPorts() {
    const nodes: FlowNode[] = [
        { id: 'pay', x: 0, y: 40, kind: 'switch', text: 'Payment', data: { cases: [{ id: 'card', text: 'Card' }, { id: 'transfer', text: 'Bank transfer' }] } },
        { id: 'charge', x: 320, y: 0, text: 'Charge the card' },
        { id: 'wait', x: 320, y: 110, text: 'Wait for the transfer' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'pay', sourcePort: 'card', target: 'charge' },
        { id: 'b', source: 'pay', sourcePort: 'transfer', target: 'wait' },
    ];
    const pay = reactive(nodes[0].data!);
    let diagram!: Diagram<FlowNode>;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button
                    text="Add a case"
                    variant="outline"
                    disabled={() => pay.cases.length >= 5}
                    onclick={() => {
                        const n = pay.cases.length + 1;
                        pay.cases.push({ id: `case-${n}`, text: `Case ${n}` });
                        diagram.refresh();
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<FlowNode>) => (diagram = d)} label="Payment flow" nodes={nodes} edges={edges} kinds={kinds} autoFit />
        </Stack>
    );
}
