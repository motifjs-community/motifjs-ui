import type { data } from '@motifx-community/data';
import type { DiagramData } from '@motifx-community/ui';

/**
 * The rows the query of a diagram of tables takes: `where` of its rows, by the columns of its tables, and `having` of its
 * groups, by the summaries of its columns. Each is the data layer's filter, whose fields are `fieldKey` and `summaryKey`.
 */
export interface TablesQuery {
    where?: data.FilterExpression | null;
    having?: data.FilterExpression | null;
}

/** What a diagram of tables keeps: its nodes, connections and view, and the rows its query takes. */
export interface TablesData extends DiagramData {
    query?: TablesQuery;
}

/** The field of a filter that is a column: its table's id and its name. */
export const fieldKey = (table: string, column: string) => `${table}.${column}`;

/** The field of a filter that is a summary of a column's rows. */
export const summaryKey = (summary: string, table: string, column: string) => `${summary}(${table}.${column})`;

/** What a field names: a column, or a summary of one; `null` for a text that is neither. */
export function readField(field: string): { summary: string | null; table: string; column: string } | null {
    const m = /^(\w+)\((.+)\)$/.exec(field);
    const inner = m ? m[2] : field;
    const dot = inner.lastIndexOf('.');
    if (dot < 1 || dot === inner.length - 1) return null;
    return { summary: m ? m[1] : null, table: inner.slice(0, dot), column: inner.slice(dot + 1) };
}

/** Calls `visit` for each condition of a filter, the ones inside its groups too. */
export function eachCondition(filter: data.FilterExpression | null | undefined, visit: (condition: data.FilterCondition) => void): void {
    if (!filter) return;
    if ('and' in filter) filter.and.forEach((one) => eachCondition(one, visit));
    else if ('or' in filter) filter.or.forEach((one) => eachCondition(one, visit));
    else if ('not' in filter) eachCondition(filter.not, visit);
    else visit(filter);
}

/** A copy of a filter whose fields `rename` gives again (the same field where it gives `undefined`). */
export function renameFields(filter: data.FilterExpression | null | undefined, rename: (field: string) => string | undefined): data.FilterExpression | null {
    if (!filter) return null;
    if ('and' in filter) return { and: filter.and.map((one) => renameFields(one, rename)!) };
    if ('or' in filter) return { or: filter.or.map((one) => renameFields(one, rename)!) };
    if ('not' in filter) return { not: renameFields(filter.not, rename)! };
    return { ...filter, field: rename(filter.field) ?? filter.field };
}
