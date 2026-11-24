import { Component, FromService, reactive, type ComponentBase } from '@motifx/core';
import { AppMenu, Button, MxForm, RibbonMenu, ShortcutEditor, Stack, TabDocument, TabDocumentManager, messageBox, type DiagramEdgePath, type MenuItem, type RibbonCommand, type RibbonCommandClickEventArgs, type RibbonTab, type TabDockSide } from '@motifx-community/ui';
import {
    ActualSizeIcon,
    AlignIcon,
    ColumnIcon,
    RelationIcon,
    glyphIcon,
    CurveLinesIcon,
    DecisionIcon,
    EndIcon,
    LayoutIcon,
    RoundedLinesIcon,
    SquareLinesIcon,
    StartIcon,
    StepLinesIcon,
    StraightLinesIcon,
    TaskIcon,
    ToolboxIcon,
    WaitIcon,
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
    SunIcon,
    MoonIcon,
    DensityIcon,
    PaletteIcon,
    SolutionsIcon,
    ZoomInIcon,
    ZoomOutIcon,
    StepIcon,
    SqlIcon,
    ImageIcon,
    NewAutomationIcon
} from './icons';
import type { AutomationStepKind } from './automation/automation-node';
import { STEP_TYPES } from './automation/step-types';
import { countText, t } from './locale';
import type { FlowStepKind } from './model/flow-node';
import { DESIGN_LANGUAGES, Look } from './model/Look';
import { Problems } from './model/Problems';
import { ErrorsPanel } from './panels/ErrorsPanel';
import { OutputPanel } from './panels/OutputPanel';
import { PropertiesPanel } from './panels/PropertiesPanel';
import { SolutionsPanel } from './panels/SolutionsPanel';
import { ToolboxPanel } from './panels/ToolboxPanel';
import { Runner } from './run/Runner';
import { Workspace } from './Workspace';

type PanelKey = 'solutions' | 'toolbox' | 'properties' | 'errors' | 'output';

/** Where each panel docks the first time: Solutions and the Toolbox side by side as tabs. */
const SIDES: Record<PanelKey, TabDockSide> = { solutions: 'left', toolbox: 'left', properties: 'right', errors: 'bottom', output: 'bottom' };

/**
 * The frame of the studio: the ribbon across the top (its commands work on the active document), the documents with
 * the panels docked around them (Solutions on the start side, Properties on the end side, Errors and Output at the
 * bottom), and the status bar. The layout of the documents and the panels is kept when the page goes away.
 */
export class Shell extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;
    private readonly problems = FromService(Problems)!;
    private readonly look = FromService(Look)!;
    private readonly runner = FromService(Runner)!;
    private readonly state = reactive({ tab: 'home', menu: false });
    private readonly docs = new TabDocumentManager({ label: t('Documents'), dockGuides: true, dockAreaSize: { left: 330, right: 280, bottom: 190 } });
    private readonly panels: Record<PanelKey, TabDocument> = {
        solutions: new TabDocument({ id: 'solutions', type: 'panel', title: t('Solutions'), icon: SolutionsIcon, closable: false, content: () => new SolutionsPanel() }),
        toolbox: new TabDocument({ id: 'toolbox', type: 'panel', title: t('Toolbox'), icon: ToolboxIcon, closable: false, content: () => new ToolboxPanel() }),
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
    private readonly tabs: RibbonTab[] = [this.homeTab(), this.viewTab(), this.workflowTab(), this.tablesTab(), this.automationTab()];
    private readonly quick: RibbonCommand[] = [
        { key: 'save', command: 'flow-save', text: t('Save'), glyph: 'save' },
        { key: 'undo', command: 'undo', text: t('Undo'), glyph: 'undo' },
        { key: 'redo', command: 'redo', text: t('Redo'), icon: RedoIcon }
    ];
    private ribbon: RibbonMenu | null = null;
    /** Whether the keys go to the document once the File menu is closed, which gives them back to its button. */
    private toDocument = false;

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
        this.workspace.attach(this.docs, this, this.ribbon!, { ...panels }, (key) => {
            const panel = panels[key as PanelKey];
            this.docs.dock(panel, SIDES[key as PanelKey]);
            // Solutions stays in front of the Toolbox.
            if (key === 'toolbox' && !panels.solutions.isHidden) this.docs.activate(panels.solutions);
        });
        this.runner.attach(this, (key) => (key === 'errors' ? this.showPanel(key) : this.revealPanel(key)));
    }

    override view() {
        const w = this.workspace;
        const active = () => w.active;
        return (
            <>
                <header class="fs-header">
                    <h1 class="fs-heading">FlowStudio</h1>
                    <RibbonMenu
                        label={t('Commands')}
                        ref={(ribbon: RibbonMenu) => (this.ribbon = ribbon)}
                        items={this.tabs}
                        x-model={() => this.state.tab}
                        appButton={t('&File')}
                        onAppButton={() => (this.state.menu = true)}
                        quickCommands={this.quick}
                    />
                </header>
                <main class="fs-workspace">{this.docs}</main>
                <footer class="fs-status" aria-label={t('Status')}>
                    <span>{() => this.runText()}</span>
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
                <AppMenu
                    label={t('File')}
                    x-model={() => this.state.menu}
                    items={this.menuItems()}
                    onClosed={() => {
                        if (this.toDocument) w.backToDocument();
                        this.toDocument = false;
                    }}
                />
            </>
        );
    }

    /** Ready, or what the run does. */
    private runText(): string {
        const mode = this.runner.state.mode;
        if (mode === 'stopped') return t('Ready');
        return { running: t('Running'), paused: t('Paused'), asking: t('Waiting for a choice') }[mode];
    }

    private problemsText(): string {
        const errors = this.problems.errors;
        const warnings = this.problems.warnings;
        if (!errors && !warnings) return t('No problems');
        return [errors ? countText(errors, 'error') : '', warnings ? countText(warnings, 'warning') : ''].filter(Boolean).join(', ');
    }

    /** Shows a panel and puts focus in it: from where it was hidden, or from the edge it folded to. */
    private showPanel(key: PanelKey): void {
        const doc = this.panels[key];
        if (doc.isHidden) this.docs.show(doc, { focus: true });
        else if (doc.dockArea?.autoHidden) this.docs.showAutoHidden(doc);
        else this.docs.activate(doc, true);
    }

    /** Brings a panel to the front where it is and leaves focus where it is; one folded to its edge stays folded. */
    private revealPanel(key: PanelKey): void {
        const doc = this.panels[key];
        if (doc.isHidden) this.docs.show(doc);
        else if (!doc.dockArea?.autoHidden) this.docs.activate(doc);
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
                        { key: 'new-automation', command: 'flow-new-automation', text: t('New automation'), icon: NewAutomationIcon, size: 'large' },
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
                        panel('toolbox', t('Toolbox'), ToolboxIcon),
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
                },
                ...this.lookGroups()
            ]
        };
    }

    /** The groups the View tab ends with: the theme, the density and the design language of the whole studio. */
    private lookGroups() {
        const look = this.look;
        return [
            {
                key: 'look-theme',
                text: t('Theme'),
                icon: SunIcon,
                priority: -1,
                commands: [
                    { key: 'theme-light', type: 'toggle' as const, text: t('Light'), icon: SunIcon, pressed: () => look.theme === 'light', click: () => (look.theme = 'light') },
                    { key: 'theme-dark', type: 'toggle' as const, text: t('Dark'), icon: MoonIcon, pressed: () => look.theme === 'dark', click: () => (look.theme = 'dark') },
                    { key: 'theme-system', type: 'toggle' as const, text: t('System'), glyph: 'eye-open', pressed: () => look.theme === 'system', click: () => (look.theme = 'system') }
                ]
            },
            {
                key: 'look-density',
                text: t('Density'),
                icon: DensityIcon,
                priority: -1,
                commands: [{ key: 'compact', type: 'toggle' as const, text: t('Compact'), icon: DensityIcon, size: 'large' as const, hint: t('Fits more on the screen'), pressed: () => look.compact, click: () => (look.compact = !look.compact) }]
            },
            {
                key: 'look-language',
                text: t('Design language'),
                icon: PaletteIcon,
                priority: -2,
                commands: [
                    {
                        key: 'design-language',
                        type: 'gallery' as const,
                        text: t('Design language'),
                        columns: 3,
                        value: () => look.designLanguage,
                        items: DESIGN_LANGUAGES.map((l) => ({ key: l.id, text: l.text, icon: () => <span class="fs-language-tile">{l.text.slice(0, 2)}</span> })),
                        click: (e: RibbonCommandClickEventArgs) => {
                            if (e.item) look.designLanguage = e.item.key as typeof look.designLanguage;
                        }
                    }
                ]
            }
        ];
    }

    /** The tab of a workflow, in the context color while a workflow is the active document. */
    private workflowTab(): RibbonTab {
        const w = this.workspace;
        const step = (key: FlowStepKind, text: string, icon: () => ComponentBase, size?: 'large'): RibbonCommand => ({
            key: `insert-${key}`,
            text,
            icon,
            size,
            hint: t('Adds a step after the one selected, joined to it, or in the middle of the view'),
            enabled: () => w.editable,
            click: () => w.insertStep(key)
        });
        return {
            key: 'workflow',
            text: t('&Design'),
            context: t('Workflow Tools'),
            visible: () => w.active?.item.kind === 'workflow',
            groups: [
                {
                    key: 'insert',
                    text: t('Insert'),
                    commands: [
                        step('task', t('Task'), TaskIcon, 'large'),
                        step('decision', t('Decision'), DecisionIcon, 'large'),
                        step('start', t('Start'), StartIcon),
                        step('wait', t('Wait'), WaitIcon),
                        step('end', t('End'), EndIcon)
                    ]
                },
                this.linesGroup(),
                this.arrangeGroup(),
                this.runGroup(t('Runs the workflow from its start; where it can go more than one way, it asks which'), t('Runs the workflow one step at a time'))
            ]
        };
    }

    /** The Lines group of a design tab: how the connections are drawn. */
    private linesGroup() {
        const w = this.workspace;
        const lines = (key: DiagramEdgePath, text: string, icon: () => ComponentBase) => ({ key, text, icon, hint: t('Draws the selected connections, or all of them, this way') });
        return {
            key: 'lines',
            text: t('Lines'),
            commands: [
                {
                    key: 'lines',
                    type: 'gallery' as const,
                    text: t('Lines'),
                    columns: 5,
                    enabled: () => w.editable,
                    items: [
                        lines('rounded-orthogonal', t('Rounded'), RoundedLinesIcon),
                        lines('orthogonal', t('Square'), SquareLinesIcon),
                        lines('rounded-step', t('Stepped'), StepLinesIcon),
                        lines('curve', t('Curved'), CurveLinesIcon),
                        lines('straight', t('Straight'), StraightLinesIcon)
                    ],
                    click: (e: RibbonCommandClickEventArgs) => e.item && w.setLines(String(e.item.key) as DiagramEdgePath)
                }
            ]
        };
    }

    /** The Arrange group of a design tab: the layout and the alignments. */
    private arrangeGroup() {
        const w = this.workspace;
        const align = (command: string, text: string): MenuItem => ({ key: command, text, enabled: () => w.can(command), click: () => void w.run(command) });
        return {
            key: 'arrange',
            text: t('Arrange'),
            commands: [
                { key: 'layout', command: 'layout', text: t('Auto layout'), icon: LayoutIcon, size: 'large' as const },
                {
                    key: 'align',
                    type: 'menu' as const,
                    text: t('Align'),
                    icon: AlignIcon,
                    size: 'large' as const,
                    menu: [
                        align('alignLeft', t('Align left')),
                        align('alignCenter', t('Align centers')),
                        align('alignRight', t('Align right')),
                        align('alignTop', t('Align top')),
                        align('alignMiddle', t('Align middles')),
                        align('alignBottom', t('Align bottom'))
                    ]
                }
            ]
        };
    }

    /** Validate: the problems of the document, found now and shown. */
    private validateCommand() {
        const w = this.workspace;
        return {
            key: 'validate',
            text: t('Validate'),
            icon: glyphIcon('check'),
            size: 'large' as const,
            hint: t('Finds the problems of the document and shows them'),
            click: () => {
                const found = w.validate();
                if (found.errors || found.warnings) this.showPanel('errors');
                else w.backToDocument();
            }
        };
    }

    /** The Check group of the tables' tab. */
    private checkGroup() {
        return { key: 'check', text: t('Check'), commands: [this.validateCommand()] };
    }

    /** The Run group of the tab of a document that runs: Validate, then Run and Step, each with what it does, and Stop. */
    private runGroup(runHint: string, stepHint: string) {
        return {
            key: 'run',
            text: t('Run'),
            commands: [
                this.validateCommand(),
                { key: 'run', command: 'flow-run', text: t('Run'), icon: glyphIcon('play'), size: 'large' as const, hint: runHint },
                { key: 'step', command: 'flow-step', text: t('Step'), icon: StepIcon, hint: stepHint },
                { key: 'stop', command: 'flow-stop', text: t('Stop'), icon: glyphIcon('stop'), hint: t('Ends the run') }
            ]
        };
    }

    /** The tab of a diagram of tables, in the context color while one is the active document. */
    private tablesTab(): RibbonTab {
        const w = this.workspace;
        return {
            key: 'tables',
            text: t('&Design'),
            context: t('Table Tools'),
            visible: () => w.active?.item.kind === 'tables',
            groups: [
                {
                    key: 'insert',
                    text: t('Insert'),
                    commands: [
                        { key: 'insert-table', text: t('Table'), icon: glyphIcon('table'), size: 'large', hint: t('Adds a table beside the one selected, or in the middle of the view'), click: () => w.insertTable() },
                        { key: 'insert-column', text: t('Column'), icon: ColumnIcon, hint: t('Adds a column to the table selected'), enabled: () => w.canAddColumn, click: () => w.addColumn() },
                        { key: 'insert-relation', text: t('Relation'), icon: RelationIcon, hint: t('Relates a column of a table to the key of another'), click: () => void w.addRelation() }
                    ]
                },
                this.linesGroup(),
                this.arrangeGroup(),
                {
                    key: 'sql',
                    text: t('SQL'),
                    commands: [
                        {
                            key: 'filter',
                            text: t('Filter'),
                            icon: glyphIcon('filter'),
                            size: 'large' as const,
                            hint: t('Chooses the rows the query takes'),
                            click: () => void w.editFilter()
                        },
                        {
                            key: 'generate-sql',
                            text: t('Generate SQL'),
                            icon: SqlIcon,
                            size: 'large' as const,
                            hint: t('Makes the SQL of the tables, and its AST, which a server writes in the SQL of its own database'),
                            click: () => {
                                if (!w.generateSql()) this.showPanel('errors');
                            }
                        }
                    ]
                },
                this.checkGroup()
            ]
        };
    }

    /** The tab of an automation, in the context color while one is the active document. */
    private automationTab(): RibbonTab {
        const w = this.workspace;
        const run = this.runGroup(t('Runs the automation here: the timer starts it at once, a query gives sample rows, and an email is only written to Output'), t('Runs the automation one step at a time'));
        const step = (kind: AutomationStepKind, size?: 'large'): RibbonCommand => ({
            key: `insert-${kind}`,
            text: STEP_TYPES[kind].name(),
            icon: STEP_TYPES[kind].icon,
            size,
            hint: STEP_TYPES[kind].hint(),
            enabled: () => w.editable,
            click: () => w.insertAutomationStep(kind)
        });
        return {
            key: 'automation',
            text: t('&Design'),
            context: t('Automation Tools'),
            visible: () => w.active?.item.kind === 'automation',
            groups: [
                { key: 'trigger', text: t('Start'), commands: [step('timer', 'large')] },
                { key: 'actions', text: t('Actions'), commands: [step('query', 'large'), step('http', 'large'), step('email', 'large')] },
                { key: 'logic', text: t('Logic'), commands: [step('decision'), step('set'), step('forEach'), step('end')] },
                this.linesGroup(),
                this.arrangeGroup(),
                { ...run, commands: [...run.commands, { key: 'clear-run', command: 'flow-clear-run', text: t('Clear'), glyph: 'dismiss', hint: t('Takes what the last run showed off the steps') }] },
                {
                    key: 'definition',
                    text: t('Definition'),
                    commands: [
                        {
                            key: 'export-definition',
                            text: t('Export definition'),
                            icon: glyphIcon('download'),
                            size: 'large' as const,
                            hint: t('Saves what the automation does as JSON, which a server runs; its look is left out'),
                            click: () => this.exportDefinition()
                        }
                    ]
                }
            ]
        };
    }

    /** Saves the definition of the active automation; its errors come to the front when it has them. */
    private exportDefinition(): void {
        if (!this.workspace.exportDefinition()) this.showPanel('errors');
    }

    private menuItems() {
        const w = this.workspace;
        // What works on a document, or opens one, leaves the keys there.
        const onDocument = (run: () => void) => () => {
            this.toDocument = true;
            run();
        };
        return [
            { key: 'new-workflow', text: t('New &workflow'), icon: NewWorkflowIcon, click: onDocument(() => w.create('workflow')) },
            { key: 'new-tables', text: t('New &table diagram'), icon: NewTableIcon, click: onDocument(() => w.create('tables')) },
            { key: 'new-automation', text: t('New a&utomation'), icon: NewAutomationIcon, click: onDocument(() => w.create('automation')) },
            { key: 'open', text: t('&Open…'), glyph: 'file', hint: t('Adds the items of a FlowStudio file, or the definition of an automation, to the solution'), click: () => void w.openFile() },
            { key: 'save', text: t('&Save'), glyph: 'save', click: onDocument(() => w.save()) },
            { key: 'save-all', text: t('Save &all'), icon: SaveAllIcon, click: onDocument(() => w.saveAll()) },
            { key: 'export', text: t('&Export'), glyph: 'download', page: () => this.exportPage() },
            { key: 'reset', text: t('&Reset demos'), glyph: 'undo', click: () => void w.resetDemos() },
            { key: 'shortcuts', text: t('&Keyboard shortcuts'), glyph: 'info', bottom: true, click: () => this.showShortcuts() },
            { key: 'about', text: t('A&bout'), glyph: 'info', bottom: true, click: () => this.about() }
        ];
    }

    /** The Export page of the File menu: the active item as a file or a picture, or the whole solution. */
    private exportPage() {
        const w = this.workspace;
        const done = (run: () => unknown) => () => {
            this.state.menu = false;
            void run();
        };
        const name = () => w.active?.item.name ?? '';
        return (
            <Stack class="fs-export" gap="md">
                <h2>{t('Export')}</h2>
                <p class="fs-quiet" x-display={() => !w.active}>
                    {t('Open an item to export it as a file or a picture.')}
                </p>
                <Stack gap="sm" x-display={() => !!w.active}>
                    <h3>{() => name()}</h3>
                    <Button text={t('As a FlowStudio file (JSON)')} icon={glyphIcon('download')} onclick={done(() => w.exportItem())} />
                    <Button text={t('As a definition (JSON)')} icon={glyphIcon('download')} x-display={() => w.active?.item.kind === 'automation'} onclick={done(() => this.exportDefinition())} />
                    <Button text={t('As an SVG picture')} icon={ImageIcon} onclick={done(() => w.exportImage('svg'))} />
                    <Button text={t('As a PNG picture')} icon={ImageIcon} onclick={done(() => w.exportImage('png'))} />
                </Stack>
                <Stack gap="sm">
                    <h3>{t('The whole solution')}</h3>
                    <Button text={t('As a FlowStudio file (JSON)')} icon={glyphIcon('download')} onclick={done(() => w.exportSolution())} />
                </Stack>
            </Stack>
        );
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
            text: t('A studio for workflows, database tables and automations, built with @motifx-community/ui as one MotifJS application: the ribbon, the document manager with its docked panels, the tree, the grid, the form and the diagram of the kit. Every workflow, table and automation is made up.'),
            tone: 'info'
        });
    }
}
