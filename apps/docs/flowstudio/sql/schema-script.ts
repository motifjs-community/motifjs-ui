import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import type { TableNode } from '../model/table-node';
import type { SqlAddForeignKey, SqlCreateTable, SqlForeignKey, SqlPlainType, SqlStatement, SqlType } from './sql-ast';

/** The types written without a size, by the names they are written with. */
const PLAIN: Record<string, SqlPlainType> = {
    int: 'int',
    integer: 'int',
    bigint: 'bigint',
    text: 'text',
    boolean: 'boolean',
    bool: 'boolean',
    date: 'date',
    timestamp: 'timestamp',
    uuid: 'uuid'
};

/** A type as it is written (`varchar(200)`, `DECIMAL (10, 2)`), by what it is; `null` when none is written. */
export function sqlType(written: string | undefined): SqlType | null {
    const text = (written ?? '').trim();
    if (!text) return null;
    const m = /^([a-z]+)\s*(?:\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\))?$/i.exec(text);
    if (m) {
        const name = m[1].toLowerCase();
        const first = m[2] === undefined ? undefined : Number(m[2]);
        const second = m[3] === undefined ? undefined : Number(m[3]);
        if (first === undefined && name in PLAIN) return { name: PLAIN[name] };
        if (name === 'varchar' && first !== undefined && second === undefined) return { name: 'varchar', length: first };
        if ((name === 'decimal' || name === 'numeric') && first !== undefined) return { name: 'decimal', precision: first, scale: second ?? 0 };
    }
    return { name: 'other', text };
}

/** The name of a table in SQL: its text, else its id. */
export const tableName = (table: TableNode) => table.text?.trim() || table.id;
const keyOf = (table: TableNode) => table.columns.filter((column) => column.primaryKey).map((column) => column.name);

/** A foreign key, with the table it names by id, for the order of the tables. */
interface Named extends SqlForeignKey {
    target: string;
}

/**
 * The foreign keys of a table, from its relations: one for each, but those to the same table that together name all
 * of its key are one foreign key of as many columns, in the order of that key.
 */
function foreignKeysOf(table: TableNode, edges: readonly DiagramEdge[], tables: ReadonlyMap<string, TableNode>): Named[] {
    const byTarget = new Map<string, DiagramEdge[]>();
    for (const edge of edges) {
        if (edge.source !== table.id || !edge.sourcePort || !tables.has(edge.target)) continue;
        byTarget.set(edge.target, [...(byTarget.get(edge.target) ?? []), edge]);
    }
    const found: Named[] = [];
    for (const [id, relations] of byTarget) {
        const target = tables.get(id)!;
        const key = keyOf(target);
        const named = (edge: DiagramEdge) => edge.targetPort ?? (key.length === 1 ? key[0] : '');
        const references = (columns: string[]) => ({ table: tableName(target), columns });
        if (relations.length > 1 && relations.length === key.length && key.every((column) => relations.some((edge) => named(edge) === column))) {
            const columns = key.map((column) => relations.find((edge) => named(edge) === column)!.sourcePort!);
            found.push({ columns, references: references(key), target: id });
            continue;
        }
        for (const edge of relations) found.push({ columns: [edge.sourcePort!], references: references([named(edge)]), target: id });
    }
    return found;
}

const plain = ({ columns, references }: Named): SqlForeignKey => ({ columns, references });

function createTable(table: TableNode, foreignKeys: Named[]): SqlCreateTable {
    const key = keyOf(table);
    return {
        kind: 'createTable',
        table: tableName(table),
        columns: table.columns.map((column) => ({ name: column.name, type: sqlType(column.type), nullable: !column.primaryKey && !!column.nullable })),
        primaryKey: key,
        // A key of one column is already of different values.
        unique: table.columns.filter((column) => column.unique && !(key.length === 1 && key[0] === column.name)).map((column) => [column.name]),
        foreignKeys: foreignKeys.map(plain)
    };
}

/**
 * The statements that make the tables of a diagram. A table comes after the tables it names, in the order of the
 * diagram otherwise; a table that names itself names itself in place. Where tables name each other in a loop, the first
 * of them is made first, and its foreign keys to the others are added at the end.
 */
export function schemaStatements(data: DiagramData): SqlStatement[] {
    const tables = data.nodes.filter((node): node is TableNode => node.kind === 'table');
    const byId = new Map(tables.map((table) => [table.id, table]));
    const keys = new Map(tables.map((table) => [table.id, foreignKeysOf(table, data.edges ?? [], byId)]));
    const made = new Set<string>();
    const ready = (table: TableNode, key: Named) => key.target === table.id || made.has(key.target);
    const statements: SqlStatement[] = [];
    const later: SqlAddForeignKey[] = [];
    const left = [...tables];
    while (left.length) {
        const at = Math.max(
            0,
            left.findIndex((table) => keys.get(table.id)!.every((key) => ready(table, key)))
        );
        const [table] = left.splice(at, 1);
        const all = keys.get(table.id)!;
        const now = all.filter((key) => ready(table, key));
        for (const key of all) if (!now.includes(key)) later.push({ kind: 'addForeignKey', table: tableName(table), foreignKey: plain(key) });
        statements.push(createTable(table, now));
        made.add(table.id);
    }
    return [...statements, ...later];
}
