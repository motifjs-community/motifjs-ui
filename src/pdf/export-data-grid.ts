import type { PdfExportOptions } from './pdf-export-options';
import type { PdfExportResult } from './pdf-export-result';
import { PdfTable } from './pdf-table';

/**
 * Draws a DataGrid on a jsPDF document as a table: the header rows (bands merged over their columns),
 * the rows in the grid's order with its filter, search and grouping (every matching row, loaded in
 * parts from a server), the group rows, the group footers and the totals, with the grid's text and
 * alignment. A `TreeList`'s rows come in tree order, the text of its tree column indented by level (`treeIndent`). Columns take the grid's widths, narrowed to fit the page, and rows that do not fit continue
 * on the next page under repeated header rows. Only jsPDF itself is used, with no table plugin. Provide
 * your own jsPDF: create the document, then save it when the promise resolves.
 *
 * jsPDF's built-in fonts write Latin-1 text only. For other letters (ş, ğ, İ, Cyrillic, Greek…), add a
 * TrueType font that has them (`doc.addFileToVFS`, `doc.addFont`) and select it first with `doc.setFont`.
 *
 * @example
 * onExporting={(e) => {
 *   if (e.format !== 'pdf') return;
 *   const doc = new jsPDF();
 *   exportDataGrid({ jsPDFDocument: doc, component: e.component, selectedRowsOnly: e.selectedRowsOnly })
 *     .then(() => doc.save('Orders.pdf'));
 * }}
 */
export function exportDataGrid<T = any>(options: PdfExportOptions<T>): Promise<PdfExportResult> {
  if (!options || typeof options !== 'object') return Promise.reject(new TypeError('exportDataGrid needs an options object.'));
  const { component, jsPDFDocument: doc } = options;
  if (!component || typeof component.exportSheet !== 'function') return Promise.reject(new TypeError('exportDataGrid: `component` must be a DataGrid.'));
  if (!doc || typeof doc.text !== 'function' || !doc.internal) return Promise.reject(new TypeError('exportDataGrid: `jsPDFDocument` must be a jsPDF document.'));
  return component.exportSheet(
    {
      format: 'pdf',
      selectedRowsOnly: options.selectedRowsOnly,
      headers: options.headers,
      groups: options.groups,
      summaries: options.summaries,
      collapsedRows: options.collapsedRows,
      pageSize: options.pageSize,
      onProgress: options.onProgress,
      signal: options.signal,
      loadPanel: options.loadPanel ?? true,
    },
    (sheet) => {
      const { customizeCell, customDrawCell } = options;
      return new PdfTable(sheet, {
        ...options,
        // A tree's rows sit in by the text of their tree column, not by the whole row.
        indent: sheet.tree ? 0 : options.indent,
        customizeCell: customizeCell && ((cell, pdfCell) => customizeCell({ gridCell: cell.gridCell, pdfCell })),
        customDrawCell:
          customDrawCell &&
          ((e) => {
            const args = { doc: e.doc, rect: e.rect, gridCell: e.cell.gridCell, pdfCell: e.pdfCell, cancel: false };
            customDrawCell(args);
            e.cancel = args.cancel;
          }),
      }).draw();
    },
  );
}
