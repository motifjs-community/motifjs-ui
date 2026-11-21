import type { PivotGridSheetOptions } from './pivot-grid-sheet-options';

/** How `exportCsv()` writes the pivot. Every field has a default. */
export interface PivotGridExportOptions extends Omit<PivotGridSheetOptions, 'format'> {
  /** The cells' texts as the pivot shows them, or their values (numbers and dates in a neutral form). The default is `'shown'`. */
  values?: 'shown' | 'raw';
  /** The file name. The default is `export.fileName`, else the pivot's `label`, else `export`, with `.csv`. */
  fileName?: string;
  /** Saves the file. Otherwise only the text is returned. The default is `true`. */
  download?: boolean;
  /** The field separator. By default, `;` where the locale writes decimals with a comma, otherwise `,`. */
  separator?: string;
  /** Starts with a byte order mark so that spreadsheets read UTF-8. The default is `true`. */
  bom?: boolean;
  /** Prefixes text that a spreadsheet would run as a formula (`=`, `+`, `-`, `@`) with a `'`. The default is `true`. */
  escapeFormulas?: boolean;
}
