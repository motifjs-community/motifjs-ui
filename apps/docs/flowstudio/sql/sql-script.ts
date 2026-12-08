import type { sql } from '@motifx-community/data';
import type { TablesData } from '../model/tables-query';
import { schemaStatements } from './schema-script';
import { selectOf } from './select-query';

/** The SQL of a diagram of tables, as the data layer's tree (see `sql.SqlScript`): the tables it makes, then its query, when it has one. */
export function sqlScript(name: string, data: TablesData): sql.SqlScript {
    const select = selectOf(data);
    return { version: 1, name, statements: [...schemaStatements(data), ...(select ? [select] : [])] };
}
