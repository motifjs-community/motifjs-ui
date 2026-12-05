/**
 * The edits of an `HtmlEditor`: each takes the state and gives the next one (or `null` when it does nothing there),
 * with the selection where the edit leaves it. Only what an edit changes is new; everything else is the same object.
 */
import { contentLength, everyPiece, insertContent, linesContent, mapMarks, marksAt, plainContent, removeContent, sliceContent } from './content';
import {
  blockAt,
  blockLength,
  caret,
  collectPaths,
  comparePaths,
  comparePos,
  inlineLength,
  isCollapsed,
  MARK_NAMES,
  NO_MARKS,
  nodeAt,
  ordered,
  paragraph,
  samePath,
  STYLE_NAMES,
  textPaths,
  withLink,
  withMark,
  withStyle,
  type Align,
  type Block,
  type BlockPath,
  type Doc,
  type HeadingLevel,
  type Inline,
  type Link,
  type ListKind,
  type MarkName,
  type Marks,
  type Pos,
  type RuleBlock,
  type Selection,
  type StyleName,
  type TableBlock,
  type TextBlock,
  type TextBlockType,
} from './doc';

/** What an editor holds: the document, the selection, and the marks the next typed text takes (`null`: those at the caret). */
export interface EditorState {
  readonly doc: Doc;
  readonly selection: Selection;
  readonly storedMarks: Marks | null;
}

/** The document's own blocks (`[]`), or a table cell's: the table's path, then the cell's row and index. */
type Container = readonly number[];

/** A stretch of one text block. */
export interface Segment {
  readonly path: BlockPath;
  readonly from: number;
  readonly to: number;
}

/** A state with the caret at the start of the first text block. */
export function createState(doc: Doc): EditorState {
  const first = textPaths(doc)[0] ?? [0];
  return { doc, selection: caret(first, 0), storedMarks: null };
}

// Containers.

function containerOf(path: BlockPath): Container {
  return path.slice(0, -1);
}

function sameContainer(a: Container, b: Container): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

function pathIn(container: Container, index: number): BlockPath {
  return [...container, index];
}

function indexOf(path: BlockPath): number {
  return path[path.length - 1];
}

/** The deepest container both paths are in: their common table cells, or the document. */
function commonContainer(a: BlockPath, b: BlockPath): Container {
  let n = 0;
  while (n + 3 < a.length && n + 3 < b.length && a[n] === b[n] && a[n + 1] === b[n + 1] && a[n + 2] === b[n + 2]) n += 3;
  return a.slice(0, n);
}

/** The table holding a cell container, and the cell's row and index. */
function cellOf(doc: Doc, container: Container): { tablePath: BlockPath; table: TableBlock; row: number; cell: number } {
  const tablePath = container.slice(0, -2);
  return { tablePath, table: nodeAt(doc, tablePath) as TableBlock, row: container[container.length - 2], cell: container[container.length - 1] };
}

function blocksOf(doc: Doc, container: Container): readonly Block[] {
  if (!container.length) return doc.blocks;
  const { table, row, cell } = cellOf(doc, container);
  return table.rows[row].cells[cell].blocks;
}

/** The document with a container's blocks replaced. A table cell keeps at least one. */
function withBlocks(doc: Doc, container: Container, blocks: readonly Block[]): Doc {
  if (!container.length) return { ...doc, blocks: blocks.length ? blocks : [paragraph()] };
  const { tablePath, table, row: r, cell: c } = cellOf(doc, container);
  const cell = { ...table.rows[r].cells[c], blocks: blocks.length ? blocks : [paragraph()] };
  const row = { ...table.rows[r], cells: replaceAt(table.rows[r].cells, c, cell) };
  return setBlock(doc, tablePath, { ...table, rows: replaceAt(table.rows, r, row) });
}

/** The document with the block at `path` replaced, at any depth. */
export function setBlock(doc: Doc, path: BlockPath, block: Block): Doc {
  return splice(doc, containerOf(path), indexOf(path), 1, [block]);
}

function replaceAt<T>(list: readonly T[], index: number, item: T): T[] {
  const out = list.slice();
  out[index] = item;
  return out;
}

/** The document with the blocks from `start` (`count` of them) in a container replaced by `items`. */
function splice(doc: Doc, container: Container, start: number, count: number, items: readonly Block[]): Doc {
  const blocks = blocksOf(doc, container).slice();
  blocks.splice(start, count, ...items);
  return withBlocks(doc, container, blocks);
}

function setText(doc: Doc, path: BlockPath, block: TextBlock): Doc {
  return splice(doc, containerOf(path), indexOf(path), 1, [block]);
}

function textAt(doc: Doc, path: BlockPath): TextBlock {
  const block = blockAt(doc, path);
  if (!block) throw new Error(`No text block at ${path.join(',')}`);
  return block;
}

/** A block with its content replaced. */
function withContent(block: TextBlock, content: readonly Inline[]): TextBlock {
  return content === block.content ? block : { ...block, content };
}

/** Content of `from` made fit to join a block of `into`'s type. */
function contentFor(into: TextBlock, from: TextBlock): readonly Inline[] {
  if (into.type === 'code' && from.type !== 'code') return plainContent(from.content);
  if (into.type !== 'code' && from.type === 'code') return linesContent(from.content);
  return from.content;
}

function joined(first: readonly Inline[], second: readonly Inline[]): readonly Inline[] {
  return insertContent(first, contentLength(first), second);
}

// Ranges.

/** The text blocks between two places and the stretch of each, in document order. */
export function segments(doc: Doc, from: Pos, to: Pos): Segment[] {
  const out: Segment[] = [];
  for (const path of textPaths(doc)) {
    if (comparePaths(path, from.path) < 0) continue;
    if (comparePaths(path, to.path) > 0) break;
    const block = textAt(doc, path);
    const a = samePath(path, from.path) ? from.offset : 0;
    const b = samePath(path, to.path) ? to.offset : blockLength(block);
    out.push({ path, from: a, to: b });
  }
  return out;
}

/** The stretches the selection covers: the caret's block alone when it is one place. */
export function selectedSegments(state: EditorState): Segment[] {
  const [from, to] = ordered(state.selection);
  return segments(state.doc, from, to);
}

/** The text blocks the selection touches. */
export function selectedPaths(state: EditorState): BlockPath[] {
  return selectedSegments(state).map((segment) => segment.path);
}

// Deleting.

/** The state with the selection's content removed and the caret where it started. */
export function deleteSelection(state: EditorState): EditorState {
  if (isCollapsed(state.selection)) return state;
  const [from, to] = ordered(state.selection);
  return deleteRange(state, from, to);
}

/** The state with everything between two places removed, the caret at `from`. */
export function deleteRange(state: EditorState, from: Pos, to: Pos): EditorState {
  const done = (doc: Doc): EditorState => ({ doc, selection: caret(from.path, from.offset), storedMarks: null });
  if (comparePos(from, to) >= 0) return done(state.doc);
  if (sameContainer(containerOf(from.path), containerOf(to.path))) return done(deleteWithin(state.doc, containerOf(from.path), from, to));
  // The deepest container holding both ends; in it, the block each end is in (a text block, or a table it is inside).
  const common = commonContainer(from.path, to.path);
  const depth = common.length;
  const i = from.path[depth];
  const j = to.path[depth];
  const cellOfEnd = (pos: Pos): readonly [number, number] => [pos.path[depth + 1], pos.path[depth + 2]];
  let doc = state.doc;
  // Later parts first, so the places of the earlier ones stay where they are.
  if (i === j) {
    // Both ends in one table, in two of its cells: the cells between them empty.
    const tablePath = pathIn(common, i);
    const [fromCell, toCell] = [cellOfEnd(from), cellOfEnd(to)];
    doc = keepAfter(doc, [...tablePath, ...toCell], to);
    doc = clearCells(doc, tablePath, (r, c) => isBefore(fromCell, [r, c]) && isBefore([r, c], toCell));
    return done(keepBefore(doc, [...tablePath, ...fromCell], from));
  }
  const fromIsText = from.path.length === depth + 1;
  const toIsText = to.path.length === depth + 1;
  if (!toIsText) {
    const toCell = cellOfEnd(to);
    doc = keepAfter(doc, [...pathIn(common, j), ...toCell], to);
    doc = clearCells(doc, pathIn(common, j), (r, c) => isBefore([r, c], toCell));
  }
  // The blocks between the two ends go; an end that is a text block keeps what is after it.
  if (j > i + 1) doc = splice(doc, common, i + 1, j - i - 1, []);
  if (toIsText) {
    const end = textAt(doc, pathIn(common, i + 1));
    doc = setText(doc, pathIn(common, i + 1), withContent(end, sliceContent(end.content, to.offset, blockLength(end))));
  }
  if (fromIsText) {
    const block = textAt(doc, from.path);
    return done(setText(doc, from.path, withContent(block, sliceContent(block.content, 0, from.offset))));
  }
  const fromCell = cellOfEnd(from);
  doc = clearCells(doc, pathIn(common, i), (r, c) => isBefore(fromCell, [r, c]));
  return done(keepBefore(doc, [...pathIn(common, i), ...fromCell], from));
}

function isBefore(a: readonly [number, number] | readonly number[], b: readonly [number, number] | readonly number[]): boolean {
  return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
}

/** Deletes between two places of one container, joining the block where it ends to the one where it starts. */
function deleteWithin(doc: Doc, container: Container, from: Pos, to: Pos): Doc {
  const i = indexOf(from.path);
  const j = indexOf(to.path);
  const first = textAt(doc, from.path);
  if (i === j) return setText(doc, from.path, withContent(first, removeContent(first.content, from.offset, to.offset)));
  const last = textAt(doc, to.path);
  const rest = sliceContent(last.content, to.offset, blockLength(last));
  const head = sliceContent(first.content, 0, from.offset);
  const merged = withContent(first, joined(head, contentFor(first, { ...last, content: rest })));
  return splice(doc, container, i, j - i + 1, [merged]);
}

/** What a container holds from `pos` on taken out, `pos` in it at any depth (a table it is in keeps its cells before). */
function keepBefore(doc: Doc, container: Container, pos: Pos): Doc {
  const depth = container.length;
  const k = pos.path[depth];
  const count = blocksOf(doc, container).length;
  if (pos.path.length === depth + 1) {
    const block = textAt(doc, pos.path);
    return splice(doc, container, k, count - k, [withContent(block, sliceContent(block.content, 0, pos.offset))]);
  }
  const tablePath = pathIn(container, k);
  const cell = [pos.path[depth + 1], pos.path[depth + 2]] as const;
  let next = splice(doc, container, k + 1, count - k - 1, []);
  next = clearCells(next, tablePath, (r, c) => isBefore(cell, [r, c]));
  return keepBefore(next, [...tablePath, ...cell], pos);
}

/** What a container holds up to `pos` taken out, `pos` in it at any depth (a table it is in keeps its cells after). */
function keepAfter(doc: Doc, container: Container, pos: Pos): Doc {
  const depth = container.length;
  const k = pos.path[depth];
  if (pos.path.length === depth + 1) {
    const block = textAt(doc, pos.path);
    return splice(doc, container, 0, k + 1, [withContent(block, sliceContent(block.content, pos.offset, blockLength(block)))]);
  }
  const tablePath = pathIn(container, k);
  const cell = [pos.path[depth + 1], pos.path[depth + 2]] as const;
  let next = keepAfter(doc, [...tablePath, ...cell], pos);
  next = clearCells(next, tablePath, (r, c) => isBefore([r, c], cell));
  return splice(next, container, 0, k, []);
}

/** The table at `tablePath` with the cells `which` picks emptied. */
function clearCells(doc: Doc, tablePath: BlockPath, which: (row: number, cell: number) => boolean): Doc {
  const table = nodeAt(doc, tablePath) as TableBlock;
  let changed = false;
  const rows = table.rows.map((row, r) => {
    let rowChanged = false;
    const cells = row.cells.map((cell, c) => {
      if (!which(r, c)) return cell;
      rowChanged = true;
      return { ...cell, blocks: [paragraph()] };
    });
    if (!rowChanged) return row;
    changed = true;
    return { ...row, cells };
  });
  return changed ? setBlock(doc, tablePath, { ...table, rows }) : doc;
}

/** One character (a whole grapheme) before or after the caret removed, within its block. */
export function deleteCharacter(state: EditorState, back: boolean): EditorState | null {
  if (!isCollapsed(state.selection)) return deleteSelection(state);
  const pos = state.selection.head;
  const block = textAt(state.doc, pos.path);
  const length = blockLength(block);
  if (back ? pos.offset === 0 : pos.offset === length) return back ? joinBackward(state) : joinForward(state);
  const textValue = blockTextForSegments(block);
  const other = back ? previousBoundary(textValue, pos.offset) : nextBoundary(textValue, pos.offset);
  const [a, b] = back ? [other, pos.offset] : [pos.offset, other];
  return deleteRange(state, { path: pos.path, offset: a }, { path: pos.path, offset: b });
}

function blockTextForSegments(block: TextBlock): string {
  let out = '';
  for (const inline of block.content) out += inline.kind === 'text' ? inline.text : '￼';
  return out;
}

function graphemes(value: string): number[] {
  const bounds = [0];
  const Segmenter = (Intl as { Segmenter?: new (locale?: string, options?: { granularity: string }) => { segment(input: string): Iterable<{ index: number }> } }).Segmenter;
  if (Segmenter) {
    for (const part of new Segmenter(undefined, { granularity: 'grapheme' }).segment(value)) if (part.index) bounds.push(part.index);
  } else {
    for (let i = 0; i < value.length; ) {
      const code = value.codePointAt(i)!;
      i += code > 0xffff ? 2 : 1;
      if (i < value.length) bounds.push(i);
    }
  }
  bounds.push(value.length);
  return bounds;
}

function previousBoundary(value: string, offset: number): number {
  const bounds = graphemes(value);
  let at = 0;
  for (const bound of bounds) if (bound < offset) at = bound;
  return at;
}

function nextBoundary(value: string, offset: number): number {
  for (const bound of graphemes(value)) if (bound > offset) return bound;
  return value.length;
}

/**
 * Backspace at the start of a block: a list item becomes a paragraph, a quoted paragraph leaves the quote, then the
 * block joins the one before it (an empty one before it goes instead, a line before it goes, a table before it takes
 * the caret into its last cell).
 */
export function joinBackward(state: EditorState): EditorState | null {
  const pos = state.selection.head;
  const block = textAt(state.doc, pos.path);
  const container = containerOf(pos.path);
  const i = indexOf(pos.path);
  const blocks = blocksOf(state.doc, container);
  const previous = i > 0 ? blocks[i - 1] : null;
  if (block.list) return { ...state, doc: setText(state.doc, pos.path, dropKeys(block, 'list', 'indent')), storedMarks: null };
  if (block.quote && !(previous && previous.kind === 'text' && previous.quote)) {
    return { ...state, doc: setText(state.doc, pos.path, dropKeys(block, 'quote')), storedMarks: null };
  }
  if (!previous) {
    if (block.type === 'paragraph') return null;
    return { ...state, doc: setText(state.doc, pos.path, toParagraph(block)), storedMarks: null };
  }
  if (previous.kind === 'rule') return { doc: splice(state.doc, container, i - 1, 1, []), selection: caret(pathIn(container, i - 1), 0), storedMarks: null };
  if (previous.kind === 'table') {
    // The last text block of its last cell, in a table inside it too.
    const paths: BlockPath[] = [];
    collectPaths(blocks.slice(0, i), container, paths);
    const path = paths[paths.length - 1];
    return { ...state, selection: caret(path, blockLength(textAt(state.doc, path))), storedMarks: null };
  }
  if (!blockLength(previous)) return { doc: splice(state.doc, container, i - 1, 1, []), selection: caret(pathIn(container, i - 1), 0), storedMarks: null };
  const at = blockLength(previous);
  const merged = withContent(previous, joined(previous.content, contentFor(previous, block)));
  return { doc: splice(state.doc, container, i - 1, 2, [merged]), selection: caret(pathIn(container, i - 1), at), storedMarks: null };
}

/** Delete at the end of a block: the next block joins it (a line after it goes; an empty block itself goes instead). */
export function joinForward(state: EditorState): EditorState | null {
  const pos = state.selection.head;
  const block = textAt(state.doc, pos.path);
  const container = containerOf(pos.path);
  const i = indexOf(pos.path);
  const next = blocksOf(state.doc, container)[i + 1];
  if (!next || next.kind === 'table') return null;
  if (next.kind === 'rule') return { ...state, doc: splice(state.doc, container, i + 1, 1, []), storedMarks: null };
  if (!blockLength(block)) return { doc: splice(state.doc, container, i, 1, []), selection: caret(pos.path, 0), storedMarks: null };
  const merged = withContent(block, joined(block.content, contentFor(block, next)));
  return { ...state, doc: splice(state.doc, container, i, 2, [merged]), storedMarks: null };
}

function dropKeys<K extends keyof TextBlock>(block: TextBlock, ...keys: K[]): TextBlock {
  const next = { ...block } as Record<string, unknown>;
  for (const key of keys) delete next[key];
  return next as unknown as TextBlock;
}

function toParagraph(block: TextBlock): TextBlock {
  const next = dropKeys(block, 'level');
  return { ...next, type: 'paragraph', content: block.type === 'code' ? linesContent(block.content) : block.content };
}

// Typing.

/** Text typed at the caret, in place of the selection. Newlines outside a code block become breaks. */
export function insertText(state: EditorState, value: string): EditorState {
  if (!value) return deleteSelection(state);
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const block = textAt(s.doc, pos.path);
  const marks = block.type === 'code' ? NO_MARKS : (state.storedMarks ?? marksAt(block, pos.offset));
  const run: readonly Inline[] = block.type === 'code' ? [{ kind: 'text', text: value, marks: NO_MARKS }] : linesContent([{ kind: 'text', text: value, marks }]);
  const length = contentLength(run);
  const doc = setText(s.doc, pos.path, withContent(block, insertContent(block.content, pos.offset, run)));
  return { doc, selection: caret(pos.path, pos.offset + length), storedMarks: null };
}

/** Content put in at the caret in place of the selection (a pasted line, an image). A code block takes its text alone. */
export function insertInlines(state: EditorState, pieces: readonly Inline[]): EditorState {
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const block = textAt(s.doc, pos.path);
  const fitted = block.type === 'code' ? plainContent(pieces) : pieces;
  const doc = setText(s.doc, pos.path, withContent(block, insertContent(block.content, pos.offset, fitted)));
  return { doc, selection: caret(pos.path, pos.offset + contentLength(fitted)), storedMarks: null };
}

/** Shift+Enter: a line break (a new line in a code block). */
export function insertBreak(state: EditorState): EditorState {
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const block = textAt(s.doc, pos.path);
  if (block.type === 'code') return insertText(s, '\n');
  const marks = state.storedMarks ?? marksAt(block, pos.offset);
  return { ...insertInlines(s, [{ kind: 'break', marks }]), storedMarks: state.storedMarks };
}

/**
 * Enter: the block splits at the caret. An empty list item goes one level out (out of the list at the first level), an
 * empty quoted paragraph leaves the quote, a heading ended at its end goes on as a paragraph, and in a code block
 * Enter is a new line (on an empty last line it leaves the code block).
 */
export function splitBlock(state: EditorState): EditorState {
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const block = textAt(s.doc, pos.path);
  const container = containerOf(pos.path);
  const i = indexOf(pos.path);
  const length = blockLength(block);
  if (block.type === 'code') {
    const value = block.content.length && block.content[0].kind === 'text' ? block.content[0].text : '';
    if (pos.offset === length && value.endsWith('\n')) {
      const kept = withContent(block, removeContent(block.content, length - 1, length));
      const next = paragraph([], block.quote ? { quote: true } : {});
      return { doc: splice(s.doc, container, i, 1, [kept, next]), selection: caret(pathIn(container, i + 1), 0), storedMarks: null };
    }
    return insertText(s, '\n');
  }
  if (!length) {
    if (block.list) {
      const indent = block.indent ?? 0;
      const next = indent > 0 ? { ...block, indent: indent - 1 } : dropKeys(block, 'list', 'indent');
      return { ...s, doc: setText(s.doc, pos.path, next.indent === 0 ? dropKeys(next, 'indent') : next) };
    }
    if (block.quote) return { ...s, doc: setText(s.doc, pos.path, dropKeys(block, 'quote')) };
    if (block.type === 'heading') return { ...s, doc: setText(s.doc, pos.path, toParagraph(block)) };
  }
  const carried = s.storedMarks ?? marksAt(block, pos.offset);
  if (pos.offset === 0 && length) {
    const above = withContent(block.type === 'heading' ? toParagraph(block) : block, []);
    return { doc: splice(s.doc, container, i, 1, [above, block]), selection: caret(pathIn(container, i + 1), 0), storedMarks: null };
  }
  const left = withContent(block, sliceContent(block.content, 0, pos.offset));
  const rightBase = block.type === 'heading' && pos.offset === length ? toParagraph(block) : block;
  const right = withContent(rightBase, sliceContent(block.content, pos.offset, length));
  const storedMarks = pos.offset === length && hasMarks(carried) ? dropLink(carried) : null;
  return { doc: splice(s.doc, container, i, 1, [left, right]), selection: caret(pathIn(container, i + 1), 0), storedMarks };
}

function hasMarks(marks: Marks): boolean {
  return Object.keys(marks).length > 0;
}

function dropLink(marks: Marks): Marks | null {
  if (!marks.link) return marks;
  const { link: _link, ...rest } = marks;
  return hasMarks(rest) ? rest : null;
}

// Marks.

/** The marks every selected stretch carries (at a caret: those typing takes there). */
export function marksOfSelection(state: EditorState): Marks {
  if (isCollapsed(state.selection)) {
    if (state.storedMarks) return state.storedMarks;
    const pos = state.selection.head;
    return marksAt(textAt(state.doc, pos.path), pos.offset);
  }
  let common: Marks | null = null;
  for (const segment of selectedSegments(state)) {
    const block = textAt(state.doc, segment.path);
    if (block.type === 'code' || segment.from === segment.to) continue;
    for (const piece of sliceContent(block.content, segment.from, segment.to)) common = common ? shared(common, piece.marks) : piece.marks;
  }
  return common ?? NO_MARKS;
}

/** The marks two sets have in common (a link when it is the same address, a style when it has the same value). */
function shared(a: Marks, b: Marks): Marks {
  let out = a;
  for (const name of MARK_NAMES) if (out[name] && !b[name]) out = withMark(out, name, false);
  for (const name of STYLE_NAMES) if (out[name] && out[name] !== b[name]) out = withStyle(out, name, null);
  if (out.link && out.link.href !== b.link?.href) out = withLink(out, null);
  return out;
}

/** A mark on or off over the selection: off when every selected character has it. At a caret, for the next typed text. */
export function toggleMark(state: EditorState, name: MarkName): EditorState | null {
  if (isCollapsed(state.selection)) {
    const block = textAt(state.doc, state.selection.head.path);
    if (block.type === 'code') return null;
    const base = state.storedMarks ?? marksAt(block, state.selection.head.offset);
    return { ...state, storedMarks: withMark(base, name, !base[name]) };
  }
  const parts = selectedSegments(state).filter((segment) => textAt(state.doc, segment.path).type !== 'code' && segment.from < segment.to);
  if (!parts.length) return null;
  const on = !parts.every((segment) => everyPiece(textAt(state.doc, segment.path).content, segment.from, segment.to, (inline) => !!inline.marks[name]));
  return changeMarks(state, parts, (marks) => withMark(marks, name, on));
}

/**
 * A style (a color, a font, a size) given to the selection, or taken off it with `null`. At a caret, for the next
 * typed text. `null` where it changes nothing: a code block holds plain text, and text that has the value keeps it.
 */
export function setStyle(state: EditorState, name: StyleName, value: string | null): EditorState | null {
  if (isCollapsed(state.selection)) {
    const block = textAt(state.doc, state.selection.head.path);
    if (block.type === 'code') return null;
    const base = state.storedMarks ?? marksAt(block, state.selection.head.offset);
    if ((base[name] ?? null) === value) return null;
    return { ...state, storedMarks: withStyle(base, name, value) };
  }
  const parts = selectedSegments(state).filter((segment) => textAt(state.doc, segment.path).type !== 'code' && segment.from < segment.to);
  if (!parts.length) return null;
  const has = (inline: Inline): boolean => (inline.marks[name] ?? null) === value;
  if (parts.every((segment) => everyPiece(textAt(state.doc, segment.path).content, segment.from, segment.to, has))) return null;
  return changeMarks(state, parts, (marks) => withStyle(marks, name, value));
}

/**
 * The value of a style over the selection: the one every selected character has, `null` when none of them has one,
 * and `undefined` when they differ. At a caret: the one typing takes there.
 */
export function styleOfSelection(state: EditorState, name: StyleName): string | null | undefined {
  if (isCollapsed(state.selection)) return marksOfSelection(state)[name] ?? null;
  let found: string | null | undefined;
  for (const segment of selectedSegments(state)) {
    const block = textAt(state.doc, segment.path);
    if (block.type === 'code' || segment.from === segment.to) continue;
    for (const piece of sliceContent(block.content, segment.from, segment.to)) {
      const value = piece.marks[name] ?? null;
      if (found === undefined) found = value;
      else if (found !== value) return undefined;
    }
  }
  return found ?? null;
}

function changeMarks(state: EditorState, parts: readonly Segment[], change: (marks: Marks) => Marks): EditorState {
  let doc = state.doc;
  for (const segment of parts) {
    const block = textAt(doc, segment.path);
    doc = setText(doc, segment.path, withContent(block, mapMarks(block.content, segment.from, segment.to, change)));
  }
  return { ...state, doc, storedMarks: null };
}

/** Every mark but links taken off the selection, and its blocks made paragraphs with no alignment. */
export function clearFormat(state: EditorState): EditorState {
  const strip = (marks: Marks): Marks => (marks.link ? { link: marks.link } : NO_MARKS);
  let s = isCollapsed(state.selection) ? { ...state, storedMarks: strip(marksOfSelection(state)) } : changeMarks(state, selectedSegments(state), strip);
  let doc = s.doc;
  for (const path of selectedPaths(s)) {
    const block = textAt(doc, path);
    const plain = dropKeys(block.type === 'paragraph' ? block : toParagraph(block), 'align');
    if (plain.type !== block.type || block.align) doc = setText(doc, path, plain);
  }
  s = { ...s, doc };
  return s;
}

// Links.

/** The stretch of the link at the caret, or the selection's when one link covers it all; `null` when there is none. */
export function linkRange(state: EditorState): { segment: Segment; link: Link } | null {
  const [from, to] = ordered(state.selection);
  if (!samePath(from.path, to.path)) return null;
  const block = textAt(state.doc, from.path);
  const pieces: { start: number; end: number; link?: Link }[] = [];
  let at = 0;
  for (const inline of block.content) {
    const length = inlineLength(inline);
    pieces.push({ start: at, end: at + length, link: inline.marks.link });
    at += length;
  }
  // At a caret, the character before it (a caret just after a link still edits that link), else the one after it.
  const holds = (offset: number) => pieces.findIndex((piece) => piece.link && piece.start <= offset && offset < piece.end);
  let k = holds(from.offset === to.offset ? from.offset - 1 : from.offset);
  if (k < 0 && from.offset === to.offset) k = holds(from.offset);
  if (k < 0) return null;
  const link = pieces[k].link!;
  let first = k;
  let last = k;
  while (first > 0 && pieces[first - 1].link?.href === link.href) first--;
  while (last < pieces.length - 1 && pieces[last + 1].link?.href === link.href) last++;
  const segment: Segment = { path: from.path, from: pieces[first].start, to: pieces[last].end };
  if (from.offset < segment.from || to.offset > segment.to) return null;
  return { segment, link };
}

/**
 * A link put on the selection, or taken off with `null`. At a caret in a link, that whole link changes; at a caret
 * elsewhere, `text` (or the address) is typed in as the link.
 */
export function applyLink(state: EditorState, link: Link | null, text?: string): EditorState | null {
  const existing = linkRange(state);
  if (existing && (isCollapsed(state.selection) || !link)) {
    const changed = changeMarks(state, [existing.segment], (marks) => withLink(marks, link));
    return { ...changed, selection: state.selection };
  }
  if (isCollapsed(state.selection)) {
    if (!link) return null;
    const pos = state.selection.head;
    const block = textAt(state.doc, pos.path);
    if (block.type === 'code') return null;
    const marks = withLink(state.storedMarks ?? marksAt(block, pos.offset), link);
    const value = text || link.href;
    return insertInlines(state, [{ kind: 'text', text: value, marks }]);
  }
  const parts = selectedSegments(state).filter((segment) => textAt(state.doc, segment.path).type !== 'code' && segment.from < segment.to);
  if (!parts.length) return null;
  return changeMarks(state, parts, (marks) => withLink(marks, link));
}

// Blocks.

function changeBlocks(state: EditorState, change: (block: TextBlock) => TextBlock): EditorState | null {
  let doc = state.doc;
  let changed = false;
  for (const path of selectedPaths(state)) {
    const block = textAt(doc, path);
    const next = change(block);
    if (next === block) continue;
    changed = true;
    doc = setText(doc, path, next);
  }
  return changed ? { ...state, doc, storedMarks: null } : null;
}

/** The selected blocks made paragraphs, headings of a level or code blocks. */
export function setBlockType(state: EditorState, type: TextBlockType, level?: HeadingLevel): EditorState | null {
  const s = changeBlocks(state, (block) => {
    if (block.type === type && (type !== 'heading' || block.level === level)) return block;
    const base = dropKeys(block, 'level');
    if (type === 'code') return { ...base, type, content: plainContent(block.content) };
    const content = block.type === 'code' ? linesContent(block.content) : block.content;
    return type === 'heading' ? { ...base, type, level: level ?? 1, content } : { ...base, type, content };
  });
  if (!s) return null;
  return { ...s, selection: clampSelection(s.doc, s.selection) };
}

/** The selected blocks aligned, or back to the reading direction's start with `null`. */
export function setAlign(state: EditorState, align: Align | null): EditorState | null {
  return changeBlocks(state, (block) => {
    if ((block.align ?? null) === align) return block;
    return align ? { ...block, align } : dropKeys(block, 'align');
  });
}

/** The selected blocks made items of a list of `kind`, or taken out of the list when they all are already. */
export function toggleList(state: EditorState, kind: ListKind): EditorState | null {
  const paths = selectedPaths(state);
  const all = paths.every((path) => textAt(state.doc, path).list === kind);
  return changeBlocks(state, (block) => {
    if (all) return dropKeys(block, 'list', 'indent');
    return block.list === kind ? block : { ...block, list: kind };
  });
}

/**
 * The selected list items one level in (`1`) or out (`-1`; out of the list from the first level). An item goes in only
 * as deep as one level below the item before it.
 */
export function changeIndent(state: EditorState, delta: 1 | -1): EditorState | null {
  const paths = selectedPaths(state).filter((path) => textAt(state.doc, path).list);
  if (!paths.length) return null;
  if (delta > 0) {
    const first = paths[0];
    const container = containerOf(first);
    const previous = blocksOf(state.doc, container)[indexOf(first) - 1];
    const limit = previous && previous.kind === 'text' && previous.list ? (previous.indent ?? 0) + 1 : 0;
    if ((textAt(state.doc, first).indent ?? 0) + 1 > limit) return null;
  }
  let doc = state.doc;
  for (const path of paths) {
    const block = textAt(doc, path);
    const indent = (block.indent ?? 0) + delta;
    const next = indent < 0 ? dropKeys(block, 'list', 'indent') : indent === 0 ? dropKeys(block, 'indent') : { ...block, indent };
    doc = setText(doc, path, next);
  }
  return { ...state, doc, storedMarks: null };
}

/** The selected blocks of the document put in a quote, or taken out when they all are in one. Not in a table cell. */
export function toggleQuote(state: EditorState): EditorState | null {
  const [from, to] = ordered(state.selection);
  if (from.path.length > 1 && to.path.length > 1 && from.path[0] === to.path[0]) return null;
  const first = from.path[0];
  const last = to.path[0];
  const blocks = state.doc.blocks.slice(first, last + 1);
  const all = blocks.every((block) => block.quote);
  const next = state.doc.blocks.slice();
  for (let i = first; i <= last; i++) {
    const block = next[i];
    if (all) {
      const copy = { ...block } as Record<string, unknown>;
      delete copy.quote;
      next[i] = copy as unknown as Block;
    } else if (!block.quote) next[i] = { ...block, quote: true };
  }
  return { ...state, doc: { ...state.doc, blocks: next }, storedMarks: null };
}

// Blocks put in.

/**
 * A line or a table put in at the caret, in place of the selection: it splits the block there (or takes an empty
 * paragraph's place), in a table cell too. The caret goes after a line, into the first cell of a table.
 */
export function insertBlock(state: EditorState, block: RuleBlock | TableBlock): EditorState | null {
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const container = containerOf(pos.path);
  const current = textAt(s.doc, pos.path);
  const i = indexOf(pos.path);
  const length = blockLength(current);
  const quoted: Block = current.quote ? { ...block, quote: true } : block;
  const follow = (): TextBlock => paragraph([], current.quote ? { quote: true } : {});
  let items: Block[];
  let at: number;
  if (!length && current.type === 'paragraph' && !current.list) {
    items = [quoted, withContent(current, [])];
    at = i;
  } else if (pos.offset === 0) {
    items = [quoted, current];
    at = i;
  } else if (pos.offset === length) {
    const next = blocksOf(s.doc, container)[i + 1];
    items = next && next.kind === 'text' ? [current, quoted] : [current, quoted, follow()];
    at = i + 1;
  } else {
    items = [withContent(current, sliceContent(current.content, 0, pos.offset)), quoted, withContent(current, sliceContent(current.content, pos.offset, length))];
    at = i + 1;
  }
  const doc = splice(s.doc, container, i, 1, items);
  const selection = block.kind === 'table' ? caret([...container, at, 0, 0, 0], 0) : caret(pathIn(container, at + 1), 0);
  return { doc, selection, storedMarks: null };
}

/**
 * Blocks put in at the caret in place of the selection (pasted or dropped content). One plain paragraph goes in as
 * text. Otherwise the block at the caret splits: the first block put in joins what is before the caret, the last one
 * what is after it. In a table cell they go in as they are, out of a quote.
 */
export function insertBlocks(state: EditorState, incoming: readonly Block[]): EditorState {
  const s = deleteSelection(state);
  const pos = s.selection.head;
  const container = containerOf(pos.path);
  const blocks = container.length ? incoming.map(unquoted) : incoming;
  if (!blocks.length) return s;
  const only = blocks.length === 1 ? blocks[0] : null;
  if (only && only.kind === 'text' && only.type === 'paragraph' && !only.list && !only.quote && !only.align) return insertInlines(s, only.content);
  const current = textAt(s.doc, pos.path);
  const length = blockLength(current);
  const head = sliceContent(current.content, 0, pos.offset);
  const tail = sliceContent(current.content, pos.offset, length);
  const items: Block[] = [];
  const first = blocks[0];
  const last = blocks[blocks.length - 1];
  let caretBlock = -1;
  let caretOffset = 0;
  blocks.forEach((block, k) => {
    if (block.kind !== 'text') {
      if (k === 0 && head.length) items.push(withContent(current, head));
      items.push(block);
      return;
    }
    let content = block.content;
    let base: TextBlock = block;
    if (k === 0 && head.length) {
      base = current;
      content = joined(head, contentFor(current, block));
    }
    if (k === blocks.length - 1) {
      caretBlock = items.length;
      caretOffset = contentLength(content);
      content = joined(content, base.type === 'code' ? plainContent(tail) : tail);
    }
    items.push(withContent(base, content));
  });
  if (last.kind !== 'text') {
    caretBlock = items.length;
    caretOffset = 0;
    items.push(withContent(current, tail));
  }
  const i = indexOf(pos.path);
  const doc = splice(s.doc, container, i, 1, items);
  return { doc, selection: caret(pathIn(container, i + caretBlock), caretOffset), storedMarks: null };
}

/** The block at `path` taken out (a table, at any depth), the caret in the block after it: one made when that is no text. */
export function removeBlock(state: EditorState, path: BlockPath): EditorState {
  const container = containerOf(path);
  const index = indexOf(path);
  const blocks = blocksOf(state.doc, container).slice();
  blocks.splice(index, 1);
  if (!blocks.length || blocks[Math.min(index, blocks.length - 1)].kind !== 'text') blocks.splice(index, 0, paragraph());
  const doc = withBlocks(state.doc, container, blocks);
  // The caret stays where the block was: the next text block of its container, else the last one before it.
  const paths = textPaths(doc).filter((each) => container.every((value, i) => each[i] === value));
  const target = paths.find((each) => comparePaths(each, pathIn(container, index)) >= 0) ?? paths[paths.length - 1];
  return { doc, selection: caret(target, 0), storedMarks: null };
}

/** A block out of its quote: a table cell holds no quote of the document's. */
function unquoted(block: Block): Block {
  if (!block.quote) return block;
  const { quote: _quote, ...rest } = block;
  return rest as Block;
}

/**
 * The image at `at` given a width in pixels (resized by its handles or its dialog); its height goes, so it keeps its
 * proportions. `null` when there is no image there.
 */
export function resizeImage(state: EditorState, at: Pos, width: number): EditorState | null {
  const block = blockAt(state.doc, at.path);
  if (!block) return null;
  let offset = 0;
  const content = block.content.map((inline) => {
    const here = offset;
    offset += inlineLength(inline);
    if (here !== at.offset || inline.kind !== 'image') return inline;
    const { height: _height, ...image } = inline;
    return { ...image, width: Math.max(1, Math.round(width)) };
  });
  if (content.every((inline, i) => inline === block.content[i])) return null;
  return { ...state, doc: setText(state.doc, at.path, withContent(block, content)), storedMarks: null };
}

/**
 * The selected content as blocks, to copy: the stretches of the blocks at the ends, the blocks between them whole (a
 * line or a table among them too); of a table an end is in, the selected cells' text.
 */
export function selectedBlocks(state: EditorState): Block[] {
  const [from, to] = ordered(state.selection);
  if (comparePos(from, to) === 0) return [];
  const parts = selectedSegments(state);
  const out: Block[] = [];
  for (let i = from.path[0]; i <= to.path[0]; i++) {
    const block = state.doc.blocks[i];
    const inside = i > from.path[0] && i < to.path[0];
    if (block.kind !== 'text' && inside) {
      out.push(block);
      continue;
    }
    for (const segment of parts) {
      if (segment.path[0] !== i) continue;
      const text = textAt(state.doc, segment.path);
      const content = sliceContent(text.content, segment.from, segment.to);
      out.push(segment.path.length > 1 ? paragraph(content) : withContent(text, content));
    }
  }
  return out;
}

// Selection.

/** The selection over the whole document. */
export function selectAll(doc: Doc): Selection {
  const paths = textPaths(doc);
  const first = paths[0];
  const last = paths[paths.length - 1];
  return { anchor: { path: first, offset: 0 }, head: { path: last, offset: blockLength(textAt(doc, last)) } };
}

/** A selection moved into the document: onto text blocks that exist, within their length. */
export function clampSelection(doc: Doc, selection: Selection): Selection {
  return { anchor: clampPos(doc, selection.anchor), head: clampPos(doc, selection.head) };
}

function clampPos(doc: Doc, pos: Pos): Pos {
  const block = blockAt(doc, pos.path);
  if (block) return { path: pos.path, offset: Math.min(pos.offset, blockLength(block)) };
  const paths = textPaths(doc);
  let best = paths[0];
  for (const path of paths) if (comparePos({ path, offset: 0 }, pos) <= 0) best = path;
  return { path: best, offset: 0 };
}
