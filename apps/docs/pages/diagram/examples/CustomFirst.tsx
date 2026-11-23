import { reactive, type ComponentBase } from '@motifx/core';
import { Avatar, Button, Diagram, Stack, type DiagramEdge, type DiagramNode, type DiagramNodeKind } from '@motifx-community/ui';

/** A node of the app's own: `text` is the person's name, on the card and to a screen reader, and `data` the rest. */
interface Person extends DiagramNode {
    data: { role: string };
}

/** What each card shows, by the node's content area: `update` copies the node's fields into it. */
const shown = new WeakMap<ComponentBase, { name: string; role: string }>();

/** A kind of node: a card made once per node, its look from a class of the app, written again on `refresh()`. */
const kinds: Record<string, DiagramNodeKind<Person>> = {
    person: {
        cssClass: 'org-person',
        content: (context) => {
            const card = reactive({ name: context.node.text ?? '', role: context.node.data.role });
            shown.set(context.host, card);
            return (
                <Stack orientation="horizontal" gap="sm" align="center">
                    <Avatar name={() => card.name} tone="auto" size="sm" />
                    <Stack gap="xxs">
                        <strong>{() => card.name}</strong>
                        <small>{() => card.role}</small>
                    </Stack>
                </Stack>
            );
        },
        update: (context) => {
            const card = shown.get(context.host)!;
            card.name = context.node.text ?? '';
            card.role = context.node.data.role;
        },
    },
};

export default function CustomFirst() {
    const nodes: Person[] = [
        { id: 'ada', x: 0, y: 70, kind: 'person', text: 'Ada Lovelace', data: { role: 'Head of engineering' } },
        { id: 'grace', x: 300, y: 0, kind: 'person', text: 'Grace Hopper', data: { role: 'Compilers' } },
        { id: 'alan', x: 300, y: 140, kind: 'person', text: 'Alan Turing', data: { role: 'Research' } },
    ];
    const edges: DiagramEdge[] = [
        { id: 'a', source: 'ada', target: 'grace' },
        { id: 'b', source: 'ada', target: 'alan' },
    ];
    let diagram!: Diagram<Person>;

    return (
        <Stack gap="md" class="docs-wide">
            <Stack orientation="horizontal" gap="sm" wrap>
                <Button
                    text="Promote Alan"
                    variant="outline"
                    onclick={() => {
                        // Plain data changed in code: `refresh()` draws the node again, and `update` writes it.
                        nodes[2].data.role = 'Head of research';
                        diagram.refresh();
                    }}
                />
            </Stack>
            <Diagram ref={(d: Diagram<Person>) => (diagram = d)} label="Team" nodes={nodes} edges={edges} kinds={kinds} autoFit />
        </Stack>
    );
}
