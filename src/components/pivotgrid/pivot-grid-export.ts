/**
 * The `export` prop: what the pivot offers to export. Given, a button at the end of the field panel (`fieldPanel`) and
 * "Export" in the table's menu run it; with several formats they offer each. The pivot writes `'csv'` itself; any other
 * format raises `onExporting` with that `format`, where you write the file (`exportPivotGrid` of
 * `@motifx-community/ui/excel` for `'xlsx'`, of `@motifx-community/ui/pdf` for `'pdf'`).
 *
 * @example
 * export={{ formats: ['xlsx', 'pdf', 'csv'], fileName: 'Sales' }}
 */
export interface PivotGridExport {
  /** Offers the export. The default is `true`. */
  enabled?: boolean;
  /** The formats offered, in order. The default is `['csv']`. */
  formats?: readonly string[];
  /** The name of the file the pivot saves (CSV), without its extension. The default is the pivot's `label`, else `export`. */
  fileName?: string;
}
