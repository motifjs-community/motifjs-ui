import { expression, jsonSchema } from '@motifx-community/data';
import { expressionProblemText, type DiagramEdge, type DiagramNodeStatus } from '@motifx-community/ui';
import { STEPS, type StepNode } from './DesignerSteps';

export interface Flow {
    nodes: StepNode[];
    edges: DiagramEdge[];
}

/** What the flow does, without how it looks: what a server reads. */
export interface FlowDefinition {
    format: 'my-flow';
    version: 1;
    steps: { id: string; kind: string; name: string; settings: Record<string, unknown> }[];
    transitions: { from: string; to: string }[];
}

/** The way from a step to the one after it. */
export const wayOf = (from: string, to: string): DiagramEdge => ({
    id: `${from}-${to}`,
    source: from,
    sourcePort: 'out',
    target: to,
    targetPort: 'in',
});

/** The steps that surely ran before a step, the nearest first. Each step has one way in, so it is the way back. */
export function stepsBefore(flow: Flow, id: string): StepNode[] {
    const found: StepNode[] = [];
    for (let at = id; ; ) {
        const way = flow.edges.find((edge) => edge.target === at);
        const step = way && flow.nodes.find((node) => node.id === way.source);
        if (!step || found.includes(step)) return found;
        found.push(step);
        at = step.id;
    }
}

/** The names a step's expressions read, and their types. */
export function namesOf(flow: Flow, id: string): expression.Schema {
    const fields: Record<string, expression.Type> = {};
    for (const step of stepsBefore(flow, id)) fields[step.id] = STEPS[step.kind].gives;
    return { steps: { name: 'object', fields } };
}

/** The reading of a setting written as an expression or a template; `null` for a setting that is a plain value. */
function readingOf(field: jsonSchema.JsonSchema | undefined, value: unknown): expression.ParseResult | null {
    const editor = field?.['x-editor'];
    if (typeof value !== 'string' || (editor !== 'expression' && editor !== 'template')) return null;
    return editor === 'template' ? expression.parseTemplate(value) : expression.parse(value);
}

/** What keeps the flow from running, and at which step. */
export function problemsOf(flow: Flow): { node: string; text: string }[] {
    const found: { node: string; text: string }[] = [];
    for (const node of flow.nodes) {
        const kind = STEPS[node.kind];
        const add = (text: string) => found.push({ node: node.id, text: `${node.text}: ${text}` });
        const wantsIn = kind.ports.some((port) => port.direction === 'target');
        if (wantsIn && !flow.edges.some((edge) => edge.target === node.id)) add('Nothing leads to it.');
        for (const problem of jsonSchema.validate(kind.settings, node.settings).problems) add(problem.message);
        const names = namesOf(flow, node.id);
        for (const [name, field] of Object.entries(kind.settings.properties ?? {})) {
            const read = readingOf(field, node.settings[name]);
            if (!read) continue;
            const { expect } = (field['x-editorProps'] ?? {}) as { expect?: string };
            const { problems } = read.tree ? expression.check(read.tree, names, { expect }) : read;
            for (const problem of problems) add(`${field.title}: ${expressionProblemText(problem)}`);
        }
    }
    return found;
}

/** The definition of a flow with no problem: an expression is kept as its tree, which a server works out. */
export function define(flow: Flow): FlowDefinition {
    return {
        format: 'my-flow',
        version: 1,
        steps: flow.nodes.map((node) => {
            const fields = STEPS[node.kind].settings.properties ?? {};
            const settings: Record<string, unknown> = {};
            for (const [name, value] of Object.entries(node.settings)) {
                settings[name] = readingOf(fields[name], value)?.tree ?? value;
            }
            return { id: node.id, kind: node.kind, name: node.text ?? '', settings };
        }),
        transitions: flow.edges.map((edge) => ({ from: edge.source, to: edge.target })),
    };
}

const isTree = (value: unknown): value is expression.Tree =>
    typeof value === 'object' && value !== null && 'root' in value && 'source' in value;

/** Settings with each expression turned into something else: its text, or its value. */
function turned(settings: Record<string, unknown>, into: (tree: expression.Tree) => unknown): Record<string, unknown> {
    return Object.fromEntries(Object.entries(settings).map(([name, value]) => [name, isTree(value) ? into(value) : value]));
}

/** The flow of a definition, to open it again: an expression as its text. Its steps have no place yet, so lay them out. */
export function flowOf(definition: FlowDefinition): Flow {
    return {
        nodes: definition.steps.map((step) => ({
            id: step.id,
            x: 0,
            y: 0,
            kind: step.kind,
            text: step.name,
            settings: turned(step.settings, (tree) => tree.source),
        })),
        edges: definition.transitions.map((way) => wayOf(way.from, way.to)),
    };
}

/** What a run tells as it goes: each step's status, and what it gave. */
export interface RunOptions {
    show: (id: string, status: DiagramNodeStatus, text?: string) => void;
    /** How long a step shows before it does its work, in milliseconds. */
    pause?: number;
}

/** Runs a definition from the step nothing leads to, and gives what each step gave. A step that fails ends it. */
export async function runFlow(definition: FlowDefinition, options: RunOptions): Promise<Record<string, unknown>> {
    const { show, pause = 600 } = options;
    const given: Record<string, unknown> = {};
    const reached = new Set(definition.transitions.map((way) => way.to));
    let at = definition.steps.find((step) => !reached.has(step.id));
    while (at) {
        const step = at;
        show(step.id, 'running');
        await new Promise((done) => setTimeout(done, pause));
        try {
            const settings = turned(step.settings, (tree) => expression.evaluate(tree, { steps: given }));
            given[step.id] = STEPS[step.kind].run(settings);
            show(step.id, 'done');
        } catch (error) {
            show(step.id, 'error', error instanceof Error ? error.message : String(error));
            break;
        }
        const way = definition.transitions.find((one) => one.from === step.id);
        at = definition.steps.find((one) => one.id === way?.to);
    }
    return given;
}
