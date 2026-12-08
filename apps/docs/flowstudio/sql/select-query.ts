import type { data, sql } from '@motifx-community/data';
import type { TableColumn, TableNode, TableRelation } from '../model/table-node';
import { eachCondition, fieldKey, readField, type TablesData } from '../model/tables-query';
import { sqlType, tableName } from './schema-script';

type SqlAggregate = sql.SqlAggregate;
type SqlColumnRef = sql.SqlColumnRef;
type SqlCompare = sql.SqlCompare;
type SqlCondition = sql.SqlCondition;
type SqlFilter = sql.SqlFilter;
type SqlJoin = sql.SqlJoin;
type SqlJoinType = sql.SqlJoinType;
type SqlOperand = sql.SqlOperand;
type SqlOrder = sql.SqlOrder;
type SqlResultColumn = sql.SqlResultColumn;
type SqlSelect = sql.SqlSelect;
type SqlType = sql.SqlType;

/** The summaries of a group's rows, apart from the group itself. */
const AGGREGATES = ['count', 'sum', 'avg', 'min', 'max'];

/** The comparisons of the data layer's filters, by what they mean. */
const COMPARES: Record<string, SqlCompare> = {
    '=': '=',
    '<>': '<>',
    '<': '<',
    '<=': '<=',
    '>': '>',
    '>=': '>=',
    contains: 'contains',
    notcontains: 'notContains',
    startswith: 'startsWith',
    endswith: 'endsWith',
    between: 'between',
    in: 'in',
    notin: 'notIn',
    anyof: 'in',
    noneof: 'notIn',
    isblank: 'isNull',
    isnotblank: 'isNotNull'
};

/** The comparisons of a text: what they take is text, whatever the column's type. */
const TEXT_COMPARES: readonly SqlCompare[] = ['contains', 'notContains', 'startsWith', 'endsWith'];

/** A name SQL takes as it is: letters, digits and `_`, not first a digit. */
const SQL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Whether a column gives one value of each group's rows: a count, a sum, an average, the smallest or the largest. */
export function summarized(column: TableColumn): boolean {
    return AGGREGATES.includes(column.query?.summary ?? '');
}

/** The columns the filters of a query name, as `fieldKey` gives them, summaries' columns too. */
export function filterColumns(data: TablesData): Set<string> {
    const found = new Set<string>();
    for (const filter of [data.query?.where, data.query?.having]) {
        eachCondition(filter, (condition) => {
            const field = readField(condition.field);
            if (field) found.add(fieldKey(field.table, field.column));
        });
    }
    return found;
}

/** Whether a column takes part in the query: by its values, its group, the order of the rows, or a filter that names it. */
export function inQuery(table: TableNode, column: TableColumn, filtered: ReadonlySet<string>): boolean {
    const query = column.query;
    return !!column.checked || query?.summary === 'group' || !!query?.sort || filtered.has(fieldKey(table.id, column.name));
}

/** A parameter written as the value of a filter: `{ parameter: name }`; its name, else `null`. */
export function parameterOf(value: unknown): string | null {
    if (typeof value !== 'object' || value === null || !('parameter' in value)) return null;
    const name = (value as { parameter: unknown }).parameter;
    return typeof name === 'string' ? name : null;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * What a filter compares with: a parameter; else the value as the column's type takes it (a number of a number column,
 * `true` or `false` of a boolean one, a day or a moment of a date one, the text of the others). `null` when there is no
 * value, or one the type does not take.
 */
export function operandOf(type: SqlType | null, value: unknown): SqlOperand | null {
    const parameter = parameterOf(value);
    if (parameter !== null) return { kind: 'parameter', name: parameter };
    if (value === null || value === undefined || value === '') return null;
    const name = type?.name;
    if (name === 'int' || name === 'bigint' || name === 'decimal') {
        const n = typeof value === 'number' ? value : typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim()) ? Number(value) : NaN;
        return Number.isFinite(n) && (name === 'decimal' || Number.isInteger(n)) ? { kind: 'literal', value: n } : null;
    }
    if (name === 'boolean') {
        if (typeof value === 'boolean') return { kind: 'literal', value };
        return value === 'true' || value === 'false' ? { kind: 'literal', value: value === 'true' } : null;
    }
    if (name === 'date' || name === 'timestamp') {
        // A day written alone is that day, wherever the page is; a moment is read in the page's time.
        if (name === 'date' && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return { kind: 'literal', value, type: 'date' };
        const d = value instanceof Date ? value : typeof value === 'string' || typeof value === 'number' ? new Date(value) : null;
        if (!d || Number.isNaN(d.getTime())) return null;
        const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        if (name === 'date') return { kind: 'literal', value: day, type: 'date' };
        return { kind: 'literal', value: `${day} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`, type: 'timestamp' };
    }
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? { kind: 'literal', value: String(value) } : null;
}

/** What a field of a filter is: the value it stands for in the query, and the type its values are read by. */
export interface ResolvedField {
    value: SqlColumnRef | SqlAggregate;
    type: SqlType | null;
}

/**
 * How the fields of the filters of a diagram are read: `column` the columns of its tables, `summary` the summaries of
 * the columns summed up (a count is a number; a sum or an average of a number is one of its type). `tables` limits them to
 * those tables, as the query joins them.
 */
export function fieldReaders(data: TablesData, tables?: ReadonlySet<string>): { column: (field: string) => ResolvedField | null; summary: (field: string) => ResolvedField | null } {
    const byId = new Map(data.nodes.filter((node): node is TableNode => node.kind === 'table').map((table) => [table.id, table]));
    const find = (field: string) => {
        const read = readField(field);
        const table = read && (!tables || tables.has(read.table)) ? byId.get(read.table) : undefined;
        const column = table?.columns.find((c) => c.name === read!.column);
        return read && table && column ? { read, table, column } : null;
    };
    const ref = (table: TableNode, column: string): SqlColumnRef => ({ kind: 'column', table: tableName(table), column });
    return {
        column: (field) => {
            const found = find(field);
            return found && !found.read.summary ? { value: ref(found.table, found.column.name), type: sqlType(found.column.type) } : null;
        },
        summary: (field) => {
            const found = find(field);
            const summary = found?.read.summary;
            if (!found || !summary || summary !== found.column.query?.summary || !AGGREGATES.includes(summary)) return null;
            const value: SqlAggregate = { kind: 'aggregate', name: summary as SqlAggregate['name'], column: ref(found.table, found.column.name) };
            // A count is a whole number; an average of whole numbers need not be.
            const type: SqlType | null = summary === 'count' ? { name: 'int' } : summary === 'avg' ? { name: 'decimal', precision: 38, scale: 10 } : sqlType(found.column.type);
            return { value, type };
        }
    };
}

/** The values a condition gives, as its comparison takes them: none, two (`between`), a list, or one. */
function givenValues(condition: data.FilterCondition, compare: SqlCompare): unknown[] {
    if (compare === 'isNull' || compare === 'isNotNull') return [];
    if (compare === 'between') return Array.isArray(condition.value) ? condition.value.slice(0, 2) : [undefined, undefined];
    if (compare === 'in' || compare === 'notIn') return Array.isArray(condition.value) ? condition.value : [];
    return [condition.value];
}

/**
 * What keeps a condition out of the query: `field` a field not there (or a summary the column no longer gives), `empty`
 * no value to compare with, `value` a value its column's type does not take or a parameter whose name SQL does not take;
 * `null` when it takes part.
 */
export function conditionProblem(condition: data.FilterCondition, resolve: (field: string) => ResolvedField | null): 'field' | 'empty' | 'value' | null {
    const found = resolve(condition.field);
    const compare = COMPARES[condition.op];
    if (!found || !compare) return 'field';
    const values = givenValues(condition, compare);
    const present = values.filter((v) => v !== null && v !== undefined && v !== '');
    if (compare === 'isNull' || compare === 'isNotNull') return null;
    if (!present.length || ((compare === 'in' || compare === 'notIn') && present.length < values.length)) return 'empty';
    const text = TEXT_COMPARES.includes(compare);
    for (const value of present) {
        const parameter = parameterOf(value);
        if (parameter !== null ? !SQL_NAME.test(parameter) : !operandOf(text ? { name: 'text' } : found.type, value)) return 'value';
    }
    return null;
}

/** A condition of the query; `null` for one that `conditionProblem` keeps out. */
function conditionOf(condition: data.FilterCondition, resolve: (field: string) => ResolvedField | null): SqlCondition | null {
    if (conditionProblem(condition, resolve)) return null;
    const found = resolve(condition.field)!;
    const compare = COMPARES[condition.op];
    const type = TEXT_COMPARES.includes(compare) ? ({ name: 'text' } as SqlType) : found.type;
    return { kind: 'compare', value: found.value, compare, operands: givenValues(condition, compare).map((value) => operandOf(type, value)) };
}

/** A filter of the data layer as the query's, its fields read by `resolve`; the conditions kept out leave their groups. */
function filterOf(filter: data.FilterExpression | null | undefined, resolve: (field: string) => ResolvedField | null): SqlFilter | null {
    if (!filter) return null;
    const group = (kind: 'and' | 'or', items: data.FilterExpression[]): SqlFilter | null => {
        const kept = items.map((item) => filterOf(item, resolve)).filter((item): item is SqlFilter => !!item);
        return kept.length > 1 ? { kind, items: kept } : (kept[0] ?? null);
    };
    if ('and' in filter) return group('and', filter.and);
    if ('or' in filter) return group('or', filter.or);
    if ('not' in filter) {
        const item = filterOf(filter.not, resolve);
        return item ? { kind: 'not', item } : null;
    }
    return conditionOf(filter, resolve);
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

export function joinPlan(data: TablesData): JoinPlan {
    const tables = data.nodes.filter((node): node is TableNode => node.kind === 'table');
    const byId = new Map(tables.map((table) => [table.id, table]));
    // A relation of a table to itself joins no other.
    const relations = (data.edges ?? []).filter((edge) => byId.has(edge.source) && byId.has(edge.target) && edge.source !== edge.target) as TableRelation[];
    const filtered = filterColumns(data);
    const wanted = tables.filter((table) => table.columns.some((column) => inQuery(table, column, filtered)));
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
 * no relation joins to the others is left out of it, and so is a condition of a filter that cannot be read (the rules of
 * the diagram tell both).
 */
export function selectOf(data: TablesData): SqlSelect | null {
    const plan = joinPlan(data);
    if (!plan.from) return null;
    const byId = new Map(data.nodes.filter((node): node is TableNode => node.kind === 'table').map((table) => [table.id, table]));
    const joined = new Set([plan.from.id, ...plan.joins.map((join) => join.table.id)]);
    const readers = fieldReaders(data, joined);
    // The columns in the order of the diagram: its tables, then their columns.
    const all = data.nodes
        .filter((node): node is TableNode => joined.has(node.id))
        .flatMap((table) => table.columns.map((column) => ({ table, column })));
    const ref = (table: TableNode, column: string): SqlColumnRef => ({ kind: 'column', table: tableName(table), column });
    const valueOf = (table: TableNode, column: TableColumn): SqlColumnRef | SqlAggregate =>
        summarized(column) ? { kind: 'aggregate', name: column.query!.summary as SqlAggregate['name'], column: ref(table, column.name) } : ref(table, column.name);

    // Names in the result: the one given; else a summary's (`sum_quantity`); a name two columns would have takes its table's.
    const shown = all.filter(({ column }) => column.checked);
    // A filter or an order with no column chosen is no query yet.
    if (!shown.length) return null;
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

    const where = filterOf(data.query?.where, readers.column);
    const having = filterOf(data.query?.having, readers.summary);
    // Groups: the columns grouped by, and, once rows are summed up, every column shown that is not.
    const summing = !!having || all.some(({ column }) => summarized(column) && (column.checked || column.query?.sort));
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
    return { kind: 'select', columns, from: tableName(plan.from), joins, where, groupBy, having, orderBy };
}
