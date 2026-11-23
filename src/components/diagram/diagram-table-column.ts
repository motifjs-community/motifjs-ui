/** A column of a table node: a row under the table's name, with a port beside it on the left and on the right. */
export interface DiagramTableColumn {
  /** Unique in the table. It names the column's port too, so a connection names the column in `sourcePort` or `targetPort`. */
  name: string;
  /** Its type, shown after its name. */
  type?: string;
  /** Marks it as the primary key, as a foreign key, or as unique. */
  primaryKey?: boolean;
  foreignKey?: boolean;
  unique?: boolean;
  /** Whether its box is ticked, in a table that shows one (`checkable`). */
  checked?: boolean;
}
