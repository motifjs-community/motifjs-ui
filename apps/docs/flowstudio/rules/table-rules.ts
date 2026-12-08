import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import { t } from '../locale';
import type { Problem } from '../model/problem';
import type { TableColumn, TableNode } from '../model/table-node';
import { eachCondition, readField, type TablesData } from '../model/tables-query';
import { sqlType } from '../sql/schema-script';
import { conditionProblem, fieldReaders, joinPlan, selectOf } from '../sql/select-query';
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
 *
 * And of its query: `T010` a table of the query no relation joins to the others; `T011` a condition whose value the
 * column's type does not take, or a parameter SQL cannot name; `T012` two columns of the result with one name; `T013` a
 * sum or an average of a column that is not a number; `T014` a condition without a value (warning), which is left out;
 * `T015` a condition of a column, or a summary, that is not there. A name given in the result is a name SQL takes (`T004`).
 */
export function checkTables(item: CheckedItem, data: TablesData): Problem[] {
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

    // The query of the columns chosen.
    const plan = joinPlan(data);
    for (const table of plan.apart) add('error', 'T010', t('The table {name} is in the query, but no relation joins it to {first}.', { name: nameOf(table), first: nameOf(plan.from ?? undefined) }), { table });
    for (const table of tables) {
        for (const column of table.columns) {
            const query = column.query;
            if (!query) continue;
            const at = { table, column: column.name };
            const full = `${nameOf(table)}.${column.name}`;
            const type = sqlType(column.type)?.name;
            if ((query.summary === 'sum' || query.summary === 'avg') && type !== 'int' && type !== 'bigint' && type !== 'decimal') {
                add('error', 'T013', t('{column} is not a number: its rows cannot be summed or averaged.', { column: full }), at);
            }
            const alias = query.alias?.trim();
            if (alias && !SQL_NAME.test(alias)) add('error', 'T004', t('{name} cannot name a column of the result in SQL: use letters, digits and _, not first a digit.', { name: alias }), at);
        }
    }
    // The conditions of the filters: of the rows by columns, of the groups by summaries.
    const readers = fieldReaders(data);
    for (const [filter, resolve, part] of [
        [data.query?.where, readers.column, 'WHERE'],
        [data.query?.having, readers.summary, 'HAVING']
    ] as const) {
        eachCondition(filter, (condition) => {
            const read = readField(condition.field);
            const table = read ? byId.get(read.table) : undefined;
            const column = read && table ? `${nameOf(table)}.${read.column}` : condition.field;
            const name = read?.summary ? `${read.summary.toUpperCase()}(${column})` : column;
            const at = table && read ? { table, column: read.column } : {};
            const problem = conditionProblem(condition, resolve);
            if (problem === 'field') add('error', 'T015', t('A condition of {part} names {name}, which is not there.', { part, name }), at);
            else if (problem === 'empty') add('warning', 'T014', t('A condition of {part} on {name} has no value to compare with: it is left out.', { part, name }), at);
            else if (problem === 'value') add('error', 'T011', t('A condition of {part} compares {name} with a value its type does not take, or with a parameter SQL cannot name.', { part, name }), at);
        });
    }
    const select = selectOf(data);
    const named = new Set<string>();
    for (const column of select?.columns ?? []) {
        // The diagram's query gives columns and summaries of columns only.
        const value = column.value;
        const ref = value.kind === 'column' ? value : value.kind === 'aggregate' && value.column?.kind === 'column' ? value.column : null;
        if (!ref) continue;
        const name = column.alias ?? ref.column;
        if (named.has(name.toLowerCase())) {
            const table = tables.find((one) => nameOf(one) === ref.table);
            add('error', 'T012', t('Two columns of the result of the query are named {name}.', { name }), { table, column: ref.column });
        }
        named.add(name.toLowerCase());
    }
    return found;
}
