import type { expression } from '@motifx-community/data';
import type { TableNode } from '../model/table-node';
import type { TablesData } from '../model/tables-query';
import { sqlType, tableName } from '../sql/schema-script';
import { selectOf } from '../sql/select-query';
import type { SqlColumnRef, SqlFilter } from '../sql/sql-ast';

const NUMBER: expression.Type = { name: 'number' };
const ANY: expression.Type = { name: 'any' };

/** The type of the values of a column, as the expressions read them. */
function valueType(written: string | undefined): expression.Type {
    switch (sqlType(written)?.name) {
        case 'int':
        case 'bigint':
        case 'decimal':
            return NUMBER;
        case 'text':
        case 'varchar':
        case 'uuid':
            return { name: 'text' };
        case 'boolean':
            return { name: 'boolean' };
        case 'date':
            return { name: 'date' };
        case 'timestamp':
            return { name: 'datetime' };
        default:
            return ANY;
    }
}

/** What the query of a table diagram gives a step: the type of its rows, and the names of the parameters it takes. */
export interface QueryShape {
    row: expression.Type;
    parameters: string[];
}

/** The parameters a filter takes, in the order they come. */
function parametersOf(filter: SqlFilter | null, found: string[]): void {
    if (!filter) return;
    if (filter.kind === 'compare') {
        for (const operand of filter.operands) if (operand?.kind === 'parameter' && !found.includes(operand.name)) found.push(operand.name);
    } else if (filter.kind === 'not') parametersOf(filter.item, found);
    else for (const item of filter.items) parametersOf(item, found);
}

/**
 * The shape of the query a table diagram makes: a row of the columns it gives, each by its name in the result and the
 * type of its values (a count and a sum are numbers), and the parameters of its filters. A diagram that makes no query
 * gives rows of any fields.
 */
export function queryShape(data: TablesData): QueryShape {
    const select = selectOf(data);
    if (!select) return { row: { name: 'object', fields: {}, open: true }, parameters: [] };
    const tables = data.nodes.filter((node): node is TableNode => node.kind === 'table');
    const typeOf = (ref: SqlColumnRef) => valueType(tables.find((table) => tableName(table) === ref.table)?.columns.find((column) => column.name === ref.column)?.type);
    const fields: Record<string, expression.Type> = {};
    for (const column of select.columns) {
        const value = column.value;
        const name = column.alias ?? (value.kind === 'column' ? value.column : `${value.name}_${value.column.column}`);
        fields[name] = value.kind === 'column' ? typeOf(value) : value.name === 'min' || value.name === 'max' ? typeOf(value.column) : NUMBER;
    }
    const parameters: string[] = [];
    parametersOf(select.where, parameters);
    parametersOf(select.having, parameters);
    return { row: { name: 'object', fields }, parameters };
}
