import type { DiagramTableColumn, DiagramTableNode } from '@motifx-community/ui';

/** A column of a table: what the diagram shows, and whether it may hold no value. */
export interface TableColumn extends DiagramTableColumn {
    nullable?: boolean;
}

/** A table of a diagram of tables: its `text` is the table's name. */
export interface TableNode extends DiagramTableNode {
    columns: TableColumn[];
}
