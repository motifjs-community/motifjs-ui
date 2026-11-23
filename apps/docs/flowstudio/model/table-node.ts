import type { DiagramEdge, DiagramTableColumn, DiagramTableNode } from '@motifx-community/ui';
import type { SqlAggregateName, SqlCompare, SqlJoinType } from '../sql/sql-ast';

/**
 * What a column does in the query of its diagram besides giving its values (`checked`): the name it has in the result,
 * the order of the rows, a summary of its rows, and the rows it takes.
 */
export interface ColumnQuery {
    alias?: string;
    sort?: 'asc' | 'desc';
    /** Among the columns the rows are sorted by, its place, from 1; those without one come after, in their order. */
    sortOrder?: number;
    /** `group` sorts the rows into groups of one value; the others give one value of each group's rows. */
    summary?: 'group' | SqlAggregateName;
    /** The rows it takes: those whose value compares so with `value`, written as a person writes it. */
    filter?: { compare: SqlCompare; value?: string };
}

/** A column of a table: what the diagram shows, whether it may hold no value, and what it does in the query. */
export interface TableColumn extends DiagramTableColumn {
    nullable?: boolean;
    query?: ColumnQuery;
}

/** A relation between two tables: a foreign key, and how the query joins its tables (by its foreign key when not given). */
export interface TableRelation extends DiagramEdge {
    join?: SqlJoinType;
}

/** A table of a diagram of tables: its `text` is the table's name. */
export interface TableNode extends DiagramTableNode {
    columns: TableColumn[];
}
