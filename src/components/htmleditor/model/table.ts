/**
 * Table edits of the `HtmlEditor` model. A row stores only the cells that start in it, as HTML does, so every edit
 * works through the grid the spans form: `tableGrid` lays the cells out on it, the operations map stored cells back
 * onto grid slots. Everything is immutable; rows and cells an edit does not touch keep their identity.
 */
import { paragraph, type TableBlock, type TableCell, type TableRow } from './doc';

/** A cell as stored: its row index and its index in that row's `cells`. */
export interface CellRef {
  readonly row: number;
  readonly cell: number;
}

/** The grid: for each grid row, for each grid column, the cell covering that slot (`null` for a hole in a ragged table). */
export interface TableGrid {
  readonly width: number;
  readonly height: number;
  readonly slots: readonly (readonly (CellRef | null)[])[];
}

type MutableCell = { -readonly [K in keyof TableCell]: TableCell[K] };

interface GridInfo {
  grid: TableGrid;
  /** Per stored cell, the grid column it starts at. */
  starts: number[][];
}

function gridInfo(table: TableBlock): GridInfo {
  const height = table.rows.length;
  const filling: (CellRef | undefined)[][] = Array.from({ length: height }, () => []);
  const starts: number[][] = Array.from({ length: height }, () => []);
  table.rows.forEach((row, r) => {
    let col = 0;
    row.cells.forEach((cell, c) => {
      while (filling[r][col]) col++;
      starts[r][c] = col;
      const ref: CellRef = { row: r, cell: c };
      const colspan = Math.max(1, cell.colspan ?? 1);
      // A rowspan past the last row is clipped, the way HTML clips it.
      const rowspan = Math.min(Math.max(1, cell.rowspan ?? 1), height - r);
      for (let dr = 0; dr < rowspan; dr++) {
        for (let dc = 0; dc < colspan; dc++) filling[r + dr][col + dc] = ref;
      }
      col += colspan;
    });
  });
  let width = 0;
  for (const row of filling) width = Math.max(width, row.length);
  const slots = filling.map((row) => Array.from({ length: width }, (_, c) => row[c] ?? null));
  return { grid: { width, height, slots }, starts };
}

/** The grid a table's cells and spans form. */
export function tableGrid(table: TableBlock): TableGrid {
  return gridInfo(table).grid;
}

/** The grid column where a cell starts. */
export function columnOf(table: TableBlock, at: CellRef): number {
  return gridInfo(table).starts[at.row][at.cell];
}

function emptyCell(header: boolean): TableCell {
  return header ? { header: true, blocks: [paragraph()] } : { blocks: [paragraph()] };
}

/** `cell` with these spans; a span of one is left unwritten. */
function withSpans(cell: TableCell, colspan: number, rowspan: number): TableCell {
  const next: MutableCell = { ...cell };
  if (colspan > 1) next.colspan = colspan;
  else delete next.colspan;
  if (rowspan > 1) next.rowspan = rowspan;
  else delete next.rowspan;
  return next;
}

function withRows(table: TableBlock, rows: readonly TableRow[]): TableBlock {
  return { ...table, rows };
}

/** The cell at a grid slot, clamped into the grid; over a hole, the nearest one in its row. */
function refAt(grid: TableGrid, row: number, col: number): CellRef {
  const r = Math.min(Math.max(row, 0), Math.max(grid.height - 1, 0));
  const c = Math.min(Math.max(col, 0), Math.max(grid.width - 1, 0));
  const slots = grid.slots[r] ?? [];
  const hit = slots[c];
  if (hit) return hit;
  for (let d = 1; d < grid.width; d++) {
    const left = c - d >= 0 ? slots[c - d] : null;
    if (left) return left;
    const right = c + d < grid.width ? slots[c + d] : null;
    if (right) return right;
  }
  for (const gridRow of grid.slots) for (const slot of gridRow) if (slot) return slot;
  return { row: 0, cell: 0 };
}

/** A fresh table of empty paragraphs, both sizes clamped to 1..50; `headerRow` makes the first row's cells header cells. */
export function createTable(rows: number, columns: number, headerRow: boolean): TableBlock {
  const height = Math.min(50, Math.max(1, Math.trunc(rows) || 1));
  const width = Math.min(50, Math.max(1, Math.trunc(columns) || 1));
  const out: TableRow[] = [];
  for (let r = 0; r < height; r++) {
    const cells: TableCell[] = [];
    for (let c = 0; c < width; c++) cells.push(emptyCell(headerRow && r === 0));
    out.push({ cells });
  }
  return { kind: 'table', rows: out };
}

/** A row added before or after the row of `at`, its cells matching the grid width; cells spanning across the place grow instead. */
export function insertRow(table: TableBlock, at: CellRef, where: 'before' | 'after'): { table: TableBlock; focus: CellRef } {
  const { grid, starts } = gridInfo(table);
  const line = where === 'before' ? at.row : at.row + 1;
  const inside = line > 0 && line < grid.height;
  const growing = new Set<string>();
  if (inside) {
    for (let c = 0; c < grid.width; c++) {
      const above = grid.slots[line - 1][c];
      if (above && above === grid.slots[line][c]) growing.add(above.row + ':' + above.cell);
    }
  }
  const beside = grid.slots[at.row];
  const added: TableCell[] = [];
  for (let c = 0; c < grid.width; c++) {
    const across = inside ? grid.slots[line - 1][c] : null;
    if (across && growing.has(across.row + ':' + across.cell)) continue;
    // The new row copies the header flags of the row it sits next to, per grid column.
    const from = beside[c];
    added.push(emptyCell(from ? !!table.rows[from.row].cells[from.cell].header : false));
  }
  const rows: TableRow[] = table.rows.map((row, r) => {
    let changed = false;
    const cells = row.cells.map((cell, c) => {
      if (!growing.has(r + ':' + c)) return cell;
      changed = true;
      const span = Math.min(cell.rowspan ?? 1, table.rows.length - r);
      return withSpans(cell, cell.colspan ?? 1, span + 1);
    });
    return changed ? { cells } : row;
  });
  rows.splice(line, 0, { cells: added });
  const result = withRows(table, rows);
  return { table: result, focus: refAt(tableGrid(result), line, starts[at.row][at.cell]) };
}

/** A column added before or after the column of `at`, one cell per grid row; cells spanning across the place grow instead. */
export function insertColumn(table: TableBlock, at: CellRef, where: 'before' | 'after'): { table: TableBlock; focus: CellRef } {
  const { grid, starts } = gridInfo(table);
  const line = where === 'before' ? starts[at.row][at.cell] : starts[at.row][at.cell] + 1;
  const inside = line > 0 && line < grid.width;
  const growing = new Set<string>();
  if (inside) {
    for (let r = 0; r < grid.height; r++) {
      const left = grid.slots[r][line - 1];
      if (left && left === grid.slots[r][line]) growing.add(left.row + ':' + left.cell);
    }
  }
  const headed = hasHeaderRow(table);
  const rows: TableRow[] = table.rows.map((row, r) => {
    let changed = false;
    const cells: TableCell[] = row.cells.map((cell, c) => {
      if (!growing.has(r + ':' + c)) return cell;
      changed = true;
      return withSpans(cell, (cell.colspan ?? 1) + 1, cell.rowspan ?? 1);
    });
    const slots = grid.slots[r];
    const left = line > 0 ? slots[line - 1] : null;
    const covered = !!left && left === slots[line];
    let reach = slots.length;
    while (reach > 0 && !slots[reach - 1]) reach--;
    // A short ragged row the line lies past keeps its shape.
    if (!covered && line <= reach) {
      let index = 0;
      while (index < row.cells.length && starts[r][index] < line) index++;
      cells.splice(index, 0, emptyCell(headed && r === 0));
      changed = true;
    }
    return changed ? { cells } : row;
  });
  const result = withRows(table, rows);
  return { table: result, focus: refAt(tableGrid(result), at.row, line) };
}

/** The row of `at` removed; a spanning cell starting there moves what is left of it to the next row, spans from above shrink. `null` when it was the last row. */
export function deleteRow(table: TableBlock, at: CellRef): { table: TableBlock; focus: CellRef } | null {
  const height = table.rows.length;
  if (height <= 1) return null;
  const { starts } = gridInfo(table);
  const gone = at.row;
  const moved: { col: number; cell: TableCell }[] = [];
  table.rows[gone].cells.forEach((cell, c) => {
    const span = Math.min(cell.rowspan ?? 1, height - gone);
    if (span > 1) moved.push({ col: starts[gone][c], cell: withSpans(cell, cell.colspan ?? 1, span - 1) });
  });
  const rows: TableRow[] = [];
  table.rows.forEach((row, r) => {
    if (r === gone) return;
    if (r < gone) {
      let changed = false;
      const cells = row.cells.map((cell) => {
        const span = Math.min(cell.rowspan ?? 1, height - r);
        if (r + span <= gone) return cell;
        changed = true;
        return withSpans(cell, cell.colspan ?? 1, span - 1);
      });
      rows.push(changed ? { cells } : row);
    } else if (r === gone + 1 && moved.length) {
      // The moved cells slot back in by grid column, between the row's own cells.
      const cells: TableCell[] = [];
      let next = 0;
      row.cells.forEach((cell, c) => {
        while (next < moved.length && moved[next].col < starts[r][c]) cells.push(moved[next++].cell);
        cells.push(cell);
      });
      while (next < moved.length) cells.push(moved[next++].cell);
      rows.push({ cells });
    } else {
      rows.push(row);
    }
  });
  const result = withRows(table, rows);
  return { table: result, focus: refAt(tableGrid(result), gone, starts[gone][at.cell]) };
}

/** The column of `at` removed; spans across it shrink, cells of one column in it go. `null` when it was the last column. */
export function deleteColumn(table: TableBlock, at: CellRef): { table: TableBlock; focus: CellRef } | null {
  const { grid, starts } = gridInfo(table);
  if (grid.width <= 1) return null;
  const col = starts[at.row][at.cell];
  const rows: TableRow[] = table.rows.map((row, r) => {
    let changed = false;
    const cells: TableCell[] = [];
    row.cells.forEach((cell, c) => {
      const start = starts[r][c];
      const span = Math.max(1, cell.colspan ?? 1);
      if (col < start || col >= start + span) {
        cells.push(cell);
      } else {
        changed = true;
        if (span > 1) cells.push(withSpans(cell, span - 1, cell.rowspan ?? 1));
      }
    });
    return changed ? { cells } : row;
  });
  // Only a ragged table can lose a row's every cell here; such a row stays while a span from above covers it.
  const emptied: number[] = [];
  rows.forEach((row, r) => {
    if (!row.cells.length && table.rows[r].cells.length) emptied.push(r);
  });
  const kept = rows.slice();
  let droppedBefore = 0;
  if (emptied.length) {
    const midGrid = tableGrid(withRows(table, rows));
    const dropped = emptied.filter((r) => midGrid.slots[r].every((slot) => slot === null));
    for (let i = dropped.length - 1; i >= 0; i--) {
      const e = dropped[i];
      for (let r = 0; r < e; r++) {
        const row = kept[r];
        let changed = false;
        const cells = row.cells.map((cell) => {
          const span = cell.rowspan ?? 1;
          if (r + span <= e) return cell;
          changed = true;
          return withSpans(cell, cell.colspan ?? 1, span - 1);
        });
        if (changed) kept[r] = { cells };
      }
      kept.splice(e, 1);
    }
    droppedBefore = dropped.filter((e) => e < at.row).length;
  }
  const result = withRows(table, kept);
  return { table: result, focus: refAt(tableGrid(result), at.row - droppedBefore, col) };
}

/** The first row's cells all header cells, or none of them. */
export function toggleHeaderRow(table: TableBlock): TableBlock {
  const first = table.rows[0];
  if (!first) return table;
  const on = !hasHeaderRow(table);
  let changed = false;
  const cells = first.cells.map((cell) => {
    if (!!cell.header === on) return cell;
    changed = true;
    const next: MutableCell = { ...cell };
    if (on) next.header = true;
    else delete next.header;
    return next;
  });
  if (!changed) return table;
  return withRows(table, [{ cells }, ...table.rows.slice(1)]);
}

/** Whether every cell of row 0 is a header cell. */
export function hasHeaderRow(table: TableBlock): boolean {
  const first = table.rows[0];
  return !!first && first.cells.every((cell) => !!cell.header);
}

/** The next cell in reading order (row by row, by grid column), or the previous one with `back`; `null` past either end. */
export function nextCell(table: TableBlock, at: CellRef, back: boolean): CellRef | null {
  const step = back ? -1 : 1;
  let row = at.row;
  let cell = at.cell + step;
  while (row >= 0 && row < table.rows.length) {
    if (cell >= 0 && cell < table.rows[row].cells.length) return { row, cell };
    row += step;
    if (row < 0 || row >= table.rows.length) break;
    cell = back ? table.rows[row].cells.length - 1 : 0;
  }
  return null;
}
