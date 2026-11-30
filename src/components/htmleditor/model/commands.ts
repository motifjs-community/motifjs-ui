/**
 * The commands of an `HtmlEditor` on its state: what each does, and what the toolbar shows of the selection (which
 * marks and block it is in, whether a command can run there).
 */
import type { HtmlEditorCommand } from '../html-editor-command';
import { blockAt, caret, isCollapsed, textPaths, type Align, type BlockPath, type Doc, type MarkName, type TableBlock, type TextBlock } from './doc';
import {
  applyLink,
  changeIndent,
  clearFormat,
  insertBlock,
  linkRange,
  marksOfSelection,
  selectedPaths,
  setAlign,
  setBlockType,
  toggleList,
  toggleMark,
  toggleQuote,
  type EditorState,
} from './edit';
import { createTable, deleteColumn, deleteRow, hasHeaderRow, insertColumn, insertRow, toggleHeaderRow, type CellRef } from './table';

const MARKS: Partial<Record<HtmlEditorCommand, MarkName>> = {
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strike',
  code: 'code',
  subscript: 'sub',
  superscript: 'sup',
};

const ALIGNS: Partial<Record<HtmlEditorCommand, Align>> = { alignLeft: 'left', alignCenter: 'center', alignRight: 'right', alignJustify: 'justify' };

/** The block the caret's end is in. */
export function headBlock(state: EditorState): TextBlock {
  return blockAt(state.doc, state.selection.head.path)!;
}

/** The table cell the caret's end is in, or `null`. */
export function cellAt(state: EditorState): { table: TableBlock; index: number; at: CellRef } | null {
  const path = state.selection.head.path;
  if (path.length === 1) return null;
  return { table: state.doc.blocks[path[0]] as TableBlock, index: path[0], at: { row: path[1], cell: path[2] } };
}

/** Whether a toggle shows pressed for the selection. */
export function isActive(state: EditorState, command: HtmlEditorCommand): boolean {
  const mark = MARKS[command];
  if (mark) return !!marksOfSelection(state)[mark];
  const align = ALIGNS[command];
  const paths = selectedPaths(state);
  const all = (test: (block: TextBlock) => boolean) => paths.length > 0 && paths.every((path) => test(blockAt(state.doc, path)!));
  if (align) return all((block) => (block.align ?? 'left') === align);
  switch (command) {
    case 'paragraph':
      return all((block) => block.type === 'paragraph');
    case 'heading1':
    case 'heading2':
    case 'heading3':
      return all((block) => block.type === 'heading' && block.level === Number(command.slice(-1)));
    case 'codeBlock':
      return all((block) => block.type === 'code');
    case 'bulletList':
      return all((block) => block.list === 'bullet');
    case 'numberList':
      return all((block) => block.list === 'number');
    case 'quote':
      return all((block) => !!block.quote) && paths.every((path) => !!state.doc.blocks[path[0]].quote);
    case 'link':
      return !!linkRange(state);
    case 'headerRow': {
      const cell = cellAt(state);
      return !!cell && hasHeaderRow(cell.table);
    }
    default:
      return false;
  }
}

/** Whether a command can run on the selection (undo and redo, which the history knows, are always true here). */
export function canRun(state: EditorState, command: HtmlEditorCommand): boolean {
  const inCode = headBlock(state).type === 'code';
  if (MARKS[command]) return !inCode || !isCollapsed(state.selection);
  switch (command) {
    case 'unlink':
      return !!linkRange(state);
    case 'link':
      return !inCode;
    case 'indent':
      return !!changeIndent(state, 1);
    case 'outdent':
      return selectedPaths(state).some((path) => blockAt(state.doc, path)!.list);
    case 'rule':
    case 'table':
    case 'quote':
      return state.selection.head.path.length === 1;
    case 'rowAbove':
    case 'rowBelow':
    case 'columnBefore':
    case 'columnAfter':
    case 'deleteRow':
    case 'deleteColumn':
    case 'deleteTable':
    case 'headerRow':
      return !!cellAt(state);
    default:
      return true;
  }
}

/**
 * The state after a command that needs nothing more than the selection, or `null` when it does nothing there. Undo,
 * redo, the source view and the commands that ask something first (a link, an image, a table's size) are the
 * editor's own.
 */
export function runCommand(state: EditorState, command: HtmlEditorCommand): EditorState | null {
  const mark = MARKS[command];
  if (mark) return toggleMark(state, mark);
  const align = ALIGNS[command];
  // Left is the start: no alignment. Another one given again goes back to it.
  if (align) return setAlign(state, align === 'left' || isActive(state, command) ? null : align);
  switch (command) {
    case 'paragraph':
      return setBlockType(state, 'paragraph');
    case 'heading1':
    case 'heading2':
    case 'heading3':
      return setBlockType(state, 'heading', Number(command.slice(-1)) as 1 | 2 | 3);
    case 'codeBlock':
      return isActive(state, 'codeBlock') ? setBlockType(state, 'paragraph') : setBlockType(state, 'code');
    case 'bulletList':
      return toggleList(state, 'bullet');
    case 'numberList':
      return toggleList(state, 'number');
    case 'indent':
      return changeIndent(state, 1);
    case 'outdent':
      return changeIndent(state, -1);
    case 'quote':
      return toggleQuote(state);
    case 'rule':
      return insertBlock(state, { kind: 'rule' });
    case 'clearFormat':
      return clearFormat(state);
    case 'unlink':
      return applyLink(state, null);
    case 'rowAbove':
    case 'rowBelow':
    case 'columnBefore':
    case 'columnAfter':
    case 'deleteRow':
    case 'deleteColumn':
    case 'deleteTable':
    case 'headerRow':
      return tableCommand(state, command);
    default:
      return null;
  }
}

/** A table of `rows` by `columns` put in at the caret. */
export function insertTable(state: EditorState, rows: number, columns: number, headerRow: boolean): EditorState | null {
  return insertBlock(state, createTable(rows, columns, headerRow));
}

function tableCommand(state: EditorState, command: HtmlEditorCommand): EditorState | null {
  const cell = cellAt(state);
  if (!cell) return null;
  const { table, index, at } = cell;
  let result: { table: TableBlock; focus: CellRef } | null;
  switch (command) {
    case 'rowAbove':
      result = insertRow(table, at, 'before');
      break;
    case 'rowBelow':
      result = insertRow(table, at, 'after');
      break;
    case 'columnBefore':
      result = insertColumn(table, at, 'before');
      break;
    case 'columnAfter':
      result = insertColumn(table, at, 'after');
      break;
    case 'deleteRow':
      result = deleteRow(table, at);
      break;
    case 'deleteColumn':
      result = deleteColumn(table, at);
      break;
    case 'headerRow':
      result = { table: toggleHeaderRow(table), focus: at };
      break;
    default:
      result = null;
  }
  if (!result) return removeTable(state, index);
  const blocks = state.doc.blocks.slice();
  blocks[index] = result.table;
  const doc: Doc = { ...state.doc, blocks };
  const path: BlockPath = [index, result.focus.row, result.focus.cell, 0];
  return { doc, selection: blockAt(doc, path) ? caret(path, 0) : state.selection, storedMarks: null };
}

/** The table taken out, the caret in the block after it (one made when there is none). */
function removeTable(state: EditorState, index: number): EditorState {
  const blocks = state.doc.blocks.slice();
  blocks.splice(index, 1);
  if (!blocks.length || blocks[Math.min(index, blocks.length - 1)].kind !== 'text') blocks.splice(index, 0, { kind: 'text', type: 'paragraph', content: [] });
  const doc: Doc = { ...state.doc, blocks };
  const target = textPaths(doc).find((path) => path[0] >= index) ?? textPaths(doc).at(-1)!;
  return { doc, selection: caret(target, 0), storedMarks: null };
}
