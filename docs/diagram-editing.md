# Diagram: Moving and selecting

> Diagram · @motifx-community/ui 0.1.0-beta.21

The user moves, selects and deletes nodes and connections with the pointer and the keys, and the diagram writes every change to the app’s objects.

## Moving, selecting and deleting

Drag a node to move it with the other selected nodes; its `x` and `y` are written, and its connections follow. `snapToGrid` snaps the nodes to the grid, and Escape puts them back. Click to select, and use Shift or Ctrl to add. Shift and a drag of the surface selects the nodes inside a rectangle. Delete removes the selection with the connections of its nodes, after `onDeleting`. `draggable`, `selectable`, `connectable` and `deletable` turn each of these off for the diagram or for a single node.

```tsx
import { reactive } from '@motifx/core';
import { Button, Diagram, Stack, Switch, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'start', x: 0, y: 100, text: 'Start' },
    { id: 'review', x: 220, y: 20, text: 'Review the request' },
    { id: 'approve', x: 220, y: 180, text: 'Approve' },
    { id: 'archive', x: 480, y: 100, text: 'Archive (fixed in place)', draggable: false },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'start', target: 'review' },
    { id: 'e2', source: 'review', target: 'approve' },
    { id: 'e3', source: 'approve', target: 'archive' },
];

/**
 * Drag a node to move it, with the other selected nodes. Click to select, Shift or Ctrl to add, Shift and a drag of the
 * surface to select inside a rectangle, Delete to delete. Ctrl and the arrows move the selection.
 */
export default function Editing() {
    const s = reactive({ snap: true, told: 'Nothing selected.' });
    let diagram: Diagram | null = null;
    return (
        <Stack gap="md" style="inline-size: 100%">
            <Stack orientation="horizontal" wrap align="center">
                <Switch text="Snap to the grid" x-model={() => s.snap} />
                <Button text="Select all" variant="outline" onclick={() => diagram?.selectAll()} />
                <Button text="Delete the selection" variant="outline" onclick={() => diagram?.deleteSelection()} />
            </Stack>
            <Diagram
                class="diagram-editing"
                ref={(d: Diagram) => (diagram = d)}
                label="Approval flow"
                autoFit
                nodes={nodes()}
                edges={edges()}
                edgePath="rounded-step"
                snapToGrid={() => s.snap}
                onSelectionChanged={(e) => (s.told = e.nodes.length || e.edges.length ? `Selected: ${[...e.nodes.map((n) => n.text), ...e.edges.map((edge) => edge.id)].join(', ')}.` : 'Nothing selected.')}
                onNodesMoved={(e) => (s.told = `Moved ${e.moves.map((m) => `${m.node.text} to ${m.to.x}, ${m.to.y}`).join('; ')}.`)}
            />
            <output class="diagram-editing-told">{() => s.told}</output>
        </Stack>
    );
}
```

## Clicks, menus and hovering

A press selects a node, and `onNodeClick` tells the click, with where it was on the page (`at`); `onEdgeClick` comes before the connection is selected, and `cancel` leaves the selection as it is. A right click on a node or a connection, or the Menu key or Shift+F10 on the one under the keys, asks for the app’s menu: open a `ContextMenu` at `e.at`, and the browser’s own menu stays closed, unless `cancel`. A double click, or Alt+Enter, is `onNodeDblClick` or `onEdgeDblClick`, and `onNodePointerEnter` and `onNodePointerLeave` follow the pointer. Here the menu renames a node (`editText`) or deletes it, a double click marks a node or a connection done, and the line under the diagram names the node under the pointer.

```tsx
import { reactive } from '@motifx/core';
import { ContextMenu, Diagram, Stack, type DiagramEdge, type DiagramNode, type MenuItem } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'draft', x: 0, y: 80, text: 'Draft' },
    { id: 'review', x: 240, y: 0, text: 'Review' },
    { id: 'check', x: 240, y: 160, text: 'Check the sources' },
    { id: 'publish', x: 480, y: 80, text: 'Publish' },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'draft', target: 'review' },
    { id: 'e2', source: 'draft', target: 'check' },
    { id: 'e3', source: 'review', target: 'publish' },
    { id: 'e4', source: 'check', target: 'publish' },
];

/**
 * A right click on a node, or the Menu key on the node under the keys, opens the app's menu at `e.at`: Rename opens the
 * text editor (`editText`), Delete takes the node away. A double click marks a node or a connection done, and the line
 * under the diagram names the node under the pointer.
 */
export default function ItemEvents() {
    const s = reactive({ over: '', did: 'Right-click a node for its menu.' });
    let diagram!: Diagram;
    let menu!: ContextMenu;
    let target: DiagramNode | null = null;

    const items: MenuItem[] = [
        { text: '&Rename', click: () => target && diagram.editText(target.id) },
        {
            text: '&Delete',
            beginGroup: true,
            click: () => {
                if (!target) return;
                diagram.select({ nodes: [target.id] });
                if (diagram.deleteSelection()) s.did = `Deleted ${target.text}.`;
            },
        },
    ];

    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                ref={(d: Diagram) => (diagram = d)}
                label="Publishing steps"
                autoFit
                nodes={nodes()}
                edges={edges()}
                edgePath="rounded-step"
                onNodeContextMenu={(e) => {
                    target = e.node;
                    menu.open(e.at, diagram);
                }}
                onNodeDblClick={(e) => {
                    const done = e.node.status !== 'done';
                    diagram.setNodeStatus(e.node.id, done ? 'done' : null);
                    s.did = done ? `Marked ${e.node.text} done.` : `Cleared the mark of ${e.node.text}.`;
                }}
                onEdgeDblClick={(e) => {
                    const done = e.edge.status !== 'done';
                    diagram.setEdgeStatus(e.edge.id, done ? 'done' : null);
                    s.did = done ? `Marked the connection ${e.edge.id} done.` : `Cleared the mark of ${e.edge.id}.`;
                }}
                onNodePointerEnter={(e) => (s.over = e.node.text ?? e.node.id)}
                onNodePointerLeave={() => (s.over = '')}
            />
            <ContextMenu ref={(m: ContextMenu) => (menu = m)} target={null} label="Node" items={items} />
            <output>{() => (s.over ? `Over ${s.over}. ` : '') + s.did}</output>
        </Stack>
    );
}
```

## Editing text in place

With `textEditable`, a double click on a node’s text, F2 or Alt+Enter on the node under the keys opens an editor over it: Enter or leaving it writes the text as a step of the history, and Escape keeps the old one. `editText(id)` opens it in code, and in a kind of one’s own `context.textPart(part)` names the part the editor covers. `onTextEditing` comes before the editor opens, `onTextChanging` when an edit ends with a new text, and `onTextChanged` after it was written. Here `onTextChanging` trims the text and refuses an empty one, and the line under the diagram tells the last change.

```tsx
import { reactive } from '@motifx/core';
import { Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'plan', x: 0, y: 80, text: 'Plan' },
    { id: 'write', x: 220, y: 0, text: 'Write' },
    { id: 'send', x: 220, y: 160, text: 'Send' },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'plan', target: 'write' },
    { id: 'e2', source: 'plan', target: 'send' },
];

/**
 * Double-click a node's text, or press F2 on the node under the keys, to edit it in place; Enter or leaving the editor
 * writes the text, Escape keeps the old one. `onTextChanging` trims the text and refuses an empty one.
 */
export default function EditText() {
    const s = reactive({ last: 'No text changed yet.' });
    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                label="Steps"
                autoFit
                nodes={nodes()}
                edges={edges()}
                textEditable
                onTextChanging={(e) => {
                    e.text = e.text.trim();
                    if (!e.text) e.cancel = true;
                }}
                onTextChanged={(e) => (s.last = `${e.previous} is now ${e.text}.`)}
            />
            <output>{() => s.last}</output>
        </Stack>
    );
}
```

## Feedback

Loading issues…
