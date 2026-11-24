import { expression, type jsonSchema } from '@motifx-community/data';
import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import { CONNECTION_TYPES, type ConnectionType, type SolutionConnection } from '../model/connection';
import type { ReadSolutionFile } from '../model/solution-file';
import type { SolutionItem } from '../model/solution-item';
import { selectOf } from '../sql/select-query';
import type { SqlSelect } from '../sql/sql-ast';
import { AUTOMATION_KINDS, type AutomationContext, type AutomationNode, type AutomationStepKind } from './automation-node';
import { AutomationScope, typeOfExpression } from './scope';
import { STEP_TYPES } from './step-types';

type Schema = jsonSchema.JsonSchema;

/**
 * An automation as it runs, with nothing of how it looks: what the studio gives a server, and what its own run works on.
 * It is plain data, kept and sent as JSON.
 *
 * A run starts at the trigger and goes on along the transitions. Its expressions read `trigger.at` (the moment it
 * started), `steps.<id>` (what a step that ran gave), `vars.<name>`, and in a loop `item` and `index`.
 */
export interface AutomationDefinition {
    format: 'flowstudio.automation';
    /** The shape of the definition, for what reads it. */
    version: 1;
    name: string;
    description: string;
    /** The id of the step that starts it: its timer. */
    trigger: string;
    /** The steps, each after one that leads to it; which of them run, the transitions say. */
    steps: DefinitionStep[];
    transitions: DefinitionTransition[];
    /** The variables its steps set, and the types of their values. */
    variables: { name: string; type: expression.Type }[];
    /** The connections its steps name: names and types, whose addresses and secrets the server knows. */
    connections: DefinitionConnection[];
}

/** A step: what it does (`kind`), with which settings, and the type of what it gives. */
export interface DefinitionStep {
    id: string;
    kind: AutomationStepKind;
    name: string;
    /** By the schema of its kind; the ones left empty are not there. */
    settings: Record<string, DefinitionValue>;
    /** The type of `steps.<id>`; `null` for a step that gives nothing. */
    output: expression.Type | null;
    /** The query of a query step, as a tree its database's SQL is written from. */
    query?: SqlSelect;
}

/** A setting: a value, an expression or a template as its tree, or the settings of a group (the parameters of a query). */
export type DefinitionValue = string | number | boolean | expression.Tree | { [name: string]: DefinitionValue };

/** A way from a step to the next: out by `port` (`yes`, `each`), in by `toPort`. A way out leads to one step. */
export interface DefinitionTransition {
    from: string;
    port: string;
    to: string;
    toPort: string;
}

export interface DefinitionConnection {
    name: string;
    type: ConnectionType;
}

const FORMAT = 'flowstudio.automation';
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';

/** Whether a setting is kept as a tree: an expression or a template, whose text is its `source`. */
export function isTree(value: unknown): value is expression.Tree {
    return isRecord(value) && value.version === 1 && isText(value.source) && isRecord(value.root);
}

/** The settings of a step its schema names, the others left out: a value left empty is its default, or is not there. */
function settingsOf(schema: Schema, given: Record<string, unknown>): Record<string, DefinitionValue> {
    const found: Record<string, DefinitionValue> = {};
    for (const [name, field] of Object.entries(schema.properties ?? {})) {
        const value = given[name];
        if (field.properties) {
            const inner = settingsOf(field, isRecord(value) ? value : {});
            if (Object.keys(inner).length) found[name] = inner;
            continue;
        }
        const set = value === undefined || value === null || value === '' ? field.default : value;
        if (set === undefined || set === null) continue;
        const editor = field['x-editor'];
        if (editor !== 'expression' && editor !== 'template') {
            found[name] = set as DefinitionValue;
            continue;
        }
        const source = String(set);
        if (!source.trim()) continue;
        const { tree } = editor === 'template' ? expression.parseTemplate(source) : expression.parse(source);
        if (tree) found[name] = tree;
    }
    return found;
}

/** The connections the settings of steps name, each once, with the type its field asks for. */
function connectionsOf(steps: readonly { schema: Schema; settings: Record<string, DefinitionValue> }[]): DefinitionConnection[] {
    const found: DefinitionConnection[] = [];
    for (const { schema, settings } of steps) {
        for (const [key, field] of Object.entries(schema.properties ?? {})) {
            const name = settings[key];
            if (field['x-editor'] !== 'connection' || !isText(name) || found.some((c) => c.name === name)) continue;
            found.push({ name, type: (field['x-editorProps'] as { connectionType: ConnectionType }).connectionType });
        }
    }
    return found;
}

/**
 * The definition of an automation; `null` for one with no timer. Its steps are in the order the ways lead to them and its
 * transitions in the order of the steps, so two automations drawn differently that run the same give the same. One with
 * errors gives what reads of it: a definition to run is made of one without.
 */
export function automationDefinition(item: { name: string; description: string }, data: DiagramData, context: AutomationContext): AutomationDefinition | null {
    const nodes = (data.nodes as AutomationNode[]).filter((node) => AUTOMATION_KINDS.includes(node.kind));
    const edges = data.edges ?? [];
    const timer = nodes.find((node) => node.kind === 'timer');
    if (!timer) return null;
    const scope = new AutomationScope(nodes, edges, context);
    const ports = (node: AutomationNode, direction: 'source' | 'target') => STEP_TYPES[node.kind].ports.filter((port) => port.direction === direction);

    // The ways out of each step, by the order of its ports; then the steps as those ways lead to them.
    const waysOf = (node: AutomationNode): DefinitionTransition[] => {
        const outs = ports(node, 'source');
        return outs.flatMap((port) =>
            edges.flatMap((edge) => {
                const target = scope.node(edge.target);
                const into = target && ports(target, 'target')[0];
                if (edge.source !== node.id || (edge.sourcePort ?? outs[0].id) !== port.id || !target || !into) return [];
                return [{ from: node.id, port: port.id, to: target.id, toPort: edge.targetPort ?? into.id }];
            })
        );
    };
    const ordered: AutomationNode[] = [timer];
    const transitions: DefinitionTransition[] = [];
    const seen = new Set([timer.id]);
    for (let at = 0; at < ordered.length; at++) {
        for (const way of waysOf(ordered[at])) {
            transitions.push(way);
            if (seen.has(way.to)) continue;
            seen.add(way.to);
            ordered.push(scope.node(way.to)!);
        }
    }

    const variables = new Map<string, expression.Type>();
    const read = ordered.map((node) => {
        const type = STEP_TYPES[node.kind];
        const schema = type.settings(node, context);
        const settings = settingsOf(schema, node.settings ?? {});
        const variable = settings.variable;
        if (node.kind === 'set' && isText(variable)) {
            const given = typeOfExpression(String(node.settings.value ?? ''), scope.namesOf(node.id));
            const before = variables.get(variable);
            variables.set(variable, before ? expression.joinTypes(before, given) : given);
        }
        const diagram = node.kind === 'query' ? context.diagrams.find((d) => d.name === settings.diagram) : undefined;
        const query = diagram ? selectOf(diagram.data) : null;
        const step: DefinitionStep = { id: node.id, kind: node.kind, name: node.text ?? '', settings, output: type.output(node, context), ...(query ? { query } : {}) };
        return { step, schema, settings };
    });
    return {
        format: FORMAT,
        version: 1,
        name: item.name,
        description: item.description,
        trigger: timer.id,
        steps: read.map(({ step }) => step),
        transitions,
        variables: [...variables].map(([name, type]) => ({ name, type })),
        connections: connectionsOf(read)
    };
}

/** The text of the file a definition is kept in. */
export function writeDefinition(definition: AutomationDefinition): string {
    return `${JSON.stringify(definition, null, 2)}\n`;
}

/** Whether a file holds a definition, as it says itself; it may still not read. */
export function isDefinition(text: string): boolean {
    try {
        const file: unknown = JSON.parse(text);
        return isRecord(file) && file.format === FORMAT;
    } catch {
        return false;
    }
}

/** A setting as its field shows it: an expression as its text. */
function writtenAs(value: unknown): unknown {
    if (isTree(value)) return value.source;
    if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([name, inner]) => [name, writtenAs(inner)]));
    return value;
}

/** The step a definition gives, with no place yet; `null` for one that does not read. */
function nodeOf(step: unknown, taken: ReadonlySet<string>): AutomationNode | null {
    if (!isRecord(step) || !isText(step.id) || !IDENTIFIER.test(step.id) || taken.has(step.id)) return null;
    if (!AUTOMATION_KINDS.includes(step.kind as AutomationStepKind) || !isText(step.name) || (step.settings !== undefined && !isRecord(step.settings))) return null;
    return { id: step.id, x: 0, y: 0, kind: step.kind as AutomationStepKind, text: step.name, settings: writtenAs(step.settings ?? {}) as Record<string, unknown> };
}

/**
 * The automation of a definition, as an item of a solution that is laid out when it first shows, and the connections it
 * names; or why it gives none. The definition of what it gives is the same again, as long as the solution has the table
 * diagrams its queries are of; the rules say so where it does not.
 */
export function readDefinition(text: string): ReadSolutionFile {
    let file: unknown;
    try {
        file = JSON.parse(text);
    } catch {
        return { problem: 'It is not a JSON file.' };
    }
    if (!isRecord(file) || file.format !== FORMAT || !Array.isArray(file.steps) || !Array.isArray(file.transitions) || !isText(file.name) || !file.name.trim()) return { problem: 'It is not the definition of an automation.' };
    if (file.version !== 1) return { problem: 'It was written by a newer FlowStudio.' };
    const nodes: AutomationNode[] = [];
    const ids = new Set<string>();
    for (const step of file.steps as unknown[]) {
        const node = nodeOf(step, ids);
        if (!node) return { problem: 'A step in it cannot be read.' };
        ids.add(node.id);
        nodes.push(node);
    }
    const edges: DiagramEdge[] = [];
    const ways = new Set<string>();
    for (const way of file.transitions as unknown[]) {
        if (!isRecord(way) || !isText(way.from) || !isText(way.port) || !isText(way.to) || !isText(way.toPort) || !ids.has(way.from) || !ids.has(way.to)) return { problem: 'A transition in it cannot be read.' };
        const id = `${way.from}.${way.port}`;
        if (ways.has(id)) return { problem: 'A transition in it cannot be read.' };
        ways.add(id);
        edges.push({ id, source: way.from, sourcePort: way.port, target: way.to, targetPort: way.toPort });
    }
    const connections: SolutionConnection[] = (Array.isArray(file.connections) ? (file.connections as unknown[]) : []).flatMap((c) =>
        isRecord(c) && isText(c.name) && CONNECTION_TYPES.includes(c.type as ConnectionType) ? [{ name: c.name, type: c.type as ConnectionType, description: '' }] : []
    );
    const item: SolutionItem = {
        id: 'automation-definition',
        kind: 'automation',
        name: file.name.trim(),
        description: isText(file.description) ? file.description : '',
        data: { nodes, edges },
        placed: false
    };
    return { items: [item], connections };
}
