import type { sql } from '@motifx-community/data';
import type { DiagramEdge, DiagramTableColumn, DiagramTableNode } from '@motifx-community/ui';

/** The summaries a column of a diagram gives. */
export type ColumnSummary = Exclude<sql.SqlAggregateName, 'countDistinct'>;

/** How a relation joins its tables: on its foreign key, so never `cross`. */
export type RelationJoin = Exclude<sql.SqlJoinType, 'cross'>;

/**
 * What a column does in the query of its diagram besides giving its values (`checked`): the name it has in the result,
 * the order of the rows, and a summary of its rows. The rows the query takes are its filters' (see `TablesQuery`).
 */
export interface ColumnQuery {
    alias?: string;
    sort?: 'asc' | 'desc';
    /** Among the columns the rows are sorted by, its place, from 1; those without one come after, in their order. */
    sortOrder?: number;
    /** `group` sorts the rows into groups of one value; the others give one value of each group's rows. */
    summary?: 'group' | ColumnSummary;
}

/** A column of a table: what the diagram shows, whether it may hold no value, and what it does in the query. */
export interface TableColumn extends DiagramTableColumn {
    nullable?: boolean;
    query?: ColumnQuery;
}

/** A relation between two tables: a foreign key, and how the query joins its tables (by its foreign key when not given). */
export interface TableRelation extends DiagramEdge {
    join?: RelationJoin;
}

/** A table of a diagram of tables: its `text` is the table's name. */
export interface TableNode extends DiagramTableNode {
    columns: TableColumn[];
}
