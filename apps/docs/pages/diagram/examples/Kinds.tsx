import { reactive } from '@motifx/core';
import { Badge, Button, Diagram, Stack, Switch, TextBox, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A step of the app's own: its fields are reactive, so the controls inside the node and the rest of the page share them. */
interface Step extends DiagramNode {
    data: { name: string; enabled: boolean; runs: number };
}

/** Kinds of node of the app's own: kit controls inside the nodes, ports of the kind, and a title bar that drags the node. */
export default function Kinds() {
    const s = reactive({ said: 'Rename a step, turn it off, or run it. Drag a step by its title.' });
    const step = (id: string, x: number, y: number, name: string, kind = 'step'): Step => ({ id, x, y, kind, width: 240, data: reactive({ name, enabled: true, runs: 0 }) });
    const nodes: Step[] = [step('fetch', 0, 0, 'Fetch orders'), step('check', 320, 0, 'Check stock'), step('route', 640, 40, 'In stock?', 'branch')];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'fetch', sourcePort: 'out', target: 'check', targetPort: 'in' },
        { id: 'b', source: 'check', sourcePort: 'out', target: 'route', targetPort: 'in' },
    ];

    const kinds: Record<string, DiagramNodeKind<Step>> = {
        step: {
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'out', side: 'right', direction: 'source' },
            ],
            // Made once per node, with JSX: the controls are the kit's own, bound to the step's fields.
            content: (context) => {
                const d = context.node.data;
                return (
                    <Stack gap="sm">
                        <Stack orientation="horizontal" justify="space-between" align="center" ref={(head: Stack) => context.dragHandle(head)}>
                            <strong>{() => d.name}</strong>
                            <Badge count={() => d.runs} variant="subtle" />
                        </Stack>
                        <TextBox label="Name" labelMode="hidden" x-model={() => d.name} />
                        <Stack orientation="horizontal" justify="space-between" align="center">
                            <Switch label="On" x-model={() => d.enabled} />
                            <Button
                                text="Run"
                                size="sm"
                                disabled={() => !d.enabled}
                                onclick={() => {
                                    d.runs++;
                                    s.said = `${d.name} ran ${d.runs === 1 ? 'once' : `${d.runs} times`}.`;
                                }}
                            />
                        </Stack>
                    </Stack>
                );
            },
        },
        branch: {
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'yes', side: 'right', offset: 0.3, direction: 'source' },
                { id: 'no', side: 'right', offset: 0.75, direction: 'source' },
            ],
            content: (context) => (
                <Stack gap="sm">
                    <strong>{() => context.node.data.name}</strong>
                    <Stack orientation="horizontal" justify="end" gap="lg">
                        <small>Yes</small>
                    </Stack>
                    <Stack orientation="horizontal" justify="end" gap="lg">
                        <small>No</small>
                    </Stack>
                </Stack>
            ),
        },
    };

    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                label="Order steps"
                nodes={nodes}
                edges={edges}
                kinds={kinds}
                autoFit
                // A copy gets reactive fields of its own, so its controls work like those of the step it copies.
                onPasting={(e) => {
                    for (const node of e.nodes as Step[]) node.data = reactive({ ...node.data, runs: 0 });
                }}
            />
            <output>{() => s.said}</output>
        </Stack>
    );
}
