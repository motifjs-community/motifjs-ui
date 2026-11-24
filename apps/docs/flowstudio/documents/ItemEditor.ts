import { Component, reactive } from '@motifx/core';
import { Diagram, type DiagramData, type DiagramEdge, type DiagramEdgePath, type DiagramHistoryChangedEventArgs, type DiagramNode, type DiagramNodeKind, type DiagramNodeStatus, type DiagramPoint } from '@motifx-community/ui';
import { automationKinds } from '../automation/automation-kinds';
import type { AutomationNode, AutomationStepKind } from '../automation/automation-node';
import type { StepResult } from '../automation/simulation';
import { STEP_TYPES } from '../automation/step-types';
import { t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import { SavedMark } from '../model/SavedMark';
import type { SolutionItem } from '../model/solution-item';
import type { TablesData, TablesQuery } from '../model/tables-query';
import type { ViewSettings } from '../model/view-settings';
import type { RunMarks } from '../run/run-marks';
import { flowKinds } from './flow-kinds';
import { freePlace } from './placement';

/** The name and the data a new step of each kind starts with. */
const NEW_STEPS: Record<FlowStepKind, () => { text: string; data: FlowStepData }> = {
    start: () => ({ text: t('Start'), data: {} }),
    task: () => ({ text: t('Task'), data: { assignee: '', minutes: 30 } }),
    decision: () => ({ text: t('Decision'), data: {} }),
    wait: () => ({ text: t('Wait'), data: { minutes: 60 } }),
    end: () => ({ text: t('End'), data: {} })
};

/** What a step dragged from the Toolbox carries: its kind. A table dragged from it carries nothing more. */
export const STEP_DRAG_TYPE = 'application/x-flowstudio-step';
export const TABLE_DRAG_TYPE = 'application/x-flowstudio-table';
export const AUTOMATION_DRAG_TYPE = 'application/x-flowstudio-automation-step';

/** What a document of each kind takes from the Toolbox. */
const DRAG_TYPES: Record<SolutionItem['kind'], string> = { workflow: STEP_DRAG_TYPE, tables: TABLE_DRAG_TYPE, automation: AUTOMATION_DRAG_TYPE };

/** The kinds of the nodes of a document of each kind; a diagram of tables uses the built-in `table` kind. */
const KINDS: Record<SolutionItem['kind'], Record<string, DiagramNodeKind>> = {
    workflow: flowKinds as unknown as Record<string, DiagramNodeKind>,
    tables: {},
    automation: automationKinds as unknown as Record<string, DiagramNodeKind>
};

/** The room left between a step and the one added after it, the grid new steps stand on, and the room a new step takes. */
const GAP = 80;
const GRID = 10;
const NEW_SIZE = { width: 150, height: 48 };

/** The steps of a workflow up to four connections from its start (an automation's timer); all of them when it has none. */
function beginning(data: DiagramData): string[] | undefined {
    const starts = data.nodes.filter((node) => node.kind === 'start' || node.kind === 'timer').map((node) => node.id);
    if (!starts.length) return undefined;
    const found = new Set(starts);
    let ring = starts;
    for (let step = 0; step < 4 && ring.length; step++) {
        ring = (data.edges ?? []).filter((edge) => ring.includes(edge.source) && !found.has(edge.target)).map((edge) => edge.target);
        for (const id of ring) found.add(id);
    }
    return [...found];
}

const snap = (value: number) => Math.round(value / GRID) * GRID;

/** The classes a run gives steps and connections, which are no part of the document. */
const RUN_MARK = /(^|\s)fs-run-\S+/g;

/** Gives `item` the class of a run's `mark`, none when it is `null`, and keeps its other classes. */
function markRun(item: { cssClass?: string }, mark: string | null): void {
    const cssClass = [(item.cssClass ?? '').replace(RUN_MARK, '').trim(), mark].filter(Boolean).join(' ');
    if (cssClass) item.cssClass = cssClass;
    else delete item.cssClass;
}

/** Gives a step the status a run shows on it and the words with it, none for `null`: the diagram draws it. */
function markStep(node: DiagramNode, status: DiagramNodeStatus | null, text?: string): void {
    if (status) node.status = status;
    else delete node.status;
    if (status && text) node.statusText = text;
    else delete node.statusText;
}

/** Takes what a run showed off steps and connections: their status, the lines' classes, and the flow of a line (nothing else draws one). */
function unmark(nodes: readonly DiagramNode[], edges: readonly DiagramEdge[]): void {
    for (const node of nodes) {
        markStep(node, null);
        markRun(node, null);
    }
    for (const edge of edges) {
        markRun(edge, null);
        delete edge.animated;
    }
}

/**
 * A document of the studio: an item of the solution open in a diagram, and whether it shows what was saved, from the
 * steps of the diagram's history; the first layout of a demo is no step and changes nothing. Every change it makes
 * (a step added, the lines, a field from Properties) is one step of that history, which Ctrl+Z undoes.
 */
export class ItemEditor extends Component<HTMLDivElement> {
    readonly item: SolutionItem;
    readonly diagram: Diagram;
    /** The arrays the diagram shows, which it changes in place. */
    readonly nodes: DiagramNode[];
    readonly edges: DiagramEdge[];
    /**
     * `revision` counts the changes of the history, for what reads the nodes' fields; `nodes` and `edges` are the selected
     * ids; `running` while a run goes through the document, which is then not edited; `marked` while a run's marks show,
     * and `ran` counts what it showed, for what reads `results`.
     */
    readonly state = reactive({ dirty: false, selected: 0, zoom: 1, revision: 0, nodes: [] as string[], edges: [] as string[], running: false, marked: false, ran: 0 });
    /** What each step did in the run whose marks show, by its id (an automation's); `state.ran` tells of it. */
    results: ReadonlyMap<string, StepResult> | null = null;
    private readonly mark: SavedMark;
    private readonly changed: (editor: ItemEditor) => void;
    /** The filters of the query of a diagram of tables: none of a workflow. */
    readonly query: TablesQuery;
    /** What a table dropped from the Toolbox does, given by the tables' code (see `tables.ts`). */
    dropped: ((at: DiagramPoint) => void) | null = null;
    /** What runs after every step of the history, before it is told: the tables keep their foreign keys in step. */
    settle: (() => boolean) | null = null;

    /** `draft`: what was changed and not saved, shown in place of the item; `changed` hears every step of the history. */
    constructor(item: SolutionItem, draft: DiagramData | null, view: ViewSettings, changed: (editor: ItemEditor) => void) {
        super('div');
        this.item = item;
        this.changed = changed;
        this.mark = new SavedMark(!draft);
        this.state.dirty = this.mark.dirty;
        const data = JSON.parse(JSON.stringify(draft ?? item.data)) as TablesData;
        this.nodes = data.nodes;
        this.edges = data.edges ?? [];
        this.query = reactive({ where: data.query?.where ?? null, having: data.query?.having ?? null });
        this.diagram = new Diagram({
            label: () => item.name,
            nodes: this.nodes,
            edges: this.edges,
            // The steps of a workflow and of an automation are drawn by their kinds.
            kinds: KINDS[item.kind],
            ...(data.viewport ? { viewport: data.viewport } : {}),
            autoLayout: !item.placed && !draft,
            layoutOptions: { direction: 'right' },
            edgePath: item.kind === 'tables' ? 'rounded-step' : 'rounded-orthogonal',
            background: () => (view.grid ? 'dots' : 'none'),
            snapToGrid: () => view.snap,
            gridSize: GRID,
            miniMap: () => view.map,
            // A run shows the steps as they are: the user changes nothing until it ends.
            readOnly: () => this.state.running,
            onHistoryChanged: (e) => this.historyChanged(e),
            // Steps copied while a run showed them come without its marks.
            onPasting: (e) => unmark(e.nodes, e.edges),
            onSelectionChanged: (e) => {
                this.state.selected = e.nodes.length + e.edges.length;
                this.state.nodes = e.nodes.map((node) => node.id);
                this.state.edges = e.edges.map((edge) => edge.id);
            },
            onViewportChanged: (e) => (this.state.zoom = e.viewport.zoom),
            // A relation drawn from a column to another: many rows on the side it starts from, one on the other.
            onConnecting: (e) => {
                if (item.kind !== 'tables') return;
                e.edge.sourceMarker ??= 'zero-or-many';
                e.edge.targetMarker ??= 'one';
            }
        });
        // Never seen: a workflow or an automation opens on its first steps, at a size to read, a diagram of tables on all of it.
        if (!data.viewport) this.diagram.fit({ nodes: item.kind === 'tables' ? undefined : beginning(data), minZoom: 0.6 });
        this.controls.add(this.diagram);
        // A step or a table dragged from the Toolbox stands where it is dropped.
        this.motif.on('dragover', (_: unknown, e: DragEvent) => {
            if (!this.state.running && e.dataTransfer?.types.includes(DRAG_TYPES[item.kind])) {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
            }
        });
        this.motif.on('drop', (_: unknown, e: DragEvent) => {
            if (this.state.running) return;
            const at =this.diagram.toDiagram({ x: e.clientX, y: e.clientY });
            if (item.kind === 'tables' && e.dataTransfer?.types.includes(TABLE_DRAG_TYPE)) {
                e.preventDefault();
                this.dropped?.(at);
                this.diagram.focus();
                return;
            }
            if (item.kind === 'automation') {
                const step = e.dataTransfer?.getData(AUTOMATION_DRAG_TYPE) as AutomationStepKind | undefined;
                if (!step || !(step in STEP_TYPES)) return;
                e.preventDefault();
                this.insertAutomationStep(step, at);
                this.diagram.focus();
                return;
            }
            const kind = e.dataTransfer?.getData(STEP_DRAG_TYPE) as FlowStepKind | undefined;
            if (item.kind !== 'workflow' || !kind || !(kind in NEW_STEPS)) return;
            e.preventDefault();
            this.insertStep(kind, at);
            this.diagram.focus();
        });
    }

    override onConfigured(): void {
        this.class.add('fs-editor');
    }

    /** What the document shows, as the item keeps it: the nodes, the connections and the view, without a run's marks. */
    data(): DiagramData {
        const data: TablesData = this.diagram.save();
        unmark(data.nodes, data.edges ?? []);
        if (this.query.where || this.query.having) data.query = JSON.parse(JSON.stringify(this.query)) as TablesQuery;
        return data;
    }

    /** What the document shows now, the arrays it changes and its filters, for what reads it as it is (the rules, SQL). */
    shown(): TablesData {
        return { nodes: this.nodes, edges: this.edges, query: this.query };
    }

    /** Changes the filters of the query, as one step: `patch` gives the new ones, the old ones come back on undo. */
    editQuery(patch: Partial<TablesQuery>): void {
        const before = { ...this.query };
        const after = { ...before, ...patch };
        this.change(
            () => Object.assign(this.query, after),
            () => Object.assign(this.query, before)
        );
    }

    /**
     * Shows where a run is (`marks`): the status of the steps, the connections it passed, and the one it just took
     * flowing; `results` is what its steps did so far. `null` takes them all away.
     */
    showRun(marks: RunMarks | null, results: ReadonlyMap<string, StepResult> | null = null): void {
        if (!marks) unmark(this.nodes, this.edges);
        else {
            for (const node of this.nodes) {
                const mark = marks.step(node.id);
                markStep(node, mark?.status ?? null, mark?.text);
            }
            for (const edge of this.edges) {
                const line = marks.line(edge);
                markRun(edge, line ? `fs-run-${line}` : null);
                if (line === 'flowing') edge.animated = true;
                else delete edge.animated;
            }
        }
        this.results = marks ? results : null;
        this.state.marked = !!marks;
        this.state.ran++;
        this.diagram.refresh();
    }

    /** What the document shows is now what is saved. */
    markSaved(): void {
        this.mark.save();
        this.state.dirty = false;
    }

    node(id: string): DiagramNode | undefined {
        return this.nodes.find((node) => node.id === id);
    }

    edge(id: string): DiagramEdge | undefined {
        return this.edges.find((edge) => edge.id === id);
    }

    /** Makes a change of the document as one step of its history: `apply` now and again on redo, `revert` on undo. */
    change(apply: () => void, revert: () => void, nodes: DiagramNode[] = [], edges: DiagramEdge[] = []): void {
        apply();
        this.diagram.refresh();
        this.diagram.record({ undo: revert, redo: apply, nodes, edges });
    }

    /**
     * Makes a change of the whole document as one step: what it shows before and after `mutate` is kept, and an undo or
     * a redo puts one of them back. For changes that reach several nodes and connections at once, such as a column
     * renamed with the relations that name it.
     */
    changeAll(mutate: () => void): void {
        const before = JSON.stringify({ nodes: this.nodes, edges: this.edges, query: this.query });
        mutate();
        const after = JSON.stringify({ nodes: this.nodes, edges: this.edges, query: this.query });
        if (before === after) return;
        this.diagram.refresh();
        this.diagram.record({ undo: () => this.restore(before), redo: () => this.restore(after) });
    }

    private restore(snapshot: string): void {
        const data = JSON.parse(snapshot) as { nodes: DiagramNode[]; edges: DiagramEdge[]; query: TablesQuery };
        this.nodes.splice(0, this.nodes.length, ...data.nodes);
        this.edges.splice(0, this.edges.length, ...data.edges);
        Object.assign(this.query, data.query);
    }

    /** Changes fields of a node, as one step: `patch` gives the new ones, the old ones come back on undo. */
    editNode(id: string, patch: { text?: string; data?: Partial<FlowStepData> }): void {
        const node = this.node(id) as FlowNode | undefined;
        if (!node) return;
        const before = { text: node.text, data: { ...node.data } };
        const after = { text: patch.text ?? node.text, data: { ...node.data, ...patch.data } };
        const put = (fields: typeof before) => {
            node.text = fields.text;
            node.data = { ...fields.data };
        };
        this.change(() => put(after), () => put(before), [node]);
    }

    /** Changes the label of a connection, as one step; an empty one takes it away. */
    editEdge(id: string, label: string): void {
        const edge = this.edge(id);
        if (!edge) return;
        const before = edge.label;
        const after = label.trim() || undefined;
        const put = (value: string | undefined) => {
            if (value) edge.label = value;
            else delete edge.label;
        };
        this.change(() => put(after), () => put(before), [], [edge]);
    }

    /**
     * Adds a step of `kind`: centered on `at` when it is given (a drop), else after the only step selected, joined to it
     * (an end gives no connection, a start takes none), else in the middle of the view; the new step is selected.
     */
    insertStep(kind: FlowStepKind, at?: DiagramPoint): void {
        const selected = !at && this.state.nodes.length === 1 ? (this.node(this.state.nodes[0]) as FlowNode | undefined) : undefined;
        const fresh = NEW_STEPS[kind]();
        const node: FlowNode = { id: this.freeId('step'), x: 0, y: 0, kind, text: fresh.text, data: fresh.data };
        const joined = selected && selected.kind !== 'end' && kind !== 'start';
        this.insertNode(node, at, selected, joined ? { id: this.freeId('link'), source: selected.id, target: node.id } : null);
    }

    /**
     * Adds a step of an automation, as `insertStep` does: joined from the first way out of the step selected that leads
     * nowhere yet to its own first way in, when both have one. Its id is a name its kind starts (`query2`), which the
     * expressions after it read.
     */
    insertAutomationStep(kind: AutomationStepKind, at?: DiagramPoint): void {
        const type = STEP_TYPES[kind];
        const selected = !at && this.state.nodes.length === 1 ? (this.node(this.state.nodes[0]) as AutomationNode | undefined) : undefined;
        const node: AutomationNode = { id: this.freeId(kind, ''), x: 0, y: 0, kind, text: type.name(), settings: type.start() };
        const outs = selected ? (STEP_TYPES[selected.kind]?.ports ?? []).filter((port) => port.direction === 'source') : [];
        const free = outs.find((port) => !this.edges.some((edge) => edge.source === selected!.id && edge.sourcePort === port.id));
        const into = type.ports.find((port) => port.direction === 'target');
        const edge = selected && free && into ? { id: this.freeId(`${selected.id}.${free.id}`, '-'), source: selected.id, sourcePort: free.id, target: node.id, targetPort: into.id } : null;
        this.insertNode(node, at, selected, edge);
    }

    /** Places a new node and its connection from the step selected, as one step; the new node is selected. */
    private insertNode(node: DiagramNode, at: DiagramPoint | undefined, selected: DiagramNode | undefined, edge: DiagramEdge | null): void {
        const d = this.diagram;
        const after = selected ? d.nodeRect(selected.id) : null;
        if (at) {
            node.x = snap(at.x - 70);
            node.y = snap(at.y - 24);
        } else {
            // Beside the step selected, else in the middle of the view; down from there while that covers a step.
            const area = d.visibleArea;
            const wanted = after ? { x: after.x + after.width + GAP, y: after.y } : { x: area.x + area.width / 2 - 70, y: area.y + area.height / 2 - 24 };
            Object.assign(node, freePlace(d, wanted, NEW_SIZE));
        }
        this.change(
            () => {
                this.nodes.push(node);
                if (edge) this.edges.push(edge);
            },
            () => {
                this.nodes.splice(this.nodes.indexOf(node), 1);
                if (edge) this.edges.splice(this.edges.indexOf(edge), 1);
            },
            [node],
            edge ? [edge] : []
        );
        d.select({ nodes: [node.id] });
        this.reveal(node.id);
    }

    /** Brings a step into view, where some of it is out of it. */
    reveal(id: string): void {
        const node = this.node(id);
        if (!node) return;
        // One added just now is not drawn yet.
        const r = this.diagram.nodeRect(id) ?? { x: node.x, y: node.y, ...NEW_SIZE };
        const area = this.diagram.visibleArea;
        if (r.x >= area.x && r.y >= area.y && r.x + r.width <= area.x + area.width && r.y + r.height <= area.y + area.height) return;
        this.diagram.centerOn({ x: r.x + r.width / 2, y: r.y + r.height / 2 }, { animate: true });
    }

    /** Draws the selected connections, or all of them when none is, in `path`, as one step. */
    setLines(path: DiagramEdgePath): void {
        const chosen = this.state.edges.length ? this.edges.filter((edge) => this.state.edges.includes(edge.id)) : [...this.edges];
        if (!chosen.length) return;
        const before = chosen.map((edge) => edge.path);
        this.change(
            () => {
                for (const edge of chosen) edge.path = path;
            },
            () =>
                chosen.forEach((edge, k) => {
                    if (before[k]) edge.path = before[k];
                    else delete edge.path;
                }),
            [],
            chosen
        );
    }

    /**
     * Writes a step's settings as they are typed, with no step of the history: its card shows them at once. The field
     * left makes them one step (`recordSettings`).
     */
    setSettings(id: string, settings: Record<string, unknown>): void {
        const node = this.node(id) as AutomationNode | undefined;
        if (!node) return;
        node.settings = JSON.parse(JSON.stringify(settings)) as Record<string, unknown>;
        this.diagram.refresh();
    }

    /** Makes a change of a step's settings, already written, one step of the history: `before` comes back on undo. */
    recordSettings(id: string, before: Record<string, unknown>): void {
        const node = this.node(id) as AutomationNode | undefined;
        if (!node || JSON.stringify(before) === JSON.stringify(node.settings)) return;
        const after = JSON.parse(JSON.stringify(node.settings)) as Record<string, unknown>;
        const put = (settings: Record<string, unknown>) => {
            node.settings = JSON.parse(JSON.stringify(settings)) as Record<string, unknown>;
            this.diagram.refresh();
        };
        this.diagram.record({ undo: () => put(before), redo: () => put(after), nodes: [node] });
    }

    /** Changes a step's name, as one step. */
    renameNode(id: string, text: string): void {
        const node = this.node(id);
        if (!node || node.text === text) return;
        const before = node.text;
        this.change(
            () => (node.text = text),
            () => (node.text = before),
            [node]
        );
    }

    /** An id no node or connection has: the prefix and a number after `joiner` (an automation's step: `query2`). */
    private freeId(prefix: string, joiner = '-'): string {
        for (let n = joiner ? this.nodes.length + this.edges.length + 1 : 1; ; n++) {
            const id = `${prefix}${joiner}${n}`;
            if (!this.node(id) && !this.edge(id)) return id;
        }
    }

    private historyChanged(e: DiagramHistoryChangedEventArgs): void {
        if (this.settle?.()) this.diagram.refresh();
        this.mark.step(e.reason);
        this.state.dirty = this.mark.dirty;
        this.state.revision++;
        this.changed(this);
    }
}
