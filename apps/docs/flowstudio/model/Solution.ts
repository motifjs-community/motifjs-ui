import { reactive } from '@motifx/core';
import type { DiagramData } from '@motifx-community/ui';
import { sampleItems } from '../data/sample-solution';
import { t } from '../locale';
import { sampleConnections, type SolutionConnection } from './connection';
import type { ItemKind } from './item-kind';
import type { SolutionItem } from './solution-item';

const ITEMS_KEY = 'flowstudio.solution';
const DRAFTS_KEY = 'flowstudio.drafts';
const CONNECTIONS_KEY = 'flowstudio.connections';

/** The name a new item of each kind takes. */
const NEW_NAMES: Record<ItemKind, () => string> = {
    workflow: () => t('New workflow'),
    tables: () => t('New table diagram'),
    automation: () => t('New automation')
};

function read<T>(key: string): T | null {
    try {
        const text = localStorage.getItem(key);
        return text ? (JSON.parse(text) as T) : null;
    } catch {
        return null;
    }
}

function write(key: string, value: unknown): void {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // A full or a closed storage keeps what the page holds; the next save tries again.
    }
}

/**
 * The items of the solution as they were saved, and the changes of the open ones not saved yet (drafts), both kept in
 * the browser's storage: a reload finds the solution, and the documents, as they were.
 */
export class Solution {
    readonly items: SolutionItem[] = reactive(read<SolutionItem[]>(ITEMS_KEY) ?? sampleItems());
    /** The connections the automations name: names alone, which the server that runs them knows. */
    readonly connections: SolutionConnection[] = reactive(read<SolutionConnection[]>(CONNECTIONS_KEY) ?? sampleConnections());
    private readonly drafts: Record<string, DiagramData> = read<Record<string, DiagramData>>(DRAFTS_KEY) ?? {};

    find(id: string): SolutionItem | undefined {
        return this.items.find((item) => item.id === id);
    }

    ofKind(kind: ItemKind): SolutionItem[] {
        return this.items.filter((item) => item.kind === kind);
    }

    /** A new empty item, named after its kind, a number added when the name is taken. */
    create(kind: ItemKind): SolutionItem {
        const item: SolutionItem = {
            id: this.newId(kind),
            kind,
            name: this.freeName(NEW_NAMES[kind]()),
            description: '',
            placed: true,
            data: { nodes: [], edges: [] }
        };
        this.items.push(item);
        this.store();
        return this.find(item.id)!;
    }

    /** A copy of an item, after it, named after it. */
    duplicate(id: string): SolutionItem | null {
        const from = this.find(id);
        if (!from) return null;
        const copy: SolutionItem = { ...JSON.parse(JSON.stringify(from)), id: this.newId(from.kind), name: this.freeName(t('{name} copy', { name: from.name })) };
        this.items.splice(this.items.indexOf(from) + 1, 0, copy);
        this.store();
        return this.find(copy.id)!;
    }

    /** Adds items read from a file, after the others: each keeps its id and its name where no other item has them. */
    add(items: readonly SolutionItem[]): SolutionItem[] {
        const ids = items.map((item) => {
            const copy = JSON.parse(JSON.stringify(item)) as SolutionItem;
            if (this.find(copy.id)) copy.id = this.newId(copy.kind);
            copy.name = this.freeName(copy.name);
            this.items.push(copy);
            return copy.id;
        });
        this.store();
        return ids.map((id) => this.find(id)!);
    }

    /** Goes back to the demos: the items and the connections are the demos', the others are gone, and the drafts too. */
    reset(): void {
        this.items.splice(0, this.items.length, ...sampleItems());
        this.connections.splice(0, this.connections.length, ...sampleConnections());
        write(CONNECTIONS_KEY, this.connections);
        for (const id of Object.keys(this.drafts)) delete this.drafts[id];
        this.store();
        write(DRAFTS_KEY, this.drafts);
    }

    /** Adds connections read from a file: those whose names the solution does not have yet. */
    addConnections(connections: readonly SolutionConnection[]): void {
        for (const connection of connections) if (!this.connections.some((c) => c.name === connection.name)) this.connections.push({ ...connection });
        write(CONNECTIONS_KEY, this.connections);
    }

    /** Why `name` cannot name the connection at `index` (`-1` for a new one), or `null` when it can. */
    connectionProblem(index: number, name: string): string | null {
        const wanted = name.trim();
        if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(wanted)) return 'Use letters, digits, - and _, from a letter.';
        return this.connections.some((c, k) => k !== index && c.name === wanted) ? 'Another connection has this name.' : null;
    }

    /** Adds a connection, named after its type, a number added when the name is taken; returns where it stands. */
    createConnection(): number {
        let name = 'connection';
        for (let n = 2; this.connections.some((c) => c.name === name); n++) name = `connection-${n}`;
        this.connections.push({ name, type: 'database', description: '' });
        write(CONNECTIONS_KEY, this.connections);
        return this.connections.length - 1;
    }

    /** Changes a connection; a name that cannot be its own is not taken. */
    editConnection(index: number, patch: Partial<SolutionConnection>): string | null {
        const connection = this.connections[index];
        if (!connection) return null;
        if (patch.name !== undefined) {
            const problem = this.connectionProblem(index, patch.name);
            if (problem) return problem;
            patch = { ...patch, name: patch.name.trim() };
        }
        Object.assign(connection, patch);
        write(CONNECTIONS_KEY, this.connections);
        return null;
    }

    removeConnection(index: number): void {
        if (index < 0 || index >= this.connections.length) return;
        this.connections.splice(index, 1);
        write(CONNECTIONS_KEY, this.connections);
    }

    /** Why `name` cannot name the item `id`, or `null` when it can. */
    nameProblem(id: string, name: string): string | null {
        const wanted = name.trim();
        if (!wanted) return 'Give it a name.';
        const taken = this.items.some((item) => item.id !== id && item.name.toLowerCase() === wanted.toLowerCase());
        return taken ? 'Another item has this name.' : null;
    }

    rename(id: string, name: string): boolean {
        const item = this.find(id);
        if (!item || this.nameProblem(id, name)) return false;
        item.name = name.trim();
        this.store();
        return true;
    }

    describe(id: string, description: string): void {
        const item = this.find(id);
        if (!item || item.description === description.trim()) return;
        item.description = description.trim();
        this.store();
    }

    remove(id: string): void {
        const at = this.items.findIndex((item) => item.id === id);
        if (at < 0) return;
        this.items.splice(at, 1);
        this.clearDraft(id);
        this.store();
    }

    /** Keeps what a document shows as the item, its nodes placed from now on, and forgets its draft. */
    save(id: string, data: DiagramData): void {
        const item = this.find(id);
        if (!item) return;
        item.data = data;
        item.placed = true;
        delete this.drafts[id];
        this.store();
        write(DRAFTS_KEY, this.drafts);
    }

    draftOf(id: string): DiagramData | null {
        return this.drafts[id] ?? null;
    }

    setDraft(id: string, data: DiagramData): void {
        this.drafts[id] = data;
        write(DRAFTS_KEY, this.drafts);
    }

    clearDraft(id: string): void {
        if (!(id in this.drafts)) return;
        delete this.drafts[id];
        write(DRAFTS_KEY, this.drafts);
    }

    private store(): void {
        write(ITEMS_KEY, this.items);
    }

    private freeName(base: string): string {
        if (!this.nameProblem('', base)) return base;
        for (let n = 2; ; n++) if (!this.nameProblem('', `${base} ${n}`)) return `${base} ${n}`;
    }

    private newId(kind: ItemKind): string {
        for (;;) {
            const id = `${kind}-${Math.random().toString(36).slice(2, 8)}`;
            if (!this.find(id)) return id;
        }
    }
}
