import { Component, FromService, type ComponentBase } from '@motifx/core';
import { Badge, TreeView, attachContextMenu, type MenuItem, type TreeViewItemClickEventArgs } from '@motifx-community/ui';
import { AutomationIcon, FolderIcon, NewAutomationIcon, NewTableIcon, NewWorkflowIcon, SolutionIcon, WorkflowIcon, glyphIcon } from '../icons';
import { countText, t } from '../locale';
import type { ItemKind } from '../model/item-kind';
import { Problems } from '../model/Problems';
import { Solution } from '../model/Solution';
import type { SolutionItem } from '../model/solution-item';
import { Workspace } from '../Workspace';

/** The solution and its folders, which hold its items. */
interface Folder {
    id: string;
    name: string;
    parent: string | null;
    kind?: ItemKind;
}

type Row = Folder | SolutionItem;

const isItem = (row: Row): row is SolutionItem => 'data' in row;

/**
 * The Solutions panel: the solution, its Workflows, Tables and Automations folders and their items. Enter or a double click opens
 * an item; its context menu (a right click, the Menu key or Shift+F10) opens, renames, duplicates and deletes it, and a
 * folder's makes a new item in it.
 */
export class SolutionsPanel extends Component<HTMLDivElement> {
    private readonly solution = FromService(Solution)!;
    private readonly workspace = FromService(Workspace)!;
    private readonly problems = FromService(Problems)!;
    private readonly root: Folder = { id: 'solution', name: t('FlowStudio demos'), parent: null };
    private readonly folders: Folder[] = [
        { id: 'workflow', name: t('Workflows'), parent: 'solution', kind: 'workflow' },
        { id: 'tables', name: t('Tables'), parent: 'solution', kind: 'tables' },
        { id: 'automation', name: t('Automations'), parent: 'solution', kind: 'automation' }
    ];
    /** The part of each row drawn, for the row a right click is on. */
    private readonly rows = new Map<ComponentBase, Row>();
    private tree: TreeView<Row> | null = null;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-solutions');
    }

    override onBuilt(): void {
        if (this.tree) attachContextMenu(this.tree, (e) => this.menuFor(this.rowOf(e.event)));
    }

    override view() {
        return (
            <TreeView
                label={t('Solution')}
                ref={(tree: TreeView<Row>) => (this.tree = tree)}
                items={() => [this.root, ...this.folders, ...this.solution.items] as Row[]}
                parentField={(row: Row) => (isItem(row) ? row.kind : row.parent)}
                expandedKeys={['solution', 'workflow', 'tables', 'automation']}
                value={() => this.workspace.state.active}
                searchEnabled
                itemTemplate={(row: Row, host: ComponentBase) => this.drawRow(row, host)}
                onItemClick={(e: TreeViewItemClickEventArgs<Row>) => this.clicked(e)}
            />
        );
    }

    private drawRow(row: Row, host: ComponentBase): void {
        this.rows.set(host, row);
        host.motif.setDisposable(() => this.rows.delete(host));
        const icon = isItem(row) ? (row.kind === 'workflow' ? WorkflowIcon : row.kind === 'automation' ? AutomationIcon : glyphIcon('table')) : row.parent ? FolderIcon : SolutionIcon;
        host.controls.add(
            <span class="fs-tree-row">
                <span class="fs-tree-row__icon">{icon()}</span>
                <span>{() => row.name}</span>
                <span class="fs-tree-row__dirty" x-display={() => isItem(row) && !!this.workspace.editorOf(row.id)?.state.dirty} />
                <Badge
                    size="sm"
                    variant="subtle"
                    x-display={() => this.count(row) > 0}
                    count={() => this.count(row)}
                    tone={() => (isItem(row) && this.problems.of(row.id).errors ? 'danger' : 'caution')}
                    label={() => countText(this.count(row), 'problem')}
                />
            </span>
        );
    }

    /** The problems of an item. */
    private count(row: Row): number {
        if (!isItem(row)) return 0;
        const { errors, warnings } = this.problems.of(row.id);
        return errors + warnings;
    }

    /** Enter, or the second click of a double click, opens an item. */
    private clicked(e: TreeViewItemClickEventArgs<Row>): void {
        const opens = e.event instanceof KeyboardEvent || (e.event instanceof MouseEvent && e.event.detail === 2);
        if (opens && isItem(e.item)) this.workspace.open(e.item.id);
    }

    /** The row a right click is on, else the one selected (the Menu key, Shift+F10). */
    private rowOf(event: Event): Row | null {
        for (const [host, row] of this.rows) if (!host.isDisposed && host.motif.isEventFrom(event)) return row;
        return this.tree?.selectedItems[0] ?? null;
    }

    private menuFor(row: Row | null): MenuItem[] | null {
        if (!row) return null;
        const w = this.workspace;
        if (!isItem(row)) {
            const all = !row.kind;
            return [
                { key: 'new-workflow', text: t('New workflow'), icon: NewWorkflowIcon, visible: all || row.kind === 'workflow', click: () => w.create('workflow') },
                { key: 'new-tables', text: t('New table diagram'), icon: NewTableIcon, visible: all || row.kind === 'tables', click: () => w.create('tables') },
                { key: 'new-automation', text: t('New automation'), icon: NewAutomationIcon, visible: all || row.kind === 'automation', click: () => w.create('automation') }
            ];
        }
        return [
            { key: 'open', text: t('Open'), click: () => w.open(row.id) },
            { key: 'rename', text: t('Rename'), beginGroup: true, icon: glyphIcon('pencil'), click: () => void w.rename(row.id) },
            { key: 'duplicate', text: t('Duplicate'), click: () => w.duplicate(row.id) },
            { key: 'delete', text: t('Delete'), icon: glyphIcon('trash'), beginGroup: true, click: () => void w.remove(row.id) }
        ];
    }
}
