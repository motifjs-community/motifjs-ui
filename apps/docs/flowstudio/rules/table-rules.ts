import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import { t } from '../locale';
import type { Problem } from '../model/problem';
import type { TableColumn, TableNode } from '../model/table-node';
import { freeProblemId, type CheckedItem } from './checked-item';

/** A name SQL takes as it is: letters, digits and `_`, not first a digit. */
const SQL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** A type as it is compared: in lower case, without spaces. */
const typeKey = (type: string | undefined) => (type ?? '').toLowerCase().replace(/\s+/g, '');

/**
 * The problems of a diagram of tables: an error where its SQL cannot be made, a warning where it can but likely says
 * what was not meant.
 *
 * - `T001` a table without a primary key; `T002` two tables with one name; `T003` two columns of a table with one name.
 * - `T004` a name SQL does not take.
 * - `T005` a relation between columns of two types; `T006` a relation to a column that is no key (warning).
 * - `T007` a table without columns (warning); `T008` a column without a type (warning).
 * - `T009` a relation that names a column not there.
 */
export function checkTables(item: CheckedItem, data: DiagramData): Problem[] {
    const tables = data.nodes.filter((node): node is TableNode => node.kind === 'table');
    const edges = data.edges ?? [];
    const found: Problem[] = [];
    const ids = new Set<string>();
    const add = (severity: Problem['severity'], code: string, text: string, at: { table?: TableNode; column?: string; edge?: DiagramEdge }) =>
        found.push({
            id: freeProblemId(ids, `${item.id}:${code}:${at.edge?.id ?? `${at.table?.id ?? ''}.${at.column ?? ''}`}`),
            severity,
            code,
            text,
            item: item.id,
            itemName: item.name,
            place: at.edge ? relationName(at.edge) : at.column ? `${nameOf(at.table)}.${at.column}` : nameOf(at.table),
            ...(at.table ? { node: at.table.id } : {}),
            ...(at.edge ? { edge: at.edge.id } : {})
        });
    const byId = new Map(tables.map((table) => [table.id, table]));
    const nameOf = (table: TableNode | undefined) => (table ? table.text || table.id : '');
    const relationName = (edge: DiagramEdge) => `${nameOf(byId.get(edge.source))}.${edge.sourcePort ?? ''} → ${nameOf(byId.get(edge.target))}.${edge.targetPort ?? ''}`;

    const seen = new Set<string>();
    for (const table of tables) {
        const name = nameOf(table);
        if (seen.has(name.toLowerCase())) add('error', 'T002', t('Another table is named {name}.', { name }), { table });
        seen.add(name.toLowerCase());
        if (!SQL_NAME.test(name)) add('error', 'T004', t('{name} cannot name a table in SQL: use letters, digits and _, not first a digit.', { name }), { table });
        if (!table.columns.length) {
            add('warning', 'T007', t('The table {name} has no columns.', { name }), { table });
            continue;
        }
        if (!table.columns.some((column) => column.primaryKey)) add('error', 'T001', t('The table {name} has no primary key.', { name }), { table });
        const columns = new Set<string>();
        for (const column of table.columns) {
            const key = column.name.toLowerCase();
            if (columns.has(key)) add('error', 'T003', t('The table {table} has two columns named {column}.', { table: name, column: column.name }), { table, column: column.name });
            columns.add(key);
            if (!SQL_NAME.test(column.name)) add('error', 'T004', t('{name} cannot name a column in SQL: use letters, digits and _, not first a digit.', { name: column.name }), { table, column: column.name });
            if (!column.type?.trim()) add('warning', 'T008', t('The column {table}.{column} has no type.', { table: name, column: column.name }), { table, column: column.name });
        }
    }
    const columnOf = (id: string, name: string | undefined): TableColumn | undefined => byId.get(id)?.columns.find((column) => column.name === name);
    for (const edge of edges) {
        const from = columnOf(edge.source, edge.sourcePort);
        const to = columnOf(edge.target, edge.targetPort);
        if (!from || !to) {
            add('error', 'T009', t('The relation {name} names a column that is not there.', { name: relationName(edge) }), { edge });
            continue;
        }
        if (from.type && to.type && typeKey(from.type) !== typeKey(to.type)) add('error', 'T005', t('The relation {name} joins a column of type {from} to one of type {to}.', { name: relationName(edge), from: from.type, to: to.type }), { edge });
        if (!to.primaryKey && !to.unique) add('warning', 'T006', t('The relation {name} names a column that is no key of its table.', { name: relationName(edge) }), { edge });
    }
    return found;
}
