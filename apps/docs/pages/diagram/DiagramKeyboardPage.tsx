import { ApiTable, Rich, Section } from '../../shared/doc';

const KEYS = [
    ['Enter', 'Puts the keys on the node nearest the middle of the view. On a node, starts a connection from it: the arrow keys choose the other node and bring it into view, Enter connects on the first ports that allow it, Escape cancels. On a connection chosen with `]` or `[`, takes its end at the other node: the arrow keys choose a node, Enter moves the end there, Escape cancels.'],
    ['Period, Comma', 'Go through the points of the selected connection along its line, or the runs of a right-angled one. The point under the keys is ringed, and a screen reader hears its place among them.'],
    ['], [', 'Go through the connections of the node under the keys, clockwise from the top. Each is selected, and a screen reader hears its label, its two nodes and its place among them; Delete deletes it.'],
    ['Arrow keys', 'Move from node to node once a node is selected, to the nearest node within 45 degrees of the direction of the key, and pan the view otherwise. With Shift, the view pans four times further.'],
    ['Ctrl + arrow keys', 'Move the selected nodes by one step of the grid, or the point under the keys; a run of a right-angled connection moves sideways. With Shift, by one unit.'],
    ['Alt + arrow keys', 'Resize the node under the keys, if it can be resized, by one step of the grid. With Shift, by one unit.'],
    ['Alt + Enter', 'A double click on the node or the connection under the keys: the app hears `onNodeDblClick` or `onEdgeDblClick`, and with `textEditable` the node’s text is edited.'],
    ['Menu key, Shift + F10', 'The context menu of the node or the connection under the keys: the app opens its menu at the middle of it (`onNodeContextMenu`, `onEdgeContextMenu`).'],
    ['F2', 'Edits the text of the node under the keys, else the only one selected, in place (`textEditable`): an editor opens over the text.'],
    ['Enter, Escape (in the text editor)', 'Enter writes the text as a step of the history, as leaving the editor does; Escape keeps the old one.'],
    ['Ctrl + Z, Ctrl + Shift + Z, Ctrl + Y', 'Undo and redo.'],
    ['Ctrl + C, Ctrl + X, Ctrl + V, Ctrl + D', 'Copy, cut, paste and duplicate.'],
    ['Ctrl + A', 'Selects every node and connection.'],
    ['Insert', 'Adds a point to the selected connection halfway to the next one, after the point under the keys, and puts the keys on it. A right-angled connection takes no points of its own.'],
    ['Delete, Backspace', 'Deletes the selection. On a point under the keys, removes the point; on a run of a right-angled connection, gives the line back to its own way.'],
    ['Escape', 'Clears the selection, or cancels a drag and puts the nodes back. On a point under the keys, goes back to its connection.'],
    ['Plus, Minus', 'Zoom in and out around the middle of the view.'],
    ['Space + drag', 'Pans the view from anywhere, also over a node.'],
];

const POINTER = [
    ['Drag the surface', 'Pans the view.'],
    ['Middle button + drag', 'Pans the view from anywhere.'],
    ['Wheel', 'Pans the view up and down; with Shift, across. A touchpad pans in both directions.'],
    ['Ctrl + wheel, pinch', 'Zooms around the pointer.'],
    ['One finger, two fingers', 'One finger pans. Two fingers zoom and pan together.'],
    ['Drag a node', 'Moves it, with the other selected nodes. Near an edge of the surface the view pans.'],
    ['Click', 'Selects a node or a connection. With Shift or Ctrl, adds it to the selection or removes it. A click on the empty surface clears the selection.'],
    ['Shift + drag the surface', 'Selects the nodes inside the rectangle, in addition to the selection.'],
    ['Drag from a port', 'Draws a connection. Every port it can end at is shown. It snaps to the nearest port within reach, or to the nearest port of the node under the pointer. Escape cancels it.'],
    ['Click or drag on a map', 'Takes the view there, or moves it with the pointer. The wheel over the map zooms around the point under the pointer.'],
    ['Drag the handle of a selected connection', 'Moves that end to another node or port. The other end stays where it is until the drop. A connection can also be taken near its end, outside the port.'],
];

const A11Y = [
    ['Surface', 'The diagram is a focusable group with the role description “diagram”, the name from `label`, and a description of its keys.'],
    ['Nodes', 'Each node is a group with the role description “node” and the name of its text. The node the keys are on is the active descendant of the diagram, so a screen reader follows it, and the diagram says its name and its number of connections.'],
    ['Announcements', 'A live region says what the user did: a connection made or moved, a line changed, a point added or removed, nodes moved, deleted or pasted, a step undone or redone.'],
    ['Without a pointer', 'With the keys the user selects nodes and connections, moves nodes, connects them, moves the ends and the points of connections, deletes, and uses the clipboard and the history.'],
    ['Controls in nodes', 'The keys typed in a text field inside a node belong to the field: undo, select all, the clipboard and deleting work on its text, and the commands of the diagram wait until focus leaves it.'],
    ['Large diagrams', 'In the sketch of a far view, Enter and the arrow keys take the view to a node at its actual size, so the node under the keys is always on the page.'],
    ['Map', 'A map is a focusable group with the role description “map”: the arrow keys pan the diagram and plus and minus zoom it, so the keys do on it all that the pointer does.'],
    ['Right to left', 'A diagram is a drawing, so its coordinates do not change direction. The text inside nodes follows the direction of the page.'],
    ['Touch', 'The surface takes every touch while it can be panned or zoomed. When neither is allowed, a finger scrolls the page over it.'],
];

export default function DiagramKeyboardPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Everything can be done with the keys, and a screen reader hears the diagram, its nodes and what the user does." />
            </p>

            <Section anchor="keyboard" title="Keyboard">
                <ApiTable head={['Key', 'Description']} rows={KEYS} />
            </Section>

            <Section anchor="pointer" title="Pointer and touch">
                <ApiTable head={['Gesture', 'Description']} rows={POINTER} />
            </Section>

            <Section anchor="accessibility" title="Accessibility">
                <ApiTable head={['Topic', 'Details']} rows={A11Y} />
            </Section>
        </>
    );
}
