import { reactive } from '@motifx/core';
import type { DiagramData } from '@motifx-community/ui';
import { sampleItems } from '../data/sample-solution';
import { t } from '../locale';
import type { ItemKind } from './item-kind';
import type { SolutionItem } from './solution-item';

const ITEMS_KEY = 'flowstudio.solution';
const DRAFTS_KEY = 'flowstudio.drafts';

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
            name: this.freeName(kind === 'workflow' ? t('New workflow') : t('New table diagram')),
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

    /** Goes back to the demos: the items are the demos as they were made, the others are gone, and the drafts too. */
    reset(): void {
        this.items.splice(0, this.items.length, ...sampleItems());
        for (const id of Object.keys(this.drafts)) delete this.drafts[id];
        this.store();
        write(DRAFTS_KEY, this.drafts);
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
