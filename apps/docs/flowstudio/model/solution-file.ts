import type { DiagramData } from '@motifx-community/ui';
import { CONNECTION_TYPES, type SolutionConnection } from './connection';
import type { SolutionItem } from './solution-item';

/**
 * What a FlowStudio file holds: items of a solution, each with its nodes, its connections and its view, and the
 * connections its automations name.
 */
export interface SolutionFile {
    format: 'flowstudio';
    version: 1;
    items: SolutionItem[];
    connections?: SolutionConnection[];
}

/** What a file is read as: its items and connections, or why it gives none (an English text of the studio's, to translate). */
export type ReadSolutionFile = { items: SolutionItem[]; connections: SolutionConnection[] } | { problem: string };

const KINDS = ['workflow', 'tables', 'automation'];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/** Whether `value` is data a diagram shows: nodes with an id and a place, connections with an id and two ends. */
function isData(value: unknown): value is DiagramData {
    if (!isRecord(value) || !Array.isArray(value.nodes)) return false;
    if (!value.nodes.every((node) => isRecord(node) && isText(node.id) && isNumber(node.x) && isNumber(node.y))) return false;
    return value.edges === undefined || (Array.isArray(value.edges) && value.edges.every((edge) => isRecord(edge) && isText(edge.id) && isText(edge.source) && isText(edge.target)));
}

/** The text of a file that holds `items`, and the connections they name. */
export function writeSolutionFile(items: readonly SolutionItem[], connections: readonly SolutionConnection[] = []): string {
    const file: SolutionFile = { format: 'flowstudio', version: 1, items: [...items], ...(connections.length ? { connections: [...connections] } : {}) };
    return `${JSON.stringify(file, null, 2)}\n`;
}

/** The items of a file, as they were written, or why it gives none. */
export function readSolutionFile(text: string): ReadSolutionFile {
    let file: unknown;
    try {
        file = JSON.parse(text);
    } catch {
        return { problem: 'It is not a JSON file.' };
    }
    if (!isRecord(file) || file.format !== 'flowstudio' || !Array.isArray(file.items)) return { problem: 'It is not a FlowStudio file.' };
    if (file.version !== 1) return { problem: 'It was written by a newer FlowStudio.' };
    const items: SolutionItem[] = [];
    for (const item of file.items) {
        if (!isRecord(item) || !isText(item.id) || !KINDS.includes(item.kind as string) || !isText(item.name) || !item.name.trim() || !isData(item.data)) {
            return { problem: 'An item in it cannot be read.' };
        }
        const data = item.data;
        items.push({
            id: item.id,
            kind: item.kind as SolutionItem['kind'],
            name: item.name.trim(),
            description: isText(item.description) ? item.description : '',
            data: { ...data, edges: data.edges ?? [] },
            placed: item.placed !== false
        });
    }
    // Connections that do not read are left out: the steps that name them say so.
    const connections = (Array.isArray(file.connections) ? file.connections : []).filter(
        (c): c is SolutionConnection => isRecord(c) && isText(c.name) && CONNECTION_TYPES.includes(c.type as SolutionConnection['type'])
    ).map((c) => ({ name: c.name, type: c.type, description: isText(c.description) ? c.description : '' }));
    return items.length ? { items, connections } : { problem: 'It holds no items.' };
}
