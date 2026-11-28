import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Editing from './examples/Editing';
import EditText from './examples/EditText';
import ItemEvents from './examples/ItemEvents';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function DiagramEditingPage() {
    return (
        <>
            <p class="lead">
                <Rich text="The user moves, selects and deletes nodes and connections with the pointer and the keys, and the diagram writes every change to the app’s objects." />
            </p>

            <Section anchor="editing" title="Moving, selecting and deleting">
                <p>
                    <Rich text="Drag a node to move it with the other selected nodes; its `x` and `y` are written, and its connections follow. `snapToGrid` snaps the nodes to the grid, and Escape puts them back. Click to select, and use Shift or Ctrl to add. Shift and a drag of the surface selects the nodes inside a rectangle. Delete removes the selection with the connections of its nodes, after `onDeleting`. `draggable`, `selectable`, `connectable` and `deletable` turn each of these off for the diagram or for a single node." />
                </p>
                <Example stack files={code('Editing.tsx')}>
                    <Editing />
                </Example>
            </Section>

            <Section anchor="items" title="Clicks, menus and hovering">
                <p>
                    <Rich text="A press selects a node, and `onNodeClick` tells the click, with where it was on the page (`at`); `onEdgeClick` comes before the connection is selected, and `cancel` leaves the selection as it is. A right click on a node or a connection, or the Menu key or Shift+F10 on the one under the keys, asks for the app’s menu: open a `ContextMenu` at `e.at`, and the browser’s own menu stays closed, unless `cancel`. A double click, or Alt+Enter, is `onNodeDblClick` or `onEdgeDblClick`, and `onNodePointerEnter` and `onNodePointerLeave` follow the pointer. Here the menu renames a node (`editText`) or deletes it, a double click marks a node or a connection done, and the line under the diagram names the node under the pointer." />
                </p>
                <Example stack files={code('ItemEvents.tsx')}>
                    <ItemEvents />
                </Example>
            </Section>

            <Section anchor="text" title="Editing text in place">
                <p>
                    <Rich text="With `textEditable`, a double click on a node’s text, F2 or Alt+Enter on the node under the keys opens an editor over it: Enter or leaving it writes the text as a step of the history, and Escape keeps the old one. `editText(id)` opens it in code, and in a kind of one’s own `context.textPart(part)` names the part the editor covers. `onTextEditing` comes before the editor opens, `onTextChanging` when an edit ends with a new text, and `onTextChanged` after it was written. Here `onTextChanging` trims the text and refuses an empty one, and the line under the diagram tells the last change." />
                </p>
                <Example stack files={code('EditText.tsx')}>
                    <EditText />
                </Example>
            </Section>
        </>
    );
}
