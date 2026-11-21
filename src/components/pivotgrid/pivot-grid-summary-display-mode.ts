/**
 * What a data field shows of its summary: the value itself, its share of a total or of its parent member's value, or
 * how far it moved from the member before it (`displayAlong`).
 */
export type PivotGridSummaryDisplayMode =
  | 'value'
  | 'percentOfRowTotal'
  | 'percentOfColumnTotal'
  | 'percentOfGrandTotal'
  | 'percentOfRowParent'
  | 'percentOfColumnParent'
  | 'absoluteVariation'
  | 'percentVariation';
