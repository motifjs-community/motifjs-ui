/**
 * How a summary item aggregates its column: the built-in functions, or `calculateCustomSummary`. `countDistinct`
 * counts the different values that are not empty, compared the way filters compare them.
 */
export type GridSummaryType = 'sum' | 'min' | 'max' | 'avg' | 'count' | 'countDistinct' | 'custom';
