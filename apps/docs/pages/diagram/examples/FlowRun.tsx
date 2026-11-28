import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, cardKind, type DiagramCardNode, type DiagramEdge, type DiagramNodeKind } from '@motifx-community/ui';

/** A glyph of the kit, drawn by the design language in use. */
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;

/** A run through a flow of cards: each step and the connection the run takes show their statuses, and the next steps are the nodes its connections go to. */
export default function FlowRun() {
    const s = reactive({ said: 'Run the flow to see each step take its status.', running: false, answer: 'yes' as 'yes' | 'no' });

    // Kinds made from the card: the ports are labeled rows, and a decision goes out by the port of its answer.
    const kinds: Record<string, DiagramNodeKind<DiagramCardNode>> = {
        trigger: cardKind({ ports: [{ id: 'out', side: 'right', direction: 'source', label: 'Then' }] }),
        action: cardKind({
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'out', side: 'right', direction: 'source' },
            ],
        }),
        decision: cardKind({
            ports: [
                { id: 'in', side: 'left', direction: 'target' },
                { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },
                { id: 'no', side: 'right', direction: 'source', label: 'No' },
            ],
            body: () => <em>{() => `Answers ${s.answer}`}</em>,
        }),
    };
    const nodes: DiagramCardNode[] = [
        { id: 'timer', x: 0, y: 60, kind: 'trigger', text: 'Every morning', subtitle: 'At 08:00', icon: glyph('clock') },
        { id: 'query', x: 260, y: 60, kind: 'action', text: 'Read late orders', subtitle: 'Shop database', icon: glyph('table') },
        { id: 'any', x: 520, y: 40, kind: 'decision', text: 'Any rows?', icon: glyph('split') },
        { id: 'mail', x: 800, y: 0, kind: 'action', text: 'Send a reminder', subtitle: 'sales account', icon: glyph('send') },
        { id: 'log', x: 800, y: 150, kind: 'action', text: 'Write to the log', icon: glyph('file') },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'timer', sourcePort: 'out', target: 'query', targetPort: 'in' },
        { id: 'b', source: 'query', sourcePort: 'out', target: 'any', targetPort: 'in' },
        { id: 'c', source: 'any', sourcePort: 'yes', target: 'mail', targetPort: 'in' },
        { id: 'd', source: 'any', sourcePort: 'no', target: 'log', targetPort: 'in' },
    ];
    let diagram!: Diagram<DiagramCardNode>;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

    const run = async () => {
        s.running = true;
        for (const node of nodes) diagram.setNodeStatus(node.id, 'waiting');
        for (const edge of edges) diagram.setEdgeStatus(edge.id, 'waiting');
        let at: DiagramCardNode | undefined = nodes[0];
        while (at) {
            diagram.setNodeStatus(at.id, 'running');
            s.said = `${at.text} is running.`;
            await wait(700);
            diagram.setNodeStatus(at.id, 'done', at.id === 'query' ? '3 rows' : undefined);
            // A decision goes out by the port of its answer, and the ways it does not take are skipped.
            const decision = at.kind === 'decision';
            const port = decision ? s.answer : undefined;
            const next = diagram.nodesOf(at.id, { direction: 'out', port });
            if (decision) {
                for (const other of diagram.nodesOf(at.id, { direction: 'out' })) if (!next.includes(other)) diagram.setNodeStatus(other.id, 'skipped');
                for (const edge of diagram.edgesOf(at.id, { direction: 'out' })) if (edge.sourcePort !== port) diagram.setEdgeStatus(edge.id, 'skipped');
            }
            // The connection the run takes moves while it carries the step's result, then it is done too.
            const taken = next.length ? diagram.edgesOf(at.id, { direction: 'out', port }).find((edge) => edge.target === next[0].id) : undefined;
            if (taken) {
                const carried = at.id === 'query' ? '3 rows' : undefined;
                diagram.setEdgeStatus(taken.id, 'running', carried);
                await wait(400);
                diagram.setEdgeStatus(taken.id, 'done', carried);
            }
            at = next[0];
        }
        s.said = 'The run reached the end.';
        s.running = false;
    };

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />
                <Button text={() => `Answer ${s.answer === 'yes' ? 'no' : 'yes'}`} variant="outline" disabled={() => s.running} onclick={() => (s.answer = s.answer === 'yes' ? 'no' : 'yes')} />
                <Button
                    text="Clear the statuses"
                    variant="outline"
                    disabled={() => s.running}
                    onclick={() => {
                        for (const node of nodes) diagram.setNodeStatus(node.id, null);
                        for (const edge of edges) diagram.setEdgeStatus(edge.id, null);
                        s.said = 'Run the flow to see each step take its status.';
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<DiagramCardNode>) => (diagram = d)} label="Late orders" nodes={nodes} edges={edges} kinds={kinds} edgePath="curve" autoFit />
            <output>{() => s.said}</output>
        </Stack>
    );
}
