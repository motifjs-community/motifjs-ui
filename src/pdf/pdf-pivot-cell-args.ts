import type { jsPDF } from 'jspdf';
import type { PivotGridExportCell } from '../components/pivotgrid/pivot-grid-export-cell';
import type { PdfCell } from './pdf-cell';

/** What `exportPivotGrid`'s `customizeCell` receives for each cell: the pivot's cell and the PDF cell to change. */
export interface PdfPivotCustomizeCellArgs<T = any> {
  readonly pivotCell: PivotGridExportCell<T>;
  readonly pdfCell: PdfCell;
}

/**
 * What `exportPivotGrid`'s `customDrawCell` receives before a cell is drawn. `cancel` leaves its background and text to
 * your code, and the borders are still drawn.
 */
export interface PdfPivotCustomDrawCellArgs<T = any> {
  readonly doc: jsPDF;
  /** The position of the cell on the page. */
  readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly pivotCell: PivotGridExportCell<T>;
  readonly pdfCell: PdfCell;
  cancel: boolean;
}
