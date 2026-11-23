import type { SqlAggregate, SqlColumnRef, SqlCondition, SqlFilter, SqlForeignKey, SqlLiteral, SqlOperand, SqlScript, SqlSelect, SqlType } from './sql-ast';

const PLAIN_WORDS = { int: 'INT', bigint: 'BIGINT', text: 'TEXT', boolean: 'BOOLEAN', date: 'DATE', timestamp: 'TIMESTAMP', uuid: 'UUID' };

function typeText(type: SqlType): string {
    switch (type.name) {
        case 'varchar':
            return `VARCHAR(${type.length})`;
        case 'decimal':
            return `DECIMAL(${type.precision}, ${type.scale})`;
        case 'other':
            return type.text;
        default:
            return PLAIN_WORDS[type.name];
    }
}

const list = (names: readonly string[]) => names.join(', ');

function foreignKeyText(key: SqlForeignKey): string {
    return `FOREIGN KEY (${list(key.columns)}) REFERENCES ${key.references.table} (${list(key.references.columns)})`;
}

function valueText(value: SqlColumnRef | SqlAggregate | { kind: 'alias'; name: string }): string {
    if (value.kind === 'alias') return value.name;
    if (value.kind === 'column') return `${value.table}.${value.column}`;
    return `${value.name.toUpperCase()}(${valueText(value.column)})`;
}

const quote = (text: string) => `'${text.replace(/'/g, "''")}'`;

function literalText(literal: SqlLiteral): string {
    if (typeof literal.value === 'number') return String(literal.value);
    if (typeof literal.value === 'boolean') return literal.value ? 'TRUE' : 'FALSE';
    if (literal.type === 'date') return `DATE ${quote(literal.value)}`;
    if (literal.type === 'timestamp') return `TIMESTAMP ${quote(literal.value)}`;
    return quote(literal.value);
}

/** A parameter as ANSI SQL names one, `:name`; a literal as it is written. */
const operandText = (operand: SqlOperand) => (operand.kind === 'parameter' ? `:${operand.name}` : literalText(operand));

/**
 * A comparison of a text as `LIKE`: a literal's `%` and `_` stand for themselves (escaped with `\`), a parameter's are
 * the pattern's.
 */
function likeText(left: string, operand: SqlOperand, before: boolean, after: boolean, not: boolean): string {
    const like = not ? 'NOT LIKE' : 'LIKE';
    if (operand.kind === 'parameter') return `${left} ${like} ${[before && "'%'", `:${operand.name}`, after && "'%'"].filter(Boolean).join(' || ')}`;
    const text = String(operand.value);
    const escaped = text.replace(/[\\%_]/g, (c) => `\\${c}`);
    const pattern = quote(`${before ? '%' : ''}${escaped}${after ? '%' : ''}`);
    return `${left} ${like} ${pattern}${escaped !== text ? " ESCAPE '\\'" : ''}`;
}

function conditionText(condition: SqlCondition): string {
    const left = valueText(condition.value);
    const [first, second] = condition.operands;
    switch (condition.compare) {
        case 'isNull':
            return `${left} IS NULL`;
        case 'isNotNull':
            return `${left} IS NOT NULL`;
        case 'contains':
        case 'notContains':
            return likeText(left, first!, true, true, condition.compare === 'notContains');
        case 'startsWith':
            return likeText(left, first!, false, true, false);
        case 'endsWith':
            return likeText(left, first!, true, false, false);
        case 'between':
            // An open end compares with the other alone.
            if (first && second) return `${left} BETWEEN ${operandText(first)} AND ${operandText(second)}`;
            return first ? `${left} >= ${operandText(first)}` : `${left} <= ${operandText(second!)}`;
        case 'in':
        case 'notIn':
            return `${left} ${condition.compare === 'in' ? 'IN' : 'NOT IN'} (${condition.operands.map((o) => operandText(o!)).join(', ')})`;
        default:
            return `${left} ${condition.compare} ${operandText(first!)}`;
    }
}

/** A filter: the conditions of its top group each on a line of its own, a group inside one in brackets. */
function filterText(filter: SqlFilter, nested = false): string {
    if (filter.kind === 'compare') return conditionText(filter);
    if (filter.kind === 'and' || filter.kind === 'or') {
        const word = filter.kind === 'and' ? 'AND' : 'OR';
        const text = filter.items.map((item) => filterText(item, true)).join(nested ? ` ${word} ` : `\n    ${word} `);
        return nested ? `(${text})` : text;
    }
    if (filter.kind === 'not') {
        const inner = filterText(filter.item, true);
        return `NOT ${filter.item.kind === 'and' || filter.item.kind === 'or' ? inner : `(${inner})`}`;
    }
    return '';
}

/** A query: each part on a line of its own, the columns and the joins below it. */
function selectText(select: SqlSelect): string {
    const lines = ['SELECT', select.columns.map((c) => `    ${valueText(c.value)}${c.alias ? ` AS ${c.alias}` : ''}`).join(',\n'), `FROM ${select.from}`];
    for (const join of select.joins) {
        const on = join.on.map((pair) => `${valueText(pair.left)} = ${valueText(pair.right)}`).join(' AND ');
        lines.push(`    ${join.type.toUpperCase()} JOIN ${join.table} ON ${on}`);
    }
    if (select.where) lines.push(`WHERE ${filterText(select.where)}`);
    if (select.groupBy.length) lines.push(`GROUP BY ${select.groupBy.map(valueText).join(', ')}`);
    if (select.having) lines.push(`HAVING ${filterText(select.having)}`);
    if (select.orderBy.length) lines.push(`ORDER BY ${select.orderBy.map((o) => `${valueText(o.value)} ${o.direction.toUpperCase()}`).join(', ')}`);
    return `${lines.join('\n')};`;
}

/**
 * A part of the script in ANSI SQL, to read. The schema: a `CREATE TABLE` for each table, its columns (`NOT NULL` unless
 * they may be empty) and its keys, then the foreign keys added at the end; a column without a type is written without
 * one. The query: its `SELECT`, or `null` when the script has none.
 */
export function writeSql(script: SqlScript, part: 'schema' | 'query' = 'schema'): string | null {
    if (part === 'query') {
        const select = script.statements.find((s): s is SqlSelect => s.kind === 'select');
        return select ? `-- ${script.name}\n\n${selectText(select)}\n` : null;
    }
    const blocks = [`-- ${script.name}`];
    const added: string[] = [];
    for (const statement of script.statements) {
        if (statement.kind === 'select') continue;
        if (statement.kind === 'addForeignKey') {
            added.push(`ALTER TABLE ${statement.table} ADD ${foreignKeyText(statement.foreignKey)};`);
            continue;
        }
        const lines = [
            ...statement.columns.map((column) => [column.name, column.type ? typeText(column.type) : '', column.nullable ? '' : 'NOT NULL'].filter(Boolean).join(' ')),
            ...(statement.primaryKey.length ? [`PRIMARY KEY (${list(statement.primaryKey)})`] : []),
            ...statement.unique.map((columns) => `UNIQUE (${list(columns)})`),
            ...statement.foreignKeys.map(foreignKeyText)
        ];
        blocks.push(`CREATE TABLE ${statement.table} (\n${lines.map((line) => `    ${line}`).join(',\n')}\n);`);
    }
    if (added.length) blocks.push(added.join('\n'));
    return `${blocks.join('\n\n')}\n`;
}
