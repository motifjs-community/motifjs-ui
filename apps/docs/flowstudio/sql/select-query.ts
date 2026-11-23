import type { DiagramData } from '@motifx-community/ui';
import type { TableColumn, TableNode, TableRelation } from '../model/table-node';
import { sqlType, tableName } from './schema-script';
import type { SqlAggregate, SqlColumnRef, SqlCondition, SqlJoin, SqlJoinType, SqlLiteral, SqlOrder, SqlResultColumn, SqlSelect } from './sql-ast';

/** The summaries of a group's rows, apart from the group itself. */
const AGGREGATES = ['count', 'sum', 'avg', 'min', 'max'];

/** Whether a column takes part in the query: by its values, its group, the order of the rows, or the rows it takes. */
export function inQuery(column: TableColumn): boolean {
    const query = column.query;
    return !!column.checked || query?.summary === 'group' || !!query?.sort || !!query?.filter;
}

/** Whether a column gives one value of each group's rows: a count, a sum, an average, the smallest or the largest. */
export function summarized(column: TableColumn): boolean {
    return AGGREGATES.includes(column.query?.summary ?? '');
}

/** Whether a comparison takes a value to compare with. */
export const takesValue = (compare: string) => compare !== 'isNull' && compare !== 'isNotNull';

/**
 * What a filter compares with: its text as the column's type takes it (a number of a number column, `true` or `false`
 * of a boolean one, the text itself of the others); `null` when the type does not take it.
 */
export function filterLiteral(column: TableColumn, text: string): SqlLiteral | null {
    const type = sqlType(column.type);
    const said = text.trim();
    if (type?.name === 'int' || type?.name === 'bigint') return /^-?\d+$/.test(said) ? { kind: 'literal', value: Number(said) } : null;
    if (type?.name === 'decimal') return /^-?\d+(\.\d+)?$/.test(said) ? { kind: 'literal', value: Number(said) } : null;
    if (type?.name === 'boolean') return said === 'true' || said === 'false' ? { kind: 'literal', value: said === 'true' } : null;
    return { kind: 'literal', value: text };
}

/** A table joined to those before it, and the relations between it and the one it is joined through. */
export interface PlannedJoin {
    table: TableNode;
    partner: TableNode;
    relations: TableRelation[];
}

/**
 * How the tables of the query are joined: the first of them in the diagram, then each of the others along the shortest
 * way of relations from those joined already, with the tables on the way; `apart` are those no relation leads to.
 */
export interface JoinPlan {
    from: TableNode | null;
    joins: PlannedJoin[];
    apart: TableNode[];
}

export function joinPlan(data: DiagramData): JoinPlan {
    const tables = data.nodes.filter((node): node is TableNode => node.kind === 'table');
    const byId = new Map(tables.map((table) => [table.id, table]));
    // A relation of a table to itself joins no other.
    const relations = (data.edges ?? []).filter((edge) => byId.has(edge.source) && byId.has(edge.target) && edge.source !== edge.target) as TableRelation[];
    const wanted = tables.filter((table) => table.columns.some(inQuery));
    const plan: JoinPlan = { from: wanted[0] ?? null, joins: [], apart: [] };
    if (!plan.from) return plan;
    const joined = new Set([plan.from.id]);
    const between = (a: string, b: string) => relations.filter((r) => (r.source === a && r.target === b) || (r.source === b && r.target === a));
    for (const table of wanted.slice(1)) {
        if (joined.has(table.id)) continue;
        // From every table joined at once, a ring at a time: the first ring that reaches the table holds the shortest way.
        const before = new Map<string, string>();
        let ring = [...joined];
        while (ring.length && !before.has(table.id)) {
            const next: string[] = [];
            for (const id of ring) {
                for (const r of relations) {
                    const other = r.source === id ? r.target : r.target === id ? r.source : null;
                    if (!other || joined.has(other) || before.has(other)) continue;
                    before.set(other, id);
                    next.push(other);
                }
            }
            ring = next;
        }
        if (!before.has(table.id)) {
            plan.apart.push(table);
            continue;
        }
        const way: string[] = [];
        for (let id = table.id; !joined.has(id); id = before.get(id)!) way.unshift(id);
        for (const id of way) {
            const partner = before.get(id)!;
            plan.joins.push({ table: byId.get(id)!, partner: byId.get(partner)!, relations: between(id, partner) });
            joined.add(id);
        }
    }
    return plan;
}

/** How a join keeps rows: as its relation says, else `left` where the foreign key may be empty, `inner` where it may not. */
function joinType(join: PlannedJoin, tables: ReadonlyMap<string, TableNode>): SqlJoinType {
    const given = join.relations.find((r) => r.join)?.join;
    if (given) return given;
    const empty = join.relations.some((r) => tables.get(r.source)?.columns.find((c) => c.name === r.sourcePort)?.nullable);
    return empty ? 'left' : 'inner';
}

/**
 * The query of the columns chosen in a diagram of tables, as a tree; `null` when no column takes part in one. A table
 * no relation joins to the others is left out of it (the rules of the diagram tell it), and so is a filter its column's
 * type does not take.
 */
export function selectOf(data: DiagramData): SqlSelect | null {
    const plan = joinPlan(data);
    if (!plan.from) return null;
    const byId = new Map(data.nodes.filter((node): node is TableNode => node.kind === 'table').map((table) => [table.id, table]));
    const joined = new Set([plan.from.id, ...plan.joins.map((join) => join.table.id)]);
    // The columns in the order of the diagram: its tables, then their columns.
    const all = data.nodes
        .filter((node): node is TableNode => joined.has(node.id))
        .flatMap((table) => table.columns.map((column) => ({ table, column })));
    const ref = (table: TableNode, column: string): SqlColumnRef => ({ kind: 'column', table: tableName(table), column });
    const valueOf = (table: TableNode, column: TableColumn): SqlColumnRef | SqlAggregate =>
        summarized(column) ? { kind: 'aggregate', name: column.query!.summary as SqlAggregate['name'], column: ref(table, column.name) } : ref(table, column.name);

    // Names in the result: the one given; else a summary's (`sum_quantity`); a name two columns would have takes its table's.
    const shown = all.filter(({ column }) => column.checked);
    const plain = ({ column }: (typeof all)[number]) => (summarized(column) ? `${column.query!.summary}_${column.name}` : column.name);
    const times = new Map<string, number>();
    for (const one of shown) if (!one.column.query?.alias?.trim()) times.set(plain(one), (times.get(plain(one)) ?? 0) + 1);
    const names = new Map<TableColumn, string | undefined>();
    const columns: SqlResultColumn[] = shown.map((one) => {
        const given = one.column.query?.alias?.trim();
        const name = given || ((times.get(plain(one)) ?? 0) > 1 ? `${tableName(one.table)}_${plain(one)}` : summarized(one.column) ? plain(one) : undefined);
        names.set(one.column, name);
        return name ? { value: valueOf(one.table, one.column), alias: name } : { value: valueOf(one.table, one.column) };
    });

    const conditions = (having: boolean): SqlCondition[] =>
        all.flatMap(({ table, column }) => {
            const filter = column.query?.filter;
            if (!filter || summarized(column) !== having) return [];
            if (!takesValue(filter.compare)) return [{ value: valueOf(table, column), compare: filter.compare }];
            const literal = filter.value === undefined || filter.value === '' ? null : filterLiteral(column, filter.value);
            return literal ? [{ value: valueOf(table, column), compare: filter.compare, literal }] : [];
        });

    // Groups: the columns grouped by, and, once a column is summed up, every column shown that is not.
    const summing = all.some(({ column }) => summarized(column) && (column.checked || column.query?.filter || column.query?.sort));
    const groupBy = all.filter(({ column }) => column.query?.summary === 'group' || (summing && column.checked && !summarized(column))).map(({ table, column }) => ref(table, column.name));

    const orderBy: SqlOrder[] = all
        .filter(({ column }) => column.query?.sort)
        .map((one, k) => ({ one, k }))
        .sort((a, b) => (a.one.column.query!.sortOrder ?? Infinity) - (b.one.column.query!.sortOrder ?? Infinity) || a.k - b.k)
        .map(({ one: { table, column } }) => {
            const name = column.checked ? names.get(column) : undefined;
            return { value: name ? { kind: 'alias', name } : valueOf(table, column), direction: column.query!.sort! };
        });

    const joins: SqlJoin[] = plan.joins.map((join) => ({
        type: joinType(join, byId),
        table: tableName(join.table),
        on: join.relations.map((r) => {
            const key = byId.get(r.target)!;
            const keyColumn = r.targetPort ?? key.columns.find((c) => c.primaryKey)?.name ?? '';
            return { left: ref(byId.get(r.source)!, r.sourcePort ?? ''), right: ref(key, keyColumn) };
        })
    }));
    return { kind: 'select', columns, from: tableName(plan.from), joins, where: conditions(false), groupBy, having: conditions(true), orderBy };
}
