import { type expression, sql } from '@motifx-community/data';
import type { TableNode } from '../model/table-node';
import type { TablesData } from '../model/tables-query';
import { tableName } from '../sql/schema-script';
import { selectOf } from '../sql/select-query';

const { sqlType } = sql;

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
function parametersOf(filter: sql.SqlFilter | null, found: string[]): void {
    if (!filter) return;
    if (filter.kind === 'compare') {
        for (const operand of filter.operands) if (operand?.kind === 'parameter' && !found.includes(operand.name)) found.push(operand.name);
    } else if (filter.kind === 'not') parametersOf(filter.item, found);
    else if (filter.kind === 'and' || filter.kind === 'or') for (const item of filter.items) parametersOf(item, found);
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
    const typeOf = (ref: sql.SqlColumnRef) => valueType(tables.find((table) => tableName(table) === ref.table)?.columns.find((column) => column.name === ref.column)?.type);
    const fields: Record<string, expression.Type> = {};
    // The diagram's query gives columns and summaries of columns only.
    for (const column of select.columns) {
        const value = column.value;
        const summed = value.kind === 'aggregate' && value.column?.kind === 'column' ? value.column : null;
        const name = column.alias ?? (value.kind === 'column' ? value.column : value.kind === 'aggregate' && summed ? `${value.name}_${summed.column}` : '');
        fields[name] = value.kind === 'column' ? typeOf(value) : value.kind !== 'aggregate' ? ANY : (value.name === 'min' || value.name === 'max') && summed ? typeOf(summed) : NUMBER;
    }
    const parameters: string[] = [];
    parametersOf(select.where, parameters);
    parametersOf(select.having, parameters);
    return { row: { name: 'object', fields }, parameters };
}
