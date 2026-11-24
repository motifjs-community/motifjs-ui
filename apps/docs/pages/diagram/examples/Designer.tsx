import { reactive, untracked } from '@motifx/core';
import { jsonSchema } from '@motifx-community/data';
import { Button, Diagram, FormLayout, Stack, cardKind, schemaItems, type DiagramNodeKind } from '@motifx-community/ui';
import { define, namesOf, problemsOf, runFlow, wayOf, type Flow } from './DesignerFlow';
import { STEPS, type StepNode } from './DesignerSteps';

type Settings = Record<string, unknown>;

/** A glyph of the kit, drawn by the design language in use. */
const glyph = (name: string) => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;

/** The kinds of the diagram, one for each kind of step: a card with its ports, and what it is set to under its title. */
const kinds: Record<string, DiagramNodeKind<StepNode>> = {};
for (const [name, kind] of Object.entries(STEPS)) {
    kinds[name] = cardKind<StepNode>({ ports: kind.ports, subtitle: (node) => kind.line(node.settings) });
}

/** A step of a kind, with its icon. */
function stepOf(id: string, kind: string, settings: Settings): StepNode {
    return { id, x: 0, y: 0, kind, text: STEPS[kind].title, icon: glyph(STEPS[kind].icon), settings };
}

/** The flow the designer starts with. */
const startFlow = (): Flow => ({
    nodes: [
        stepOf('orders1', 'orders', { state: 'open' }),
        stepOf('discount1', 'discount', { amount: 'sum(steps.orders1.rows, r => r.total)', percent: 10 }),
        stepOf('message1', 'message', {
            text: '{{ count(steps.orders1.rows) }} orders, {{ steps.discount1.amount }} in all.',
        }),
    ],
    edges: [wayOf('orders1', 'discount1'), wayOf('discount1', 'message1')],
});

/** A designer of small flows: its steps are cards, their settings a form, and what it makes a definition that runs. */
export default function Designer() {
    const s = reactive({
        selected: null as string | null,
        revision: 0,
        running: false,
        shown: 'Select a step, or run the flow.',
    });
    const flow = startFlow();
    let diagram!: Diagram<StepNode>;

    /** Adds a step after the one selected, as a step of the history. */
    const add = (kind: string) => {
        const after = flow.nodes.find((node) => node.id === s.selected);
        const free = after && !flow.edges.some((edge) => edge.source === after.id);
        const takes = STEPS[kind].ports.some((port) => port.id === 'in');
        let n = 1;
        while (flow.nodes.some((node) => node.id === `${kind}${n}`)) n++;
        const node = stepOf(`${kind}${n}`, kind, jsonSchema.defaults(STEPS[kind].settings) as Settings);
        node.x = after ? after.x + (diagram.nodeRect(after.id)?.width ?? 0) + 80 : 0;
        node.y = after ? after.y : 120;
        const way = free && takes ? wayOf(after.id, node.id) : null;
        const redo = () => {
            flow.nodes.push(node);
            if (way) flow.edges.push(way);
        };
        const undo = () => {
            flow.nodes.splice(flow.nodes.indexOf(node), 1);
            if (way) flow.edges.splice(flow.edges.indexOf(way), 1);
        };
        redo();
        diagram.refresh();
        diagram.record({ undo, redo, nodes: [node] });
        diagram.select({ nodes: [node.id] });
        diagram.centerOn(node.id, { animate: true });
    };

    /** The form of a step: what is typed shows on its card at once, and the form left makes it one step of the history. */
    const formOf = (node: StepNode) => {
        let form: FormLayout<Settings> | null = null;
        let before = JSON.stringify(node.settings);
        const write = (settings: string) => {
            for (const name of Object.keys(node.settings)) delete node.settings[name];
            Object.assign(node.settings, JSON.parse(settings));
            before = settings;
            form?.refresh();
        };
        const record = () => {
            const was = before;
            const now = JSON.stringify(node.settings);
            if (now === was) return;
            before = now;
            diagram.record({ undo: () => write(was), redo: () => write(now), nodes: [node] });
        };
        // The names are a function: the editors follow the connections.
        const names = () => {
            void s.revision;
            return namesOf(flow, node.id);
        };
        const editorProps = { expression: { schema: names }, template: { schema: names } };
        return (
            <FormLayout<Settings>
                ref={(f: FormLayout<Settings>) => (form = f)}
                label={node.text}
                readOnly={() => s.running}
                data={node.settings}
                items={schemaItems(STEPS[node.kind].settings, { editorProps })}
                onFieldChanged={() => diagram.refresh()}
                onfocusout={record}
            />
        );
    };

    const run = async () => {
        for (const node of flow.nodes) diagram.setNodeStatus(node.id, null);
        const [problem] = problemsOf(flow);
        if (problem) {
            s.shown = problem.text;
            diagram.select({ nodes: [problem.node] });
            return;
        }
        s.running = true;
        const given = await runFlow(define(flow), {
            show: (id, status, text) => diagram.setNodeStatus(id, status, text),
        });
        s.running = false;
        s.shown = JSON.stringify(given, null, 2);
    };

    const showDefinition = () => {
        s.shown = JSON.stringify(define(flow), null, 2);
    };

    return (
        <Stack gap="md" class="docs-wide docs-designer">
            <Stack orientation="horizontal" gap="sm" wrap align="center">
                {Object.entries(STEPS).map(([name, kind]) => (
                    <Button
                        key={name}
                        text={kind.title}
                        icon={() => glyph('plus')}
                        variant="outline"
                        disabled={() => s.running}
                        onclick={() => add(name)}
                    />
                ))}
                <Button text="Run" tone="accent" disabled={() => s.running} onclick={() => void run()} />
                <Button text="Show the definition" variant="outline" onclick={showDefinition} />
            </Stack>
            <Diagram
                ref={(d: Diagram<StepNode>) => (diagram = d)}
                label="Flow"
                nodes={flow.nodes}
                edges={flow.edges}
                kinds={kinds}
                edgePath="curve"
                autoLayout
                layoutOptions={{ direction: 'right' }}
                autoFit
                readOnly={() => s.running}
                onSelectionChanged={(e) => (s.selected = e.nodes.length === 1 ? e.nodes[0].id : null)}
                onHistoryChanged={() => s.revision++}
            />
            {() => {
                const node = flow.nodes.find((one) => one.id === s.selected);
                return node ? untracked(() => formOf(node)) : <p>Select a step to set it up.</p>;
            }}
            <pre class="docs-designer-shown" tabindex="0" aria-label="What the flow gives">
                {() => s.shown}
            </pre>
        </Stack>
    );
}
