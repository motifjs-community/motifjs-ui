# Diagram: History and commands

> Diagram · @motifx-community/ui 0.1.0-beta.26

Undo and redo, the clipboard and alignment, as commands that the app’s toolbars and menus name and the user runs with keys of their choice.

## History, clipboard and commands

Every step the user takes is kept to undo and redo: a move, a connection made or moved, a deletion, a paste and an alignment. The diagram adds its commands to the app’s command registry, so toolbars and menus name them by key and take their text, state and action from them, and the user can change their keys. A dragged node lines up with the edges and middles of the other nodes, and guides show where. `onHistoryChanged` occurs after every change the user makes, undone and redone ones too: the event to save the diagram on.

```tsx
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
```

| Command | Keys | Description |
| --- | --- | --- |
| `undo, redo` | Ctrl+Z; Ctrl+Shift+Z, Ctrl+Y | Undo and redo. |
| `cut, copy, paste` | The browser’s own keys | The clipboard. The keys work through the browser’s clipboard, so a copy can be pasted in another tab. |
| `duplicate` | Ctrl+D | Copies the selected nodes next to them. |
| `delete` | Delete, Backspace | Deletes the selection. |
| `selectAll` | Ctrl+A | Selects everything. |
| `rename` | F2 | Edits the text of the node under the keys, or of the only selected node, in place (`textEditable`). |
| `alignLeft, alignCenter, alignRight, alignTop, alignMiddle, alignBottom` |  | Line the selected nodes up. |
| `zoomIn, zoomOut, zoomToFit` | Plus, Minus | Zoom in, zoom out, fit the nodes into view. |
| `layout` |  | Places the nodes as `layoutOptions` says, gliding. |

## Feedback

Loading issues…
