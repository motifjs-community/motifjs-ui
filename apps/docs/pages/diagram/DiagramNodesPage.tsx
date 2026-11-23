import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Groups from './examples/Groups';
import Kinds from './examples/Kinds';
import Styles from './examples/Styles';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function DiagramNodesPage() {
    return (
        <>
            <p class="lead">
                <Rich text="What a node holds and how it looks: kinds of node of the app’s own with any control of the kit inside, groups, lanes and notes, resizing, and the app’s own classes and styles on top of the design tokens." />
            </p>

            <Section anchor="kinds" title="Node kinds and controls">
                <p>
                    <Rich text="A node names its kind in `kind`, and `kinds` gives each kind its content: any control of the kit, made with JSX or in code, once per node. `update` writes what changed when the node is drawn again, after `refresh()`, an undo or a resize; content bound to reactive fields of the app needs none. A kind also gives the ports, classes, size limits and resizing of its nodes. [Custom nodes](/diagram/custom-nodes) builds kinds step by step." />
                </p>
                <p>
                    <Rich text="A press on a control inside a node belongs to the control, so the node does not move while the user types, clicks or flips a switch. `context.dragHandle(part)` makes one part, such as a title bar, the only place that drags the node; elsewhere a press only selects it." />
                </p>
                <Example stack files={code('Kinds.tsx')}>
                    <Kinds />
                </Example>
            </Section>

            <Section anchor="groups" title="Groups, lanes and notes">
                <p>
                    <Rich text="Three kinds are built in. A `group` holds other nodes under a header, and a `lane` holds them beside a title that runs down its side; a node names the group it is in with `parent`. Its `x` and `y` stay in diagram units. The user drops a node into a group and drags it out again, and a group moves with everything inside it. A `note` is text on the diagram without ports." />
                </p>
                <p>
                    <Rich text="The button in a header collapses the group: the nodes inside leave the surface and the selection, and their connections end at the group until it opens. `setCollapsed(id, collapsed)` does the same from code, and `onNodeToggled` reports both. Deleting, copying or duplicating a group takes the nodes inside it along." />
                </p>
                <Example stack files={code('Groups.tsx')}>
                    <Groups />
                </Example>
            </Section>

            <Section anchor="resizing" title="Resizing">
                <p>
                    <Rich text="A selected node whose kind or own `resizable` allows it has a handle at each corner and takes the pointer along each side. A resize writes `x`, `y`, `width` and `height`, keeps the node at least the size its kind allows, snaps to the grid with `snapToGrid`, and is a step of the history; an undo gives back the size the node had, or none. Alt and an arrow key resize the node under the keys. `onNodeResizing` can cancel a resize, and `onNodeResized` reports it." />
                </p>
            </Section>

            <Section anchor="styles" title="Styles">
                <p>
                    <Rich text="`cssClass` and `style` add the app’s own classes and CSS properties to a node or a connection, and a connection also takes a `color` and a `width`. Change them in place and call `refresh()`: only what changed is written. The look of every part is also set by the design tokens below." />
                </p>
                <Example stack files={code('Styles.tsx')}>
                    <Styles />
                </Example>
            </Section>
        </>
    );
}
