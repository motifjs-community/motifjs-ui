import type { SqlAggregate, SqlColumnRef, SqlCondition, SqlForeignKey, SqlLiteral, SqlScript, SqlSelect, SqlType } from './sql-ast';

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

const COMPARE: Record<SqlCondition['compare'], string> = { '=': '=', '<>': '<>', '<': '<', '<=': '<=', '>': '>', '>=': '>=', like: 'LIKE', isNull: 'IS NULL', isNotNull: 'IS NOT NULL' };

function valueText(value: SqlColumnRef | SqlAggregate | { kind: 'alias'; name: string }): string {
    if (value.kind === 'alias') return value.name;
    if (value.kind === 'column') return `${value.table}.${value.column}`;
    return `${value.name.toUpperCase()}(${valueText(value.column)})`;
}

function literalText(literal: SqlLiteral): string {
    if (typeof literal.value === 'number') return String(literal.value);
    if (typeof literal.value === 'boolean') return literal.value ? 'TRUE' : 'FALSE';
    return `'${literal.value.replace(/'/g, "''")}'`;
}

function conditionText(condition: SqlCondition): string {
    const left = `${valueText(condition.value)} ${COMPARE[condition.compare]}`;
    return condition.literal ? `${left} ${literalText(condition.literal)}` : left;
}

/** A query: each part on a line of its own, the columns and the joins below it. */
function selectText(select: SqlSelect): string {
    const lines = ['SELECT', select.columns.map((c) => `    ${valueText(c.value)}${c.alias ? ` AS ${c.alias}` : ''}`).join(',\n'), `FROM ${select.from}`];
    for (const join of select.joins) {
        const on = join.on.map((pair) => `${valueText(pair.left)} = ${valueText(pair.right)}`).join(' AND ');
        lines.push(`    ${join.type.toUpperCase()} JOIN ${join.table} ON ${on}`);
    }
    if (select.where.length) lines.push(`WHERE ${select.where.map(conditionText).join('\n    AND ')}`);
    if (select.groupBy.length) lines.push(`GROUP BY ${select.groupBy.map(valueText).join(', ')}`);
    if (select.having.length) lines.push(`HAVING ${select.having.map(conditionText).join('\n    AND ')}`);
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
