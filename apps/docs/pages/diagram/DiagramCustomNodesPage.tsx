import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import CustomControls from './examples/CustomControls';
import CustomFirst from './examples/CustomFirst';
import CustomInCode from './examples/CustomInCode';
import CustomPorts from './examples/CustomPorts';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const FIRST = `interface Person extends DiagramNode {
    data: { role: string };
}

const kinds: Record<string, DiagramNodeKind<Person>> = {
    person: {
        cssClass: 'org-person',
        content: (context) => (
            <Stack orientation="horizontal" gap="sm" align="center">
                <Avatar name={context.node.text ?? ''} tone="auto" size="sm" />
                <strong>{context.node.text}</strong>
            </Stack>
        ),
    },
};

const nodes: Person[] = [
    { id: 'ada', x: 0, y: 0, kind: 'person', text: 'Ada Lovelace', data: { role: 'Head of engineering' } },
];

<Diagram label="Team" nodes={nodes} edges={edges} kinds={kinds} />`;

const LOOK = `.mx-diagram__node.org-person {
    border-inline-start: 4px solid var(--mx-color-accent-solid);
}

.mx-diagram__node.org-person[data-selected] {
    background: var(--mx-color-accent-subtle);
}`;

const UPDATE = `const shown = new WeakMap<ComponentBase, { role: string }>();

person: {
    content: (context) => {
        const card = reactive({ role: context.node.data.role });
        shown.set(context.host, card);
        return <small>{() => card.role}</small>;
    },
    update: (context) => {
        shown.get(context.host)!.role = context.node.data.role;
    },
}

// Elsewhere, when the data comes:
nodes[2].data.role = 'Head of research';
diagram.refresh();`;

const REACTIVE = `content: (context) => {
    const d = reactive(context.node.data);
    return <NumberBox label="In stock" min={0} x-model={() => d.stock} />;
}`;

export default function DiagramCustomNodesPage() {
    return (
        <>
            <p class="lead">
                <Rich text="A node of the app’s own is a node kind: the node names it in `kind`, and the diagram’s `kinds` says what the nodes of that kind hold, which ports they have, how they look and how large they are. These recipes build kinds step by step, from a card that shows data to nodes with controls, ports of their own and content made without JSX." />
            </p>

            <Section anchor="first" title="A first kind">
                <p>
                    <Rich text="A kind takes four steps. Give the node’s data a type that extends `DiagramNode`; name the kind in each node’s `kind`; give `kinds` the kind’s `content`, which makes the content of each node once and returns a component made with JSX or in code, or a text; and give the kind a `cssClass` for its look." />
                </p>
                <Code lang="tsx" code={FIRST} />
                <p>
                    <Rich text="The content takes the place of the node’s text on the surface, but `text` is still what a screen reader calls the node: give it the node’s name. A name the user changes inside the content is given with `context.label(() => d.name)`, and the node follows it as the data changes. The node keeps its frame, its ports, its selection and its keys from the diagram; the class adds to them. `[data-selected]` marks a selected node, `[data-active]` the node under the keys." />
                </p>
                <Code lang="css" code={LOOK} />
                <Example stack files={code('CustomFirst.tsx')}>
                    <CustomFirst />
                </Example>
            </Section>

            <Section anchor="data" title="Data that changes">
                <p>
                    <Rich text="Data the app changes in code, as it comes from a server, is written by the kind’s `update`. The diagram calls it whenever it draws the node again: after `refresh()`, `reState()`, an undo or a resize. Keep what the content shows in a reactive object of its own, and let `update` copy the node’s fields into it; the bindings write only what changed. Promote Alan in the team above works this way." />
                </p>
                <Code lang="tsx" code={UPDATE} />
                <p>
                    <Rich text="Data the user changes inside the node is simplest as a reactive object: `reactive(context.node.data)` gives the same object for the same data each time, and what it is given is written to the node’s own `data`. The controls bind to it, and neither `update` nor `refresh()` is needed. Another part of the page shares the data the same way, with `reactive(node.data)`." />
                </p>
                <Code lang="tsx" code={REACTIVE} />
                <p>
                    <Rich text="Keep `data` plain: numbers, texts, lists and objects. `save()`, the clipboard, duplicating and `load()` copy nodes through JSON, so a copy or a loaded node has plain data of its own, and its content makes its own reactive object. A function, a class instance or a component kept in `data` does not survive the copy." />
                </p>
            </Section>

            <Section anchor="controls" title="Controls inside a node">
                <p>
                    <Rich text="Any control of the kit goes inside a node. A press on a control belongs to the control, so the node does not move while the user clicks, types or flips a switch. The keys typed in a text field belong to the field: undo, select all, the clipboard and Delete work on its text, and the commands of the diagram wait until focus leaves it." />
                </p>
                <p>
                    <Rich text="`context.dragHandle(part)` makes one part, such as a title bar, the only place a press drags the node from; elsewhere a press only selects it. `context.selected` tells whether the node is selected when its content is made or written, and `context.diagram` is the diagram, to call its methods." />
                </p>
                <Example stack files={code('CustomControls.tsx')}>
                    <CustomControls />
                </Example>
            </Section>

            <Section anchor="ports" title="Ports">
                <p>
                    <Rich text="A kind gives its nodes their ports in `ports`: a list for every node of the kind, or a function that makes them from the node, read again whenever the node is drawn. A port has an `id`, a `side` or several, an `offset` along the side, a `direction` (`source` starts connections, `target` ends them, `both` does both), a `type` that joins only ports of the same type, and `maxConnections`. A node’s own `ports` take the place of its kind’s." />
                </p>
                <p>
                    <Rich text="`context.anchor(id, part)` stands a port beside a part of the content, such as a row of a list, and keeps it there as the content changes; `null` gives the port back to its `offset`. In the switch below each case is a row with a port of its own: Add a case adds a case to the data and calls `refresh()`, which reads the ports again." />
                </p>
                <Example stack files={code('CustomPorts.tsx')}>
                    <CustomPorts />
                </Example>
            </Section>

            <Section anchor="size" title="Size, resizing and groups">
                <p>
                    <Rich text="Without `width` and `height` a node takes the size of its content; with them it keeps that size. A kind with `resizable` lets the user resize its nodes by the handles of a selected node, no smaller than `minWidth` and `minHeight`, and `update` runs after each resize. A kind with `group` holds other nodes, and one with `collapsible` collapses to its header, as the built-in kinds in [Groups, lanes and notes](/diagram/nodes#groups) do. A kind of the app’s own with the name of a built-in one takes its place." />
                </p>
            </Section>

            <Section anchor="code" title="Content made in code">
                <p>
                    <Rich text="Without JSX, `content` makes the content in code: it returns a control of the kit, or adds controls to `context.host.controls` and returns nothing. A property of a control takes a function, which keeps it bound to reactive data, as in JSX." />
                </p>
                <Example stack files={code('CustomInCode.ts')}>
                    <CustomInCode />
                </Example>
            </Section>
        </>
    );
}
