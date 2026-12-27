import type { GridTreeFilterMode } from '../datagrid/model/grid-tree-filter-mode';

/**
 * How a filtered `TreeList` shows its rows (filters, the search, the header filter): `withAncestors` (the default) the
 * rows that match and the rows above them; `fullBranch` those and every row below a row that matches; `matchOnly` the
 * rows that match alone, as a flat list.
 */
export type TreeListFilterMode = GridTreeFilterMode;
