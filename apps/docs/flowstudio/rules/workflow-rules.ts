import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import { t } from '../locale';
import type { FlowNode } from '../model/flow-node';
import type { Problem } from '../model/problem';
import { freeProblemId, type CheckedItem } from './checked-item';

/** The steps reached from `from` along the connections, `forward` or back against them. */
function reached(from: readonly string[], edges: readonly DiagramEdge[], forward: boolean): Set<string> {
    const found = new Set(from);
    const queue = [...from];
    while (queue.length) {
        const id = queue.shift()!;
        for (const edge of edges) {
            const [here, there] = forward ? [edge.source, edge.target] : [edge.target, edge.source];
            if (here !== id || found.has(there)) continue;
            found.add(there);
            queue.push(there);
        }
    }
    return found;
}

/**
 * The problems of a workflow: an error where it cannot run, a warning where it runs but says too little. An empty
 * workflow has none yet.
 *
 * - `W001` no start; `W002` a second start; `W003` no end.
 * - `W004` a connection into a start; `W005` a connection out of an end.
 * - `W006` a step the start does not reach; `W007` a step that reaches no end.
 * - `W008` a decision with fewer than two ways out; `W009` a way out of a decision without a label (warning).
 * - `W010` a task given to no one; `W011` a task or a wait without a duration; `W012` a step without a name (warnings).
 */
export function checkWorkflow(item: CheckedItem, data: DiagramData): Problem[] {
    const nodes = data.nodes as FlowNode[];
    const edges = data.edges ?? [];
    const found: Problem[] = [];
    const ids = new Set<string>();
    if (!nodes.length) return found;
    const add = (severity: Problem['severity'], code: string, text: string, at: { node?: FlowNode; edge?: DiagramEdge } = {}) =>
        found.push({
            id: freeProblemId(ids, `${item.id}:${code}:${at.node?.id ?? at.edge?.id ?? ''}`),
            severity,
            code,
            text,
            item: item.id,
            itemName: item.name,
            place: at.node ? nameOf(at.node) : at.edge ? `${nameOf(byId.get(at.edge.source))} → ${nameOf(byId.get(at.edge.target))}` : '',
            ...(at.node ? { node: at.node.id } : {}),
            ...(at.edge ? { edge: at.edge.id } : {})
        });
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const nameOf = (node: FlowNode | undefined) => (node ? node.text || node.id : '');
    const starts = nodes.filter((node) => node.kind === 'start');
    const ends = nodes.filter((node) => node.kind === 'end');

    if (!starts.length) add('error', 'W001', t('The workflow has no start.'));
    for (const extra of starts.slice(1)) add('error', 'W002', t('{name} is a second start: a workflow has one.', { name: nameOf(extra) }), { node: extra });
    if (!ends.length) add('error', 'W003', t('The workflow has no end.'));
    for (const edge of edges) {
        const source = byId.get(edge.source);
        const target = byId.get(edge.target);
        if (target?.kind === 'start') add('error', 'W004', t('A connection comes into the start {name}.', { name: nameOf(target) }), { edge });
        if (source?.kind === 'end') add('error', 'W005', t('A connection leaves the end {name}.', { name: nameOf(source) }), { edge });
    }
    if (starts.length) {
        const fromStart = reached(starts.map((node) => node.id), edges, true);
        for (const node of nodes) if (!fromStart.has(node.id)) add('error', 'W006', t('{name} cannot be reached from the start.', { name: nameOf(node) }), { node });
    }
    if (ends.length) {
        const toEnd = reached(ends.map((node) => node.id), edges, false);
        for (const node of nodes) if (!toEnd.has(node.id)) add('error', 'W007', t('No way leads from {name} to an end.', { name: nameOf(node) }), { node });
    }
    for (const node of nodes) {
        const out = edges.filter((edge) => edge.source === node.id);
        if (node.kind === 'decision') {
            if (out.length < 2) add('error', 'W008', t(out.length ? 'The decision {name} has one way out; it needs two or more.' : 'The decision {name} has no way out; it needs two or more.', { name: nameOf(node) }), { node });
            for (const edge of out) if (!edge.label?.trim()) add('warning', 'W009', t('A way out of the decision {name} has no label.', { name: nameOf(node) }), { edge });
        }
        if (node.kind === 'task' && !node.data.assignee?.trim()) add('warning', 'W010', t('{name} is given to no one.', { name: nameOf(node) }), { node });
        if ((node.kind === 'task' || node.kind === 'wait') && !(node.data.minutes && node.data.minutes > 0)) add('warning', 'W011', t('How long {name} takes is not said.', { name: nameOf(node) }), { node });
        if (!node.text?.trim()) add('warning', 'W012', t('A step has no name.'), { node });
    }
    return found;
}
