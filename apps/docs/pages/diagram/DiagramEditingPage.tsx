import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Editing from './examples/Editing';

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
        </>
    );
}
