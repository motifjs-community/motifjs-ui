import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The diagram saved as JSON and loaded back. */
export default function SaveLoad() {
    const s = reactive({ saved: '' });
    const nodes: DiagramNode[] = [
        { id: 'new', x: 0, y: 60, text: 'New ticket' },
        { id: 'triage', x: 200, y: 60, text: 'Triage' },
        { id: 'work', x: 400, y: 0, text: 'In progress' },
        { id: 'wait', x: 400, y: 130, text: 'Waiting for reply' },
        { id: 'done', x: 620, y: 60, text: 'Resolved' },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'new', target: 'triage' },
        { id: 'b', source: 'triage', target: 'work', label: 'Clear' },
        { id: 'c', source: 'triage', target: 'wait', label: 'Needs more', dashed: true },
        { id: 'd', source: 'wait', target: 'work' },
        { id: 'e', source: 'work', target: 'done' },
    ];
    let diagram!: Diagram;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button text="Save" variant="outline" onclick={() => (s.saved = JSON.stringify(diagram.save(), null, 2))} />
                <Button text="Load what was saved" variant="outline" disabled={() => !s.saved} onclick={() => diagram.load(s.saved)} />
            </Stack>
            <Diagram ref={(d: Diagram) => (diagram = d)} label="Ticket flow" nodes={nodes} edges={edges} autoFit />
            <p x-wait={() => !s.saved}>Move or delete some nodes, then load what was saved.</p>
            <pre x-wait={() => !s.saved} style={{ maxHeight: '220px', overflow: 'auto' }}>
                {() => s.saved}
            </pre>
        </Stack>
    );
}
