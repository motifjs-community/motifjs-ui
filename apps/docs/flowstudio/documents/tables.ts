import type { DiagramEdge, DiagramNode, DiagramPoint } from '@motifx-community/ui';
import type { ColumnQuery, TableColumn, TableNode, TableRelation } from '../model/table-node';
import { fieldKey, readField, renameFields, summaryKey } from '../model/tables-query';
import type { SqlJoinType } from '../sql/sql-ast';
import type { ItemEditor } from './ItemEditor';
import { freePlace } from './placement';

/** The types a column is given from a list; any other can be typed. */
export const COLUMN_TYPES = ['int', 'bigint', 'decimal(10, 2)', 'varchar(100)', 'varchar(200)', 'text', 'boolean', 'date', 'timestamp', 'uuid'];

/** How many rows a relation takes on the side of its foreign key, and on the side of the key it names. */
export type ManySide = 'zero-or-many' | 'one-or-many' | 'zero-or-one' | 'one';
export type OneSide = 'one' | 'zero-or-one';

/** A relation to add: from a column of a table (its foreign key) to a key of another, or of the same one. */
export interface RelationSpec {
    source: string;
    sourceColumn: string;
    target: string;
    targetColumn: string;
    many: ManySide;
}

const GRID = 10;
const snap = (value: number) => Math.round(value / GRID) * GRID;

export function tablesOf(editor: ItemEditor): TableNode[] {
    return editor.nodes.filter((node): node is TableNode => node.kind === 'table');
}

export function tableOf(editor: ItemEditor, id: string): TableNode | undefined {
    return tablesOf(editor).find((table) => table.id === id);
}

/** A name like `base`, `base_2`, … that no other is. */
function freeName(base: string, taken: readonly string[]): string {
    if (!taken.includes(base)) return base;
    for (let n = 2; ; n++) if (!taken.includes(`${base}_${n}`)) return `${base}_${n}`;
}

function freeId(nodes: readonly DiagramNode[], base: string): string {
    return freeName(base, nodes.map((node) => node.id));
}

/** The foreign key marks follow the relations: a column is one while a relation starts from it. Returns whether one changed. */
export function syncForeignKeys(nodes: readonly DiagramNode[], edges: readonly DiagramEdge[]): boolean {
    let changed = false;
    for (const node of nodes) {
        if (node.kind !== 'table') continue;
        for (const column of (node as TableNode).columns) {
            const foreign = edges.some((edge) => edge.source === node.id && edge.sourcePort === column.name);
            if (!!column.foreignKey === foreign) continue;
            if (foreign) column.foreignKey = true;
            else delete column.foreignKey;
            changed = true;
        }
    }
    return changed;
}

/** Gives a document of tables what its diagram does with them: a table dropped from the Toolbox, foreign keys kept in step. */
export function attachTables(editor: ItemEditor): void {
    editor.dropped = (at) => insertTable(editor, at);
    editor.settle = () => syncForeignKeys(editor.nodes, editor.edges);
    // Every table shows the boxes of the query, one made before them too.
    const without = tablesOf(editor).filter((table) => !table.checkable);
    for (const table of without) table.checkable = true;
    if (without.length) editor.diagram.refresh();
}

/** Adds a table with a key: centered on `at`, else beside the only table selected, else in the middle of the view; it is selected. */
export function insertTable(editor: ItemEditor, at?: DiagramPoint): void {
    const d = editor.diagram;
    const names = tablesOf(editor).map((table) => table.text ?? '');
    const name = freeName('new_table', names);
    const table: TableNode = { id: freeId(editor.nodes, name), x: 0, y: 0, kind: 'table', text: name, checkable: true, columns: [{ name: 'id', type: 'int', primaryKey: true }] };
    const beside = !at && editor.state.nodes.length === 1 ? d.nodeRect(editor.state.nodes[0]) : null;
    if (at) {
        table.x = snap(at.x - 90);
        table.y = snap(at.y - 30);
    } else {
        // Beside the table selected, else in the middle of the view; down from there while that covers a table.
        const area = d.visibleArea;
        const wanted = beside ? { x: beside.x + beside.width + 80, y: beside.y } : { x: area.x + area.width / 2 - 90, y: area.y + area.height / 2 - 30 };
        Object.assign(table, freePlace(d, wanted, { width: 180, height: 64 }));
    }
    editor.changeAll(() => editor.nodes.push(table));
    d.select({ nodes: [table.id] });
}

/** Renames a table; why it cannot have the name, or `null`. */
export function renameTable(editor: ItemEditor, id: string, name: string): string | null {
    const wanted = name.trim();
    if (!wanted) return 'Give it a name.';
    const table = tableOf(editor, id);
    if (!table || wanted === table.text) return null;
    if (tablesOf(editor).some((other) => other !== table && (other.text ?? '').toLowerCase() === wanted.toLowerCase())) return 'Another table has this name.';
    editor.changeAll(() => (tableOf(editor, id)!.text = wanted));
    return null;
}

/** Adds a column at the end of a table; returns its name. */
export function addColumn(editor: ItemEditor, id: string): string | null {
    const table = tableOf(editor, id);
    if (!table) return null;
    const name = freeName('new_column', table.columns.map((column) => column.name));
    editor.changeAll(() => tableOf(editor, id)!.columns.push({ name, type: 'varchar(100)' }));
    return name;
}

/**
 * Changes a column; a new name is given to the relations that name it too. Returns why it cannot be changed so (a name
 * empty or taken in the table), or `null`.
 */
export function editColumn(editor: ItemEditor, id: string, name: string, patch: Partial<TableColumn>): string | null {
    const table = tableOf(editor, id);
    const column = table?.columns.find((c) => c.name === name);
    if (!table || !column) return null;
    const renamed = patch.name !== undefined ? patch.name.trim() : name;
    if (!renamed) return 'Give it a name.';
    if (renamed !== name && table.columns.some((c) => c.name.toLowerCase() === renamed.toLowerCase())) return 'Another column of the table has this name.';
    editor.changeAll(() => {
        const now = tableOf(editor, id)!.columns.find((c) => c.name === name)!;
        for (const [key, value] of Object.entries({ ...patch, name: renamed }) as [keyof TableColumn, unknown][]) {
            if (value === false || value === undefined) delete now[key];
            else (now as unknown as Record<string, unknown>)[key] = value;
        }
        if (renamed === name) return;
        for (const edge of editor.edges) {
            if (edge.source === id && edge.sourcePort === name) edge.sourcePort = renamed;
            if (edge.target === id && edge.targetPort === name) edge.targetPort = renamed;
        }
        const rename = (field: string) => {
            const read = readField(field);
            if (read?.table !== id || read.column !== name) return undefined;
            return read.summary ? summaryKey(read.summary, id, renamed) : fieldKey(id, renamed);
        };
        editor.query.where = renameFields(editor.query.where, rename);
        editor.query.having = renameFields(editor.query.having, rename);
    });
    return null;
}

/** Takes a column away, with the relations from it and to it. */
export function removeColumn(editor: ItemEditor, id: string, name: string): void {
    editor.changeAll(() => {
        const table = tableOf(editor, id);
        if (!table) return;
        table.columns = table.columns.filter((c) => c.name !== name);
        const kept = editor.edges.filter((edge) => !((edge.source === id && edge.sourcePort === name) || (edge.target === id && edge.targetPort === name)));
        editor.edges.splice(0, editor.edges.length, ...kept);
    });
}

/** Moves a column one place up (`-1`) or down (`1`). */
export function moveColumn(editor: ItemEditor, id: string, name: string, by: -1 | 1): void {
    const table = tableOf(editor, id);
    const at = table?.columns.findIndex((c) => c.name === name) ?? -1;
    if (!table || at < 0 || at + by < 0 || at + by >= table.columns.length) return;
    editor.changeAll(() => {
        const columns = tableOf(editor, id)!.columns;
        const [column] = columns.splice(at, 1);
        columns.splice(at + by, 0, column);
    });
}

/** Why a relation cannot be added, or `null`. */
export function relationProblem(editor: ItemEditor, spec: RelationSpec): string | null {
    const source = tableOf(editor, spec.source);
    const target = tableOf(editor, spec.target);
    if (!source?.columns.some((c) => c.name === spec.sourceColumn) || !target?.columns.some((c) => c.name === spec.targetColumn)) return 'Choose a column on both sides.';
    if (spec.source === spec.target && spec.sourceColumn === spec.targetColumn) return 'A column cannot name itself.';
    const same = editor.edges.some((edge) => edge.source === spec.source && edge.sourcePort === spec.sourceColumn && edge.target === spec.target && edge.targetPort === spec.targetColumn);
    return same ? 'These columns are related already.' : null;
}

/** Adds a relation; why it cannot be added, or `null`. */
export function addRelation(editor: ItemEditor, spec: RelationSpec): string | null {
    const problem = relationProblem(editor, spec);
    if (problem) return problem;
    const id = freeName(`${spec.source}.${spec.sourceColumn}`, editor.edges.map((edge) => edge.id));
    const edge: DiagramEdge = { id, source: spec.source, sourcePort: spec.sourceColumn, target: spec.target, targetPort: spec.targetColumn, sourceMarker: spec.many, targetMarker: 'one' };
    editor.changeAll(() => {
        editor.edges.push(edge);
        syncForeignKeys(editor.nodes, editor.edges);
    });
    editor.diagram.select({ edges: [id] });
    return null;
}

/** Changes how many rows each side of a relation takes. */
export function editRelation(editor: ItemEditor, id: string, sides: { many?: ManySide; one?: OneSide; join?: SqlJoinType | null }): void {
    editor.changeAll(() => {
        const edge = editor.edge(id) as TableRelation | undefined;
        if (!edge) return;
        if (sides.many) edge.sourceMarker = sides.many;
        if (sides.one) edge.targetMarker = sides.one;
        // `null`: the query joins as the foreign key says.
        if (sides.join) edge.join = sides.join;
        else if (sides.join === null) delete edge.join;
    });
}

/** Changes what a column does in the query, as one step: `patch` gives the new parts, `undefined` takes a part away. */
export function editColumnQuery(editor: ItemEditor, id: string, name: string, patch: Partial<ColumnQuery>): void {
    editor.changeAll(() => {
        const column = tableOf(editor, id)?.columns.find((c) => c.name === name);
        if (!column) return;
        const query: ColumnQuery = { ...column.query, ...patch };
        for (const key of Object.keys(query) as (keyof ColumnQuery)[]) if (query[key] === undefined) delete query[key];
        if (Object.keys(query).length) column.query = query;
        else delete column.query;
    });
}
