import { Component, FromService, reactive } from '@motifx/core';
import { Button, CheckBox, ComboBox, DropDown, ListBox, NumberBox, Stack, TextArea, TextBox } from '@motifx-community/ui';
import { durationText } from '../documents/flow-kinds';
import { COLUMN_TYPES, addColumn, editColumn, editColumnQuery, editRelation, moveColumn, removeColumn, renameTable, tableOf, type ManySide, type OneSide } from '../documents/tables';
import { glyphIcon } from '../icons';
import { t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import type { ColumnQuery, TableColumn, TableNode, TableRelation } from '../model/table-node';
import { manySides } from '../parts/ask-relation';
import { Solution } from '../model/Solution';
import { takesValue } from '../sql/select-query';
import type { SqlCompare, SqlJoinType } from '../sql/sql-ast';
import { Workspace } from '../Workspace';

type Mode = 'none' | 'document' | 'step' | 'connection' | 'table' | 'relation' | 'many';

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
    private readonly state = reactive({ nameProblem: null as string | null, tableProblem: null as string | null, columnProblem: null as string | null, column: '' });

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
                            return <p class="fs-quiet">{t('Open a workflow or a table diagram to see its properties.')}</p>;
                        case 'many':
                            return <p class="fs-quiet">{() => t('{count} items selected.', { count: this.workspace.active?.state.selected ?? 0 })}</p>;
                        case 'step':
                            return this.stepFields();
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
        if (nodes.length === 1) return editor.item.kind === 'workflow' ? 'step' : 'table';
        if (edges.length === 1) return editor.item.kind === 'workflow' ? 'connection' : 'relation';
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
                <h3 class="fs-properties__title">{() => (kind() ? KIND_NAMES[kind()!]() : '')}</h3>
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
                <h3 class="fs-properties__title">{t('Connection')}</h3>
                <p class="fs-quiet">{() => t('From {source} to {target}', { source: name(edge()?.source), target: name(edge()?.target) })}</p>
                <TextBox
                    label={t('Label')}
                    updateOn="change"
                    stretch
                    readOnly={() => this.running()}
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

    /** What the column selected does in the query: in the result or not, its name there, its summary, the order, the filter. */
    private queryFields() {
        const w = this.workspace;
        const column = () => this.column();
        const query = () => column()?.query;
        const none = { value: 'none', text: t('None') };
        const summaries = [none, { value: 'group', text: t('Group by') }, { value: 'count', text: t('Count') }, { value: 'sum', text: t('Sum') }, { value: 'avg', text: t('Average') }, { value: 'min', text: t('Smallest') }, { value: 'max', text: t('Largest') }];
        const sorts = [none, { value: 'asc', text: t('Ascending') }, { value: 'desc', text: t('Descending') }];
        const compares = [
            none,
            { value: '=', text: t('Equal to') },
            { value: '<>', text: t('Not equal to') },
            { value: '<', text: t('Less than') },
            { value: '<=', text: t('At most') },
            { value: '>', text: t('More than') },
            { value: '>=', text: t('At least') },
            { value: 'like', text: t('Like (% for any text)') },
            { value: 'isNull', text: t('Is empty') },
            { value: 'isNotNull', text: t('Is not empty') }
        ];
        const filter = () => query()?.filter;
        return (
            <Stack gap="sm">
                <h4 class="fs-properties__subtitle">{t('In the query')}</h4>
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
                <Stack orientation="horizontal" gap="sm">
                    <DropDown
                        label={t('Filter')}
                        items={compares}
                        textField="text"
                        valueField="value"
                        stretch
                        value={() => filter()?.compare ?? 'none'}
                        onValueChanged={(e) => e.byUser && this.editQuery({ filter: e.value === 'none' ? undefined : { compare: e.value as SqlCompare, value: filter()?.value } })}
                    />
                    <TextBox
                        label={t('Value')}
                        updateOn="change"
                        stretch
                        x-display={() => !!filter() && takesValue(filter()!.compare)}
                        value={() => filter()?.value ?? ''}
                        onValueChanged={(e) => e.byUser && filter() && this.editQuery({ filter: { compare: filter()!.compare, value: e.value ?? '' } })}
                    />
                </Stack>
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
                <h3 class="fs-properties__title">{t('Table')}</h3>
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
                    <h4 class="fs-properties__subtitle">{() => t('Column {name}', { name: column()?.name ?? '' })}</h4>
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
                <h3 class="fs-properties__title">{t('Relation')}</h3>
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
                <h3 class="fs-properties__title">{() => (item()?.kind === 'workflow' ? t('Workflow') : t('Table diagram'))}</h3>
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
            </Stack>
        );
    }
}
