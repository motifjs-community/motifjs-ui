import type { PdfExportResult } from './pdf-export-result';
import type { PdfPivotExportOptions } from './pdf-pivot-export-options';
import { PdfTable } from './pdf-table';

/** Points a member's header is indented per level in the tree layout, by default. */
const INDENT = 10;

/**
 * Draws a PivotGrid on a jsPDF document as a table: the rows of column headers (merged over the columns they cover) and
 * the corner, then a row per line of the table with its row headers (merged down the lines they cover), every open
 * member's (read whole where the pivot is read in parts), with the pivot's texts; totals are bold. Rows that do not fit
 * go on to the next page under the rows of column headers again, and columns that do not fit go on to the next pages
 * after the columns of row headers again. Only jsPDF itself is used, with no table plugin. Provide your own jsPDF:
 * create the document, then save it when the promise resolves.
 *
 * jsPDF's built-in fonts write Latin-1 text only. For other letters (ş, ğ, İ, Cyrillic, Greek…), add a TrueType font
 * that has them (`doc.addFileToVFS`, `doc.addFont`) and select it first with `doc.setFont`.
 *
 * @example
 * onExporting={(e) => {
 *   if (e.format !== 'pdf') return;
 *   const doc = new jsPDF({ orientation: 'landscape' });
 *   exportPivotGrid({ jsPDFDocument: doc, component: e.component }).then(() => doc.save('Sales.pdf'));
 * }}
 */
export function exportPivotGrid<T = any>(options: PdfPivotExportOptions<T>): Promise<PdfExportResult> {
  if (!options || typeof options !== 'object') return Promise.reject(new TypeError('exportPivotGrid needs an options object.'));
  const { component, jsPDFDocument: doc } = options;
  if (!component || typeof component.exportSheet !== 'function' || typeof component.chartData !== 'function') return Promise.reject(new TypeError('exportPivotGrid: `component` must be a PivotGrid.'));
  if (!doc || typeof doc.text !== 'function' || !doc.internal) return Promise.reject(new TypeError('exportPivotGrid: `jsPDFDocument` must be a jsPDF document.'));
  return component.exportSheet({ format: 'pdf', headers: options.headers, onProgress: options.onProgress, signal: options.signal, loadPanel: options.loadPanel ?? true }, (sheet) => {
    const { customizeCell, customDrawCell } = options;
    return new PdfTable(sheet, {
      ...options,
      indent: options.indent ?? INDENT / (doc.internal.scaleFactor || 1),
      splitColumns: options.splitColumns !== false,
      customizeCell: customizeCell && ((cell, pdfCell) => customizeCell({ pivotCell: cell.pivotCell, pdfCell })),
      customDrawCell:
        customDrawCell &&
        ((e) => {
          const args = { doc: e.doc, rect: e.rect, pivotCell: e.cell.pivotCell, pdfCell: e.pdfCell, cancel: false };
          customDrawCell(args);
          e.cancel = args.cancel;
        }),
    }).draw();
  });
}
