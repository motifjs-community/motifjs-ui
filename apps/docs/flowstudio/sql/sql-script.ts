import type { DiagramData } from '@motifx-community/ui';
import { schemaStatements } from './schema-script';
import { selectOf } from './select-query';
import type { SqlScript } from './sql-ast';

/** The SQL of a diagram of tables, as a tree (see `SqlScript`): the tables it makes, then its query, when it has one. */
export function sqlScript(name: string, data: DiagramData): SqlScript {
    const select = selectOf(data);
    return { version: 1, name, statements: [...schemaStatements(data), ...(select ? [select] : [])] };
}
