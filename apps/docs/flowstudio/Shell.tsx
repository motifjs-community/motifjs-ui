import { Component, FromService, reactive, type ComponentBase } from '@motifx/core';
import { AppMenu, MxForm, RibbonMenu, ShortcutEditor, TabDocument, TabDocumentManager, messageBox, type RibbonCommand, type RibbonTab } from '@motifx-community/ui';
import {
    ActualSizeIcon,
    CutIcon,
    DuplicateIcon,
    ErrorsIcon,
    FitIcon,
    GridIcon,
    MapIcon,
    NewTableIcon,
    NewWorkflowIcon,
    OutputIcon,
    PasteIcon,
    PropertiesIcon,
    RedoIcon,
    SaveAllIcon,
    SelectAllIcon,
    SnapIcon,
    SolutionsIcon,
    ZoomInIcon,
    ZoomOutIcon
} from './icons';
import { t } from './locale';
import { Problems } from './model/Problems';
import { ErrorsPanel } from './panels/ErrorsPanel';
import { OutputPanel } from './panels/OutputPanel';
import { PropertiesPanel } from './panels/PropertiesPanel';
import { SolutionsPanel } from './panels/SolutionsPanel';
import { Workspace } from './Workspace';

type PanelKey = 'solutions' | 'properties' | 'errors' | 'output';

/**
 * The frame of the studio: the ribbon across the top (its commands work on the active document), the documents with
 * the panels docked around them (Solutions on the start side, Properties on the end side, Errors and Output at the
 * bottom), and the status bar. The layout of the documents and the panels is kept when the page goes away.
 */
export class Shell extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;
    private readonly problems = FromService(Problems)!;
    private readonly state = reactive({ tab: 'home', menu: false });
    private readonly docs = new TabDocumentManager({ label: t('Documents'), dockGuides: true, dockAreaSize: { left: 260, right: 280, bottom: 190 } });
    private readonly panels: Record<PanelKey, TabDocument> = {
        solutions: new TabDocument({ id: 'solutions', type: 'panel', title: t('Solutions'), icon: SolutionsIcon, closable: false, content: () => new SolutionsPanel() }),
        properties: new TabDocument({ id: 'properties', type: 'panel', title: t('Properties'), icon: PropertiesIcon, closable: false, content: () => new PropertiesPanel() }),
        errors: new TabDocument({
            id: 'errors',
            type: 'panel',
            title: t('Errors'),
            icon: ErrorsIcon,
            closable: false,
            badge: () => this.problems.list.length || null,
            tone: () => (this.problems.errors ? 'danger' : this.problems.warnings ? 'warning' : undefined),
            content: () => new ErrorsPanel()
        }),
        output: new TabDocument({ id: 'output', type: 'panel', title: t('Output'), icon: OutputIcon, closable: false, content: () => new OutputPanel() })
    };
    private readonly tabs: RibbonTab[] = [this.homeTab(), this.viewTab()];
    private readonly quick: RibbonCommand[] = [
        { key: 'save', command: 'flow-save', text: t('Save'), glyph: 'save' },
        { key: 'undo', command: 'undo', text: t('Undo'), glyph: 'undo' },
        { key: 'redo', command: 'redo', text: t('Redo'), icon: RedoIcon }
    ];
    private ribbon: RibbonMenu | null = null;

    constructor() {
        super('div');
        const keep = () => this.workspace.keepLayout();
        window.addEventListener('pagehide', keep);
        this.motif.setDisposable(() => window.removeEventListener('pagehide', keep));
    }

    override onConfigured(): void {
        this.class.add('fs');
    }

    override onBuilt(): void {
        const panels = this.panels;
        this.workspace.attach(this.docs, this, this.ribbon!, { ...panels }, () => {
            this.docs.dock(panels.solutions, 'left');
            this.docs.dock(panels.properties, 'right');
            this.docs.dock(panels.errors, 'bottom');
            this.docs.dock(panels.output, 'bottom');
        });
    }

    override view() {
        const w = this.workspace;
        const active = () => w.active;
        return (
            <>
                <RibbonMenu
                    label={t('Commands')}
                    ref={(ribbon: RibbonMenu) => (this.ribbon = ribbon)}
                    items={this.tabs}
                    x-model={() => this.state.tab}
                    appButton={t('&File')}
                    onAppButton={() => (this.state.menu = true)}
                    quickCommands={this.quick}
                />
                <div class="fs-workspace">{this.docs}</div>
                <footer class="fs-status" aria-label={t('Status')}>
                    <span>{t('Ready')}</span>
                    <span x-wait={() => !active()}>{() => active()?.item.name ?? ''}</span>
                    <span x-wait={() => !active()?.state.selected}>{() => t('{count} selected', { count: active()?.state.selected ?? 0 })}</span>
                    <span class="fs-status__end" x-wait={() => !active()}>
                        {() => `${Math.round((active()?.state.zoom ?? 1) * 100)}%`}
                    </span>
                    <button type="button" class="fs-status__problems" onclick={() => this.showPanel('errors')}>
                        {() => this.problemsText()}
                    </button>
                    <span x-wait={() => !active()}>{() => (active()?.state.dirty ? t('Unsaved changes') : t('Saved'))}</span>
                </footer>
                <AppMenu label={t('File')} x-model={() => this.state.menu} items={this.menuItems()} />
            </>
        );
    }

    private problemsText(): string {
        const errors = this.problems.errors;
        const warnings = this.problems.warnings;
        if (!errors && !warnings) return t('No problems');
        return t('{errors} errors, {warnings} warnings', { errors, warnings });
    }

    /** Shows a panel and puts focus in it: from where it was hidden, or from the edge it folded to. */
    private showPanel(key: PanelKey): void {
        const doc = this.panels[key];
        if (doc.isHidden) this.docs.show(doc, { focus: true });
        else if (doc.dockArea?.autoHidden) this.docs.showAutoHidden(doc);
        else this.docs.activate(doc, true);
    }

    private togglePanel(key: PanelKey): void {
        const doc = this.panels[key];
        if (doc.isHidden) this.showPanel(key);
        else this.docs.hide(doc);
    }

    private homeTab(): RibbonTab {
        return {
            key: 'home',
            text: t('&Home'),
            groups: [
                {
                    key: 'clipboard',
                    text: t('Clipboard'),
                    commands: [
                        { key: 'paste', command: 'paste', text: t('Paste'), icon: PasteIcon, size: 'large' },
                        { key: 'cut', command: 'cut', text: t('Cut'), icon: CutIcon },
                        { key: 'copy', command: 'copy', text: t('Copy'), glyph: 'copy' },
                        { key: 'duplicate', command: 'duplicate', text: t('Duplicate'), icon: DuplicateIcon }
                    ]
                },
                {
                    key: 'edit',
                    text: t('Edit'),
                    commands: [
                        { key: 'undo', command: 'undo', text: t('Undo'), glyph: 'undo' },
                        { key: 'redo', command: 'redo', text: t('Redo'), icon: RedoIcon },
                        { key: 'delete', command: 'delete', text: t('Delete'), glyph: 'trash' },
                        { key: 'select-all', command: 'selectAll', text: t('Select all'), icon: SelectAllIcon }
                    ]
                },
                {
                    key: 'solution',
                    text: t('Solution'),
                    commands: [
                        { key: 'new-workflow', command: 'flow-new-workflow', text: t('New workflow'), icon: NewWorkflowIcon, size: 'large' },
                        { key: 'new-tables', command: 'flow-new-tables', text: t('New table diagram'), icon: NewTableIcon, size: 'large' },
                        { key: 'save', command: 'flow-save', text: t('Save'), glyph: 'save' },
                        { key: 'save-all', command: 'flow-save-all', text: t('Save all'), icon: SaveAllIcon }
                    ]
                }
            ]
        };
    }

    private viewTab(): RibbonTab {
        const view = this.workspace.state.view;
        const panel = (key: PanelKey, text: string, icon: () => ComponentBase): RibbonCommand => ({
            key: `panel-${key}`,
            type: 'toggle',
            text,
            icon,
            pressed: () => !this.panels[key].isHidden,
            click: () => this.togglePanel(key)
        });
        const show = (key: 'map' | 'grid' | 'snap', text: string, icon: () => ComponentBase): RibbonCommand => ({
            key: `show-${key}`,
            type: 'toggle',
            text,
            icon,
            pressed: () => view[key],
            click: () => (view[key] = !view[key])
        });
        return {
            key: 'view',
            text: t('&View'),
            groups: [
                {
                    key: 'panels',
                    text: t('Panels'),
                    commands: [
                        panel('solutions', t('Solutions'), SolutionsIcon),
                        panel('properties', t('Properties'), PropertiesIcon),
                        panel('errors', t('Errors'), ErrorsIcon),
                        panel('output', t('Output'), OutputIcon)
                    ]
                },
                {
                    key: 'zoom',
                    text: t('Zoom'),
                    commands: [
                        { key: 'fit', command: 'zoomToFit', text: t('Fit'), icon: FitIcon, size: 'large' },
                        { key: 'zoom-in', command: 'zoomIn', text: t('Zoom in'), icon: ZoomInIcon },
                        { key: 'zoom-out', command: 'zoomOut', text: t('Zoom out'), icon: ZoomOutIcon },
                        { key: 'actual-size', command: 'flow-actual-size', text: t('Actual size'), icon: ActualSizeIcon }
                    ]
                },
                {
                    key: 'show',
                    text: t('Show'),
                    commands: [show('map', t('Map'), MapIcon), show('grid', t('Grid'), GridIcon), show('snap', t('Snap to grid'), SnapIcon)]
                }
            ]
        };
    }

    private menuItems() {
        const w = this.workspace;
        return [
            { key: 'new-workflow', text: t('New &workflow'), icon: NewWorkflowIcon, click: () => w.create('workflow') },
            { key: 'new-tables', text: t('New &table diagram'), icon: NewTableIcon, click: () => w.create('tables') },
            { key: 'save', text: t('&Save'), glyph: 'save', click: () => w.save() },
            { key: 'save-all', text: t('Save &all'), icon: SaveAllIcon, click: () => w.saveAll() },
            { key: 'shortcuts', text: t('&Keyboard shortcuts'), glyph: 'info', bottom: true, click: () => this.showShortcuts() },
            { key: 'about', text: t('A&bout'), glyph: 'info', bottom: true, click: () => this.about() }
        ];
    }

    private showShortcuts(): void {
        const form = new MxForm({
            title: t('Keyboard shortcuts'),
            width: '40rem',
            content: (
                <div class="fs-shortcuts">
                    <p>{t('The keys of the studio and of its documents. Choose a command to give it other keys; they are kept while the page is open.')}</p>
                    <ShortcutEditor label={t('Shortcuts')} grouped searchEnabled resetAllEnabled height="22rem" />
                </div>
            )
        });
        void form.showDialog(this);
    }

    private about(): void {
        void messageBox({
            title: t('About FlowStudio'),
            text: t('A studio for workflows and database tables, built with @motifx-community/ui as one MotifJS application: the ribbon, the document manager with its docked panels, the tree, the grid and the diagram of the kit. Every workflow and table is made up.'),
            tone: 'info'
        });
    }
}
