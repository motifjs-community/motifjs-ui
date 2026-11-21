import type { jsPDF } from 'jspdf';
import type { PivotGrid } from '../components/pivotgrid/PivotGrid';
import type { PivotGridLoadPanel } from '../components/pivotgrid/pivot-grid-load-panel';
import type { PdfMargin } from './pdf-margin';
import type { PdfPivotCustomDrawCellArgs, PdfPivotCustomizeCellArgs } from './pdf-pivot-cell-args';
import type { PdfRowExportingArgs } from './pdf-row-exporting-args';

/**
 * The options of `exportPivotGrid`. Every field except `jsPDFDocument` and `component` has a default. Sizes are in the
 * units the jsPDF document was created with.
 */
export interface PdfPivotExportOptions<T = any> {
  /** The jsPDF document to draw on (`new jsPDF()`). The table starts on its current page. */
  jsPDFDocument: jsPDF;
  /** The pivot to export. */
  component: PivotGrid<T>;
  /** Where the table starts on its first page, from the top left margin. The default is `{ x: 0, y: 0 }`. */
  topLeft?: { x?: number; y?: number };
  /** Each column's width, in order: the columns of row headers, then the data columns. An omitted width uses the pivot's. */
  columnWidths?: readonly (number | undefined)[];
  /** The space kept free at the page's edges. The default is 40 points on every side. */
  margin?: PdfMargin;
  /** How far a member's header is indented per level in the tree layout. The default is 10 points. */
  indent?: number;
  /** Draws the rows of column headers again at the top of every page. The default is `true`. */
  repeatHeaders?: boolean;
  /**
   * Draws the columns that do not fit the page on the next pages, after the columns of row headers again: each part
   * across goes down all its pages before the next one. Otherwise the columns are narrowed as `fitColumns` says. The
   * default is `true`.
   */
  splitColumns?: boolean;
  /**
   * Without `splitColumns`: narrows columns that are wider than the page (`'shrink'`), always fits them to its width
   * (`'fill'`), or keeps the pivot's widths (`'none'`). The default is `'shrink'`.
   */
  fitColumns?: 'shrink' | 'fill' | 'none';
  /** Wraps long text to more lines. When off, a line that does not fit ends in "…". The default is `false`. */
  wordWrapEnabled?: boolean;
  /** The font size of the cells, in points. The default is `10`. */
  fontSize?: number;
  /** Draws the rows of column headers and the corner. The default is `true`. */
  headers?: boolean;
  /** Called for every cell, before the rows are measured, to change its text and appearance. */
  customizeCell?: (e: PdfPivotCustomizeCellArgs<T>) => void;
  /** Called before a cell is drawn, to draw it with custom code (an image, a bar) and set `cancel`. */
  customDrawCell?: (e: PdfPivotCustomDrawCellArgs<T>) => void;
  /** Called before a row is placed, to change its height. */
  onRowExporting?: (e: PdfRowExportingArgs) => void;
  /**
   * Shows the panel over the table while a pivot read in parts is read, with its progress and a button that stops the
   * export. It is on by default.
   */
  loadPanel?: boolean | PivotGridLoadPanel;
  /** Called after each part of a pivot read in parts arrives, with the rows read and the rows there are. */
  onProgress?: (loaded: number, total: number) => void;
  /** Stops the export. Its promise rejects with an `AbortError`, and nothing is drawn. */
  signal?: AbortSignal;
}
