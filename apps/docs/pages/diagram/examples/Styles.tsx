import { Component } from '@motifx/core';
import { Button, Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** Classes and styles of the app's own on nodes and connections; changed in place, they are written on `refresh()`. */
export default class Styles extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const nodes: DiagramNode[] = [
            { id: 'ok', x: 0, y: 0, text: 'Healthy', style: { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' } },
            { id: 'warn', x: 260, y: 0, text: 'Degraded', style: { background: 'var(--mx-color-caution-subtle)', 'border-color': 'var(--mx-color-caution-solid)' } },
            { id: 'down', x: 520, y: 0, text: 'Down', style: { background: 'var(--mx-color-danger-subtle)', 'border-color': 'var(--mx-color-danger-solid)' } },
        ];
        const edges: DiagramEdge[] = [
            { id: 'a', source: 'ok', target: 'warn', color: 'var(--mx-color-caution-solid)', width: 3 },
            { id: 'b', source: 'warn', target: 'down', color: 'var(--mx-color-danger-solid)', width: 3, dashed: true },
        ];
        const diagram = new Diagram({ label: 'Service health', nodes, edges, autoFit: true });
        const change = new Button({
            text: 'Mark “Down” as recovered',
            variant: 'outline',
            onclick: () => {
                nodes[2].text = 'Recovered';
                nodes[2].style = { background: 'var(--mx-color-success-subtle)', 'border-color': 'var(--mx-color-success-solid)' };
                edges[1].color = 'var(--mx-color-success-solid)';
                edges[1].dashed = false;
                diagram.refresh();
            },
        });
        const stack = new Stack({ gap: 'md' });
        stack.controls.add(change, diagram);
        this.controls.add(stack);
    }
}
