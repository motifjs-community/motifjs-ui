import { Component, reactive } from '@motifx/core';
import { Avatar, Badge, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A worker of a queue: `text` is its name, `data` how many jobs it ran. */
interface Worker extends DiagramNode {
    data: { jobs: number };
}

/** The content of a kind made in code, without JSX: controls of the kit, their properties bound to the node's data with functions. */
const kinds: Record<string, DiagramNodeKind<Worker>> = {
    worker: {
        content: (context) => {
            const d = reactive(context.node.data);
            const row = new Stack({ orientation: 'horizontal', gap: 'sm', align: 'center' });
            row.controls.add(
                new Avatar({ name: context.node.text ?? '', tone: 'auto', size: 'sm' }),
                new Badge({ count: () => d.jobs, showZero: true, variant: 'subtle' }),
                new Button({ text: 'Run a job', size: 'sm', variant: 'outline', onclick: () => d.jobs++ }),
            );
            // Added to the content area, nothing is returned; returning `row` does the same.
            context.host.controls.add(row);
        },
    },
};

export default class CustomInCode extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const worker = (id: string, x: number, y: number, text: string): Worker => ({ id, x, y, kind: 'worker', text, data: { jobs: 0 } });
        const nodes: Worker[] = [worker('north', 0, 0, 'North worker'), worker('south', 0, 110, 'South worker')];
        const edges: DiagramEdge[] = [{ id: 'a', source: 'north', target: 'south', dashed: true }];
        this.controls.add(new Diagram<Worker>({ label: 'Queue workers', nodes, edges, kinds, autoFit: true }));
    }
}
