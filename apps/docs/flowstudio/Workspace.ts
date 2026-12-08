import { reactive, type ComponentBase } from '@motifx/core';
import type { sql } from '@motifx-community/data';
import { DropDown, FormLayout, TabDocument, commands, confirm, messageBox, type Command, type DiagramEdgePath, type TabDocumentManager, type TabLayout, type TabLayoutDocument } from '@motifx-community/ui';
import type { AutomationContext, AutomationStepKind } from './automation/automation-node';
import { automationDefinition, isDefinition, readDefinition, writeDefinition } from './automation/definition';
import { ItemEditor } from './documents/ItemEditor';
import { SqlDocument } from './documents/SqlDocument';
import { pickFile, saveFile } from './files';
import { addColumn, addRelation, attachTables, insertTable, relationProblem, tablesOf } from './documents/tables';
import { AutomationIcon, SqlIcon, WorkflowIcon, glyphIcon } from './icons';
import { countText, t } from './locale';
import type { FlowStepKind } from './model/flow-node';
import type { ConnectionType } from './model/connection';
import type { ItemKind } from './model/item-kind';
import { Output } from './model/Output';
import type { Problem } from './model/problem';
import { Problems } from './model/Problems';
import { Solution } from './model/Solution';
import { readSolutionFile, writeSolutionFile } from './model/solution-file';
import type { SolutionItem } from './model/solution-item';
import type { ViewSettings } from './model/view-settings';
import { askFilter } from './parts/ask-filter';
import { askName } from './parts/ask-name';
import { askRelation } from './parts/ask-relation';
import { checkItem } from './rules/check-item';
import { checkTables } from './rules/table-rules';
import { sqlScript } from './sql/sql-script';
import type { TablesData } from './model/tables-query';

const LAYOUT_KEY = 'flowstudio.layout';
/** What the id of an item's `.sql` document starts with. */
const SQL_PREFIX = 'sql:';
const VIEW_KEY = 'flowstudio.view';

/** The diagram's commands the ribbon names: each runs on the diagram of the active document. */
const FORWARDED = ['undo', 'redo', 'cut', 'copy', 'paste', 'duplicate', 'delete', 'selectAll', 'zoomIn', 'zoomOut', 'zoomToFit', 'layout', 'alignLeft', 'alignCenter', 'alignRight', 'alignTop', 'alignMiddle', 'alignBottom'];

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
        // A full or a closed storage keeps the page as it is.
    }
}

/**
 * The documents of the studio: the items open in the document manager, the one active (the last document of an item
 * that had focus, whatever panel has it now), saving, the changes not saved yet kept as drafts, and the layout of the
 * documents and panels kept for the next visit. The ribbon's commands run here, on the active document.
 */
export class Workspace {
    static inject = [Solution, Output, Problems];
    readonly state = reactive({ active: null as string | null, opened: 0, view: { map: false, grid: true, snap: false, ...read<Partial<ViewSettings>>(VIEW_KEY) } as ViewSettings });
    readonly solution: Solution;
    readonly output: Output;
    readonly problems: Problems;
    private checkTimer: ReturnType<typeof setTimeout> | null = null;
    /** The editors of the open documents, by item. */
    private readonly editors = new Map<string, ItemEditor>();
    /** The SQL documents open, by the item they were made from. */
    private readonly sqlDocs = new Map<string, SqlDocument>();
    // `state.opened` counts the editors coming and going, so what reads them follows.
    private docs: TabDocumentManager | null = null;
    private host: ComponentBase | null = null;

    constructor(solution: Solution, output: Output, problems: Problems) {
        this.solution = solution;
        this.output = output;
        this.problems = problems;
        // A setting that names a connection of the solution chooses among those of its type.
        FormLayout.editors.set('connection', (props) => {
            const { connectionType, ...rest } = props as { connectionType?: ConnectionType };
            return new DropDown({ ...rest, items: () => solution.connections.filter((c) => !connectionType || c.type === connectionType), textField: 'name', valueField: 'name' });
        });
    }

    /** What the automations read of the solution: its connections, and its table diagrams as they show now. */
    automationContext(): AutomationContext {
        void this.state.opened;
        return {
            connections: this.solution.connections,
            diagrams: this.solution.ofKind('tables').map((item) => ({ name: item.name, data: (this.editors.get(item.id)?.shown() ?? this.solution.draftOf(item.id) ?? item.data) as TablesData }))
        };
    }

    /** The editor of the active document. */
    get active(): ItemEditor | null {
        void this.state.opened;
        const id = this.state.active;
        return id ? (this.editors.get(id) ?? null) : null;
    }

    /** Whether a document has changes not saved. */
    get anyDirty(): boolean {
        void this.state.opened;
        return [...this.editors.values()].some((editor) => editor.state.dirty);
    }

    editorOf(id: string): ItemEditor | null {
        void this.state.opened;
        return this.editors.get(id) ?? null;
    }

    /**
     * Takes the document manager of the shell, with its panels and what docks each in its place; restores the documents
     * and the panels of the last visit, or docks the panels and opens the first workflow on the first one. `ribbon` holds
     * the commands it names, `host` the studio's own.
     */
    attach(docs: TabDocumentManager, host: ComponentBase, ribbon: ComponentBase, panels: Record<string, TabDocument>, dock: (key: string) => void): void {
        this.docs = docs;
        this.host = host;
        docs.onDocumentActivated((e) => {
            if (e.document?.type === 'item') this.state.active = e.document.id;
        });
        docs.onClosing((e) => {
            const editor = this.editors.get(e.document.id);
            if (e.document.type === 'item' && e.lastCopy && editor?.state.dirty) e.promise = this.askToSave(editor);
        });
        docs.onClosed((e) => {
            if (e.document.type === 'sql' && !docs.findDocument(e.document.id)) this.sqlDocs.delete(e.document.id.slice(SQL_PREFIX.length));
            if (e.document.type !== 'item' || docs.findDocument(e.document.id)) return;
            this.editors.delete(e.document.id);
            this.state.opened++;
            this.solution.clearDraft(e.document.id);
            if (this.state.active === e.document.id) this.state.active = this.nextActive();
            this.checkSoon();
        });
        const layout = read<TabLayout>(LAYOUT_KEY);
        if (!layout || !docs.loadLayout(layout, (saved) => this.restore(saved, panels))) {
            for (const key of Object.keys(panels)) dock(key);
            const first = this.solution.ofKind('workflow')[0];
            if (first) this.open(first.id);
        } else {
            // A panel the kept layout does not know, newer than it, takes its own place.
            for (const [key, panel] of Object.entries(panels)) if (!docs.findDocument(key) && !docs.hiddenDocuments.includes(panel)) dock(key);
        }
        this.state.active ??= this.nextActive();
        this.addCommands(host, ribbon);
        this.check();
    }

    /** Keeps the layout and the view for the next visit. */
    keepLayout(): void {
        if (this.docs) write(LAYOUT_KEY, this.docs.saveLayout());
        write(VIEW_KEY, this.state.view);
    }

    /** Opens an item in a document, or brings its document to the front. */
    open(id: string): void {
        const docs = this.docs;
        const doc = docs?.findDocument(id) ?? this.documentOf(id);
        if (!docs || !doc) return;
        const fresh = !docs.documents.includes(doc);
        docs.open(doc, { focus: true });
        if (fresh) this.output.write(t('Solution'), t('Opened {name}.', { name: this.solution.find(id)?.name ?? id }));
    }

    async close(id: string): Promise<void> {
        const doc = this.docs?.findDocument(id);
        if (doc) await this.docs!.close(doc);
    }

    save(id = this.state.active): void {
        const editor = id ? this.editors.get(id) : null;
        if (!editor) return;
        this.solution.save(editor.item.id, editor.data());
        editor.markSaved();
        this.output.write(t('Solution'), t('Saved {name}.', { name: editor.item.name }));
    }

    saveAll(): void {
        for (const editor of this.editors.values()) if (editor.state.dirty) this.save(editor.item.id);
    }

    create(kind: ItemKind): void {
        const item = this.solution.create(kind);
        this.output.write(t('Solution'), t('Created {name}.', { name: item.name }));
        this.checkSoon();
        this.open(item.id);
    }

    duplicate(id: string): void {
        const copy = this.solution.duplicate(id);
        if (!copy) return;
        this.output.write(t('Solution'), t('Created {name}.', { name: copy.name }));
        this.checkSoon();
        this.open(copy.id);
    }

    async rename(id: string): Promise<void> {
        const item = this.solution.find(id);
        if (!item || !this.host) return;
        const name = await askName(this.host, t('Rename'), item.name, (text) => this.solution.nameProblem(id, text));
        if (!name || name === item.name) return;
        const before = item.name;
        this.solution.rename(id, name);
        this.output.write(t('Solution'), t('Renamed {before} to {name}.', { before, name }));
        this.checkSoon();
    }

    /** Renames an item to `name`, when no other item has it; returns why not, or `null`. */
    renameTo(id: string, name: string): string | null {
        const item = this.solution.find(id);
        if (!item) return null;
        const problem = this.solution.nameProblem(id, name);
        if (problem || name.trim() === item.name) return problem;
        const before = item.name;
        this.solution.rename(id, name);
        this.output.write(t('Solution'), t('Renamed {before} to {name}.', { before, name: item.name }));
        this.checkSoon();
        return null;
    }

    async remove(id: string): Promise<void> {
        const item = this.solution.find(id);
        if (!item) return;
        const sure = await confirm(t('Delete {name}? It cannot be brought back.', { name: item.name }), { title: t('Delete'), tone: 'danger' });
        if (!sure) return;
        // Deleted, its document closes without asking to save.
        this.editors.get(id)?.markSaved();
        await this.close(id);
        await this.close(SQL_PREFIX + id);
        this.solution.remove(id);
        this.output.write(t('Solution'), t('Deleted {name}.', { name: item.name }));
        this.checkSoon();
    }

    /** Adds a step to the active workflow (see `ItemEditor.insertStep`). */
    insertStep(kind: FlowStepKind): void {
        const editor = this.active;
        if (editor?.item.kind !== 'workflow' || !this.editable) return;
        editor.insertStep(kind);
        this.backToDocument();
    }

    /** Adds a step to the active automation (see `ItemEditor.insertAutomationStep`). */
    insertAutomationStep(kind: AutomationStepKind): void {
        const editor = this.active;
        if (editor?.item.kind !== 'automation' || !this.editable) return;
        editor.insertAutomationStep(kind);
        this.backToDocument();
    }

    /** Adds a table to the active diagram of tables (see `insertTable`). */
    insertTable(): void {
        const editor = this.active;
        if (editor?.item.kind !== 'tables') return;
        insertTable(editor);
        this.backToDocument();
    }

    /** Whether a column can be added: one table is selected. */
    get canAddColumn(): boolean {
        const editor = this.active;
        return editor?.item.kind === 'tables' && editor.state.nodes.length === 1 && editor.state.edges.length === 0;
    }

    /** Adds a column to the table selected. */
    addColumn(): void {
        const editor = this.active;
        if (!editor || !this.canAddColumn) return;
        addColumn(editor, editor.state.nodes[0]);
        this.backToDocument();
    }

    /** Asks for a relation and adds it to the active diagram of tables, from the table selected when one is. */
    async addRelation(): Promise<void> {
        const editor = this.active;
        if (editor?.item.kind !== 'tables' || !this.host) return;
        const tables = tablesOf(editor);
        if (!tables.length) return;
        const spec = await askRelation(this.host, tables, editor.state.nodes[0] ?? null, (s) => relationProblem(editor, s));
        if (spec) addRelation(editor, spec);
        this.backToDocument();
    }

    /** Asks for the rows the query of the active diagram of tables takes, and keeps them as one step of its history. */
    async editFilter(): Promise<void> {
        const editor = this.active;
        if (editor?.item.kind !== 'tables' || !this.host) return;
        const now = { where: editor.query.where ?? null, having: editor.query.having ?? null };
        const query = await askFilter(this.host, tablesOf(editor), now);
        if (query && JSON.stringify(query) !== JSON.stringify(now)) editor.editQuery(query);
        this.backToDocument();
    }

    /** Draws the connections of the active document, the selected ones or all, in `path`. */
    setLines(path: DiagramEdgePath): void {
        if (this.editable) this.active?.setLines(path);
        this.backToDocument();
    }

    /**
     * Finds the problems of every item again: of an open document what it shows, of a closed one what was saved. Errors
     * come first, then the items in the order of the solution.
     */
    check(): void {
        if (this.checkTimer) clearTimeout(this.checkTimer);
        this.checkTimer = null;
        const found: Problem[] = [];
        const context = this.automationContext();
        for (const item of this.solution.items) {
            const editor = this.editors.get(item.id);
            const data = editor ? editor.shown() : item.data;
            found.push(...checkItem(item, data, context));
        }
        const order = new Map(this.solution.items.map((item, k) => [item.id, k]));
        found.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1) || order.get(a.item)! - order.get(b.item)!);
        this.problems.list.splice(0, this.problems.list.length, ...found);
    }

    /** Finds the problems again once the changes of the moment are done: a quarter of a second after the last one. */
    checkSoon(): void {
        if (this.checkTimer) clearTimeout(this.checkTimer);
        this.checkTimer = setTimeout(() => this.check(), 250);
    }

    /** Finds the problems of the active document now and writes how many there are; returns them. */
    validate(): { errors: number; warnings: number } {
        this.check();
        const item = this.active?.item;
        const counts = item ? this.problems.of(item.id) : { errors: this.problems.errors, warnings: this.problems.warnings };
        const name = item?.name ?? t('The solution');
        this.output.write(t('Validation'), counts.errors || counts.warnings ? t('{name}: {found}.', { name, found: [counts.errors ? countText(counts.errors, 'error') : '', counts.warnings ? countText(counts.warnings, 'warning') : ''].filter(Boolean).join(', ') }) : t('{name}: no problems.', { name }));
        return counts;
    }

    /**
     * Makes the SQL of the active diagram of tables and shows it in its `.sql` document, the one open when there is one;
     * returns `false` when the diagram has errors, of which no SQL is made.
     */
    generateSql(): boolean {
        const editor = this.active;
        if (editor?.item.kind !== 'tables' || !this.docs) return true;
        const item = editor.item;
        this.check();
        const { errors } = this.problems.of(item.id);
        if (errors) {
            this.output.write(t('SQL'), t('{name} has {errors}: no SQL is made of it.', { name: item.name, errors: countText(errors, 'error') }));
            return false;
        }
        const script = sqlScript(item.name, editor.shown());
        const tables = countText(script.statements.filter((s) => s.kind === 'createTable').length, 'table');
        const file = `${item.name}.sql`;
        this.docs.open(this.sqlDocument(item.id, script), { focus: true });
        this.output.write(t('SQL'), script.statements.some((s) => s.kind === 'select') ? t('Made {file}: {tables} and a query.', { file, tables }) : t('Made {file}: {tables}.', { file, tables }));
        return true;
    }

    /** Saves the active item as a FlowStudio file, as its document shows it, saved or not. */
    exportItem(): void {
        const item = this.active?.item;
        if (!item) return;
        const name = `${item.name}.flowstudio.json`;
        saveFile(name, writeSolutionFile([this.itemNow(item)], item.kind === 'automation' ? this.solution.connections : []), 'application/json');
        this.output.write(t('File'), t('Exported {name}.', { name }));
    }

    /** Saves every item of the solution in one FlowStudio file, the open ones as their documents show them. */
    exportSolution(): void {
        const name = `${t('FlowStudio solution')}.flowstudio.json`;
        saveFile(name, writeSolutionFile(this.solution.items.map((item) => this.itemNow(item)), this.solution.connections), 'application/json');
        this.output.write(t('File'), t('Exported {name}: {items}.', { name, items: countText(this.solution.items.length, 'item') }));
    }

    /**
     * Saves the definition of the active automation as a file: what it does, without its look (see
     * `AutomationDefinition`). Returns `false` when it has errors, of which no definition is made.
     */
    exportDefinition(): boolean {
        const editor = this.active;
        if (editor?.item.kind !== 'automation') return true;
        const item = editor.item;
        this.check();
        const { errors } = this.problems.of(item.id);
        if (errors) {
            this.output.write(t('File'), t('{name} has {errors}: no definition is made of it.', { name: item.name, errors: countText(errors, 'error') }));
            return false;
        }
        const definition = automationDefinition(item, editor.shown(), this.automationContext());
        if (!definition) {
            this.output.write(t('File'), t('{name} has no steps to run.', { name: item.name }));
            return true;
        }
        const name = `${item.name}.automation.json`;
        saveFile(name, writeDefinition(definition), 'application/json');
        this.output.write(t('File'), t('Exported {name}.', { name }));
        return true;
    }

    /** Saves the active document's diagram as a picture: an SVG, or a PNG. */
    async exportImage(type: 'svg' | 'png'): Promise<void> {
        const editor = this.active;
        if (!editor) return;
        const name = `${editor.item.name}.${type}`;
        if (type === 'svg') saveFile(name, editor.diagram.toSVG(), 'image/svg+xml');
        else {
            const png = await editor.diagram.toBlob();
            if (!png) {
                this.output.write(t('File'), t('{name} could not be made.', { name }));
                return;
            }
            saveFile(name, png);
        }
        this.output.write(t('File'), t('Exported {name}.', { name }));
    }

    /**
     * Asks for a FlowStudio file, or the definition of an automation, and adds its items to the solution, opening the
     * first one; says why when it cannot.
     */
    async openFile(): Promise<void> {
        const file = await pickFile('.json,application/json');
        if (!file) return;
        const read = isDefinition(file.text) ? readDefinition(file.text) : readSolutionFile(file.text);
        if ('problem' in read) {
            const text = t('{name} cannot be opened. {problem}', { name: file.name, problem: t(read.problem) });
            this.output.write(t('File'), text);
            await messageBox({ title: t('Open'), text, tone: 'danger' });
            return;
        }
        const added = this.solution.add(read.items);
        this.solution.addConnections(read.connections);
        this.output.write(t('File'), t('Opened {name}: {items}.', { name: file.name, items: countText(added.length, 'item') }));
        this.checkSoon();
        this.open(added[0].id);
    }

    /** Asks, then goes back to the demos: the documents close without asking to save, and every change is gone. */
    async resetDemos(): Promise<void> {
        const sure = await confirm(t('Go back to the demos? Every item and every change of the solution is lost.'), { title: t('Reset demos'), tone: 'danger' });
        if (!sure || !this.docs) return;
        for (const editor of this.editors.values()) editor.markSaved();
        for (const doc of this.docs.documents.filter((d) => d.type === 'item' || d.type === 'sql')) await this.docs.close(doc);
        this.solution.reset();
        this.output.write(t('Solution'), t('The demos are back.'));
        this.check();
        const first = this.solution.ofKind('workflow')[0];
        if (first) this.open(first.id);
    }

    /** Opens the document of a problem, selects what it is about, brings it into view, and puts the keys there. */
    goTo(problem: Problem): void {
        this.open(problem.item);
        const editor = this.editors.get(problem.item);
        if (!editor) return;
        const d = editor.diagram;
        const show = (tries: number) => {
            const edge = problem.edge ? editor.edge(problem.edge) : undefined;
            const ends = edge ? [d.nodeRect(edge.source), d.nodeRect(edge.target)] : [];
            const rect = problem.node ? d.nodeRect(problem.node) : null;
            // A document opened just now lays its nodes out first.
            if ((problem.node && !rect) || (edge && ends.some((r) => !r))) {
                if (tries) setTimeout(() => show(tries - 1), 100);
                return;
            }
            if (problem.node) {
                d.select({ nodes: [problem.node] });
                d.centerOn(problem.node, { animate: true });
            } else if (edge && ends[0] && ends[1]) {
                d.select({ edges: [edge.id] });
                const [a, b] = ends as { x: number; y: number; width: number; height: number }[];
                d.centerOn({ x: (a.x + a.width / 2 + b.x + b.width / 2) / 2, y: (a.y + a.height / 2 + b.y + b.height / 2) / 2 }, { animate: true });
            }
            d.focus();
        };
        show(10);
    }

    /** Runs a command of the diagram on the active document. */
    run(key: string): boolean {
        const diagram = this.active?.diagram;
        if (!diagram || !commands.run(key, diagram)) return false;
        this.backToDocument();
        return true;
    }

    /** After a command of the ribbon or the Toolbox, the keys go back to the document, as Ctrl+Z after it expects. */
    backToDocument(): void {
        this.active?.diagram.focus();
    }

    /** Whether the active document may be changed: there is one, and no run goes through it. */
    get editable(): boolean {
        const editor = this.active;
        return !!editor && !editor.state.running;
    }

    /** Whether a command of the diagram is on for the active document. */
    can(key: string): boolean {
        const diagram = this.active?.diagram;
        const command = diagram ? commands.get(key, diagram) : null;
        if (!command) return false;
        const enabled = command.enabled;
        return typeof enabled === 'function' ? enabled() : enabled !== false;
    }

    private documentOf(id: string): TabDocument | null {
        const item = this.solution.find(id);
        if (!item) return null;
        const editor = new ItemEditor(item, this.solution.draftOf(id), this.state.view, (changed) => {
            if (changed.state.dirty) this.solution.setDraft(id, changed.data());
            else this.solution.clearDraft(id);
            this.checkSoon();
        });
        if (item.kind === 'tables') attachTables(editor);
        this.editors.set(id, editor);
        this.state.opened++;
        return new TabDocument({
            id,
            type: 'item',
            title: () => item.name,
            tooltip: () => item.description || item.name,
            icon: item.kind === 'workflow' ? WorkflowIcon : item.kind === 'automation' ? AutomationIcon : glyphIcon('table'),
            dirty: () => editor.state.dirty,
            content: editor
        });
    }

    /** An item as it shows: an open document's nodes and connections as they are now, saved or not. */
    private itemNow(item: SolutionItem): SolutionItem {
        const editor = this.editors.get(item.id);
        return editor ? { ...item, data: editor.data(), placed: true } : item;
    }

    /** The `.sql` document of an item, showing `script`: the one open, shown again, or a new one. */
    private sqlDocument(id: string, script: sql.SqlScript): TabDocument {
        const open = this.docs?.findDocument(SQL_PREFIX + id);
        const shown = this.sqlDocs.get(id);
        if (open && shown) {
            shown.state.script = script;
            return open;
        }
        const content = new SqlDocument(script, (text) => this.output.write(t('SQL'), text));
        this.sqlDocs.set(id, content);
        const item = this.solution.find(id);
        return new TabDocument({ id: SQL_PREFIX + id, type: 'sql', title: () => `${item?.name ?? script.name}.sql`, icon: SqlIcon, content });
    }

    private restore(saved: TabLayoutDocument, panels: Record<string, TabDocument>): TabDocument | null {
        if (saved.type === 'panel') return panels[saved.id] ?? null;
        if (saved.type === 'item') return this.documentOf(saved.id);
        // The SQL of the last visit is made again, of what the diagram is now, while it has no errors.
        if (saved.type === 'sql') {
            const item = this.solution.find(saved.id.slice(SQL_PREFIX.length));
            const data = item ? (this.solution.draftOf(item.id) ?? item.data) : null;
            if (!item || !data || item.kind !== 'tables' || checkTables(item, data).some((p) => p.severity === 'error')) return null;
            return this.sqlDocument(item.id, sqlScript(item.name, data));
        }
        return null;
    }

    /** The document of an item that comes to the front once the active one closes. */
    private nextActive(): string | null {
        const docs = this.docs;
        if (!docs) return null;
        const now = docs.activeDocument;
        if (now?.type === 'item') return now.id;
        return docs.documents.find((doc) => doc.type === 'item')?.id ?? null;
    }

    private async askToSave(editor: ItemEditor): Promise<boolean> {
        const answer = await messageBox({
            title: t('Unsaved changes'),
            text: t('Save the changes to {name}?', { name: editor.item.name }),
            buttons: [{ text: t('Save'), result: 'yes' }, { text: t("Don't save"), result: 'no' }, 'cancel'],
            tone: 'caution'
        });
        if (answer === 'yes') this.save(editor.item.id);
        return answer === 'yes' || answer === 'no';
    }

    /**
     * The studio's commands, held to the shell, and the diagram's commands the ribbon names, held to the ribbon: they
     * run on the active document's diagram, so the ribbon works on it wherever focus is, while the diagram's own keys
     * stay in the diagram.
     */
    private addCommands(host: ComponentBase, ribbon: ComponentBase): void {
        const studio = (command: Omit<Command, 'scope' | 'category'>) => commands.add({ category: () => 'FlowStudio', scope: host, ...command });
        studio({ key: 'flow-new-workflow', text: () => t('New workflow'), shortcut: 'Ctrl+Alt+N', run: () => this.create('workflow') });
        studio({ key: 'flow-new-tables', text: () => t('New table diagram'), run: () => this.create('tables') });
        studio({ key: 'flow-new-automation', text: () => t('New automation'), run: () => this.create('automation') });
        studio({ key: 'flow-open', text: () => t('Open'), shortcut: 'Mod+O', run: () => void this.openFile() });
        studio({ key: 'flow-save', text: () => t('Save'), shortcut: 'Mod+S', enabled: () => !!this.active?.state.dirty, run: () => this.save() });
        studio({ key: 'flow-save-all', text: () => t('Save all'), shortcut: 'Mod+Shift+S', enabled: () => this.anyDirty, run: () => this.saveAll() });
        studio({ key: 'flow-actual-size', text: () => t('Actual size'), enabled: () => !!this.active, run: () => this.active?.diagram.zoomTo(1, { animate: true }) });
        for (const key of FORWARDED) {
            commands.add({ key, scope: ribbon, enabled: () => this.can(key), run: () => void this.run(key) });
        }
    }
}
