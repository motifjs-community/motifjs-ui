import { Component, reactive } from '@motifx/core';
import { Diagram, type DiagramData, type DiagramHistoryChangedEventArgs } from '@motifx-community/ui';
import { SavedMark } from '../model/SavedMark';
import type { SolutionItem } from '../model/solution-item';
import type { ViewSettings } from '../model/view-settings';

/**
 * A document of the studio: an item of the solution open in a diagram, and whether it shows what was saved, from the
 * steps of the diagram's history; the first layout of a demo is no step and changes nothing.
 */
export class ItemEditor extends Component<HTMLDivElement> {
    readonly item: SolutionItem;
    readonly diagram: Diagram;
    readonly state = reactive({ dirty: false, selected: 0, zoom: 1 });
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
        this.diagram = new Diagram({
            label: () => item.name,
            nodes: data.nodes,
            edges: data.edges ?? [],
            ...(data.viewport ? { viewport: data.viewport } : { autoFit: true }),
            autoLayout: !item.placed && !draft,
            layoutOptions: { direction: 'right' },
            edgePath: item.kind === 'workflow' ? 'rounded-orthogonal' : 'rounded-step',
            background: () => (view.grid ? 'dots' : 'none'),
            snapToGrid: () => view.snap,
            miniMap: () => view.map,
            onHistoryChanged: (e) => this.historyChanged(e),
            onSelectionChanged: (e) => (this.state.selected = e.nodes.length + e.edges.length),
            onViewportChanged: (e) => (this.state.zoom = e.viewport.zoom)
        });
        this.controls.add(this.diagram);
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

    private historyChanged(e: DiagramHistoryChangedEventArgs): void {
        this.mark.step(e.reason);
        this.state.dirty = this.mark.dirty;
        this.changed(this);
    }
}
