import { ApiTable, Rich, Section } from '../../shared/doc';

const PROPS = [
    ['nodes', '`Bind<DiagramNode[]>`', '`[]`', 'The nodes. Later nodes are drawn over earlier ones. When the array is given again, nodes are matched by `id`, so a node that stays keeps its element and only the values that changed are written.'],
    ['edges', '`Bind<DiagramEdge[]>`', '`[]`', 'The connections, matched by `id`. A connection the user draws is added to this array, and an end the user moves is written to its edge, so the data always matches the diagram.'],
    ['kinds', '`Bind<Record<string, DiagramNodeKind>>`', '`{}`', 'The app’s kinds of node, by the name a node gives in `kind`: the content of its nodes, their ports, look and size limits, whether they are resized and whether they hold other nodes. A kind of the app’s own takes the place of a built-in one of the same name (`group`, `lane`, `note`).'],
    ['edgePath', "`Bind<'straight' | 'curve' | 'step' | 'rounded-step' | 'orthogonal' | 'rounded-orthogonal'>`", "`'curve'`", 'The shape of a connection that does not set its own. `orthogonal` lines go around the nodes in their way.'],
    ['connectable', '`Bind<boolean>`', '`true`', 'Whether the user can draw connections from the ports and move their ends.'],
    ['canConnect', '`(connection: DiagramConnection) => boolean`', '', 'The app’s own rule for a connection, applied after the diagram’s rules. Return `false` to refuse it.'],
    ['draggable', '`Bind<boolean>`', '`true`', 'Whether the user can drag nodes.'],
    ['selectable', '`Bind<boolean>`', '`true`', 'Whether the user can select nodes and connections.'],
    ['deletable', '`Bind<boolean>`', '`true`', 'Whether the user can delete the selection with Delete or Backspace.'],
    ['readOnly', '`Bind<boolean>`', '`false`', 'Shows the diagram as it is: the user selects, pans, zooms and copies, and changes nothing. No node or connection is added, moved, resized, collapsed, reshaped, pasted or deleted, and undo and redo are off. What the app changes in code (`record`, `undo`, `setCollapsed`, the arrays) still changes it.'],
    ['snapToGrid', '`Bind<boolean>`', '`false`', 'Snaps dragged nodes to the grid of `gridSize`.'],
    ['guides', '`Bind<boolean>`', '`true`', 'Lines a dragged node up with the edges and middles of the other nodes, and shows guides while it does.'],
    ['history', '`Bind<boolean>`', '`true`', 'Keeps the user’s steps to undo and redo. `false` clears the history.'],
    ['textEditable', '`Bind<boolean>`', '`false`', 'Whether the user edits a node’s `text` in place: a double click on the text, F2 or the `rename` command on the node under the keys opens an editor over it; Enter or leaving it writes the text as a step of the history, Escape keeps the old one. `editText()` opens it in code.'],
    ['commandScope', '`Bind<ComponentBase | null>`', 'The diagram', 'The component the diagram’s commands are held to. Their keys work while focus is inside it, and the toolbars and menus inside it run this diagram’s commands. Give the editor that holds the diagram and its toolbar.'],
    ['viewport', '`Bind<DiagramViewport>`', '`{ x: 0, y: 0, zoom: 1 }`', 'The position of the view. Panning and zooming change it, and `onViewportChanged` reports each change.'],
    ['minZoom, maxZoom', '`Bind<number>`', '`0.1`, `4`', 'The smallest and the largest zoom.'],
    ['bounds', '`Bind<DiagramRect | null>`', '`null`', 'The area of the diagram that the view stays over, in diagram units. `null` lets the view move anywhere.'],
    ['background', "`Bind<'dots' | 'lines' | 'cross' | 'none'>`", "`'dots'`", 'The marks drawn on the surface at each step of the grid.'],
    ['gridSize', '`Bind<number>`', '`20`', 'The step of the grid, in diagram units.'],
    ['pannable', '`Bind<boolean>`', '`true`', 'Whether the user can pan the view.'],
    ['zoomable', '`Bind<boolean>`', '`true`', 'Whether the user can zoom the view.'],
    ['autoFit', '`Bind<boolean>`', '`false`', 'Fits the nodes into view once they are first laid out.'],
    ['autoLayout', '`Bind<boolean>`', '`false`', 'Places the nodes as `layoutOptions` say once they are first laid out, as a part of showing them: neither a step of the history nor told.'],
    ['layoutOptions', '`Bind<DiagramLayoutOptions>`', 'Layers from the top down', 'How `layout()` without options, `autoLayout` and the `layout` command place the nodes.'],
    ['detailLimit', '`Bind<number>`', '`400`', 'The most nodes kept on the page at once. A diagram of more makes a node when it first comes into view and takes it off the page, its content kept, when it leaves; with more than this in view, it draws a sketch of the nodes and lines.'],
    ['miniMap', '`Bind<boolean | DiagramMiniMapOptions>`', '`false`', "A map of the whole diagram in a corner of it: `true`, or `{ visible?, position?, width?, height?, label? }`. `position` is `'top-start'`, `'top-end'`, `'bottom-start'` or `'bottom-end'`."],
    ['label', '`Bind<string>`', 'The kit string “Diagram”', 'The accessible name of the diagram.'],
];

const MEMBERS = [
    ['setViewport(viewport, options?)', '`void`', 'Moves the view, within the zoom limits and the bounds.'],
    ['zoomIn(options?), zoomOut(options?)', '`void`', 'Zooms in or out by one step around the middle of the view.'],
    ['zoomTo(zoom, options?)', '`void`', 'Zooms to the given value around the middle of the view.'],
    ['fit(options?)', '`void`', 'Fits the nodes into view. If they are not laid out yet, the fit is made as soon as they are.'],
    ['centerOn(target, options?)', '`void`', 'Moves a node, given by `id`, or a point of the diagram to the middle of the view.'],
    ['nodeRect(id)', '`DiagramRect | null`', 'The position and size of a node in diagram units.'],
    ['connect(connection)', '`DiagramEdge | null`', 'Connects two nodes if the rules allow it, and adds the connection to `edges` after `onConnecting`. Returns the new edge, or `null`.'],
    ['selectedNodes, selectedEdges', '`DiagramNode[]`, `DiagramEdge[]`', 'The selected nodes and connections, in the order of `nodes` and `edges`.'],
    ['select(selection, add?)', '`void`', 'Selects nodes and connections by `id`, replacing the selection or, with `add`, adding to it. The keys go on from a node selected alone.'],
    ['selectAll(), clearSelection()', '`void`', 'Selects every node and connection that can be selected, or none.'],
    ['deleteSelection()', '`boolean`', 'Deletes the selected nodes with their connections and the selected connections, except those that cannot be deleted, after `onDeleting`. A group goes with the nodes inside it. Returns whether anything was deleted.'],
    ['setCollapsed(id, collapsed)', '`boolean`', 'Collapses a node to its header or opens it, as the button in its header does: a group, a lane, a table or a class. Returns whether it changed.'],
    ['setNodeStatus(id, status, text?)', '`boolean`', 'Shows what a node is doing as a run goes through it, or takes it away with `null`: a mark on its corner and a ring, and a screen reader hears it with the node’s name. Not a step of the history. Returns whether it changed.'],
    ['setEdgeStatus(id, status, text?)', '`boolean`', 'Shows what a connection is doing as a run goes along it, or takes it away with `null`: the status’s color on its line and its marks, unless the connection has a `color` of its own, a line that moves while it runs, and `text` in the line’s tip. A screen reader hears it with the connection’s two nodes. Not a step of the history. Returns whether it changed.'],
    ['editText(id)', '`boolean`', 'Edits a node’s text in place, as a double click on it does with `textEditable`: an editor opens over the text, and Enter or leaving it writes the new text as a step of the history, Escape keeps the old one. Returns whether the editor opened: not in a read-only diagram, not for a node off the page, and not when `onTextEditing` cancels.'],
    ['edgesOf(id, options?), nodesOf(id, options?)', '`DiagramEdge[]`, `DiagramNode[]`', 'The connections of a node, by `direction` (`\'in\'`, `\'out\'`, `\'both\'`) and `port`, and the nodes at their other ends. Read in a getter, they follow the connections.'],
    ['setColumnChecked(id, column, checked)', '`boolean`', 'Ticks or clears the box of a column of a table that shows one, as the user does: a step of the history. Returns whether it changed.'],
    ['undo(), redo()', '`boolean`', 'Undoes the last step, or makes the last undone step again: a move, a resize, a node collapsed or opened, a connection made or moved, its line reshaped, a deletion, a paste, an alignment, a layout or a change the app recorded. Returns whether there was a step.'],
    ['record(edit)', '`boolean`', "Adds a change the app made to the history, as a step the user undoes and redoes like the diagram's own: `undo` puts it back and `redo` makes it again, and the diagram is drawn again after each. `onHistoryChanged` tells it as an `'edit'` of the nodes and connections it names. Returns whether it was kept: not while `history` is off."],
    ['canUndo, canRedo, clearHistory()', '`boolean`, `void`', 'Whether there is a step to undo or to redo, and clearing the history.'],
    ['copy(), cut(), paste()', '`boolean`', 'Copies the selected nodes and the connections between them to the clipboard and in the page, cuts them, or pastes what was copied in the page as new items, one step of the grid further at each paste.'],
    ['duplicate()', '`boolean`', 'Adds copies of the selected nodes and the connections between them next to them, without the clipboard.'],
    ['align(how)', '`boolean`', "Lines the selected nodes up: `'left'`, `'center'`, `'right'`, `'top'`, `'middle'` or `'bottom'`, on the edge or the middle of all of them."],
    ['toDiagram(point), toClient(point)', '`DiagramPoint`', 'Converts between a point of the page in pixels, such as the `clientX` and `clientY` of an event, and a point of the diagram.'],
    ['refresh()', '`void`', 'Reads the nodes again: changes made in place, and nodes added to or removed from the same array.'],
    ['layout(options?)', '`void`', 'Places the nodes in layers, as a tree or in rows, after `onNodesMoving`, as a step of the history; if they are not laid out yet, as soon as they are.'],
    ['drawnNodes()', '`DiagramDrawnNode[]`', 'The nodes on the surface, in the order they lie, each with its place and size and whether it holds other nodes; in a large diagram, a node not laid out yet with the size it is likely to have.'],
    ['visibleArea', '`DiagramRect`', 'The part of the diagram in view, in diagram units.'],
    ['save(), load(data)', '`DiagramData`, `boolean`', 'The nodes, the connections and the view as plain data, and that data, or its JSON text, shown again. `load` clears the selection and the history, and returns whether the data could be read.'],
    ['toSVG(options?), toDataURL(type?, options?), toBlob(type?, options?)', '`string`, `Promise<string>`, `Promise<Blob | null>`', 'The diagram as an SVG document that stands alone, or as a PNG, without the selection.'],
    ['viewLayer, edgeLayer, labelLayer, nodeLayer, handleLayer', '`Component`', 'The layer that moves with the view, and the connection, label, node and handle layers inside it.'],
];

const OPTIONS = [
    ['animate', '`boolean`', '`false`', 'Moves the view with the motion of the design language instead of at once. Every method that moves the view accepts it.'],
    ['nodes', '`readonly string[]`', 'All nodes', '`fit`: the nodes to fit. `layout`: the nodes to place. An image: the nodes to draw.'],
    ['padding', '`number`', '`32`, `16`', '`fit`: the space kept around the nodes, in pixels. An image: the room around the drawing, in diagram units.'],
    ['minZoom, maxZoom', '`number`', '`minZoom`, `1`', '`fit`: the zoom range of the fit. By default a fit does not zoom in beyond the actual size.'],
    ['zoom', '`number`', 'The current zoom', '`centerOn`: the zoom to show the target at.'],
    ['type, direction', "`'layered' | 'tree' | 'grid'`, `'down' | 'right' | 'up' | 'left'`", "`'layered'`, `'down'`", '`layout`: layers, a tree or rows, and the way the connections run.'],
    ['nodeGap, layerGap, columns', '`number`', '`40`, `80`, about square', '`layout`: the room between two nodes side by side and between two layers, in diagram units, and the nodes in a row of a grid.'],
    ['fit', '`boolean`', '`false`', '`layout`: fits the nodes into view once they are placed.'],
    ['background, scale', '`string`, `number`', 'The color behind the diagram, `2`', "An image: the background, or `'transparent'`, and the pixels of a PNG for a unit of the diagram."],
];

const TYPES = [
    ['DiagramNode', '`{ id, x, y, width?, height?, text?, kind?, parent?, collapsed?, resizable?, ports?, cssClass?, style?, draggable?, selectable?, connectable?, deletable?, status?, statusText? }`', 'A node. `status` (`running`, `done`, `error`, `waiting`, `skipped`) and `statusText` show what it is doing as a run goes through it. `x` and `y` are its top left corner in diagram units; dragging writes them. Without `width` and `height` the node takes the size of its content. `kind` names its kind, `parent` the group it is in, and `collapsed` keeps a group, a table or a class collapsed to its header. Without `ports` it has a port in the middle of each side, named `top`, `right`, `bottom` and `left`. `cssClass` and `style` add classes and CSS properties to its element. The object is kept as it is given, so it can carry the app’s own fields.'],
    ['DiagramNodeKind', '`{ content?, update?, ports?, cssClass?, resizable?, minWidth?, minHeight?, group?, collapsible?, collapse? }`', "A kind of node. `content(context)` makes the content of each node once and returns a component or a text, or adds to `context.host`; `update(context)` writes what changed when the node is drawn again. `ports` may be a function that makes the ports from the node. `group` makes its nodes hold others, `collapsible` makes them collapse to their header, and `collapse` says whether a collapsed one keeps its width (`'vertical'`) or its height (`'horizontal'`)."],
    ['DiagramNodeContext', '`{ node, host, diagram, selected, dragHandle(part), anchor(id, part), label(read), textPart(part) }`', 'What `content` and `update` receive: the node, the part its content goes into, the diagram, whether the node is selected, `dragHandle`, which makes one part the only place that drags the node, `anchor`, which stands a port beside a part of the content, such as a row, `label`, which names the node with a function the node follows as the reactive data it reads changes, and `textPart`, which makes one part the place that shows the node’s `text`: the editor of an edit in place opens over it, and a double click on it starts one. The built-in kinds name theirs.'],
    ['DiagramTableNode, DiagramTableColumn', '`{ …DiagramNode, columns, checkable? }`, `{ name, type?, primaryKey?, foreignKey?, unique?, checked? }`', 'A node of the `table` kind: its `text` is its name, and each column has a port named by it beside its row, on the left and on the right. `checkable` shows a box before each column, which the user ticks and clears, as columns are chosen for a query; the column’s `checked` holds it.'],
    ['DiagramClassNode, DiagramClassMember', '`{ …DiagramNode, stereotype?, abstract?, attributes?, methods? }`, `{ name, type?, visibility?, static?, abstract? }`', "A node of the `class` kind: its `text` is its name. `visibility` is `'public'`, `'private'`, `'protected'` or `'package'`."],
    ['DiagramCardNode', '`{ …DiagramNode, icon?, subtitle? }`', 'A node of the `card` kind: its icon and `text` in its header with the `subtitle` under them. `cardKind(options)` makes a kind of one’s own from it.'],
    ['DiagramPort', '`{ id, side, offset?, direction?, type?, maxConnections?, label? }`', 'A port on a side of a node, or on several: a connection then takes the one that faces its other end. `offset` places it along the side, from `0` at the left or top end to `1`; the default is the middle, and a port the content anchors stands beside its part. `direction` is `\'source\'` for an output, `\'target\'` for an input, or `\'both\'`, the default for ports of the app’s own.'],
    ['DiagramEdge', '`{ id, source, target, sourcePort?, targetPort?, path?, points?, label?, sourceLabel?, targetLabel?, sourceMarker?, targetMarker?, dashed?, animated?, reconnectable?, color?, width?, cssClass?, style?, selectable?, deletable?, status?, statusText? }`', 'A connection. Without a port, an end takes the output or input that faces the other node. The markers are `none`, `arrow`, `arrow-open`, `circle`, `triangle-open`, `diamond`, `diamond-open` and the crow’s feet `one`, `many`, `zero-or-one`, `one-or-many` and `zero-or-many`; the default is an arrow at the target. `sourceLabel` and `targetLabel` write a text at each end. `color` and `width` set its line, and `cssClass` and `style` add classes and CSS properties to its element. `points` are the points the line passes through, which the user adds, moves and takes away. `path` can also be a function that receives the ends and the points and returns an SVG path and the position of the label. `reconnectable: false` keeps its ends and its points. `status` and `statusText` show what it is doing as a run goes along it, as `setEdgeStatus` writes them.'],
    ['DiagramNodeMove', '`{ node, from, to, fromParent?, toParent? }`', 'A node the user moved, with its position before and after, and the groups it left and joined when the drop took it into a group or out of one.'],
    ['DiagramEdit', '`{ undo(), redo(), nodes?, edges? }`', 'A change the app made, for `record`: `undo` puts it back, `redo` makes it again, and `nodes` and `edges` say what it changed.'],
    ['DiagramChange', '`{ kind, nodes, edges }`', "What a step of the history did: `kind` is `'move'`, `'resize'`, `'collapse'`, `'connect'`, `'reconnect'`, `'reshape'`, `'delete'`, `'paste'`, `'layout'`, `'text'` (a node’s text edited in place) or `'edit'` (a change the app recorded)."],
    ['DiagramData', '`{ version?, nodes, edges?, viewport? }`', 'What `save` gives and `load` takes: copies of the nodes and connections, and the view.'],
    ['DiagramDrawnNode', '`{ node, rect, group }`', 'A node on the surface, as `drawnNodes` gives it.'],
    ['DiagramConnection', '`{ source, sourcePort?, target, targetPort? }`', 'The two ends of a connection.'],
    ['DiagramViewport', '`{ x, y, zoom }`', 'The position of the diagram’s origin on the surface, in pixels, and the zoom, where `1` is the actual size.'],
    ['DiagramPoint, DiagramRect', '`{ x, y }`, `{ x, y, width, height }`', 'A point and a rectangle.'],
];

const EVENTS = [
    ['onViewportChanged', '`{ viewport, previous, byUser }`', 'Occurs whenever the view moves. `byUser` is `true` when the user panned or zoomed.'],
    ['onConnecting', '`{ connection, edge, byUser, cancel }`', 'Occurs before a new connection is added. Change the fields of `edge`, such as its `id` or `label`, or set `cancel`.'],
    ['onConnected', '`{ edge, byUser }`', 'Occurs after a new connection was added to `edges`.'],
    ['onReconnecting', '`{ edge, end, connection, cancel }`', 'Occurs before an end of a connection moves to another node or port. Set `cancel` to keep it.'],
    ['onReconnected', '`{ edge, end, previous }`', 'Occurs after an end of a connection moved. The edge’s fields hold the new ends.'],
    ['onSelectionChanged', '`{ nodes, edges, byUser }`', 'Occurs whenever the selected nodes or connections change.'],
    ['onNodesMoving', '`{ nodes, cancel }`', 'Occurs when the user starts to drag nodes or moves them with the keys, and before an alignment or a layout. Set `cancel` to keep them in place.'],
    ['onNodesMoved', '`{ moves }`', 'Occurs after the user dropped the nodes or moved them with the keys, and after an alignment or a layout. Each move holds the node and its position before and after.'],
    ['onDeleting', '`{ nodes, edges, byUser, cancel }`', 'Occurs before nodes and connections are deleted. `edges` includes the connections of the nodes. Set `cancel` to keep them.'],
    ['onDeleted', '`{ nodes, edges, byUser }`', 'Occurs after nodes and connections were removed from `nodes` and `edges`.'],
    ['onNodeResizing', '`{ node, cancel }`', 'Occurs when the user starts to resize a node. Set `cancel` to keep its size.'],
    ['onNodeResized', '`{ node, from, to }`', 'Occurs after the user resized a node, with its place and size before and after.'],
    ['onNodeToggled', '`{ node, collapsed, byUser }`', 'Occurs after a node collapsed to its header or opened, by the button in its header or by `setCollapsed`.'],
    ['onColumnChecked', '`{ node, column, checked, byUser }`', 'Occurs after the box of a column of a table was ticked or cleared, by the user or by `setColumnChecked`.'],
    ['onEdgeReshaping', '`{ edge, cancel }`', 'Occurs when the user starts to move, add or remove a point of a connection’s line. Set `cancel` to keep the line as it is.'],
    ['onEdgeReshaped', '`{ edge, previous }`', 'Occurs after the user moved, added or removed points of a connection’s line. `previous` holds the points it had before.'],
    ['onPasting', '`{ nodes, edges, cancel }`', 'Occurs before copies are added by a paste or a duplicate. They are new objects with new ids; change their fields, such as an id of the app’s own (the connections and the groups of a node follow its new id), or set `cancel`.'],
    ['onPasted', '`{ nodes, edges }`', 'Occurs after copies were added to `nodes` and `edges`. They are the selection.'],
    ['onHistoryChanged', '`{ reason, change, canUndo, canRedo }`', "Occurs whenever the history changes. `reason` is `'add'`, `'undo'`, `'redo'` or `'clear'`. After an undo or a redo, `nodes`, `edges` and their objects already match the diagram, so this is the event to save the diagram on."],
    ['onNodeClick', '`{ node, event, byKeyboard, at, cancel }`', 'Occurs when the user clicks a node; a press selects it before the click, so `cancel` has nothing to keep. Not after a drag, and not from the ports, the resize handles or the text editor. `at` is where it was on the page, in pixels.'],
    ['onNodeDblClick', '`{ node, event, byKeyboard, at, cancel }`', 'Occurs when the user double-clicks a node, or presses Alt+Enter on the node under the keys (`byKeyboard`). `cancel` keeps its text from being edited (`textEditable`).'],
    ['onNodeContextMenu', '`{ node, event, byKeyboard, at, cancel }`', 'Occurs when the user right-clicks a node, or presses the Menu key or Shift+F10 on the node under the keys: open a menu at `at`, the pointer or the middle of the node, with `menu.open(e.at, diagram)`. While the app listens, the browser’s own menu stays closed, unless `cancel`.'],
    ['onNodePointerEnter, onNodePointerLeave', '`{ node, event }`', 'Occur when the pointer comes over a node and when it leaves it: its content, its ports and its frame alike.'],
    ['onEdgeClick', '`{ edge, event, byKeyboard, at, cancel }`', 'Occurs when the user clicks a connection, before it is selected; `cancel` leaves the selection as it is.'],
    ['onEdgeDblClick', '`{ edge, event, byKeyboard, at, cancel }`', 'Occurs when the user double-clicks a connection, or presses Alt+Enter on the connection under the keys; `at` is then the middle between its ends.'],
    ['onEdgeContextMenu', '`{ edge, event, byKeyboard, at, cancel }`', 'Occurs when the user right-clicks a connection, or presses the Menu key or Shift+F10 on the connection under the keys: open a menu at `at`. While the app listens, the browser’s own menu stays closed, unless `cancel`.'],
    ['onEdgePointerEnter, onEdgePointerLeave', '`{ edge, event }`', 'Occur when the pointer comes over a connection and when it leaves it: its line, its marks and its labels alike.'],
    ['onTextEditing', '`{ node, text, byKeyboard, cancel }`', 'Occurs before the editor of a node’s text opens (`textEditable`): change `text`, the text the editor starts with, or set `cancel` to keep it closed.'],
    ['onTextChanging', '`{ node, text, previous, cancel }`', 'Occurs when an edit of a node’s text ends with a new text, before it is written: change `text`, or set `cancel` to keep the old one, such as for a name already taken. The editor closes either way.'],
    ['onTextChanged', '`{ node, text, previous }`', 'Occurs after an edit wrote a node’s new text, as a step of the history.'],
    ['onContentChanged', '`void`', 'Occurs at most once a frame after nodes moved or changed their size, came, went, were hidden in a group or shown again, or the surface changed its size. A map follows the diagram with it.'],
];

const COMMANDS = [
    ['undo, redo', 'Ctrl+Z; Ctrl+Shift+Z, Ctrl+Y', 'Undo and redo.'],
    ['cut, copy, paste', 'The browser’s own keys', 'The clipboard. The keys work through the browser’s clipboard, so a copy can be pasted in another tab.'],
    ['duplicate', 'Ctrl+D', 'Copies the selected nodes next to them.'],
    ['delete', 'Delete, Backspace', 'Deletes the selection.'],
    ['selectAll', 'Ctrl+A', 'Selects everything.'],
    ['rename', 'F2', 'Edits the text of the node under the keys, else the only one selected, in place (`textEditable`).'],
    ['alignLeft, alignCenter, alignRight, alignTop, alignMiddle, alignBottom', '', 'Line the selected nodes up.'],
    ['zoomIn, zoomOut, zoomToFit', 'Plus, Minus', 'Zoom in, zoom out, fit the nodes into view.'],
    ['layout', '', 'Places the nodes as `layoutOptions` says, gliding.'],
];

const HOOKS = [
    ['.mx-diagram', 'The surface. `data-background`, `data-panning`, `data-space`, `data-connecting`, `data-reshaping`, `data-fixed` and `data-disabled` describe its state.'],
    ['.mx-diagram__grid, .mx-diagram__grid-mark', 'The background and its marks.'],
    ['.mx-diagram__view, .mx-diagram__edges, .mx-diagram__nodes', 'The layer that moves with the view, and the connection and node layers inside it.'],
    ['.mx-diagram__node, .mx-diagram__node-content, .mx-diagram__node-text', 'A node, with its `id` in `data-id`, its kind in `data-kind`, and `data-movable`, `data-selected`, `data-dragging`, `data-active`, `data-resizable`, `data-group`, `data-collapsed` and `data-drop-target` for its state; the part its kind’s content goes into, and its text.'],
    ['.mx-diagram__resizer', 'A resize handle of a selected node, with its side or corner in `data-side`. `data-resizing` on the surface holds it while a node is resized.'],
    ['.mx-diagram__group, .mx-diagram__lane, .mx-diagram__group-header, .mx-diagram__group-title, .mx-diagram__group-body, .mx-diagram__note', 'The built-in kinds: a group or a lane, its header and title, the space under or beside it, and a note.'],
    ['.mx-diagram__table, .mx-diagram__table-header, .mx-diagram__table-title, .mx-diagram__table-rows, .mx-diagram__table-row, .mx-diagram__table-key, .mx-diagram__table-name, .mx-diagram__table-type', 'A table: its header and name, and its rows, with the column in `data-column` and its keys in `data-key`.'],
    ['.mx-diagram__class, .mx-diagram__class-header, .mx-diagram__class-stereotype, .mx-diagram__class-name, .mx-diagram__class-compartment, .mx-diagram__class-member', 'A class: its header, stereotype and name, its compartments (`data-compartment`) and members, with `data-abstract` and `data-static`.'],
    ['.mx-diagram__toggle, .mx-diagram__edge-end-label', 'The button in a header that collapses its node, and a text at an end of a connection, with `data-end` and `data-side`.'],
    ['.mx-diagram__guides, .mx-diagram__guide', 'The guides a dragged node lines up with.'],
    ['.mx-diagram__port', 'A port. `data-port`, `data-side` and `data-direction` describe it, and `data-available`, `data-target` and `data-refused` mark it while a connection is drawn.'],
    ['.mx-diagram__edge, .mx-diagram__edge-line, .mx-diagram__edge-marker, .mx-diagram__edge-label', 'A connection, with its `id` in `data-id` and `data-dashed`, `data-animated`, `data-selected` and `data-moving` for its state; its line, its markers and its label.'],
    ['.mx-diagram__handle, .mx-diagram__marquee', 'The handles over the ends of a selected connection, with `data-end`, and the selection rectangle.'],
    ['.mx-diagram__bend', 'A handle on the line of a selected connection: `data-kind` is `point` on a point of its own, `add` in the middle of a run, `segment` on a run of a right-angled line, with `data-axis`.'],
    ['.mx-diagram__connection', 'The line of a connection being drawn. `data-connecting` is on the surface while it is drawn.'],
    ['.mx-diagram__overview, .mx-diagram__overview-node, .mx-diagram__overview-line', 'The sketch of a far view: `data-far` is on the surface while it stands in place of the nodes and lines; a node path has `data-group` or `data-selected`.'],
    ['.mx-diagram-map, .mx-diagram-map__surface, .mx-diagram-map__node, .mx-diagram-map__mask, .mx-diagram-map__view', 'A map: its drawing, a node (`data-group`, `data-selected`), what lies out of view and the outline of the view. `data-dragging` is on the map while the view is dragged on it.'],
];

const TOKENS = [
    ['diagram.height', 'The height of the diagram when the app sets none.'],
    ['diagram.grid-dot-size, .grid-line-width, .grid-cross-size', 'The size of the marks on the screen. They do not change with the zoom.'],
    ['diagram.edge-width, .marker-size, .edge-corner, .edge-step-gap, .edge-dash-length, .edge-dash-gap', 'The width of a line, the size of its markers, the corners and the first run of a step, and the dashes, in diagram units.'],
    ['diagram.edge-hit-width, .connect-reach', 'How wide the pointer finds a line, and how near a port a connection snaps, on the screen.'],
    ['diagram.surface, .grid, .node, .node-text', 'Units: the surface (`focus`, `grab`, `panning`, `connecting`, `reshaping`, `disabled`), the marks, whose `color` paints them, a node’s box (`movable`, `hover`, `selected`, `dragging`, `active`) and its text.'],
    ['diagram.port, .edge, .edge-label, .connection', 'Units: a port (`input`, `output`, `shown`, `available`, `hover`, `target`, `refused`), a connection, whose `color` paints its line and markers (`hover`, `selected`, `moving`), its label (`selected`), and the line being drawn.'],
    ['diagram.handle, .marquee, .guide', 'Units: the handle over an end of a selected connection (`hover`), the selection rectangle, and the guides, whose `color` paints them.'],
    ['diagram.bend', 'The unit of a handle on the line of a selected connection: on a point (`hover`), `add`, and on a run that lies `horizontal` or `vertical`.'],
    ['diagram.resizer, .resize-reach', 'The unit of a corner handle of a resize (`hover`), and how near a side the pointer takes it, in diagram units.'],
    ['diagram.group, .group-header, .lane-header, .group-title, .toggle, .note', 'Units: a group’s box (`movable`, `dragging`, `hover`, `drop-target`), its header (`movable`, `dragging`, `collapsed`), a lane’s header (`collapsed`), the title, the button that collapses a node (`collapsed`, `collapsed-rtl`), and a note.'],
    ['diagram.table, .table-header, .table-title, .table-row, .table-key, .table-type', 'Units: a table’s box, its header (`collapsed`) and name, a row, the key mark (`primary`, `foreign`, `unique`) and the type.'],
    ['diagram.class, .class-header, .class-stereotype, .class-name, .class-compartment, .class-member, .edge-end-label', 'Units: a class’s box, its header (`collapsed`), stereotype and name, a compartment (`attributes`) and a member, and a text at an end of a connection (`selected`).'],
    ['diagram.guide-width', 'The width of the guides on the screen.'],
    ['diagram.overview-node, .overview-line', 'Units: a node in the sketch of a far view, whose `color` fills it (`selected`, `group`), and a line of it, whose `color` paints it.'],
    ['diagram-map.width, .height, .view-width, .offset', 'The size of a map when the app sets none, the width of the outline of the view on the screen, and the room between a diagram’s own map and the edges of the diagram.'],
    ['diagram-map.surface, .node, .mask, .view', 'Units: the map (`focus`, `dragging`, `disabled`), a node, whose `color` fills it (`selected`, `group`), what lies out of view and the outline of the view, whose `color` paints them.'],
];

const MAP = [
    ['diagram', '`Bind<Diagram | null>`', '`null`', 'The diagram the map shows and moves the view of.'],
    ['label', '`Bind<string>`', 'The kit string “Diagram map”', 'The accessible name of the map.'],
];

export default function DiagramApiPage() {
    return (
        <>
            <p class="lead">
                <Rich text="The props, members, events, styling hooks and design tokens of `Diagram` and `DiagramMap`." />
            </p>

            <Section anchor="api" title="API reference">
                <h3>
                    <Rich text="Props" />
                </h3>
                <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
                <h3>
                    <Rich text="Properties and methods" />
                </h3>
                <ApiTable head={['Member', 'Type', 'Description']} rows={MEMBERS} />
                <h3>
                    <Rich text="Method options" />
                </h3>
                <ApiTable head={['Option', 'Type', 'Default', 'Description']} rows={OPTIONS} />
                <h3>
                    <Rich text="Types" />
                </h3>
                <ApiTable head={['Type', 'Shape', 'Description']} rows={TYPES} />
                <h3>
                    <Rich text="Events" />
                </h3>
                <ApiTable head={['Event', 'Type', 'Description']} rows={EVENTS} />
                <h3>
                    <Rich text="DiagramMap" />
                </h3>
                <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={MAP} />
                <h3>
                    <Rich text="Commands" />
                </h3>
                <ApiTable head={['Command', 'Keys', 'Description']} rows={COMMANDS} />
                <h3>
                    <Rich text="Styling hooks" />
                </h3>
                <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
                <h3>
                    <Rich text="Design tokens" />
                </h3>
                <ApiTable head={['Token', 'Description']} rows={TOKENS} />
            </Section>
        </>
    );
}
