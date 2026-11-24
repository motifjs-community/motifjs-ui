import { expression, jsonSchema } from '@motifx-community/data';
import { expressionProblemText, type DiagramData, type DiagramEdge, type DiagramPort } from '@motifx-community/ui';
import type { AutomationContext, AutomationNode } from '../automation/automation-node';
import { AutomationScope } from '../automation/scope';
import { STEP_TYPES } from '../automation/step-types';
import { t } from '../locale';
import type { Problem } from '../model/problem';
import { selectOf } from '../sql/select-query';
import { freeProblemId, type CheckedItem } from './checked-item';
import { checkTables } from './table-rules';

type Schema = jsonSchema.JsonSchema;

/** What each type of connection reaches, as the studio says it. */
const CONNECTION_NAMES: Record<string, () => string> = { database: () => t('Database'), email: () => t('Email account'), http: () => t('Service') };

/** The title of the field a path of settings names, down its schema. */
function fieldTitle(schema: Schema, path: readonly (string | number)[]): string {
    let at: Schema | undefined = schema;
    const titles: string[] = [];
    for (const key of path) {
        at = typeof key === 'string' ? at?.properties?.[key] : at?.items;
        titles.push(at?.title ?? String(key));
    }
    return titles.join(' › ');
}

/** A problem of a setting, as the studio says it. */
function settingText(problem: jsonSchema.SchemaProblem, field: string): string {
    switch (problem.code) {
        case 'required':
            return t('{field} is required.', { field });
        case 'minimum':
            return t('{field} is less than {limit}.', { field, limit: problem.params.limit });
        case 'maximum':
            return t('{field} is more than {limit}.', { field, limit: problem.params.limit });
        case 'minLength':
            return t('{field} is too short.', { field });
        case 'maxLength':
            return t('{field} is too long.', { field });
        case 'enum':
            return t('{field} is not one of its choices.', { field });
        default:
            return t('{field} is not written as it should be.', { field });
    }
}

/** Whether the runtime takes a value: a time zone, a culture. */
function taken(read: () => unknown): boolean {
    try {
        read();
        return true;
    } catch {
        return false;
    }
}

/** The settings of a timer the runtime does not take: a time zone or a culture it does not know. */
function unknownSettings(settings: Record<string, unknown>): string[] {
    const { timeZone, culture } = settings;
    const found: string[] = [];
    if (typeof timeZone === 'string' && timeZone && !taken(() => new Intl.DateTimeFormat('en', { timeZone }))) found.push('timeZone');
    if (typeof culture === 'string' && culture && !taken(() => Intl.getCanonicalLocales(culture))) found.push('culture');
    return found;
}

const isJson = (text: string) => taken(() => JSON.parse(text));

/** The ports of a step's kind that go one way: `source` the ways out, `target` the ways in. */
const portsOf = (node: AutomationNode, direction: 'source' | 'target'): DiagramPort[] => (STEP_TYPES[node.kind]?.ports ?? []).filter((port) => port.direction === direction);

/** The port a connection leaves or reaches a step by: the one it names, or the step's first that way. */
function endPort(node: AutomationNode, named: string | undefined, direction: 'source' | 'target'): DiagramPort | undefined {
    const ports = portsOf(node, direction);
    return named === undefined ? ports[0] : ports.find((port) => port.id === named);
}

/**
 * The problems of an automation: an error where it cannot run, a warning where it runs but may not do what is meant. An
 * empty automation has none yet.
 *
 * - `A001` no timer; `A002` a second timer; `A003` no end (warning).
 * - `A004` a step no timer reaches; `A005` a way out of a step that leads nowhere.
 * - `A006` a connection that does not fit the ports of its steps.
 * - `A007` a setting that does not fit its kind's schema.
 * - `A008` an expression that does not read or check with the names the step sees (a warning where a value may be null).
 * - `A009` a loop that does not come back to itself, or a way back into it from outside.
 * - `A010` a connection name the solution does not have, or of another type.
 * - `A011` a step without a name (warning).
 * - `A012` a way out that goes to more than one step.
 * - `A013` a query step whose diagram makes no query.
 * - `A014` a sample answer that is not JSON (warning).
 */
export function checkAutomation(item: CheckedItem, data: DiagramData, context: AutomationContext): Problem[] {
    const nodes = (data.nodes as AutomationNode[]).filter((node) => node.kind in STEP_TYPES);
    const edges = data.edges ?? [];
    const found: Problem[] = [];
    const ids = new Set<string>();
    if (!nodes.length) return found;
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const nameOf = (node: AutomationNode | undefined) => (node ? node.text || node.id : '');
    const add = (severity: Problem['severity'], code: string, text: string, at: { node?: AutomationNode; edge?: DiagramEdge; key?: string } = {}) =>
        found.push({
            id: freeProblemId(ids, `${item.id}:${code}:${at.node?.id ?? at.edge?.id ?? ''}:${at.key ?? ''}`),
            severity,
            code,
            text,
            item: item.id,
            itemName: item.name,
            place: at.node ? nameOf(at.node) : at.edge ? `${nameOf(byId.get(at.edge.source))} → ${nameOf(byId.get(at.edge.target))}` : '',
            ...(at.node ? { node: at.node.id } : {}),
            ...(at.edge ? { edge: at.edge.id } : {})
        });
    const scope = new AutomationScope(nodes, edges, context);
    const timers = nodes.filter((node) => node.kind === 'timer');

    if (!timers.length) add('error', 'A001', t('The automation has no timer to start it.'));
    for (const extra of timers.slice(1)) add('error', 'A002', t('{name} is a second timer: an automation has one.', { name: nameOf(extra) }), { node: extra });
    if (!nodes.some((node) => node.kind === 'end')) add('warning', 'A003', t('The automation has no end.'));

    for (const edge of edges) {
        const source = byId.get(edge.source);
        const target = byId.get(edge.target);
        const out = source && endPort(source, edge.sourcePort, 'source');
        const into = target && endPort(target, edge.targetPort, 'target');
        if (!out || !into || (out.type ?? '') !== (into.type ?? '')) add('error', 'A006', t('A connection does not fit the ports of its steps.'), { edge });
    }

    for (const node of nodes) {
        const type = STEP_TYPES[node.kind];
        if (timers.length && !scope.reached.has(node.id)) add('error', 'A004', t('{name} cannot be reached from the timer.', { name: nameOf(node) }), { node });
        // Each way out goes somewhere.
        const outs = portsOf(node, 'source');
        for (const port of outs) {
            const leaves = edges.filter((edge) => edge.source === node.id && (edge.sourcePort ?? outs[0].id) === port.id).length;
            if (leaves > 1) add('error', 'A012', t('A way out of {name} goes to {count} steps: one way leads to one step.', { name: nameOf(node), count: leaves }), { node, key: port.id });
            if (leaves) continue;
            const text = port.label ? t('The {way} way of {name} leads nowhere.', { way: port.label, name: nameOf(node) }) : t('Nothing comes after {name}: join it to a step or an end.', { name: nameOf(node) });
            add('error', 'A005', text, { node, key: port.id });
        }
        if (!node.text?.trim()) add('warning', 'A011', t('A step has no name.'), { node });

        // Its settings, against the schema of its kind.
        const schema = type.settings(node, context);
        const settings = node.settings ?? {};
        for (const problem of jsonSchema.validate(schema, settings).problems) {
            add('error', 'A007', t('{name}: {problem}', { name: nameOf(node), problem: settingText(problem, fieldTitle(schema, problem.path)) }), { node, key: problem.path.join('.') });
        }
        for (const key of node.kind === 'timer' ? unknownSettings(settings) : []) {
            add('error', 'A007', t('{name}: {problem}', { name: nameOf(node), problem: t('{field} is not one the system knows.', { field: fieldTitle(schema, [key]) }) }), { node, key: `${key}:unknown` });
        }
        if (node.kind === 'query') {
            const diagram = context.diagrams.find((d) => d.name === settings.diagram);
            const errors = diagram ? checkTables({ id: diagram.name, name: diagram.name }, diagram.data).some((p) => p.severity === 'error') : false;
            if (diagram && (errors || !selectOf(diagram.data))) {
                const values = { name: nameOf(node), diagram: diagram.name };
                add('error', 'A013', errors ? t('{diagram}, whose query {name} runs, has errors.', values) : t('{diagram}, whose query {name} runs, gives no column: tick the columns of its query.', values), { node });
            }
        }
        if (node.kind === 'http' && typeof settings.sampleBody === 'string' && settings.sampleBody.trim() && !isJson(settings.sampleBody)) {
            add('warning', 'A014', t('The sample answer of {name} is not JSON: a run reads it as a text.', { name: nameOf(node) }), { node });
        }
        // Its expressions, with the names the step sees; its connections, among the solution's.
        const names = scope.namesOf(node.id);
        for (const [key, field] of Object.entries(schema.properties ?? {})) {
            const fields: [string, Schema, unknown][] = field.properties
                ? Object.entries(field.properties).map(([inner, sub]) => [`${key}.${inner}`, sub, (settings[key] as Record<string, unknown> | undefined)?.[inner]])
                : [[key, field, settings[key]]];
            for (const [path, sub, value] of fields) {
                const editor = sub['x-editor'];
                const title = sub.title ?? path;
                if ((editor === 'expression' || editor === 'template') && typeof value === 'string' && value.trim()) {
                    const read = editor === 'template' ? expression.parseTemplate(value) : expression.parse(value);
                    const expect = (sub['x-editorProps'] as { expect?: string } | undefined)?.expect;
                    const problems = read.tree ? expression.check(read.tree, names, expect ? { expect } : {}).problems : read.problems;
                    const first = problems.find((p) => p.severity === 'error') ?? problems[0];
                    if (first) add(first.severity, 'A008', t('{name}: {field}: {problem}', { name: nameOf(node), field: title, problem: expressionProblemText(first) }), { node, key: path });
                }
                if (editor === 'connection' && typeof value === 'string' && value) {
                    const wanted = (sub['x-editorProps'] as { connectionType?: string } | undefined)?.connectionType;
                    const known = context.connections.find((c) => c.name === value);
                    if (!known) add('error', 'A010', t('{name} uses the connection {connection}, which the solution does not have.', { name: nameOf(node), connection: value }), { node, key: path });
                    else if (wanted && known.type !== wanted) add('error', 'A010', t('{name} uses {connection} as a {type} connection, which it is not.', { name: nameOf(node), connection: value, type: CONNECTION_NAMES[wanted]?.() ?? wanted }), { node, key: path });
                }
            }
        }

        // A loop comes back to itself, and only from its body.
        if (node.kind === 'forEach') {
            const back = edges.filter((edge) => edge.target === node.id && edge.targetPort === 'next');
            const body = scope.bodyOf(node.id);
            if (!back.length) add('error', 'A009', t('The loop {name} never comes back to it: join the last step of Each item to Next item.', { name: nameOf(node) }), { node, key: 'next' });
            for (const edge of back) if (!body.has(edge.source)) add('error', 'A009', t('A way comes back to the loop {name} from outside it.', { name: nameOf(node) }), { edge });
        }
    }
    return found;
}
