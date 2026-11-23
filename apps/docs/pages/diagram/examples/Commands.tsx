import { Component } from '@motifx/core';
import { Diagram, Stack, Toolbar, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/**
 * A toolbar of the app that names the diagram's commands. The diagram holds its commands to this editor
 * (`commandScope`): the toolbar runs this diagram's, and the keys work while focus is anywhere in the editor.
 */
export default class Commands extends Component<HTMLDivElement> {
    constructor() {
        super('div');
        this.class.add('docs-wide');
        const nodes: DiagramNode[] = [
            { id: 'idea', x: 0, y: 40, text: 'Idea' },
            { id: 'draft', x: 220, y: 0, text: 'Draft' },
            { id: 'review', x: 440, y: 70, text: 'Review' },
            { id: 'publish', x: 660, y: 30, text: 'Publish' },
        ];
        const edges: DiagramEdge[] = [
            { id: 'e1', source: 'idea', target: 'draft' },
            { id: 'e2', source: 'draft', target: 'review' },
            { id: 'e3', source: 'review', target: 'publish' },
        ];
        const toolbar = new Toolbar({
            label: 'Diagram',
            items: [
                { command: 'undo' },
                { command: 'redo' },
                { type: 'separator' },
                { command: 'cut' },
                { command: 'copy' },
                { command: 'paste' },
                { command: 'duplicate' },
                { command: 'delete' },
                { type: 'separator' },
                { command: 'alignTop' },
                { command: 'alignMiddle' },
                { command: 'alignBottom' },
                { command: 'alignLeft' },
                { command: 'alignCenter' },
                { command: 'alignRight' },
                { type: 'separator' },
                { command: 'zoomIn' },
                { command: 'zoomOut' },
                { command: 'zoomToFit' },
            ],
        });
        const diagram = new Diagram({ label: 'Publishing flow', nodes, edges, autoFit: true, edgePath: 'rounded-step', commandScope: this });
        const stack = new Stack({ gap: 'md' });
        stack.controls.add(toolbar, diagram);
        this.controls.add(stack);
    }
}
