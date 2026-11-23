import { Component } from '@motifx/core';
import { Button, Diagram, Stack } from '@motifx-community/ui';

/** A diagram created programmatically. A node added to the array is drawn on `refresh()`. */
export default class Programmatic extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const nodes = [{ id: 'first', x: 0, y: 0, text: 'First' }];
        const diagram = new Diagram({ label: 'Programmatic diagram', nodes, autoFit: true, background: 'cross' });
        const add = new Button({
            text: 'Add a node',
            variant: 'outline',
            onclick: () => {
                nodes.push({ id: `node-${nodes.length + 1}`, x: nodes.length * 200, y: (nodes.length % 2) * 100, text: `Node ${nodes.length + 1}` });
                diagram.refresh();
                diagram.fit({ animate: true });
            },
        });
        const stack = new Stack({ gap: 'md' });
        stack.controls.add(add, diagram);
        this.controls.add(stack);
    }
}
