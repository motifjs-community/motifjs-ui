import { Component, reactive } from '@motifx/core';
import { Diagram, type DiagramData, type DiagramEdge, type DiagramEdgePath, type DiagramHistoryChangedEventArgs, type DiagramNode, type DiagramNodeKind, type DiagramPoint } from '@motifx-community/ui';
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

/** The room left between a step and the one added after it, and the grid new steps stand on. */
const GAP = 80;
const GRID = 10;

/** The steps of a workflow up to four connections from its start; all of them when it has no start. */
function beginning(data: DiagramData): string[] | undefined {
    const starts = data.nodes.filter((node) => node.kind === 'start').map((node) => node.id);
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

/** Gives a step the status a run shows on it, none for `null`: the diagram draws it. */
function markStep(node: DiagramNode, status: 'running' | 'done' | null): void {
    if (status) node.status = status;
    else delete node.status;
    delete node.statusText;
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
     * ids; `running` while a run goes through the workflow, which is then not edited.
     */
    readonly state = reactive({ dirty: false, selected: 0, zoom: 1, revision: 0, nodes: [] as string[], edges: [] as string[], running: false });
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
            // The steps of a workflow are drawn by their kinds; a diagram of tables uses the built-in `table` kind.
            kinds: item.kind === 'workflow' ? (flowKinds as unknown as Record<string, DiagramNodeKind>) : {},
            ...(data.viewport ? { viewport: data.viewport } : {}),
            autoLayout: !item.placed && !draft,
            layoutOptions: { direction: 'right' },
            edgePath: item.kind === 'workflow' ? 'rounded-orthogonal' : 'rounded-step',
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
        // Never seen: a workflow opens on its first steps, at a size to read, a diagram of tables on all of it.
        if (!data.viewport) this.diagram.fit({ nodes: item.kind === 'workflow' ? beginning(data) : undefined, minZoom: 0.6 });
        this.controls.add(this.diagram);
        // A step or a table dragged from the Toolbox stands where it is dropped.
        this.motif.on('dragover', (_: unknown, e: DragEvent) => {
            if (!this.state.running && e.dataTransfer?.types.includes(item.kind === 'workflow' ? STEP_DRAG_TYPE : TABLE_DRAG_TYPE)) {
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
     * Shows where a run is (`marks`): the step it stands on, the steps and connections it passed, the connection it just
     * took flowing; `null` takes them all away.
     */
    showRun(marks: RunMarks | null): void {
        if (!marks) unmark(this.nodes, this.edges);
        else {
            for (const node of this.nodes) markStep(node, node.id === marks.at ? 'running' : marks.passed.has(node.id) ? 'done' : null);
            for (const edge of this.edges) {
                const flowing = edge.id === marks.flowing;
                markRun(edge, flowing ? 'fs-run-flowing' : marks.followed.has(edge.id) ? 'fs-run-passed' : null);
                if (flowing) edge.animated = true;
                else delete edge.animated;
            }
        }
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
        const d = this.diagram;
        const selected = !at && this.state.nodes.length === 1 ? (this.node(this.state.nodes[0]) as FlowNode | undefined) : undefined;
        const fresh = NEW_STEPS[kind]();
        const node: FlowNode = { id: this.freeId('step'), x: 0, y: 0, kind, text: fresh.text, data: fresh.data };
        const after = selected ? d.nodeRect(selected.id) : null;
        if (at) {
            node.x = snap(at.x - 70);
            node.y = snap(at.y - 24);
        } else {
            // Beside the step selected, else in the middle of the view; down from there while that covers a step.
            const area = d.visibleArea;
            const wanted = after ? { x: after.x + after.width + GAP, y: after.y } : { x: area.x + area.width / 2 - 70, y: area.y + area.height / 2 - 24 };
            Object.assign(node, freePlace(d, wanted, { width: 150, height: 48 }));
        }
        const joined = selected && selected.kind !== 'end' && kind !== 'start';
        const edge: DiagramEdge | null = joined ? { id: this.freeId('link'), source: selected.id, target: node.id } : null;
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

    private freeId(prefix: string): string {
        for (let n = this.nodes.length + this.edges.length + 1; ; n++) {
            const id = `${prefix}-${n}`;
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
