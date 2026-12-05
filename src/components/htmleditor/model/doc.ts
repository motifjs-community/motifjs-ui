/**
 * The document an `HtmlEditor` edits: a flat list of blocks, the way the editor thinks of it. A list item, a quoted
 * paragraph, a heading are text blocks with attributes (`list`, `indent`, `quote`, `type`), so splitting, joining and
 * indenting are array work; `writeHtml` groups them into `<ul>`, `<ol>` and `<blockquote>` again. A table is one block
 * whose cells hold blocks of their own, tables among them, as a mail's layout nests them. Every object is immutable: an
 * edit makes new objects along the way it changes and keeps the others, so a snapshot for undo costs nothing and the
 * view redraws only what is new.
 */

/** A link on a run of text: an address that `safeHref` accepted. */
export interface Link {
  readonly href: string;
  readonly title?: string;
  /** Opens in a new tab (`target="_blank"`, written with `rel="noopener noreferrer"`). */
  readonly newTab?: true;
}

/**
 * The formatting a run of text carries. A mark is on or absent; a style has a value or is absent, and its value is
 * one `style-values.ts` made: a color as `#rrggbb` or `#rrggbbaa`, a font family list, a font size.
 */
export interface Marks {
  readonly bold?: true;
  readonly italic?: true;
  readonly underline?: true;
  readonly strike?: true;
  readonly code?: true;
  readonly sub?: true;
  readonly sup?: true;
  readonly link?: Link;
  /** The color of the text. */
  readonly color?: string;
  /** The color behind the text. */
  readonly background?: string;
  /** The font family list. */
  readonly font?: string;
  /** The font size. */
  readonly size?: string;
}

/** The marks that are on or off, in the order they nest when written (`link` is outermost, then the styles, before them). */
export const MARK_NAMES = ['bold', 'italic', 'underline', 'strike', 'code', 'sub', 'sup'] as const;

export type MarkName = (typeof MARK_NAMES)[number];

/** The styles that have a value, in the order they are written. */
export const STYLE_NAMES = ['color', 'background', 'font', 'size'] as const;

export type StyleName = (typeof STYLE_NAMES)[number];

/** Text with one set of marks. Never empty in a normalized block. */
export interface TextRun {
  readonly kind: 'text';
  readonly text: string;
  readonly marks: Marks;
}

/** A line break inside a block (`<br>`). Counts as one character. */
export interface LineBreak {
  readonly kind: 'break';
  readonly marks: Marks;
}

/** An image inside a block's text. Counts as one character. `src` is an address `safeHref` accepted, or an image `data:` address. */
export interface InlineImage {
  readonly kind: 'image';
  readonly src: string;
  readonly alt: string;
  readonly width?: number;
  readonly height?: number;
  readonly marks: Marks;
}

export type Inline = TextRun | LineBreak | InlineImage;

export type TextBlockType = 'paragraph' | 'heading' | 'code';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Text alignment of a block. Absent: the reading direction's start. */
export type Align = 'left' | 'center' | 'right' | 'justify';

export type ListKind = 'bullet' | 'number';

/**
 * A block of text: a paragraph, a heading (`level`) or a code block (`code`: plain text, `\n` for its lines, no marks
 * and no breaks or images). `list` makes it an item of a bulleted or numbered list, `indent` (0 at the outermost list)
 * its depth; `quote` puts it in a quotation.
 */
export interface TextBlock {
  readonly kind: 'text';
  readonly type: TextBlockType;
  readonly level?: HeadingLevel;
  readonly align?: Align;
  readonly list?: ListKind;
  readonly indent?: number;
  readonly quote?: true;
  readonly content: readonly Inline[];
}

/** A horizontal line (`<hr>`). */
export interface RuleBlock {
  readonly kind: 'rule';
  readonly quote?: true;
}

/**
 * How a table or a cell is drawn: its size, its fill, its borders and its padding. Every value is one `style-values.ts`
 * made: a length, a color, a border as `width style color` (`none` for none), a padding as four lengths.
 */
export interface BoxStyle {
  readonly width?: string;
  readonly height?: string;
  readonly background?: string;
  readonly borderTop?: string;
  readonly borderRight?: string;
  readonly borderBottom?: string;
  readonly borderLeft?: string;
  /** Top, right, bottom and left. */
  readonly padding?: string;
}

/** Where the content of a cell stands from top to bottom. Absent: where the editor puts it, the top. */
export type VerticalAlign = 'top' | 'middle' | 'bottom';

/**
 * A table cell: a header cell (`<th>`) or a data cell, its spans, how it is drawn, and its own blocks (at least one).
 * What stands across in it is its blocks' own: a text block's `align`, a table's `align`.
 */
export interface TableCell {
  readonly header?: true;
  readonly colspan?: number;
  readonly rowspan?: number;
  readonly style?: BoxStyle;
  readonly valign?: VerticalAlign;
  readonly blocks: readonly Block[];
}

export interface TableRow {
  readonly cells: readonly TableCell[];
}

/**
 * A table: its rows, how it is drawn, where it stands across what holds it (`align`), and the space between its cells
 * (`spacing`), or their borders drawn as one (`collapse`).
 */
export interface TableBlock {
  readonly kind: 'table';
  readonly rows: readonly TableRow[];
  readonly quote?: true;
  readonly style?: BoxStyle;
  readonly align?: 'center' | 'right';
  readonly spacing?: string;
  readonly collapse?: true;
}

export type Block = TextBlock | RuleBlock | TableBlock;

/** The document: at least one block. */
export interface Doc {
  readonly blocks: readonly Block[];
}

/**
 * Where a block is: its index in the document, then for each table on the way, the row, the cell and the block's
 * index in that cell (`row` and `cell` index `rows` and `cells` as they are, spans not counted). `[2]` is the
 * document's third block, `[2, 0, 1, 0]` the first block of a cell of that table, `[2, 0, 1, 3, 1, 0, 0]` one in a
 * table inside that cell.
 */
export type BlockPath = readonly number[];

/** A place in a text block: before the character at `offset` (UTF-16 units; a break or an image counts as one). */
export interface Pos {
  readonly path: BlockPath;
  readonly offset: number;
}

/** A selection: from where it was started (`anchor`) to where it ends (`head`); one place when they are the same. */
export interface Selection {
  readonly anchor: Pos;
  readonly head: Pos;
}

export const NO_MARKS: Marks = Object.freeze({});

/** An empty paragraph. */
export function paragraph(content: readonly Inline[] = [], attrs: Partial<Omit<TextBlock, 'kind' | 'content'>> = {}): TextBlock {
  return { kind: 'text', type: 'paragraph', ...attrs, content };
}

/** A run of plain text. */
export function text(value: string, marks: Marks = NO_MARKS): TextRun {
  return { kind: 'text', text: value, marks };
}

/** A document of one empty paragraph. */
export function emptyDoc(): Doc {
  return { blocks: [paragraph()] };
}

/** The length of a piece of content: its text's, or one for a break or an image. */
export function inlineLength(inline: Inline): number {
  return inline.kind === 'text' ? inline.text.length : 1;
}

/** The length of a block's content. */
export function blockLength(block: TextBlock): number {
  let length = 0;
  for (const inline of block.content) length += inlineLength(inline);
  return length;
}

/** The text of a block: breaks as `\n`, images as U+FFFC. */
export function blockText(block: TextBlock): string {
  let out = '';
  for (const inline of block.content) out += inline.kind === 'text' ? inline.text : inline.kind === 'break' ? '\n' : '￼';
  return out;
}

function sameLink(a: Link | undefined, b: Link | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.href === b.href && a.title === b.title && a.newTab === b.newTab;
}

/** Whether two sets of marks are the same. */
export function sameMarks(a: Marks, b: Marks): boolean {
  if (a === b) return true;
  for (const name of MARK_NAMES) if (!a[name] !== !b[name]) return false;
  for (const name of STYLE_NAMES) if (a[name] !== b[name]) return false;
  return sameLink(a.link, b.link);
}

/** `marks` with the style `name` given a value, or taken away with `null`. */
export function withStyle(marks: Marks, name: StyleName, value: string | null): Marks {
  if ((marks[name] ?? null) === value) return marks;
  const next: { -readonly [K in keyof Marks]: Marks[K] } = { ...marks };
  if (value) next[name] = value;
  else delete next[name];
  return next;
}

/** `marks` with `name` on or off. */
export function withMark(marks: Marks, name: MarkName, on: boolean): Marks {
  if (!!marks[name] === on) return marks;
  const next: { -readonly [K in keyof Marks]: Marks[K] } = { ...marks };
  if (on) {
    next[name] = true;
    // Subscript and superscript exclude each other.
    if (name === 'sub') delete next.sup;
    if (name === 'sup') delete next.sub;
  } else delete next[name];
  return next;
}

/** `marks` with `link` given or taken away. */
export function withLink(marks: Marks, link: Link | null): Marks {
  if (sameLink(marks.link, link ?? undefined)) return marks;
  const next: { -readonly [K in keyof Marks]: Marks[K] } = { ...marks };
  if (link) next.link = link;
  else delete next.link;
  return next;
}

/** Content with empty runs dropped and neighbouring runs of the same marks joined. Returns `content` when nothing changes. */
export function normalizeContent(content: readonly Inline[]): readonly Inline[] {
  let changed = false;
  const out: Inline[] = [];
  for (const inline of content) {
    if (inline.kind === 'text' && !inline.text) {
      changed = true;
      continue;
    }
    const last = out[out.length - 1];
    if (inline.kind === 'text' && last?.kind === 'text' && sameMarks(last.marks, inline.marks)) {
      out[out.length - 1] = { kind: 'text', text: last.text + inline.text, marks: last.marks };
      changed = true;
      continue;
    }
    out.push(inline);
  }
  return changed ? out : content;
}

/** The block at `path`, of any kind, or `null` when there is none there. */
export function nodeAt(doc: Doc, path: BlockPath): Block | null {
  let block: Block | undefined = doc.blocks[path[0]];
  for (let i = 1; block && i < path.length; i += 3) {
    if (block.kind !== 'table') return null;
    block = block.rows[path[i]]?.cells[path[i + 1]]?.blocks[path[i + 2]];
  }
  return block ?? null;
}

/** The text block at `path`, or `null` when there is none there. */
export function blockAt(doc: Doc, path: BlockPath): TextBlock | null {
  const block = path.length % 3 === 1 ? nodeAt(doc, path) : null;
  return block?.kind === 'text' ? block : null;
}

/** Whether two paths name the same block. */
export function samePath(a: BlockPath, b: BlockPath): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Compares two paths in document order: negative, 0 or positive. */
export function comparePaths(a: BlockPath, b: BlockPath): number {
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

/** Compares two places in document order: negative, 0 or positive. */
export function comparePos(a: Pos, b: Pos): number {
  return comparePaths(a.path, b.path) || a.offset - b.offset;
}

/** Whether a selection is one place. */
export function isCollapsed(selection: Selection): boolean {
  return comparePos(selection.anchor, selection.head) === 0;
}

/** The start and the end of a selection, in document order. */
export function ordered(selection: Selection): [Pos, Pos] {
  return comparePos(selection.anchor, selection.head) <= 0 ? [selection.anchor, selection.head] : [selection.head, selection.anchor];
}

/** A selection of one place. */
export function caret(path: BlockPath, offset: number): Selection {
  const pos: Pos = { path, offset };
  return { anchor: pos, head: pos };
}

/** Every text block's path, in document order: the document's own and those in table cells, at any depth. */
export function textPaths(doc: Doc): BlockPath[] {
  const paths: BlockPath[] = [];
  collectPaths(doc.blocks, [], paths);
  return paths;
}

/** The paths of the text blocks among `blocks` and in their tables; `base` is the path of what holds `blocks`. */
export function collectPaths(blocks: readonly Block[], base: BlockPath, out: BlockPath[]): void {
  blocks.forEach((block, i) => {
    if (block.kind === 'text') out.push([...base, i]);
    else if (block.kind === 'table') {
      block.rows.forEach((row, r) => row.cells.forEach((cell, c) => collectPaths(cell.blocks, [...base, i, r, c], out)));
    }
  });
}

/** The first text block in a table's cell at `row`, `cell` (a table in it too); `null` when it holds none. */
export function firstTextInCell(doc: Doc, tablePath: BlockPath, row: number, cell: number): BlockPath | null {
  const table = nodeAt(doc, tablePath);
  const found = table?.kind === 'table' ? table.rows[row]?.cells[cell] : undefined;
  if (!found) return null;
  const paths: BlockPath[] = [];
  collectPaths(found.blocks, [...tablePath, row, cell], paths);
  return paths[0] ?? null;
}
