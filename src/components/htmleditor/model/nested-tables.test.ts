import { describe, expect, it } from 'vitest';
import { cellAt, runCommand } from './commands';
import { blockAt, caret, paragraph, text, textPaths, type Block, type BlockPath, type Doc, type TableBlock, type TableCell, type TextBlock } from './doc';
import { deleteRange, insertText, joinBackward, removeBlock, selectAll, splitBlock, type EditorState } from './edit';

// A mail's layout: a table whose first cell holds a paragraph and a table of its own. Paths go down through each table
// as row, cell and block: `x` is the first block of the inner table's first cell.

const p = (value: string): TextBlock => paragraph(value ? [text(value)] : []);
const cell = (...blocks: Block[]): TableCell => ({ blocks });
const table = (...rows: TableCell[][]): TableBlock => ({ kind: 'table', rows: rows.map((cells) => ({ cells })) });
const inner = (): TableBlock => table([cell(p('x')), cell(p('y'))], [cell(p('z')), cell(p('w'))]);
const layout = (...first: Block[]): Doc => ({ blocks: [p('before'), table([cell(...(first.length ? first : [p('a'), inner()])), cell(p('b'))]), p('after')] });

const X: BlockPath = [1, 0, 0, 1, 0, 0, 0];
const Y: BlockPath = [1, 0, 0, 1, 0, 1, 0];
const W: BlockPath = [1, 0, 0, 1, 1, 1, 0];
const B: BlockPath = [1, 0, 1, 0];

const at = (doc: Doc, path: BlockPath, offset: number): EditorState => ({ doc, selection: caret(path, offset), storedMarks: null });
const range = (doc: Doc, from: [BlockPath, number], to: [BlockPath, number]): EditorState => ({
  doc,
  selection: { anchor: { path: from[0], offset: from[1] }, head: { path: to[0], offset: to[1] } },
  storedMarks: null
});
const textOf = (block: Block | null): string => (block?.kind === 'text' ? block.content.map((inline) => (inline.kind === 'text' ? inline.text : '')).join('') : `<${block?.kind}>`);
/** Every text of the document in reading order. */
const reading = (doc: Doc): string[] => textPaths(doc).map((path) => textOf(blockAt(doc, path)));

describe('HtmlEditor model: tables in table cells', () => {
  it('reads the document down through every table, in reading order', () => {
    const doc = layout();
    expect(reading(doc)).toEqual(['before', 'a', 'x', 'y', 'z', 'w', 'b', 'after']);
    expect(textPaths(doc)).toContainEqual(X);
    expect(blockAt(doc, [1, 0, 0, 1])).toBeNull(); // the inner table is no text block
  });

  it('types and splits blocks in a cell of a table in a cell', () => {
    const typed = insertText(at(layout(), X, 1), 'X');
    expect(textOf(blockAt(typed.doc, X))).toBe('xX');
    expect(typed.selection.head).toEqual({ path: X, offset: 2 });
    const split = splitBlock(at(layout(), Y, 1));
    expect(reading(split.doc)).toEqual(['before', 'a', 'x', 'y', '', 'z', 'w', 'b', 'after']);
    expect(split.selection.head).toEqual({ path: [1, 0, 0, 1, 0, 1, 1], offset: 0 });
  });

  it('takes the caret into the last text of a table before the block, a table in it too', () => {
    const intoOuter = joinBackward(at(layout(), [2], 0))!;
    expect(intoOuter.selection.head).toEqual({ path: B, offset: 1 });
    const before = at(layout(p('a'), inner(), p('c')), [1, 0, 0, 2], 0);
    const intoInner = joinBackward(before)!;
    expect(intoInner.selection.head).toEqual({ path: W, offset: 1 });
    // Only the caret moves.
    expect(intoInner.doc).toBe(before.doc);
  });

  it('deletes across the cells of a table in a cell, emptying those between', () => {
    const s = deleteRange(at(layout(), X, 1), { path: X, offset: 1 }, { path: W, offset: 0 });
    expect(reading(s.doc)).toEqual(['before', 'a', 'x', '', '', 'w', 'b', 'after']);
    expect(s.selection.head).toEqual({ path: X, offset: 1 });
  });

  it('deletes from the document into a cell of a table in a cell, and back out of one', () => {
    const into = deleteRange(at(layout(), [0], 3), { path: [0], offset: 3 }, { path: Y, offset: 1 });
    expect(reading(into.doc)).toEqual(['bef', '', '', 'z', 'w', 'b', 'after']);
    expect(into.selection.head).toEqual({ path: [0], offset: 3 });
    const outOf = deleteRange(at(layout(), Y, 0), { path: Y, offset: 0 }, { path: [2], offset: 2 });
    expect(reading(outOf.doc)).toEqual(['before', 'a', 'x', '', '', '', '', 'ter']);
    expect(outOf.selection.head).toEqual({ path: Y, offset: 0 });
  });

  it('selects everything, the cells of a table in a cell among it', () => {
    const doc = layout();
    expect(selectAll(doc)).toEqual({ anchor: { path: [0], offset: 0 }, head: { path: [2], offset: 5 } });
    const gone = deleteRange(at(doc, [0], 0), selectAll(doc).anchor, selectAll(doc).head);
    expect(reading(gone.doc)).toEqual(['']);
  });

  it('runs the table commands on the innermost table around the caret', () => {
    const state = at(layout(), Y, 0);
    expect(cellAt(state)).toEqual({ table: (layout().blocks[1] as TableBlock).rows[0].cells[0].blocks[1], path: [1, 0, 0, 1], at: { row: 0, cell: 1 } });
    const grown = runCommand(state, 'rowBelow')!;
    const outer = grown.doc.blocks[1] as TableBlock;
    expect(outer.rows.length).toBe(1);
    expect((outer.rows[0].cells[0].blocks[1] as TableBlock).rows.length).toBe(3);
    expect(grown.selection.head).toEqual({ path: [1, 0, 0, 1, 1, 1, 0], offset: 0 });
  });

  it('takes a table out of its cell, the caret staying in that cell', () => {
    const last = runCommand(at(layout(), X, 0), 'deleteTable')!;
    expect(reading(last.doc)).toEqual(['before', 'a', 'b', 'after']);
    expect(last.selection.head).toEqual({ path: [1, 0, 0, 0], offset: 0 });
    const only = removeBlock(at(layout(inner()), X, 0), [1, 0, 0, 0]);
    expect(reading(only.doc)).toEqual(['before', '', 'b', 'after']);
    expect(only.selection.head).toEqual({ path: [1, 0, 0, 0], offset: 0 });
  });

  it('puts a table in a cell of a table in a cell', () => {
    const s = runCommand(range(layout(), [X, 1], [X, 1]), 'rule')!;
    expect(reading(s.doc)).toEqual(['before', 'a', 'x', '', 'y', 'z', 'w', 'b', 'after']);
    const cellBlocks = ((s.doc.blocks[1] as TableBlock).rows[0].cells[0].blocks[1] as TableBlock).rows[0].cells[0].blocks;
    expect(cellBlocks.map(textOf)).toEqual(['x', '<rule>', '']);
  });
});
