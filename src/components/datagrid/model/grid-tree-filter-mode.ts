/**
 * How a filtered tree shows its rows: `withAncestors` the rows that match and the rows above them; `fullBranch` those
 * and every row below a row that matches; `matchOnly` the rows that match alone, as a flat list.
 */
export type GridTreeFilterMode = 'withAncestors' | 'fullBranch' | 'matchOnly';
