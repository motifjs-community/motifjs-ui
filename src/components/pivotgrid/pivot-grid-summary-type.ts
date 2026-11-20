/**
 * How a data field sums up the rows of a cell: the built-in functions (`countDistinct` counts the different values that
 * are not empty), or `calculateCustomSummary`.
 */
export type PivotGridSummaryType = 'count' | 'countDistinct' | 'sum' | 'avg' | 'min' | 'max' | 'custom';
