import { guardFormula } from '../../../parts/table/formula-guard';
import type { CellFormatter } from '../../../parts/table/CellFormatter';
import { writeDelimited } from '../../datagrid/model/delimited-text';
import { listSeparator } from '../../datagrid/model/list-separator';
import type { PivotGridExportOptions } from '../pivot-grid-export-options';
import type { PivotGridSheet } from '../pivot-grid-sheet';

/**
 * A pivot's sheet as CSV text for a spreadsheet: a byte order mark, the locale's separator, the rows of column headers
 * first, a merged header's text in its first cell. The texts as the pivot shows them, or the values of the data cells in
 * a neutral form (`values: 'raw'`).
 */
export function pivotCsv(sheet: PivotGridSheet, options: PivotGridExportOptions, formatter: CellFormatter): string {
  const raw = options.values === 'raw';
  const guard = options.escapeFormulas !== false;
  const lines = sheet.rows.map((row) =>
    row.cells.map((cell) => {
      if (typeof cell.value === 'number') return raw ? String(cell.value) : cell.text;
      if (raw && cell.pivotCell.area === 'data') return formatter.raw({}, cell.value);
      return guard ? guardFormula(cell.text) : cell.text;
    }),
  );
  const separator = options.separator ?? listSeparator(sheet.locale);
  return `${options.bom !== false ? '﻿' : ''}${writeDelimited(lines, separator)}\r\n`;
}
