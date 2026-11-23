/**
 * The SQL of a diagram of tables, as a tree: the tables it makes, then the query of the columns chosen. It is what the
 * studio gives, and what any system writes in its own dialect (the studio's own writer gives ANSI SQL, to read). It is
 * plain data, kept and sent as JSON.
 */
export interface SqlScript {
    /** The shape of the tree, for what reads it; it grows with new kinds of statement. */
    version: 1;
    /** The name of the diagram it was made from. */
    name: string;
    /**
     * In the order they run: each table after the ones it names, then the foreign keys a loop of tables left out, then the
     * query, when a column is chosen for one.
     */
    statements: SqlStatement[];
}

export type SqlStatement = SqlCreateTable | SqlAddForeignKey | SqlSelect;

/** `CREATE TABLE`: the columns, then the keys. */
export interface SqlCreateTable {
    kind: 'createTable';
    table: string;
    columns: SqlColumn[];
    /** The columns of the primary key, in the order of the table; none when it has no key. */
    primaryKey: string[];
    /** Each a column whose values are all different (a primary key's are already). */
    unique: string[][];
    foreignKeys: SqlForeignKey[];
}

/** `ALTER TABLE … ADD FOREIGN KEY`: a foreign key to a table made after the one it is in. */
export interface SqlAddForeignKey {
    kind: 'addForeignKey';
    table: string;
    foreignKey: SqlForeignKey;
}

export interface SqlColumn {
    name: string;
    /** `null` when none is given. */
    type: SqlType | null;
    nullable: boolean;
}

/** Columns of a table that name the key of another (or of the same one), column by column. */
export interface SqlForeignKey {
    columns: string[];
    references: { table: string; columns: string[] };
}

/** A type of a column by what it is, not by how a dialect spells it; one the studio does not know is kept as written. */
export type SqlType =
    | { name: SqlPlainType }
    | { name: 'varchar'; length: number }
    | { name: 'decimal'; precision: number; scale: number }
    | { name: 'other'; text: string };

/**
 * `SELECT`: the columns of the result, the first table and the ones joined to it, the rows taken (`where`, and `having` of
 * the groups; `null` takes them all), the groups, and the order of the rows.
 */
export interface SqlSelect {
    kind: 'select';
    columns: SqlResultColumn[];
    from: string;
    joins: SqlJoin[];
    where: SqlFilter | null;
    groupBy: SqlColumnRef[];
    having: SqlFilter | null;
    orderBy: SqlOrder[];
}

/** A column of the result: a column of a table, or a summary of its rows; with the name it is given there. */
export interface SqlResultColumn {
    value: SqlColumnRef | SqlAggregate;
    alias?: string;
}

export interface SqlColumnRef {
    kind: 'column';
    table: string;
    column: string;
}

export type SqlAggregateName = 'count' | 'sum' | 'avg' | 'min' | 'max';

export interface SqlAggregate {
    kind: 'aggregate';
    name: SqlAggregateName;
    column: SqlColumnRef;
}

export type SqlJoinType = 'inner' | 'left' | 'right' | 'full';

/** A table joined to those before it, on columns of equal values. */
export interface SqlJoin {
    type: SqlJoinType;
    table: string;
    on: { left: SqlColumnRef; right: SqlColumnRef }[];
}

/** A rule the rows meet: conditions all of which (`and`) or one of which (`or`) hold, one that does not hold, or one. */
export type SqlFilter = { kind: 'and' | 'or'; items: SqlFilter[] } | { kind: 'not'; item: SqlFilter } | SqlCondition;

/**
 * How a value is compared, by what it means: `contains`, `startsWith` and `endsWith` take a text, `between` two operands
 * (one of them `null`: an open end), `in` and `notIn` a list, `isNull` and `isNotNull` none.
 */
export type SqlCompare =
    | '='
    | '<>'
    | '<'
    | '<='
    | '>'
    | '>='
    | 'contains'
    | 'notContains'
    | 'startsWith'
    | 'endsWith'
    | 'between'
    | 'in'
    | 'notIn'
    | 'isNull'
    | 'isNotNull';

export type SqlOperand = SqlLiteral | SqlParameter;

/** A value compared with what it is compared with. */
export interface SqlCondition {
    kind: 'compare';
    value: SqlColumnRef | SqlAggregate;
    compare: SqlCompare;
    operands: (SqlOperand | null)[];
}

/** A value written in the query: a date as `YYYY-MM-DD`, a moment as `YYYY-MM-DD HH:MM:SS`, by the type it says. */
export interface SqlLiteral {
    kind: 'literal';
    value: string | number | boolean;
    type?: 'date' | 'timestamp';
}

/** A value given when the query runs, by its name. */
export interface SqlParameter {
    kind: 'parameter';
    name: string;
}

/** A way the rows are sorted: by a value, or by the name a column has in the result. */
export interface SqlOrder {
    value: SqlColumnRef | SqlAggregate | { kind: 'alias'; name: string };
    direction: 'asc' | 'desc';
}

/** The types that take no size. */
export type SqlPlainType = 'int' | 'bigint' | 'text' | 'boolean' | 'date' | 'timestamp' | 'uuid';
