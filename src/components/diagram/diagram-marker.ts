/**
 * The mark at an end of a connection. `arrow`, `arrow-open` and `circle` for a flow; `triangle-open` (inheritance),
 * `diamond` (composition) and `diamond-open` (aggregation) for a class diagram; and the crow's feet of a table diagram,
 * by how many rows the end takes: `one`, `many`, `zero-or-one`, `one-or-many` and `zero-or-many`.
 */
export type DiagramMarker =
  | 'none'
  | 'arrow'
  | 'arrow-open'
  | 'circle'
  | 'triangle-open'
  | 'diamond'
  | 'diamond-open'
  | 'one'
  | 'many'
  | 'zero-or-one'
  | 'one-or-many'
  | 'zero-or-many';
