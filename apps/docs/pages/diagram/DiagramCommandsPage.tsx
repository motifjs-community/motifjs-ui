import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Commands from './examples/Commands';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const COMMANDS = [
    ['undo, redo', 'Ctrl+Z; Ctrl+Shift+Z, Ctrl+Y', 'Undo and redo.'],
    ['cut, copy, paste', 'The browser’s own keys', 'The clipboard. The keys work through the browser’s clipboard, so a copy can be pasted in another tab.'],
    ['duplicate', 'Ctrl+D', 'Copies the selected nodes next to them.'],
    ['delete', 'Delete, Backspace', 'Deletes the selection.'],
    ['selectAll', 'Ctrl+A', 'Selects everything.'],
    ['rename', 'F2', 'Edits the text of the node under the keys, or of the only selected node, in place (`textEditable`).'],
    ['alignLeft, alignCenter, alignRight, alignTop, alignMiddle, alignBottom', '', 'Line the selected nodes up.'],
    ['zoomIn, zoomOut, zoomToFit', 'Plus, Minus', 'Zoom in, zoom out, fit the nodes into view.'],
    ['layout', '', 'Places the nodes as `layoutOptions` says, gliding.'],
];

export default function DiagramCommandsPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Undo and redo, the clipboard and alignment, as commands that the app’s toolbars and menus name and the user runs with keys of their choice." />
            </p>

            <Section anchor="commands" title="History, clipboard and commands">
                <p>
                    <Rich text="Every step the user takes is kept to undo and redo: a move, a connection made or moved, a deletion, a paste and an alignment. The diagram adds its commands to the app’s command registry, so toolbars and menus name them by key and take their text, state and action from them, and the user can change their keys. A dragged node lines up with the edges and middles of the other nodes, and guides show where. `onHistoryChanged` occurs after every change the user makes, undone and redone ones too: the event to save the diagram on." />
                </p>
                <Example stack files={code('Commands.tsx')}>
                    <Commands />
                </Example>
                <ApiTable head={['Command', 'Keys', 'Description']} rows={COMMANDS} />
            </Section>
        </>
    );
}
