import { describe, expect, it } from 'vitest';
import { paragraph, type TableBlock, type TableCell } from './doc';
import {
  type CellRef,
  columnOf,
  createTable,
  deleteColumn,
  deleteRow,
  hasHeaderRow,
  insertColumn,
  insertRow,
  nextCell,
  tableGrid,
  toggleHeaderRow,
} from './table';

function cell(extra: Partial<TableCell> = {}): TableCell {
  return { blocks: [paragraph()], ...extra };
}

function table(...rows: (readonly TableCell[])[]): TableBlock {
  return { kind: 'table', rows: rows.map((cells) => ({ cells })) };
}

/** The grid as text, one string per row: each slot `row:cell`, `.` for a hole. */
function picture(block: TableBlock): string[] {
  return tableGrid(block).slots.map((row) => row.map((slot) => (slot ? slot.row + ':' + slot.cell : '.')).join(' '));
}

function expectNoUnitSpans(block: TableBlock): void {
  for (const row of block.rows) {
    for (const c of row.cells) {
      expect(c.colspan).not.toBe(1);
      expect(c.rowspan).not.toBe(1);
    }
  }
}

describe('tableGrid', () => {
  it('maps each slot of a plain table to its cell', () => {
    const grid = tableGrid(table([cell(), cell()], [cell(), cell()]));
    expect(grid.width).toBe(2);
    expect(grid.height).toBe(2);
    expect(picture(table([cell(), cell()], [cell(), cell()]))).toEqual(['0:0 0:1', '1:0 1:1']);
  });

  it('a colspan covers its columns', () => {
    expect(picture(table([cell({ colspan: 2 })], [cell(), cell()]))).toEqual(['0:0 0:0', '1:0 1:1']);
  });

  it('a rowspan covers later rows, whose own cells land beside it', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    expect(picture(t)).toEqual(['0:0 0:1', '0:0 1:0']);
    const grid = tableGrid(t);
    expect(grid.slots[1][0]).toBe(grid.slots[0][0]);
  });

  it('both spans at once cover a block of slots', () => {
    const t = table([cell({ rowspan: 2, colspan: 2 }), cell()], [cell()]);
    expect(picture(t)).toEqual(['0:0 0:0 0:1', '0:0 0:0 1:0']);
  });

  it('a ragged table pads short rows with holes', () => {
    const t = table([cell(), cell(), cell()], [cell()]);
    const grid = tableGrid(t);
    expect(grid.width).toBe(3);
    expect(picture(t)).toEqual(['0:0 0:1 0:2', '1:0 . .']);
  });

  it('a rowspan past the last row is clipped', () => {
    const t = table([cell({ rowspan: 5 })]);
    const grid = tableGrid(t);
    expect(grid.height).toBe(1);
    expect(picture(t)).toEqual(['0:0']);
  });
});

describe('columnOf', () => {
  it('is the stored order in a plain row', () => {
    expect(columnOf(table([cell(), cell(), cell()]), { row: 0, cell: 2 })).toBe(2);
  });

  it('counts the columns a colspan takes', () => {
    expect(columnOf(table([cell({ colspan: 3 }), cell()]), { row: 0, cell: 1 })).toBe(3);
  });

  it('skips slots a rowspan from above covers', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    expect(columnOf(t, { row: 1, cell: 0 })).toBe(1);
  });
});

describe('createTable', () => {
  it('makes rows by columns cells, each one empty paragraph', () => {
    const t = createTable(2, 3, false);
    expect(t.rows).toHaveLength(2);
    for (const row of t.rows) {
      expect(row.cells).toHaveLength(3);
      for (const c of row.cells) {
        expect(c.blocks).toHaveLength(1);
        expect(c.blocks[0]).toEqual(paragraph());
        expect(c.header).toBeUndefined();
      }
    }
    expectNoUnitSpans(t);
  });

  it('a header row marks only the first row', () => {
    const t = createTable(2, 2, true);
    expect(t.rows[0].cells.every((c) => c.header === true)).toBe(true);
    expect(t.rows[1].cells.every((c) => c.header === undefined)).toBe(true);
  });

  it('clamps both sizes to 1..50', () => {
    const small = createTable(0, 99, false);
    expect(small.rows).toHaveLength(1);
    expect(small.rows[0].cells).toHaveLength(50);
    const big = createTable(70, -5, true);
    expect(big.rows).toHaveLength(50);
    expect(big.rows[0].cells).toHaveLength(1);
  });
});

describe('insertRow', () => {
  it('after a row adds a full row below, reusing the others, and focuses the same column', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const { table: out, focus } = insertRow(t, { row: 0, cell: 1 }, 'after');
    expect(out.rows).toHaveLength(3);
    expect(out.rows[0]).toBe(t.rows[0]);
    expect(out.rows[2]).toBe(t.rows[1]);
    expect(out.rows[1].cells).toHaveLength(2);
    expect(out.rows[1].cells[0].blocks[0]).toEqual(paragraph());
    expect(focus).toEqual({ row: 1, cell: 1 });
  });

  it('before the first row', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const { table: out, focus } = insertRow(t, { row: 0, cell: 0 }, 'before');
    expect(out.rows).toHaveLength(3);
    expect(out.rows[1]).toBe(t.rows[0]);
    expect(focus).toEqual({ row: 0, cell: 0 });
  });

  it('after the last row', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const { table: out, focus } = insertRow(t, { row: 1, cell: 0 }, 'after');
    expect(out.rows).toHaveLength(3);
    expect(out.rows[0]).toBe(t.rows[0]);
    expect(out.rows[1]).toBe(t.rows[1]);
    expect(focus).toEqual({ row: 2, cell: 0 });
  });

  it('a rowspan across the line grows instead of getting a cell below it', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const { table: out, focus } = insertRow(t, { row: 1, cell: 0 }, 'before');
    expect(out.rows[0].cells[0].rowspan).toBe(3);
    expect(out.rows[1].cells).toHaveLength(1);
    expect(out.rows[2]).toBe(t.rows[1]);
    expect(picture(out)).toEqual(['0:0 0:1', '0:0 1:0', '0:0 2:0']);
    expect(focus).toEqual({ row: 1, cell: 0 });
  });

  it('the grown cell takes the focus when it covers the column of `at`', () => {
    const t = table([cell(), cell({ rowspan: 2 })], [cell()]);
    const { table: out, focus } = insertRow(t, { row: 0, cell: 1 }, 'after');
    expect(out.rows[0].cells[1].rowspan).toBe(3);
    expect(out.rows[1].cells).toHaveLength(1);
    expect(focus).toEqual({ row: 0, cell: 1 });
  });

  it('a colspan in the neighbour row does not grow across a row line', () => {
    const t = table([cell({ colspan: 2 })], [cell(), cell()]);
    const { table: out } = insertRow(t, { row: 0, cell: 0 }, 'after');
    expect(out.rows[0]).toBe(t.rows[0]);
    expect(out.rows[1].cells).toHaveLength(2);
    expect(out.rows[2]).toBe(t.rows[1]);
  });

  it('copies the header flags of the row beside it, per grid column', () => {
    const t = table([cell({ header: true }), cell()], [cell(), cell()]);
    const { table: out } = insertRow(t, { row: 0, cell: 0 }, 'after');
    expect(out.rows[1].cells[0].header).toBe(true);
    expect(out.rows[1].cells[1].header).toBeUndefined();
  });

  it('a row before the header row copies its header flags', () => {
    const t = createTable(2, 2, true);
    const { table: out } = insertRow(t, { row: 0, cell: 0 }, 'before');
    expect(out.rows[0].cells.every((c) => c.header === true)).toBe(true);
    expect(hasHeaderRow(out)).toBe(true);
  });

  it('a row inserted next to a short ragged row spans the grid width', () => {
    const t = table([cell(), cell(), cell()], [cell()]);
    const { table: out } = insertRow(t, { row: 1, cell: 0 }, 'after');
    expect(out.rows[2].cells).toHaveLength(3);
    expect(out.rows[0]).toBe(t.rows[0]);
  });
});

describe('insertColumn', () => {
  it('before a column adds a cell to every row, reusing the others, and focuses it', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const { table: out, focus } = insertColumn(t, { row: 0, cell: 1 }, 'before');
    expect(out.rows[0].cells).toHaveLength(3);
    expect(out.rows[1].cells).toHaveLength(3);
    expect(out.rows[0].cells[0]).toBe(t.rows[0].cells[0]);
    expect(out.rows[0].cells[2]).toBe(t.rows[0].cells[1]);
    expect(out.rows[1].cells[2]).toBe(t.rows[1].cells[1]);
    expect(focus).toEqual({ row: 0, cell: 1 });
  });

  it('after the last column appends', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const { table: out, focus } = insertColumn(t, { row: 0, cell: 1 }, 'after');
    expect(out.rows[0].cells[0]).toBe(t.rows[0].cells[0]);
    expect(out.rows[0].cells[1]).toBe(t.rows[0].cells[1]);
    expect(out.rows[0].cells[2].blocks[0]).toEqual(paragraph());
    expect(focus).toEqual({ row: 0, cell: 2 });
  });

  it('a colspan across the line grows instead of splitting', () => {
    const t = table([cell({ colspan: 2 }), cell()], [cell(), cell(), cell()]);
    const { table: out, focus } = insertColumn(t, { row: 1, cell: 1 }, 'before');
    expect(out.rows[0].cells[0].colspan).toBe(3);
    expect(out.rows[0].cells).toHaveLength(2);
    expect(out.rows[1].cells).toHaveLength(4);
    expect(picture(out)).toEqual(['0:0 0:0 0:0 0:1', '1:0 1:1 1:2 1:3']);
    expect(focus).toEqual({ row: 1, cell: 1 });
  });

  it('a rowspan beside the line gets a new cell in every row it covers', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const { table: out, focus } = insertColumn(t, { row: 0, cell: 0 }, 'before');
    expect(out.rows[0].cells).toHaveLength(3);
    expect(out.rows[1].cells).toHaveLength(2);
    expect(picture(out)).toEqual(['0:0 0:1 0:2', '1:0 0:1 1:1']);
    expect(focus).toEqual({ row: 0, cell: 0 });
  });

  it('inserting inside the span of `at` itself grows it', () => {
    const t = table([cell({ colspan: 2 })], [cell(), cell()]);
    const { table: out, focus } = insertColumn(t, { row: 0, cell: 0 }, 'after');
    expect(out.rows[0].cells[0].colspan).toBe(3);
    expect(out.rows[1].cells).toHaveLength(3);
    expect(focus).toEqual({ row: 0, cell: 0 });
  });

  it('a new cell in the header row is a header cell', () => {
    const t = createTable(2, 2, true);
    const { table: out } = insertColumn(t, { row: 0, cell: 0 }, 'after');
    expect(out.rows[0].cells[1].header).toBe(true);
    expect(out.rows[1].cells[1].header).toBeUndefined();
  });

  it('a short ragged row the line lies past stays the same object', () => {
    const t = table([cell(), cell(), cell()], [cell()]);
    const { table: out } = insertColumn(t, { row: 0, cell: 2 }, 'before');
    expect(out.rows[0].cells).toHaveLength(4);
    expect(out.rows[1]).toBe(t.rows[1]);
  });
});

describe('deleteRow', () => {
  it('removes a plain row, reusing the others, and focuses the slot below', () => {
    const t = table([cell(), cell()], [cell(), cell()], [cell(), cell()]);
    const got = deleteRow(t, { row: 1, cell: 0 });
    expect(got).not.toBeNull();
    expect(got!.table.rows).toHaveLength(2);
    expect(got!.table.rows[0]).toBe(t.rows[0]);
    expect(got!.table.rows[1]).toBe(t.rows[2]);
    expect(got!.focus).toEqual({ row: 1, cell: 0 });
  });

  it('the last row of the table cannot go', () => {
    expect(deleteRow(table([cell(), cell()]), { row: 0, cell: 0 })).toBeNull();
  });

  it('deleting the bottom row clamps the focus up', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    const got = deleteRow(t, { row: 1, cell: 1 });
    expect(got!.table.rows).toHaveLength(1);
    expect(got!.focus).toEqual({ row: 0, cell: 1 });
  });

  it('a spanning cell starting there moves down with the rest of its span, at its grid column', () => {
    const b = cell({ rowspan: 3 });
    const t = table([cell(), b], [cell()], [cell()]);
    const got = deleteRow(t, { row: 0, cell: 0 });
    const moved = got!.table.rows[0].cells[1];
    expect(moved.rowspan).toBe(2);
    expect(moved.blocks).toBe(b.blocks);
    expect(picture(got!.table)).toEqual(['0:0 0:1', '1:0 0:1']);
    expect(got!.focus).toEqual({ row: 0, cell: 0 });
  });

  it('a span of two ends as a plain cell, no rowspan of one written', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const got = deleteRow(t, { row: 0, cell: 0 });
    expect(got!.table.rows).toHaveLength(1);
    expect(got!.table.rows[0].cells).toHaveLength(2);
    expect(got!.table.rows[0].cells[0].rowspan).toBeUndefined();
    expectNoUnitSpans(got!.table);
    expect(picture(got!.table)).toEqual(['0:0 0:1']);
  });

  it('a cell from above spanning into the row shrinks', () => {
    const t = table([cell({ rowspan: 3 }), cell()], [cell()], [cell()]);
    const got = deleteRow(t, { row: 1, cell: 0 });
    expect(got!.table.rows[0].cells[0].rowspan).toBe(2);
    expect(got!.table.rows[0].cells[1]).toBe(t.rows[0].cells[1]);
    expect(got!.table.rows[1]).toBe(t.rows[2]);
    expect(got!.focus).toEqual({ row: 1, cell: 0 });
  });

  it('rowspan and colspan at once move down together', () => {
    const t = table([cell({ rowspan: 2, colspan: 2 }), cell()], [cell()], [cell(), cell(), cell()]);
    const got = deleteRow(t, { row: 0, cell: 1 });
    const moved = got!.table.rows[0].cells[0];
    expect(moved.colspan).toBe(2);
    expect(moved.rowspan).toBeUndefined();
    expect(picture(got!.table)).toEqual(['0:0 0:0 0:1', '1:0 1:1 1:2']);
    expect(got!.focus).toEqual({ row: 0, cell: 1 });
    expectNoUnitSpans(got!.table);
  });
});

describe('deleteColumn', () => {
  it('removes a plain column, reusing untouched cells, and focuses the slot', () => {
    const t = table([cell(), cell(), cell()], [cell(), cell(), cell()]);
    const got = deleteColumn(t, { row: 0, cell: 1 });
    expect(got!.table.rows[0].cells).toHaveLength(2);
    expect(got!.table.rows[0].cells[0]).toBe(t.rows[0].cells[0]);
    expect(got!.table.rows[0].cells[1]).toBe(t.rows[0].cells[2]);
    expect(got!.focus).toEqual({ row: 0, cell: 1 });
  });

  it('the last column cannot go', () => {
    expect(deleteColumn(table([cell()], [cell()]), { row: 1, cell: 0 })).toBeNull();
    expect(deleteColumn(table([cell()]), { row: 0, cell: 0 })).toBeNull();
  });

  it('a colspan of two across it ends plain, no colspan of one written', () => {
    const t = table([cell({ colspan: 2 }), cell()], [cell(), cell(), cell()]);
    const got = deleteColumn(t, { row: 1, cell: 1 });
    expect(got!.table.rows[0].cells[0].colspan).toBeUndefined();
    expect(got!.table.rows[1].cells).toHaveLength(2);
    expectNoUnitSpans(got!.table);
    expect(picture(got!.table)).toEqual(['0:0 0:1', '1:0 1:1']);
  });

  it('a wider colspan only loses one', () => {
    const t = table([cell({ colspan: 3 })], [cell(), cell(), cell()]);
    const got = deleteColumn(t, { row: 1, cell: 1 });
    expect(got!.table.rows[0].cells[0].colspan).toBe(2);
    expect(got!.table.rows[1].cells).toHaveLength(2);
  });

  it('a rowspan cell starting in the column goes entirely', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const got = deleteColumn(t, { row: 0, cell: 0 });
    expect(got!.table.rows[0].cells).toHaveLength(1);
    expect(got!.table.rows[1]).toBe(t.rows[1]);
    expect(picture(got!.table)).toEqual(['0:0', '1:0']);
  });

  it('a ragged row emptied with nothing spanning into it is dropped', () => {
    const t = table([cell(), cell()], [cell()]);
    const got = deleteColumn(t, { row: 1, cell: 0 });
    expect(got!.table.rows).toHaveLength(1);
    expect(got!.table.rows[0].cells).toHaveLength(1);
    expect(got!.focus).toEqual({ row: 0, cell: 0 });
  });

  it('an emptied row is kept while a span from above covers it', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const got = deleteColumn(t, { row: 0, cell: 1 });
    expect(got!.table.rows).toHaveLength(2);
    expect(got!.table.rows[1].cells).toHaveLength(0);
    expect(picture(got!.table)).toEqual(['0:0', '0:0']);
    expect(got!.focus).toEqual({ row: 0, cell: 0 });
  });

  it('a short ragged row without the column stays the same object', () => {
    const t = table([cell(), cell(), cell()], [cell()]);
    const got = deleteColumn(t, { row: 0, cell: 2 });
    expect(got!.table.rows[0].cells).toHaveLength(2);
    expect(got!.table.rows[1]).toBe(t.rows[1]);
  });
});

describe('header row', () => {
  it('hasHeaderRow wants every cell of row 0 to be a header cell', () => {
    expect(hasHeaderRow(createTable(2, 2, true))).toBe(true);
    expect(hasHeaderRow(createTable(2, 2, false))).toBe(false);
    expect(hasHeaderRow(table([cell({ header: true }), cell()]))).toBe(false);
  });

  it('toggling a mixed first row makes all of it header, keeping cells already right', () => {
    const headed = cell({ header: true });
    const t = table([headed, cell()], [cell(), cell()]);
    const out = toggleHeaderRow(t);
    expect(hasHeaderRow(out)).toBe(true);
    expect(out.rows[0].cells[0]).toBe(headed);
    expect(out.rows[1]).toBe(t.rows[1]);
  });

  it('toggling a header row off leaves no header flags behind', () => {
    const out = toggleHeaderRow(createTable(2, 2, true));
    expect(out.rows[0].cells.every((c) => c.header === undefined)).toBe(true);
    expect(hasHeaderRow(out)).toBe(false);
  });
});

describe('nextCell', () => {
  it('walks the row, then the next row, and stops past the end', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    expect(nextCell(t, { row: 0, cell: 0 }, false)).toEqual({ row: 0, cell: 1 });
    expect(nextCell(t, { row: 0, cell: 1 }, false)).toEqual({ row: 1, cell: 0 });
    expect(nextCell(t, { row: 1, cell: 1 }, false)).toBeNull();
  });

  it('walks back the same way and stops before the start', () => {
    const t = table([cell(), cell()], [cell(), cell()]);
    expect(nextCell(t, { row: 1, cell: 0 }, true)).toEqual({ row: 0, cell: 1 });
    expect(nextCell(t, { row: 0, cell: 0 }, true)).toBeNull();
  });

  it('visits a spanning cell once, where it starts', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    expect(nextCell(t, { row: 0, cell: 0 }, false)).toEqual({ row: 0, cell: 1 });
    expect(nextCell(t, { row: 0, cell: 1 }, false)).toEqual({ row: 1, cell: 0 });
    expect(nextCell(t, { row: 1, cell: 0 }, true)).toEqual({ row: 0, cell: 1 });
  });

  it('skips a row with no cells of its own', () => {
    const t = table([cell()], [], [cell()]);
    expect(nextCell(t, { row: 0, cell: 0 }, false)).toEqual({ row: 2, cell: 0 });
    expect(nextCell(t, { row: 2, cell: 0 }, true)).toEqual({ row: 0, cell: 0 });
  });
});

describe('the given table', () => {
  it('is left untouched by every operation', () => {
    const t = table([cell({ rowspan: 2 }), cell()], [cell()]);
    const before = JSON.stringify(t);
    insertRow(t, { row: 1, cell: 0 }, 'before');
    insertColumn(t, { row: 0, cell: 1 }, 'after');
    deleteRow(t, { row: 0, cell: 0 });
    deleteColumn(t, { row: 0, cell: 1 });
    toggleHeaderRow(t);
    expect(JSON.stringify(t)).toBe(before);
  });

  it('keeps its quote flag through an edit', () => {
    const quoted: TableBlock = { kind: 'table', rows: table([cell(), cell()], [cell(), cell()]).rows, quote: true };
    expect(insertRow(quoted, { row: 0, cell: 0 }, 'after').table.quote).toBe(true);
    expect(deleteColumn(quoted, { row: 0, cell: 0 })!.table.quote).toBe(true);
  });

  it('never gets a span of one written anywhere', () => {
    const t = table([cell({ rowspan: 2 }), cell({ colspan: 2 }), cell()], [cell(), cell(), cell()]);
    expectNoUnitSpans(insertRow(t, { row: 0, cell: 0 }, 'after').table);
    expectNoUnitSpans(insertColumn(t, { row: 0, cell: 1 }, 'after').table);
    expectNoUnitSpans(deleteRow(t, { row: 0, cell: 0 })!.table);
    expectNoUnitSpans(deleteColumn(t, { row: 0, cell: 1 })!.table);
  });
});
