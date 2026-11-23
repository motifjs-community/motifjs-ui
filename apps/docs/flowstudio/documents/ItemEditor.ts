import { Component, reactive } from '@motifx/core';
import { Diagram, type DiagramData, type DiagramEdge, type DiagramEdgePath, type DiagramHistoryChangedEventArgs, type DiagramNode, type DiagramNodeKind, type DiagramPoint } from '@motifx-community/ui';
import { t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import { SavedMark } from '../model/SavedMark';
import type { SolutionItem } from '../model/solution-item';
import type { ViewSettings } from '../model/view-settings';
import { flowKinds } from './flow-kinds';

/** The name and the data a new step of each kind starts with. */
const NEW_STEPS: Record<FlowStepKind, () => { text: string; data: FlowStepData }> = {
    start: () => ({ text: t('Start'), data: {} }),
    task: () => ({ text: t('Task'), data: { assignee: '', minutes: 30 } }),
    decision: () => ({ text: t('Decision'), data: {} }),
    wait: () => ({ text: t('Wait'), data: { minutes: 60 } }),
    end: () => ({ text: t('End'), data: {} })
};

/** What a step dragged from the Toolbox carries: its kind. */
export const STEP_DRAG_TYPE = 'application/x-flowstudio-step';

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
    /** `revision` counts the changes of the history, for what reads the nodes' fields; `nodes` and `edges` are the selected ids. */
    readonly state = reactive({ dirty: false, selected: 0, zoom: 1, revision: 0, nodes: [] as string[], edges: [] as string[] });
    private readonly mark: SavedMark;
    private readonly changed: (editor: ItemEditor) => void;

    /** `draft`: what was changed and not saved, shown in place of the item; `changed` hears every step of the history. */
    constructor(item: SolutionItem, draft: DiagramData | null, view: ViewSettings, changed: (editor: ItemEditor) => void) {
        super('div');
        this.item = item;
        this.changed = changed;
        this.mark = new SavedMark(!draft);
        this.state.dirty = this.mark.dirty;
        const data = JSON.parse(JSON.stringify(draft ?? item.data)) as DiagramData;
        this.nodes = data.nodes;
        this.edges = data.edges ?? [];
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
            onHistoryChanged: (e) => this.historyChanged(e),
            onSelectionChanged: (e) => {
                this.state.selected = e.nodes.length + e.edges.length;
                this.state.nodes = e.nodes.map((node) => node.id);
                this.state.edges = e.edges.map((edge) => edge.id);
            },
            onViewportChanged: (e) => (this.state.zoom = e.viewport.zoom)
        });
        // Never seen: a workflow opens on its first steps, at a size to read, a diagram of tables on all of it.
        if (!data.viewport) this.diagram.fit({ nodes: item.kind === 'workflow' ? beginning(data) : undefined, minZoom: 0.6 });
        this.controls.add(this.diagram);
        // A step dragged from the Toolbox stands where it is dropped.
        this.motif.on('dragover', (_: unknown, e: DragEvent) => {
            if (item.kind === 'workflow' && e.dataTransfer?.types.includes(STEP_DRAG_TYPE)) {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
            }
        });
        this.motif.on('drop', (_: unknown, e: DragEvent) => {
            const kind = e.dataTransfer?.getData(STEP_DRAG_TYPE) as FlowStepKind | undefined;
            if (item.kind !== 'workflow' || !kind || !(kind in NEW_STEPS)) return;
            e.preventDefault();
            this.insertStep(kind, this.diagram.toDiagram({ x: e.clientX, y: e.clientY }));
            this.diagram.focus();
        });
    }

    override onConfigured(): void {
        this.class.add('fs-editor');
    }

    /** What the document shows, as the item keeps it: the nodes, the connections and the view. */
    data(): DiagramData {
        return this.diagram.save();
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
        } else if (after) {
            node.x = snap(after.x + after.width + GAP);
            node.y = snap(after.y);
            // Below the steps already there.
            while (this.nodes.some((other) => other !== selected && Math.abs(other.x - node.x) < 140 && Math.abs(other.y - node.y) < 60)) node.y += 70;
        } else {
            const area = d.visibleArea;
            node.x = snap(area.x + area.width / 2 - 70);
            node.y = snap(area.y + area.height / 2 - 24);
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
        this.mark.step(e.reason);
        this.state.dirty = this.mark.dirty;
        this.state.revision++;
        this.changed(this);
    }
}
