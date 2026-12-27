import type { jsPDF } from 'jspdf';
import { sliceSheet } from '../parts/table/slice-sheet';
import type { TableSheet } from '../parts/table/table-sheet';
import type { TableSheetCell } from '../parts/table/table-sheet-cell';
import type { TableSheetRow } from '../parts/table/table-sheet-row';
import type { PdfCell } from './pdf-cell';
import type { PdfExportOptions } from './pdf-export-options';
import type { PdfExportResult } from './pdf-export-result';

/** Points in a CSS pixel. */
const PX = 0.75;
const ELLIPSIS = '…';

type RowType = TableSheetRow['rowType'];

/** A cell where it is drawn from, and how many columns and rows it covers; `null` for one another covers. */
type Placed<C> = { cell: PdfCell; source: C; columns: number; rows: number } | null;

/** What the table reads of an export's options; its hooks get the sheet's own cells. */
export type PdfTableOptions<C> = Pick<PdfExportOptions, 'jsPDFDocument' | 'topLeft' | 'columnWidths' | 'margin' | 'indent' | 'treeIndent' | 'repeatHeaders' | 'onRowExporting' | 'fitColumns' | 'wordWrapEnabled' | 'fontSize'> & {
  /**
   * Where the columns are wider than the page, draws those that fit, then the others on the next pages, each time after
   * the sheet's header columns again; a part across is drawn down all its pages before the next one.
   */
  splitColumns?: boolean;
  /** Called for every cell, before the rows are measured. */
  customizeCell?: (cell: C, pdfCell: PdfCell) => void;
  /** Called before a cell is drawn; `cancel` leaves its background and text to the hook. */
  customDrawCell?: (e: { readonly doc: jsPDF; readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly cell: C; readonly pdfCell: PdfCell; cancel: boolean }) => void;
};

/**
 * Draws a sheet on a jsPDF document as a table, with jsPDF's own drawing calls only: the
 * header rows (bands over their columns), the group rows across the row, the data rows with the
 * grid's text and alignment, the group footers and the totals. Rows that do not fit go on to the
 * next page, under the header rows again (`repeatHeaders`); with `splitColumns`, columns that do not
 * fit go on to the next pages, after the header columns again. Right to left, the columns run from the
 * right edge.
 */
export class PdfTable<C extends TableSheetCell> {
  private readonly doc: jsPDF;
  /** Points per unit of the document. */
  private readonly unit: number;
  private readonly rtl: boolean;
  private readonly lines = new WeakMap<PdfCell, string[]>();

  constructor(
    private readonly sheet: TableSheet<C>,
    private readonly options: PdfTableOptions<C>,
  ) {
    this.doc = options.jsPDFDocument;
    this.unit = this.doc.internal.scaleFactor || 1;
    this.rtl = sheet.rtl;
  }

  draw(): PdfExportResult {
    const { doc, sheet, options } = this;
    const parts = options.splitColumns ? this.bands() : [];
    if (parts.length > 1) {
      let result: PdfExportResult = { page: doc.getCurrentPageInfo().pageNumber, y: 0 };
      const side = sheet.headerColumns ?? 0;
      parts.forEach(([from, to], i) => {
        if (i > 0) doc.addPage();
        const given = options.columnWidths;
        const columnWidths = given && [...given.slice(0, side), ...given.slice(from, to)];
        const part = sliceSheet<C, TableSheet<C>>(sheet, sheet.headerRows, sheet.rows.length, from, to);
        // The parts after the first start at the top of their page.
        const topLeft = i > 0 ? { x: options.topLeft?.x, y: 0 } : options.topLeft;
        result = new PdfTable(part, { ...options, splitColumns: false, columnWidths, topLeft, fitColumns: 'shrink' }).draw();
      });
      return result;
    }
    const saved = { font: doc.getFont(), size: doc.getFontSize(), text: doc.getTextColor(), draw: doc.getDrawColor(), fill: doc.getFillColor(), line: doc.getLineWidth() };
    try {
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = this.margin();
      const start = (this.rtl ? margin.right : margin.left) + (options.topLeft?.x ?? 0);
      const widths = this.widths(Math.max(0, pageWidth - margin.left - margin.right - (options.topLeft?.x ?? 0)));
      const offsets: number[] = [];
      widths.reduce((x, w, j) => ((offsets[j] = x), x + w), start);
      const grid = this.place();
      const heights = sheet.rows.map((_, r) => this.rowHeight(grid, r, widths));
      const head = sheet.headerRows;
      const headHeight = heights.slice(0, head).reduce((a, h) => a + h, 0);

      const drawRow = (r: number, y: number) => {
        grid[r].forEach((placed, j) => {
          if (!placed) return;
          const w = this.spanWidth(r, j, placed, widths);
          const x = offsets[j] + this.indentOf(r, j, placed, widths);
          let h = 0;
          for (let k = r; k < r + placed.rows && k < heights.length; k++) h += heights[k];
          this.drawCell(placed, this.rtl ? pageWidth - x - w : x, y, w, h);
        });
      };

      let y = margin.top + (options.topLeft?.y ?? 0);
      for (let r = 0; r < head; r++) {
        drawRow(r, y);
        y += heights[r];
      }
      // Rows that do not fit go on to the next page; one taller than a page stays where it starts.
      let onPage = 0;
      for (let r = head; r < sheet.rows.length; r++) {
        if (y + heights[r] > pageHeight - margin.bottom && onPage > 0) {
          doc.addPage();
          y = margin.top;
          onPage = 0;
          if (options.repeatHeaders !== false && head > 0) {
            for (let k = 0; k < head; k++) {
              drawRow(k, y);
              y += heights[k];
            }
          }
        }
        drawRow(r, y);
        y += heights[r];
        onPage++;
      }
      if (!sheet.rows.length) y += headHeight;
      return { page: doc.getCurrentPageInfo().pageNumber, y };
    } finally {
      doc.setFont(saved.font.fontName, saved.font.fontStyle);
      doc.setFontSize(saved.size);
      doc.setTextColor(saved.text);
      doc.setDrawColor(saved.draw);
      doc.setFillColor(saved.fill);
      doc.setLineWidth(saved.line);
    }
  }

  /** Points in the document's units. */
  private pt(value: number): number {
    return value / this.unit;
  }

  private margin(): { top: number; right: number; bottom: number; left: number } {
    const given = this.options.margin;
    const all = this.pt(40);
    if (typeof given === 'number') return { top: given, right: given, bottom: given, left: given };
    return { top: given?.top ?? all, right: given?.right ?? all, bottom: given?.bottom ?? all, left: given?.left ?? all };
  }

  /**
   * The columns of each part across a table wider than the page, from and up to: as many after the header columns as
   * fit beside them at their own widths, one at least.
   */
  private bands(): [number, number][] {
    const { doc, sheet, options } = this;
    const side = sheet.headerColumns ?? 0;
    const margin = this.margin();
    const room = Math.max(0, doc.internal.pageSize.getWidth() - margin.left - margin.right - (options.topLeft?.x ?? 0));
    const widths = sheet.columns.map((c, j) => options.columnWidths?.[j] ?? this.pt(Math.max(0, c.width) * PX));
    const fixed = widths.slice(0, side).reduce((a, w) => a + w, 0);
    const out: [number, number][] = [];
    let from = side;
    let used = fixed;
    for (let j = side; j < widths.length; j++) {
      if (j > from && used + widths[j] > room) {
        out.push([from, j]);
        from = j;
        used = fixed;
      }
      used += widths[j];
    }
    if (from < widths.length || !out.length) out.push([from, widths.length]);
    return out;
  }

  /** The columns' widths: the ones given, else the grid's, made to fit `room` as `fitColumns` says. */
  private widths(room: number): number[] {
    const { sheet, options } = this;
    const grid = sheet.columns.map((c) => this.pt(Math.max(0, c.width) * PX));
    if (options.columnWidths) return grid.map((w, j) => options.columnWidths![j] ?? w);
    const total = grid.reduce((a, w) => a + w, 0);
    const fit = options.fitColumns ?? 'shrink';
    if (fit === 'none' || total <= 0 || (fit === 'shrink' && total <= room)) return grid;
    return grid.map((w) => (w * room) / total);
  }

  /**
   * The cells as they are drawn: header cells merged as the sheet says (a band over its columns, a
   * column down the band rows), a group row's text across the empty cells after it; each one told
   * to `customizeCell`.
   */
  private place(): Placed<C>[][] {
    const { sheet, options } = this;
    const out: Placed<C>[][] = sheet.rows.map((row) =>
      row.cells.map((c, j) => ({ cell: this.baseCell(row.rowType, j, c.text, !!c.strong, c.indent ?? 0), source: c, columns: 1, rows: 1 })),
    );
    for (const m of sheet.merges) {
      const origin = out[m.row]?.[m.column];
      if (!origin) continue;
      origin.columns = m.columns;
      origin.rows = m.rows;
      for (let r = m.row; r < m.row + m.rows; r++) for (let j = m.column; j < m.column + m.columns; j++) if (r !== m.row || j !== m.column) out[r][j] = null;
    }
    sheet.rows.forEach((row, r) => {
      if (row.rowType !== 'group' || !out[r][0]) return;
      let span = 1;
      while (span < row.cells.length && row.cells[span].value === null && !row.cells[span].text) out[r][span++] = null;
      out[r][0]!.columns = span;
    });
    if (options.customizeCell) for (const row of out) for (const placed of row) if (placed) options.customizeCell(placed.source, placed.cell);
    return out;
  }

  /**
   * A cell's look before `customizeCell`: the row type's font and colors (bold for a total's cell), the column's alignment;
   * the text of a tree row's tree column sits in by `levels` (`treeIndent` each).
   */
  private baseCell(rowType: RowType, j: number, text: string, strong: boolean, levels: number): PdfCell {
    const doc = this.doc;
    const col = this.sheet.columns[j];
    const align = rowType === 'group' && j === 0 ? 'start' : (col?.align ?? 'start');
    const side = (end: boolean) => (end !== this.rtl ? 'right' : 'left');
    const pad = this.pt(5);
    const indent = levels > 0 ? levels * Math.max(0, this.options.treeIndent ?? this.pt(12)) : 0;
    return {
      text,
      font: { size: this.options.fontSize ?? 10, name: doc.getFont().fontName, style: (rowType === 'data' && !strong) || rowType === 'header' ? 'normal' : 'bold' },
      textColor: rowType === 'header' ? '#979797' : '#000000',
      borderColor: '#979797',
      borderWidth: this.pt(0.5),
      drawLeftBorder: true,
      drawRightBorder: true,
      drawTopBorder: true,
      drawBottomBorder: true,
      horizontalAlign: align === 'center' ? 'center' : side(align === 'end'),
      verticalAlign: 'middle',
      padding: { top: pad, right: pad + (this.rtl ? indent : 0), bottom: pad, left: pad + (this.rtl ? 0 : indent) },
      // By default the data cells of a column that wraps on screen wrap here too.
      wordWrapEnabled: this.options.wordWrapEnabled ?? (rowType === 'data' && !!col?.wrap),
    };
  }

  /** The height of row `r`: its tallest cell of one row, then what `onRowExporting` makes of it. */
  private rowHeight(grid: Placed<C>[][], r: number, widths: readonly number[]): number {
    const cells: PdfCell[] = [];
    let need = 0;
    grid[r].forEach((placed, j) => {
      if (!placed) return;
      cells.push(placed.cell);
      const lines = this.textLines(placed.cell, this.spanWidth(r, j, placed, widths));
      if (placed.rows === 1) need = Math.max(need, lines.length * this.lineHeight(placed.cell) + placed.cell.padding.top + placed.cell.padding.bottom);
    });
    if (!this.options.onRowExporting) return need;
    const e = { rowCells: cells, rowHeight: need };
    this.options.onRowExporting(e);
    return Math.max(need, Number(e.rowHeight) || 0);
  }

  /** How far the first cell of row `r` sits in: `indent` per group level, never past the cell. */
  private indentOf(r: number, j: number, placed: NonNullable<Placed<C>>, widths: readonly number[]): number {
    const row = this.sheet.rows[r];
    const indent = Math.max(0, this.options.indent ?? 0);
    if (j !== 0 || !indent || row.rowType === 'header' || !row.level) return 0;
    let w = 0;
    for (let k = 0; k < placed.columns && k < widths.length; k++) w += widths[k];
    return Math.min(w, indent * row.level);
  }

  /** The width a cell covers, less its indent. */
  private spanWidth(r: number, j: number, placed: NonNullable<Placed<C>>, widths: readonly number[]): number {
    let w = 0;
    for (let k = j; k < j + placed.columns && k < widths.length; k++) w += widths[k];
    return w - this.indentOf(r, j, placed, widths);
  }

  /** The lines of a cell's text at width `w`: wrapped, or each cut to fit with "…". */
  private textLines(cell: PdfCell, w: number): string[] {
    const doc = this.doc;
    this.useFont(cell);
    const room = Math.max(0, w - cell.padding.left - cell.padding.right);
    const out: string[] = [];
    for (const part of String(cell.text ?? '').split('\n')) {
      if (cell.wordWrapEnabled && part) out.push(...(doc.splitTextToSize(part, room) as string[]));
      else out.push(this.cut(part, room));
    }
    this.lines.set(cell, out);
    return out;
  }

  /** The text, or as much of it as fits in `room` with "…" after it. */
  private cut(text: string, room: number): string {
    const doc = this.doc;
    if (!text || doc.getTextWidth(text) <= room) return text;
    let lo = 0;
    let hi = text.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (doc.getTextWidth(text.slice(0, mid) + ELLIPSIS) <= room) lo = mid;
      else hi = mid - 1;
    }
    return lo ? text.slice(0, lo).trimEnd() + ELLIPSIS : '';
  }

  private lineHeight(cell: PdfCell): number {
    return this.pt(cell.font.size * this.doc.getLineHeightFactor());
  }

  /** The cell's font, or the plain style of it when the document has no such style (a font added with only one). */
  private useFont(cell: PdfCell) {
    const doc = this.doc;
    const name = cell.font.name ?? doc.getFont().fontName;
    const styles = doc.getFontList()[name];
    const style = cell.font.style ?? 'normal';
    doc.setFont(name, !styles || styles.includes(style) ? style : (styles[0] ?? 'normal'));
    doc.setFontSize(cell.font.size);
  }

  private drawCell(placed: NonNullable<Placed<C>>, x: number, y: number, w: number, h: number) {
    const { doc, options } = this;
    const { cell, source } = placed;
    const rect = { x, y, w, h };
    const e = { doc, rect, cell: source, pdfCell: cell, cancel: false };
    options.customDrawCell?.(e);
    if (!e.cancel) {
      if (cell.backgroundColor) {
        doc.setFillColor(cell.backgroundColor);
        doc.rect(x, y, w, h, 'F');
      }
      this.drawText(cell, rect);
    }
    if (cell.borderWidth > 0) {
      doc.setDrawColor(cell.borderColor);
      doc.setLineWidth(cell.borderWidth);
      if (cell.drawTopBorder) doc.line(x, y, x + w, y);
      if (cell.drawBottomBorder) doc.line(x, y + h, x + w, y + h);
      if (cell.drawLeftBorder) doc.line(x, y, x, y + h);
      if (cell.drawRightBorder) doc.line(x + w, y, x + w, y + h);
    }
  }

  private drawText(cell: PdfCell, rect: { x: number; y: number; w: number; h: number }) {
    const doc = this.doc;
    const lines = this.lines.get(cell) ?? this.textLines(cell, rect.w);
    if (!lines.some((l) => l)) return;
    this.useFont(cell);
    doc.setTextColor(cell.textColor);
    const height = lines.length * this.lineHeight(cell);
    const { padding } = cell;
    const y = cell.verticalAlign === 'top' ? rect.y + padding.top : cell.verticalAlign === 'bottom' ? rect.y + rect.h - padding.bottom - height : rect.y + (rect.h - height) / 2;
    const x = cell.horizontalAlign === 'right' ? rect.x + rect.w - padding.right : cell.horizontalAlign === 'center' ? rect.x + rect.w / 2 : rect.x + padding.left;
    doc.text(lines, x, y, { align: cell.horizontalAlign, baseline: 'top', lineHeightFactor: doc.getLineHeightFactor() });
  }
}
