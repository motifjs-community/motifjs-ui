import { Component, FromService, reactive, untracked } from '@motifx/core';
import { Button, CheckBox, ComboBox, DropDown, FormLayout, ListBox, NumberBox, Stack, TextArea, TextBox, schemaItems } from '@motifx-community/ui';
import type { AutomationNode } from '../automation/automation-node';
import { AutomationScope } from '../automation/scope';
import type { StepResult } from '../automation/simulation';
import { STEP_TYPES } from '../automation/step-types';
import { CONNECTION_TYPES, type ConnectionType, type SolutionConnection } from '../model/connection';
import type { ItemEditor } from '../documents/ItemEditor';
import { durationText } from '../documents/flow-kinds';
import { COLUMN_TYPES, addColumn, editColumn, editColumnQuery, editRelation, moveColumn, removeColumn, renameTable, tableOf, type ManySide, type OneSide } from '../documents/tables';
import { glyphIcon } from '../icons';
import { t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import type { ColumnQuery, TableColumn, TableNode, TableRelation } from '../model/table-node';
import { manySides } from '../parts/ask-relation';
import { Solution } from '../model/Solution';
import type { SqlJoinType } from '../sql/sql-ast';
import { Workspace } from '../Workspace';

type Mode = 'none' | 'document' | 'step' | 'connection' | 'table' | 'relation' | 'many' | 'automationStep';

/** What each type of connection reaches, as a person says it. */
const CONNECTION_NAMES: Record<ConnectionType, () => string> = {
    database: () => t('Database'),
    email: () => t('Email account'),
    http: () => t('Service')
};

const KIND_NAMES: Record<FlowStepKind, () => string> = {
    start: () => t('Start'),
    task: () => t('Task'),
    decision: () => t('Decision'),
    wait: () => t('Wait'),
    end: () => t('End')
};

/**
 * The Properties panel: the fields of what is selected in the active document, or of the document when nothing is. A
 * field takes effect when it is left or Enter is pressed, as one step of the document's history, so Ctrl+Z undoes it;
 * an undo writes the fields again.
 */
export class PropertiesPanel extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;
    private readonly solution = FromService(Solution)!;
    /**
     * Why the name typed cannot be the document's, the table's or the column's, until one that can is typed; and the
     * column chosen in the table's list.
     */
    private readonly state = reactive({ nameProblem: null as string | null, tableProblem: null as string | null, columnProblem: null as string | null, column: '', connection: 0, connectionProblem: null as string | null });
    /** The settings of a step changed in the form and not made a step of the history yet: its document, the step, and what they were. */
    private pending: { editor: ItemEditor; id: string; before: Record<string, unknown> } | null = null;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-pane--padded');
        this.class.add('fs-properties');
    }

    override view() {
        return (
            <>
                {() => {
                    switch (this.mode()) {
                        case 'none':
                            return <p class="fs-quiet">{t('Open a workflow, a table diagram or an automation to see its properties.')}</p>;
                        case 'many':
                            return <p class="fs-quiet">{() => t('{count} items selected.', { count: this.workspace.active?.state.selected ?? 0 })}</p>;
                        case 'step':
                            return this.stepFields();
                        case 'automationStep':
                            return this.automationStepFields();
                        case 'connection':
                            return this.connectionFields();
                        case 'table':
                            return this.tableFields();
                        case 'relation':
                            return this.relationFields();
                        default:
                            return this.documentFields();
                    }
                }}
            </>
        );
    }

    private mode(): Mode {
        const editor = this.workspace.active;
        if (!editor) return 'none';
        const { nodes, edges } = editor.state;
        if (nodes.length + edges.length > 1) return 'many';
        if (nodes.length === 1) return editor.item.kind === 'workflow' ? 'step' : editor.item.kind === 'automation' ? 'automationStep' : 'table';
        if (edges.length === 1) return editor.item.kind === 'tables' ? 'relation' : 'connection';
        return 'document';
    }

    /** The step selected, read again after every change of the history. */
    private step(): FlowNode | undefined {
        const editor = this.workspace.active;
        if (!editor) return undefined;
        void editor.state.revision;
        const id = editor.state.nodes[0];
        return id ? (editor.node(id) as FlowNode | undefined) : undefined;
    }

    private editStep(patch: { text?: string; data?: Partial<FlowStepData> }): void {
        const editor = this.workspace.active;
        const id = editor?.state.nodes[0];
        if (editor && id) editor.editNode(id, patch);
    }

    /** Whether a run goes through the active workflow, which is then not edited. */
    private running(): boolean {
        return !!this.workspace.active?.state.running;
    }

    private stepFields() {
        const kind = () => this.step()?.kind;
        const running = () => this.running();
        const timed = () => kind() === 'task' || kind() === 'wait';
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{() => (kind() ? KIND_NAMES[kind()!]() : '')}</h2>
                <TextBox label={t('Name')} updateOn="change" stretch readOnly={running} value={() => this.step()?.text ?? ''} onValueChanged={(e) => e.byUser && this.editStep({ text: e.value ?? '' })} />
                <TextBox
                    label={t('Assignee')}
                    updateOn="change"
                    stretch
                    readOnly={running}
                    x-display={() => kind() === 'task'}
                    value={() => this.step()?.data.assignee ?? ''}
                    onValueChanged={(e) => e.byUser && this.editStep({ data: { assignee: (e.value ?? '').trim() } })}
                />
                <NumberBox
                    label={t('Duration in minutes')}
                    updateOn="change"
                    min={0}
                    stretch
                    readOnly={running}
                    x-display={timed}
                    helpText={() => durationText(this.step()?.data.minutes)}
                    value={() => this.step()?.data.minutes ?? null}
                    onValueChanged={(e) => e.byUser && this.editStep({ data: { minutes: e.value ?? undefined } })}
                />
            </Stack>
        );
    }

    private connectionFields() {
        const edge = () => {
            const editor = this.workspace.active;
            if (!editor) return undefined;
            void editor.state.revision;
            const id = editor.state.edges[0];
            return id ? editor.edge(id) : undefined;
        };
        const name = (id: string | undefined) => (id ? (this.workspace.active?.node(id)?.text ?? id) : '');
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{t('Connection')}</h2>
                <p class="fs-quiet">{() => t('From {source} to {target}', { source: name(edge()?.source), target: name(edge()?.target) })}</p>
                <TextBox
                    label={t('Label')}
                    updateOn="change"
                    stretch
                    readOnly={() => this.running()}
                    x-display={() => this.workspace.active?.item.kind === 'workflow'}
                    helpText={t('The answer a decision gives for this way, such as Yes or No.')}
                    value={() => edge()?.label ?? ''}
                    onValueChanged={(e) => {
                        const id = this.workspace.active?.state.edges[0];
                        if (e.byUser && id) this.workspace.active!.editEdge(id, e.value ?? '');
                    }}
                />
            </Stack>
        );
    }

    /** The step of the automation selected, read again after every change of the history. */
    private automationStep(): AutomationNode | undefined {
        const editor = this.workspace.active;
        if (editor?.item.kind !== 'automation') return undefined;
        void editor.state.revision;
        const id = editor.state.nodes[0];
        const node = id ? (editor.node(id) as AutomationNode | undefined) : undefined;
        return node && node.kind in STEP_TYPES ? node : undefined;
    }

    private automationStepFields() {
        const node = () => this.automationStep();
        const type = () => (node() ? STEP_TYPES[node()!.kind] : undefined);
        const gives = () => !!node() && !!type()?.output(node()!, this.workspace.automationContext());
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{() => type()?.name() ?? ''}</h2>
                <TextBox
                    label={t('Name')}
                    updateOn="change"
                    stretch
                    readOnly={() => this.running()}
                    value={() => node()?.text ?? ''}
                    onValueChanged={(e) => {
                        const id = node()?.id;
                        if (e.byUser && id) this.workspace.active?.renameNode(id, (e.value ?? '').trim());
                    }}
                />
                <p class="fs-quiet" x-display={gives}>
                    {() => t('The steps after it read what it gives as steps.{id}.', { id: node()?.id ?? '' })}
                </p>
                <div class="fs-settings" ref={(host: Component<HTMLDivElement>) => this.drawSettings(host)} />
                {this.lastRunFields()}
            </Stack>
        );
    }

    /** What the step selected did in the run whose marks show: what it was given, what it gave, and why it failed. */
    private lastRunFields() {
        const marked = () => !!this.workspace.active?.state.marked;
        const result = (): StepResult | undefined => {
            const editor = this.workspace.active;
            if (!editor) return undefined;
            void editor.state.ran;
            return editor.results?.get(editor.state.nodes[0]);
        };
        const json = (value: unknown) => (value === undefined ? '' : JSON.stringify(value, null, 2));
        const input = () => (Object.keys(result()?.input ?? {}).length ? json(result()!.input) : '');
        const output = () => json(result()?.output);
        const ran = () => {
            const times = result()?.times ?? 0;
            if (!times) return t('The run has not come to it.');
            return times === 1 ? t('It ran once.') : t('It ran {count} times; this is the last of them.', { count: times });
        };
        const value = (label: string, text: () => string) => (
            <div class="fs-run" x-display={() => !!text()}>
                <span class="fs-run__label">{label}</span>
                <pre class="fs-run__value" tabindex="0" aria-label={label} dir="ltr">
                    {() => text()}
                </pre>
            </div>
        );
        return (
            <Stack gap="sm" x-display={marked}>
                <h3 class="fs-properties__subtitle">{t('Last run')}</h3>
                <p class="fs-quiet">{() => ran()}</p>
                <p class="fs-form-problem" x-display={() => !!result()?.error}>
                    {() => result()?.error ?? ''}
                </p>
                {value(t('Input'), input)}
                {value(t('Output'), output)}
            </Stack>
        );
    }

    /**
     * The settings of the step selected, as a form made from the schema of its kind, its expressions read with the names
     * the step sees. It is made again when another step is chosen, or what its schema or its names are changes; else an
     * undo writes the fields again. What is typed shows on the step at once, and the field left makes it one step of the
     * history.
     */
    private drawSettings(host: Component<HTMLDivElement>): void {
        let shown = '';
        let form: FormLayout<Record<string, unknown>> | null = null;
        const data = reactive({} as Record<string, unknown>);
        const finish = () => {
            const pending = this.pending;
            this.pending = null;
            // A document closed meanwhile keeps no history.
            if (pending && !pending.editor.isDisposed) pending.editor.recordSettings(pending.id, pending.before);
        };
        host.motif.setDisposable(finish);
        host.bindings.watch(() => {
            const node = this.automationStep();
            const editor = this.workspace.active;
            if (!node || !editor) return;
            const context = this.workspace.automationContext();
            const schema = STEP_TYPES[node.kind].settings(node, context);
            const names = new AutomationScope(editor.nodes as AutomationNode[], editor.edges, context).namesOf(node.id);
            const key = JSON.stringify([node.id, schema, names]);
            untracked(() => {
                const fresh = JSON.parse(JSON.stringify(node.settings ?? {})) as Record<string, unknown>;
                if (key === shown && form) {
                    // The same form: an undo or a redo writes its fields again.
                    if (!this.pending) {
                        for (const name of Object.keys(data)) delete data[name];
                        Object.assign(data, fresh);
                        form.refresh();
                    }
                    return;
                }
                finish();
                shown = key;
                for (const name of Object.keys(data)) delete data[name];
                Object.assign(data, fresh);
                host.controls.clear();
                const id = node.id;
                form = new FormLayout<Record<string, unknown>>({
                    data,
                    readOnly: () => this.running(),
                    items: schemaItems(schema, { editorProps: { expression: { schema: names }, template: { schema: names } } }),
                    onFieldChanged: () => {
                        const now = editor.node(id) as AutomationNode | undefined;
                        if (!now) return;
                        this.pending ??= { editor, id, before: JSON.parse(JSON.stringify(now.settings ?? {})) as Record<string, unknown> };
                        editor.setSettings(id, data);
                        this.workspace.checkSoon();
                    }
                });
                form.motif.on('focusout', () => finish());
                host.controls.add(form);
            });
        });
    }

    /** The connections of the solution, which the steps of its automations name: their names, types and descriptions. */
    private connectionsFields() {
        const solution = this.solution;
        const at = () => Math.min(this.state.connection, solution.connections.length - 1);
        const chosen = (): SolutionConnection | undefined => solution.connections[at()];
        const edit = (patch: Partial<SolutionConnection>) => {
            this.state.connectionProblem = solution.editConnection(at(), patch);
            this.workspace.checkSoon();
        };
        return (
            <Stack gap="sm">
                <h3 class="fs-properties__subtitle">{t('Connections of the solution')}</h3>
                <p class="fs-quiet">{t('The steps name them; the server that runs the automation knows their addresses and secrets.')}</p>
                <ListBox<SolutionConnection, string>
                    label={t('Connections')}
                    items={() => solution.connections}
                    textField={(c: SolutionConnection) => `${c.name}  ·  ${CONNECTION_NAMES[c.type]()}`}
                    valueField="name"
                    height={120}
                    value={() => chosen()?.name ?? null}
                    onValueChanged={(e) => {
                        if (!e.byUser) return;
                        this.state.connection = Math.max(0, solution.connections.findIndex((c) => c.name === e.value));
                        this.state.connectionProblem = null;
                    }}
                />
                <Stack orientation="horizontal" gap="xs" wrap>
                    <Button
                        text={t('Add')}
                        size="sm"
                        icon={glyphIcon('plus')}
                        onclick={() => {
                            this.state.connection = solution.createConnection();
                            this.workspace.checkSoon();
                        }}
                    />
                    <Button
                        text={t('Remove')}
                        size="sm"
                        icon={glyphIcon('trash')}
                        disabled={() => !chosen()}
                        onclick={() => {
                            solution.removeConnection(at());
                            this.workspace.checkSoon();
                        }}
                    />
                </Stack>
                <Stack gap="sm" x-display={() => !!chosen()}>
                    <TextBox
                        label={t('Name')}
                        updateOn="change"
                        stretch
                        value={() => chosen()?.name ?? ''}
                        error={() => (this.state.connectionProblem ? t(this.state.connectionProblem) : null)}
                        onValueChanged={(e) => e.byUser && edit({ name: e.value ?? '' })}
                    />
                    <DropDown
                        label={t('Type')}
                        items={CONNECTION_TYPES.map((type) => ({ value: type, text: CONNECTION_NAMES[type]() }))}
                        textField="text"
                        valueField="value"
                        stretch
                        value={() => chosen()?.type ?? 'database'}
                        onValueChanged={(e) => e.byUser && edit({ type: e.value as ConnectionType })}
                    />
                    <TextBox label={t('Description')} updateOn="change" stretch value={() => chosen()?.description ?? ''} onValueChanged={(e) => e.byUser && edit({ description: (e.value ?? '').trim() })} />
                </Stack>
            </Stack>
        );
    }

    /** The table selected, read again after every change of the history. */
    private table(): TableNode | undefined {
        const editor = this.workspace.active;
        if (!editor) return undefined;
        void editor.state.revision;
        const id = editor.state.nodes[0];
        return id ? tableOf(editor, id) : undefined;
    }

    /** The column chosen in the list, else the table's first. */
    private column(): TableColumn | undefined {
        const columns = this.table()?.columns ?? [];
        return columns.find((c) => c.name === this.state.column) ?? columns[0];
    }

    private editColumn(patch: Partial<TableColumn>): void {
        const editor = this.workspace.active;
        const table = this.table();
        const column = this.column();
        if (!editor || !table || !column) return;
        this.state.columnProblem = editColumn(editor, table.id, column.name, patch);
        if (!this.state.columnProblem && patch.name) this.state.column = patch.name.trim();
    }

    private editQuery(patch: Partial<ColumnQuery>): void {
        const editor = this.workspace.active;
        const table = this.table();
        const column = this.column();
        if (editor && table && column) editColumnQuery(editor, table.id, column.name, patch);
    }

    /** What the column selected does in the query: in the result or not, its name there, its summary and the order. */
    private queryFields() {
        const w = this.workspace;
        const column = () => this.column();
        const query = () => column()?.query;
        const none = { value: 'none', text: t('None') };
        const summaries = [none, { value: 'group', text: t('Group by') }, { value: 'count', text: t('Count') }, { value: 'sum', text: t('Sum') }, { value: 'avg', text: t('Average') }, { value: 'min', text: t('Smallest') }, { value: 'max', text: t('Largest') }];
        const sorts = [none, { value: 'asc', text: t('Ascending') }, { value: 'desc', text: t('Descending') }];
        return (
            <Stack gap="sm">
                <h3 class="fs-properties__subtitle">{t('In the query')}</h3>
                <CheckBox
                    label={t('Its values are in the result')}
                    value={() => !!column()?.checked}
                    onValueChanged={(e) => {
                        const table = this.table();
                        if (e.byUser && table && column()) w.active?.diagram.setColumnChecked(table.id, column()!.name, !!e.value);
                    }}
                />
                <TextBox
                    label={t('Name in the result')}
                    updateOn="change"
                    stretch
                    value={() => query()?.alias ?? ''}
                    onValueChanged={(e) => e.byUser && this.editQuery({ alias: (e.value ?? '').trim() || undefined })}
                />
                <DropDown
                    label={t('Summary')}
                    items={summaries}
                    textField="text"
                    valueField="value"
                    stretch
                    value={() => query()?.summary ?? 'none'}
                    onValueChanged={(e) => e.byUser && this.editQuery({ summary: e.value === 'none' ? undefined : (e.value as ColumnQuery['summary']) })}
                />
                <Stack orientation="horizontal" gap="sm">
                    <DropDown
                        label={t('Sort')}
                        items={sorts}
                        textField="text"
                        valueField="value"
                        stretch
                        value={() => query()?.sort ?? 'none'}
                        onValueChanged={(e) => e.byUser && this.editQuery({ sort: e.value === 'none' ? undefined : (e.value as 'asc' | 'desc') })}
                    />
                    <NumberBox
                        label={t('Order')}
                        updateOn="change"
                        min={1}
                        stretch
                        hint={t('Among the columns sorted by, its place: 1 sorts first')}
                        x-display={() => !!query()?.sort}
                        value={() => query()?.sortOrder ?? null}
                        onValueChanged={(e) => e.byUser && this.editQuery({ sortOrder: e.value ?? undefined })}
                    />
                </Stack>
                <p class="fs-quiet">{t('The rows the query takes are chosen with Filter, on the Design tab.')}</p>
            </Stack>
        );
    }

    private tableFields() {
        const w = this.workspace;
        const table = () => this.table();
        const column = () => this.column();
        const marks = (c: TableColumn) => [c.primaryKey ? 'PK' : '', c.foreignKey ? 'FK' : '', c.unique ? 'UK' : ''].filter(Boolean).join(' ');
        const act = (run: (id: string) => void) => {
            const id = table()?.id;
            if (id && w.active) run(id);
        };
        const at = () => table()?.columns.indexOf(column()!) ?? -1;
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{t('Table')}</h2>
                <TextBox
                    label={t('Name')}
                    updateOn="change"
                    stretch
                    value={() => table()?.text ?? ''}
                    error={() => (this.state.tableProblem ? t(this.state.tableProblem) : null)}
                    onValueChanged={(e) => e.byUser && act((id) => (this.state.tableProblem = renameTable(w.active!, id, e.value ?? '')))}
                />
                <ListBox<TableColumn, string>
                    label={t('Columns')}
                    items={() => table()?.columns ?? []}
                    textField={(c: TableColumn) => `${c.name}  ${c.type ?? ''}  ${marks(c)}`.trim()}
                    valueField="name"
                    height={168}
                    value={() => column()?.name ?? null}
                    onValueChanged={(e) => e.byUser && (this.state.column = String(e.value ?? ''))}
                />
                <Stack orientation="horizontal" gap="xs" wrap>
                    <Button text={t('Add')} size="sm" icon={glyphIcon('plus')} onclick={() => act((id) => (this.state.column = addColumn(w.active!, id) ?? this.state.column))} />
                    <Button text={t('Remove')} size="sm" icon={glyphIcon('trash')} disabled={() => !column()} onclick={() => act((id) => removeColumn(w.active!, id, column()!.name))} />
                    <Button text={t('Up')} size="sm" icon={glyphIcon('chevron-up')} disabled={() => at() <= 0} onclick={() => act((id) => moveColumn(w.active!, id, column()!.name, -1))} />
                    <Button text={t('Down')} size="sm" icon={glyphIcon('chevron-down')} disabled={() => at() < 0 || at() >= (table()?.columns.length ?? 0) - 1} onclick={() => act((id) => moveColumn(w.active!, id, column()!.name, 1))} />
                </Stack>
                <Stack gap="sm" x-display={() => !!column()}>
                    <h3 class="fs-properties__subtitle">{() => t('Column {name}', { name: column()?.name ?? '' })}</h3>
                    <TextBox
                        label={t('Name')}
                        updateOn="change"
                        stretch
                        value={() => column()?.name ?? ''}
                        error={() => (this.state.columnProblem ? t(this.state.columnProblem) : null)}
                        onValueChanged={(e) => e.byUser && this.editColumn({ name: e.value ?? '' })}
                    />
                    <ComboBox label={t('Type')} items={COLUMN_TYPES} acceptCustomValue stretch value={() => column()?.type ?? ''} onValueChanged={(e) => e.byUser && this.editColumn({ type: String(e.value ?? '').trim() })} />
                    <CheckBox label={t('Primary key')} value={() => !!column()?.primaryKey} onValueChanged={(e) => e.byUser && this.editColumn({ primaryKey: !!e.value })} />
                    <CheckBox label={t('Unique')} value={() => !!column()?.unique} onValueChanged={(e) => e.byUser && this.editColumn({ unique: !!e.value })} />
                    <CheckBox label={t('Can be empty')} value={() => !!column()?.nullable} onValueChanged={(e) => e.byUser && this.editColumn({ nullable: !!e.value })} />
                    <p class="fs-quiet" x-display={() => !!column()?.foreignKey}>
                        {t('A foreign key: a relation starts from it.')}
                    </p>
                    {this.queryFields()}
                </Stack>
            </Stack>
        );
    }

    private relationFields() {
        const w = this.workspace;
        const edge = () => {
            const editor = w.active;
            if (!editor) return undefined;
            void editor.state.revision;
            const id = editor.state.edges[0];
            return id ? editor.edge(id) : undefined;
        };
        const name = (id: string | undefined) => (id ? (w.active?.node(id)?.text ?? id) : '');
        const ones: { value: OneSide; text: string }[] = [
            { value: 'one', text: t('Exactly one') },
            { value: 'zero-or-one', text: t('Zero or one') }
        ];
        const joins = [
            { value: 'auto', text: t('As the foreign key says') },
            { value: 'inner', text: t('Inner') },
            { value: 'left', text: t('Left') },
            { value: 'right', text: t('Right') },
            { value: 'full', text: t('Full') }
        ];
        const edit = (sides: { many?: ManySide; one?: OneSide; join?: SqlJoinType | null }) => {
            const id = w.active?.state.edges[0];
            if (id) editRelation(w.active!, id, sides);
        };
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{t('Relation')}</h2>
                <p class="fs-quiet">{() => t('From {source}.{column} to {target}.{key}', { source: name(edge()?.source), column: edge()?.sourcePort ?? '', target: name(edge()?.target), key: edge()?.targetPort ?? '' })}</p>
                <DropDown
                    label={() => t('Rows of {table}', { table: name(edge()?.source) })}
                    items={manySides()}
                    textField="text"
                    valueField="value"
                    stretch
                    value={() => (edge()?.sourceMarker as ManySide | undefined) ?? 'zero-or-many'}
                    onValueChanged={(e) => e.byUser && edit({ many: e.value as ManySide })}
                />
                <DropDown
                    label={() => t('Rows of {table}', { table: name(edge()?.target) })}
                    items={ones}
                    textField="text"
                    valueField="value"
                    stretch
                    value={() => (edge()?.targetMarker as OneSide | undefined) ?? 'one'}
                    onValueChanged={(e) => e.byUser && edit({ one: e.value as OneSide })}
                />
                <DropDown
                    label={t('Join in the query')}
                    items={joins}
                    textField="text"
                    valueField="value"
                    stretch
                    helpText={t('Inner keeps the rows both tables have; Left every row of the tables joined before; Right every row of the table joined; Full every row of both. By the foreign key: Left where it may be empty, else Inner.')}
                    value={() => (edge() as TableRelation | undefined)?.join ?? 'auto'}
                    onValueChanged={(e) => e.byUser && edit({ join: e.value === 'auto' ? null : (e.value as SqlJoinType) })}
                />
            </Stack>
        );
    }

    private documentFields() {
        const item = () => this.workspace.active?.item;
        return (
            <Stack gap="md">
                <h2 class="fs-properties__title">{() => (item()?.kind === 'workflow' ? t('Workflow') : item()?.kind === 'automation' ? t('Automation') : t('Table diagram'))}</h2>
                <TextBox
                    label={t('Name')}
                    updateOn="change"
                    stretch
                    value={() => item()?.name ?? ''}
                    error={() => (this.state.nameProblem ? t(this.state.nameProblem) : null)}
                    onValueChanged={(e) => {
                        const id = item()?.id;
                        if (e.byUser && id) this.state.nameProblem = this.workspace.renameTo(id, e.value ?? '');
                    }}
                />
                <TextArea
                    label={t('Description')}
                    updateOn="change"
                    rows={4}
                    stretch
                    value={() => item()?.description ?? ''}
                    onValueChanged={(e) => {
                        const id = item()?.id;
                        if (e.byUser && id) this.solution.describe(id, e.value ?? '');
                    }}
                />
                <div x-display={() => item()?.kind === 'automation'}>{this.connectionsFields()}</div>
            </Stack>
        );
    }
}
