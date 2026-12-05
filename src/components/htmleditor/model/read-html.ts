/**
 * Reads HTML, parsed into `HtmlNode`s, into the editor's document model. Every way HTML enters the editor goes
 * through here, so this mapping is the sanitizer: an allowlist where an element not named keeps only its text,
 * every address passes `safeHref`, and everything the model cannot hold is dropped. Pure: no DOM, nothing runs.
 */
import { safeHref } from '../../markdown/safe-href';
import type { Align, Block, BoxStyle, Doc, HeadingLevel, Inline, ListKind, MarkName, Marks, TableBlock, TableCell, TableRow, TextBlock, TextBlockType, VerticalAlign } from './doc';
import { NO_MARKS, normalizeContent, paragraph, withLink, withMark, withStyle } from './doc';
import type { HtmlElement, HtmlNode } from './html-tree';
import {
  readAttributeColor,
  readBackground,
  readBorder,
  readColor,
  readFont,
  readFontShorthand,
  readFontTagSize,
  readLength,
  readPadding,
  readSize,
  readVerticalAlign,
  type FontShorthand
} from './style-values';

/** What `readDoc` may keep beyond the always-allowed content. */
export interface ReadOptions {
  /** Keeps images whose address is a `data:image/(png|jpeg|gif|webp|avif);base64,` URL. */
  dataImages?: boolean;
  /** `false` drops the color, the background, the font and the size of text. The default keeps them. */
  textStyles?: boolean;
}

/** Where the walk is; immutable, a child walk gets a copy of its own. */
interface Ctx {
  readonly marks: Marks;
  readonly align?: Align;
  readonly quote?: true;
  readonly list?: ListKind;
  readonly indent?: number;
  /** How many tables are around the walk. */
  readonly tables?: number;
  /** Where an old `align` attribute around the walk places a table (a cell's, a row's, a `center`'s). */
  readonly place?: TableBlock['align'];
  readonly dataImages: boolean;
  /** The color, the background, the font and the size of text are kept. */
  readonly styles: boolean;
}

/** Collects the blocks of one scope (the document or a table cell) and the inline run being built. */
interface Sink {
  readonly blocks: Block[];
  inline: Inline[];
  /** A pending collapsed space with the marks it was first seen under, or `null`. */
  space: Marks | null;
}

const DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i;

/** Block containers that flatten: a paragraph per run of inline content, inner blocks on their own. */
const CONTAINERS = new Set(['div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'nav', 'address', 'center', 'dd', 'dt', 'figure']);

/** Form controls carry no document text: dropped whole. `wbr` gives nothing either. */
const DROPPED = new Set(['input', 'button', 'select', 'textarea', 'option', 'optgroup', 'datalist', 'wbr']);

const MARK_TAGS: Readonly<Record<string, MarkName | undefined>> = {
  strong: 'bold', b: 'bold',
  em: 'italic', i: 'italic', cite: 'italic', dfn: 'italic', var: 'italic',
  u: 'underline', ins: 'underline',
  s: 'strike', strike: 'strike', del: 'strike',
  code: 'code', kbd: 'code', samp: 'code', tt: 'code',
  sub: 'sub', sup: 'sup'
};

const HEADINGS: Readonly<Record<string, HeadingLevel | undefined>> = { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 };

const LISTS: Readonly<Record<string, ListKind | undefined>> = { ul: 'bullet', menu: 'bullet', ol: 'number' };

const ALIGNS: Readonly<Record<string, Align | undefined>> = { left: 'left', center: 'center', right: 'right', justify: 'justify', start: 'left', end: 'right' };

/** The elements whose `align` attribute counts; `text-align` in `style` counts everywhere. */
const ALIGN_ATTR = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'tr']);

/** How deep tables nest: one deeper is read as the content of its cells, so no input makes the document endless. */
const MOST_TABLE_DEPTH = 16;

const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;

/**
 * The elements that stand in a line of text: a background on one of them is behind its text alone, so the text
 * keeps it. On any other element a background paints a box (a paragraph, a cell, the page), which is not the text's.
 */
const INLINE = new Set([
  'span', 'font', 'mark', 'a', 'b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del', 'code', 'kbd', 'samp', 'tt', 'sub', 'sup',
  'small', 'big', 'abbr', 'cite', 'dfn', 'var', 'q', 'label', 'bdo', 'bdi', 'time', 'data'
]);

/** What `<mark>` paints behind its text where nothing says otherwise. */
const MARK_COLOR = '#ffff00';

/** Values of `color` that mean the text's own color again: a color around the element stops there. */
const DEFAULT_COLOR = new Set(['initial', 'revert', 'windowtext', 'canvastext']);

/** Reads parsed HTML into a document of at least one block. Anything outside the allowlist keeps only its text. */
export function readDoc(nodes: readonly HtmlNode[], options?: ReadOptions): Doc {
  const sink: Sink = { blocks: [], inline: [], space: null };
  const ctx: Ctx = { marks: NO_MARKS, dataImages: options?.dataImages === true, styles: options?.textStyles !== false };
  for (const node of nodes) walkNode(node, ctx, sink);
  flushInline(ctx, sink);
  return { blocks: sink.blocks.length ? sink.blocks : [paragraph()] };
}

function walkNode(node: HtmlNode, ctx: Ctx, sink: Sink): void {
  if (typeof node === 'string') return addText(node, ctx.marks, sink);
  const tag = node.tag;
  if (DROPPED.has(tag)) return;
  if (tag === 'br') return addBreak(ctx.marks, sink);
  if (tag === 'img') return addImage(node, ctx, sink);
  const mark = MARK_TAGS[tag];
  if (mark) return walkChildren(node, { ...ctx, marks: styledMarks(node, ctx, withMark(ctx.marks, mark, true)) }, sink);
  if (tag === 'a') {
    const linked = linkedMarks(node, ctx.marks);
    // A link has a color of its own: the one around it does not reach its text, one given on it or inside it does.
    const base = linked.link && linked.link !== ctx.marks.link ? withStyle(linked, 'color', null) : linked;
    return walkChildren(node, { ...ctx, marks: styledMarks(node, ctx, base) }, sink);
  }
  const level = HEADINGS[tag];
  if (level) return walkFixed(node, ctx, sink, 'heading', level);
  if (tag === 'p' || tag === 'figcaption') return walkFixed(node, ctx, sink, 'paragraph');
  if (tag === 'pre') return walkPre(node, ctx, sink);
  if (tag === 'blockquote') {
    flushInline(ctx, sink);
    return walkContainer(node, { ...ctx, quote: true }, sink);
  }
  const list = LISTS[tag];
  if (list) {
    flushInline(ctx, sink);
    return walkList(node, list, ctx.list ? (ctx.indent ?? 0) + 1 : 0, ctx, sink);
  }
  if (tag === 'li') {
    // An `li` outside a list still reads: a bullet item.
    flushInline(ctx, sink);
    return walkItem(node, 'bullet', 0, ctx, sink);
  }
  if (tag === 'hr') return addRule(ctx, sink);
  if (tag === 'table') return walkTable(node, ctx, sink);
  if (CONTAINERS.has(tag)) {
    flushInline(ctx, sink);
    // A bare `center` means centered even without a style of its own, and it centers a table in it.
    return walkContainer(node, tag === 'center' && !alignOf(node) ? { ...ctx, align: 'center', place: 'center' } : ctx, sink);
  }
  // Unknown and purely presentational elements (`span`, `font`, Word's `o:p`, …) are transparent:
  // their text stays, and inline styles still count.
  const own = !ctx.styles ? ctx.marks : tag === 'font' ? fontMarks(node, ctx.marks) : tag === 'mark' ? withStyle(ctx.marks, 'background', MARK_COLOR) : ctx.marks;
  walkChildren(node, { ...ctx, marks: styledMarks(node, ctx, own) }, sink);
}

function walkChildren(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  for (const child of el.children) walkNode(child, ctx, sink);
}

/** A flattening container. The caller flushes the run before it, so stray inline stays outside its attributes. */
function walkContainer(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx), align: alignOf(el) ?? ctx.align, place: placeOf(el) ?? ctx.place };
  walkChildren(el, inner, sink);
  flushInline(inner, sink);
}

/** `p`, `figcaption` and headings: explicit elements give a block even when empty, so `<p></p>` survives. */
function walkFixed(el: HtmlElement, ctx: Ctx, sink: Sink, type: TextBlockType, level?: HeadingLevel): void {
  flushInline(ctx, sink);
  // A block's own style (`<p style="font-weight: bold">`) marks its text as an inline element's does.
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx), align: alignOf(el) ?? ctx.align };
  const before = sink.blocks.length;
  walkChildren(el, inner, sink);
  const content = takeInline(sink);
  if (content.length || sink.blocks.length === before) sink.blocks.push(makeBlock(inner, type, content, level));
}

function walkPre(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  flushInline(ctx, sink);
  const inner: Ctx = { ...ctx, align: alignOf(el) ?? ctx.align };
  const raw = rawText(el);
  sink.blocks.push(makeBlock(inner, 'code', raw ? [{ kind: 'text', text: raw, marks: NO_MARKS }] : []));
}

/** The text of a `pre`, kept exactly: marks dropped, `<br>` a line, images and form controls nothing. */
function rawText(el: HtmlElement): string {
  let out = '';
  for (const child of el.children) {
    if (typeof child === 'string') out += child;
    else if (child.tag === 'br') out += '\n';
    else if (child.tag !== 'img' && !DROPPED.has(child.tag)) out += rawText(child);
  }
  return out;
}

function walkList(el: HtmlElement, kind: ListKind, depth: number, outer: Ctx, sink: Sink): void {
  // What the list itself sets (a color, a font) reaches the text of its items.
  const ctx: Ctx = { ...outer, marks: styledMarks(el, outer) };
  for (const child of el.children) {
    if (typeof child === 'string') {
      // Stray text directly in a list becomes an item of its own.
      if (/[^ \t\n\f\r]/.test(child)) walkItem({ tag: 'li', attrs: {}, children: [child] }, kind, depth, ctx, sink);
      continue;
    }
    const nested = LISTS[child.tag];
    if (nested) walkList(child, nested, depth + 1, ctx, sink);
    else if (child.tag === 'li') walkItem(child, kind, depth, ctx, sink);
    else walkItem({ tag: 'li', attrs: {}, children: [child] }, kind, depth, ctx, sink);
  }
}

function walkItem(el: HtmlElement, kind: ListKind, depth: number, ctx: Ctx, sink: Sink): void {
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx), list: kind, indent: depth, align: alignOf(el) ?? ctx.align };
  const before = sink.blocks.length;
  walkChildren(el, inner, sink);
  const content = takeInline(sink);
  // The flat model cannot continue an item past an inner block or a nested list: trailing content, like
  // every extra block inside one `li`, becomes a further item of the same kind and depth.
  if (content.length || sink.blocks.length === before) sink.blocks.push(makeBlock(inner, 'paragraph', content));
}

function addRule(ctx: Ctx, sink: Sink): void {
  flushInline(ctx, sink);
  sink.blocks.push(ctx.quote ? { kind: 'rule', quote: true } : { kind: 'rule' });
}

/** What a table gives every cell of its own: the 1px border of its `border` attribute, the padding of its `cellpadding`. */
interface CellDefaults {
  readonly border?: string;
  readonly padding?: string;
}

/** What a row gives its cells where they say nothing of their own. */
interface RowDefaults {
  readonly background?: string;
  readonly height?: string;
  readonly valign?: VerticalAlign;
}

function walkTable(el: HtmlElement, outer: Ctx, sink: Sink): void {
  flushInline(outer, sink);
  const depth = (outer.tables ?? 0) + 1;
  // The color and the font given on the table, on a part of it or on a row reach the text of its cells.
  const ctx: Ctx = { ...outer, marks: styledMarks(el, outer), tables: depth, place: undefined };
  // Tables nested deeper than any layout does are read as the content of their cells.
  const flat = depth > MOST_TABLE_DEPTH;
  const border = Number(el.attrs['border']?.trim());
  const cellpadding = el.attrs['cellpadding'] === undefined ? null : readLength(el.attrs['cellpadding'], { bare: true });
  const defaults: CellDefaults = {
    border: border > 0 ? '1px solid' : undefined,
    padding: cellpadding ? `${cellpadding} ${cellpadding} ${cellpadding} ${cellpadding}` : undefined
  };
  const rows: TableRow[] = [];
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    if (child.tag === 'caption') walkContainer(child, ctx, sink); // its text: a paragraph before the table
    else if (child.tag === 'tr') readRow(child, ctx, defaults, rows, sink, flat);
    else if (child.tag === 'thead' || child.tag === 'tbody' || child.tag === 'tfoot') {
      const part: Ctx = { ...ctx, marks: styledMarks(child, ctx) };
      for (const tr of child.children) {
        if (typeof tr !== 'string' && tr.tag === 'tr') readRow(tr, part, defaults, rows, sink, flat);
      }
    }
  }
  if (flat || !rows.length) return; // one with no rows is dropped
  const table: { -readonly [K in keyof TableBlock]: TableBlock[K] } = { kind: 'table', rows };
  if (outer.quote) table.quote = true;
  const style = boxStyle(el, border > 0 ? `${Math.min(border, 100)}px solid` : undefined);
  if (style) table.style = style;
  const align = tablePlace(el) ?? outer.place;
  if (align) table.align = align;
  const spacing = styleOf(el, 'border-spacing');
  const gap = spacing === null ? null : readLength(pieces(spacing)[0] ?? '');
  const cellspacing = gap ?? (el.attrs['cellspacing'] === undefined ? null : readLength(el.attrs['cellspacing'], { bare: true }));
  if (cellspacing) table.spacing = cellspacing;
  if (styleOf(el, 'border-collapse') === 'collapse') table.collapse = true;
  sink.blocks.push(table);
}

function readRow(tr: HtmlElement, outer: Ctx, defaults: CellDefaults, rows: TableRow[], sink: Sink, flat: boolean): void {
  // A cell's text takes its own alignment or its row's, not one from around the table.
  const ctx: Ctx = { ...outer, marks: styledMarks(tr, outer), align: alignOf(tr), place: placeOf(tr) ?? outer.place };
  const row: RowDefaults = { background: fillOf(tr) ?? undefined, height: sizeStyle(tr, 'height') ?? undefined, valign: valignOf(tr) ?? undefined };
  const cells: TableCell[] = [];
  for (const child of tr.children) {
    if (typeof child === 'string' || (child.tag !== 'td' && child.tag !== 'th')) continue;
    if (flat) walkContainer(child, ctx, sink);
    else cells.push(readCell(child, ctx, defaults, row));
  }
  if (cells.length) rows.push({ cells });
}

function readCell(el: HtmlElement, ctx: Ctx, defaults: CellDefaults, row: RowDefaults): TableCell {
  const inner: Ctx = {
    marks: styledMarks(el, ctx),
    align: alignOf(el) ?? ctx.align,
    place: placeOf(el) ?? ctx.place,
    tables: ctx.tables,
    dataImages: ctx.dataImages,
    styles: ctx.styles
  };
  const sub: Sink = { blocks: [], inline: [], space: null };
  walkChildren(el, inner, sub);
  flushInline(inner, sub);
  const cell: { -readonly [K in keyof TableCell]: TableCell[K] } = { blocks: sub.blocks.length ? sub.blocks : [paragraph()] };
  if (el.tag === 'th') cell.header = true;
  const colspan = spanOf(el.attrs['colspan']);
  if (colspan) cell.colspan = colspan;
  const rowspan = spanOf(el.attrs['rowspan']);
  if (rowspan) cell.rowspan = rowspan;
  const style = boxStyle(el, defaults.border, defaults.padding, row);
  if (style) cell.style = style;
  const valign = valignOf(el) ?? row.valign;
  if (valign) cell.valign = valign;
  return cell;
}

/**
 * How a table or a cell is drawn, from its attributes and its `style` (which wins over them): its size, its fill, its
 * borders and its padding. `border` and `padding` are what it has where it says nothing of them (its table's), `row`
 * what its row gives it. `null` when it says nothing.
 */
function boxStyle(el: HtmlElement, border?: string, padding?: string, row?: RowDefaults): BoxStyle | null {
  const box: { -readonly [K in keyof BoxStyle]: BoxStyle[K] } = {};
  const width = sizeStyle(el, 'width');
  if (width) box.width = width;
  const height = sizeStyle(el, 'height') ?? row?.height;
  if (height) box.height = height;
  const background = fillOf(el) ?? row?.background;
  if (background) box.background = background;
  const borders: (string | undefined)[] = [border, border, border, border];
  const pads: (string | undefined)[] = padding ? padding.split(' ') : [undefined, undefined, undefined, undefined];
  // In the order they are written: a side given after the shorthand wins over it, and the shorthand over a side before it.
  for (const [name, value] of declarations(el)) {
    if (name === 'border') {
      const read = readBorder(value);
      if (read) borders.fill(read);
    } else if (name === 'padding') {
      const read = readPadding(value);
      if (read) read.split(' ').forEach((piece, i) => (pads[i] = piece));
    } else {
      const side = /^(border|padding)-(top|right|bottom|left)$/.exec(name);
      if (!side) continue;
      const i = ['top', 'right', 'bottom', 'left'].indexOf(side[2]);
      if (side[1] === 'border') borders[i] = readBorder(value) ?? borders[i];
      else pads[i] = readLength(value, { percent: true }) ?? pads[i];
    }
  }
  SIDES.forEach((side, i) => {
    if (borders[i]) box[`border${side}`] = borders[i];
  });
  if (pads.some(Boolean)) box.padding = pads.map((piece) => piece ?? '0').join(' ');
  return Object.keys(box).length ? box : null;
}

/** The declarations of an element's `style` in the order they are written, names lower-cased, `!important` dropped. */
function declarations(el: HtmlElement): [string, string][] {
  const out: [string, string][] = [];
  for (const part of (el.attrs['style'] ?? '').split(';')) {
    const colon = part.indexOf(':');
    if (colon < 0) continue;
    out.push([part.slice(0, colon).trim().toLowerCase(), part.slice(colon + 1).replace(/!important/gi, '').trim()]);
  }
  return out;
}

/** A width or a height of a table or a cell: from its `style`, else from its attribute (a bare number is pixels). */
function sizeStyle(el: HtmlElement, name: 'width' | 'height'): string | null {
  const styled = styleOf(el, name);
  const fromStyle = styled === null ? null : readLength(styled, { percent: true });
  if (fromStyle) return fromStyle;
  const attr = el.attrs[name];
  return attr === undefined ? null : readLength(attr, { percent: true, bare: true });
}

/** The color a table, a row or a cell is filled with: `background-color`, a `background` shorthand's color, `bgcolor`. */
function fillOf(el: HtmlElement): string | null {
  const behind = styleOf(el, 'background-color');
  const all = styleOf(el, 'background');
  const attr = el.attrs['bgcolor'];
  return (behind === null ? null : readColor(behind)) ?? (all === null ? null : readBackground(all)) ?? (attr === undefined ? null : readAttributeColor(attr));
}

/** Where a cell's or a row's content stands from top to bottom: `vertical-align`, else `valign`. */
function valignOf(el: HtmlElement): VerticalAlign | null {
  const styled = styleOf(el, 'vertical-align');
  const fromStyle = styled === null ? null : readVerticalAlign(styled);
  return fromStyle ?? (el.attrs['valign'] === undefined ? null : readVerticalAlign(el.attrs['valign']));
}

/** Where a table stands across what holds it: its `align` attribute, else `auto` margins on both sides (one: right). */
function tablePlace(el: HtmlElement): TableBlock['align'] | null {
  const attr = placeOf(el);
  if (attr) return attr;
  let left = styleOf(el, 'margin-left');
  let right = styleOf(el, 'margin-right');
  const margin = styleOf(el, 'margin');
  if (margin !== null) {
    const parts = pieces(margin);
    const sideRight = parts[1] ?? parts[0];
    const sideLeft = parts[3] ?? sideRight;
    left ??= sideLeft;
    right ??= sideRight;
  }
  if (left === 'auto' && right === 'auto') return 'center';
  return left === 'auto' ? 'right' : null;
}

/**
 * Where an old `align` attribute places a table: on a table itself, or on what holds it (a cell, a row, a `div`). Left
 * is where a table stands anyway; a table the attribute floats beside its text stands at its side.
 */
function placeOf(el: HtmlElement): TableBlock['align'] | null {
  const attr = el.attrs['align']?.trim().toLowerCase();
  return attr === 'center' || attr === 'right' ? attr : null;
}

/** The pieces of a CSS value at its top level: split at spaces, never inside brackets. */
function pieces(value: string): string[] {
  return value.trim().split(/\s+(?![^(]*\))/).filter(Boolean);
}

/** A `colspan`/`rowspan` worth keeping: an integer 2..1000; 1 and anything invalid mean none. */
function spanOf(value: string | undefined): number | undefined {
  const trimmed = value?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return undefined;
  const span = Number(trimmed);
  return span >= 2 && span <= 1000 ? span : undefined;
}

function makeBlock(ctx: Ctx, type: TextBlockType, content: readonly Inline[], level?: HeadingLevel): TextBlock {
  const block: {
    kind: 'text'; type: TextBlockType; level?: HeadingLevel; align?: Align;
    list?: ListKind; indent?: number; quote?: true; content: readonly Inline[];
  } = { kind: 'text', type, content: normalizeContent(content) };
  if (level) block.level = level;
  if (ctx.align) block.align = ctx.align;
  if (ctx.list) {
    block.list = ctx.list;
    if (ctx.indent) block.indent = ctx.indent;
  }
  if (ctx.quote) block.quote = true;
  return block;
}

// --- The inline run: whitespace outside `pre` collapses, block edges and the sides of a `<br>` stay bare. ---

function addText(value: string, marks: Marks, sink: Sink): void {
  const parts = value.split(/[\t\n\f\r ]+/); // NBSP is content, not whitespace
  for (let i = 0; i < parts.length; i++) {
    if (i > 0 && sink.space === null) sink.space = marks;
    if (!parts[i]) continue;
    flushSpace(sink);
    sink.inline.push({ kind: 'text', text: parts[i], marks });
  }
}

/** The pending space, written with the marks it was seen under so reading what was written changes nothing. */
function flushSpace(sink: Sink): void {
  const marks = sink.space;
  sink.space = null;
  if (!marks) return;
  const last = sink.inline[sink.inline.length - 1];
  if (!last || last.kind === 'break') return; // block start, or whitespace after a <br>
  sink.inline.push({ kind: 'text', text: ' ', marks });
}

function addBreak(marks: Marks, sink: Sink): void {
  sink.space = null; // whitespace before a <br> is removed
  sink.inline.push({ kind: 'break', marks });
}

function addImage(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  const src = imageSrc(el.attrs['src'], ctx.dataImages);
  if (!src) return;
  flushSpace(sink); // a space before an image separates content
  const image: { kind: 'image'; src: string; alt: string; width?: number; height?: number; marks: Marks } = {
    kind: 'image', src, alt: el.attrs['alt'] ?? '', marks: ctx.marks
  };
  const width = sizeOf(el, 'width');
  if (width) image.width = width;
  const height = sizeOf(el, 'height');
  if (height) image.height = height;
  sink.inline.push(image);
}

function imageSrc(raw: string | undefined, dataImages: boolean): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (dataImages && DATA_IMAGE.test(value)) return value;
  return safeHref(value);
}

function sizeOf(el: HtmlElement, name: 'width' | 'height'): number | undefined {
  const attr = el.attrs[name]?.trim();
  if (attr && /^\d+$/.test(attr) && Number(attr) > 0) return Number(attr);
  const style = styleOf(el, name);
  const px = style ? /^(\d+)px$/.exec(style) : null;
  return px && Number(px[1]) > 0 ? Number(px[1]) : undefined;
}

function takeInline(sink: Sink): readonly Inline[] {
  const content = normalizeContent(sink.inline);
  sink.inline = [];
  sink.space = null;
  return content;
}

/** The pending inline run as a paragraph, when it holds anything. */
function flushInline(ctx: Ctx, sink: Sink): void {
  const content = takeInline(sink);
  if (content.length) sink.blocks.push(makeBlock(ctx, 'paragraph', content));
}

// --- Attributes: only `safeHref` addresses, and of `style` only what maps onto the model. ---

function linkedMarks(el: HtmlElement, marks: Marks): Marks {
  const raw = el.attrs['href'];
  const href = raw === undefined ? null : safeHref(raw);
  if (!href) return marks; // without an allowed address the `a` is transparent
  const link: { href: string; title?: string; newTab?: true } = { href };
  if (el.attrs['title']) link.title = el.attrs['title'];
  if (el.attrs['target']?.trim().toLowerCase() === '_blank') link.newTab = true;
  return withLink(marks, link);
}

/** The last value of `name` in the element's `style` as it was written, `!important` dropped; `null` when not given. */
function writtenStyleOf(el: HtmlElement, name: string): string | null {
  const style = el.attrs['style'];
  if (!style) return null;
  let found: string | null = null;
  for (const part of style.split(';')) {
    const colon = part.indexOf(':');
    if (colon < 0 || part.slice(0, colon).trim().toLowerCase() !== name) continue;
    found = part.slice(colon + 1).replace(/!important/gi, '').trim();
  }
  return found;
}

/** The last value of `name` in the element's `style`, lower-cased, `!important` dropped; `null` when not given. */
function styleOf(el: HtmlElement, name: string): string | null {
  return writtenStyleOf(el, name)?.toLowerCase() ?? null;
}

/** What a `<font>` gives its text with `color`, `face` and `size`; its `style`, read after, wins over them. */
function fontMarks(el: HtmlElement, marks: Marks): Marks {
  let out = marks;
  const color = el.attrs['color'] === undefined ? null : readAttributeColor(el.attrs['color']);
  if (color) out = withStyle(out, 'color', color);
  const face = el.attrs['face'] === undefined ? null : readFont(el.attrs['face']);
  if (face) out = withStyle(out, 'font', face);
  const size = el.attrs['size'] === undefined ? null : readFontTagSize(el.attrs['size']);
  if (size) out = withStyle(out, 'size', size);
  return out;
}

/**
 * The color, the font and the size the element's own `style` gives its text. They reach the text from any element
 * around it, as they do in a page; a background is the text's own only on an element that stands in a line. A value
 * the document cannot keep changes nothing.
 */
function textStyles(el: HtmlElement, marks: Marks, short: FontShorthand | null): Marks {
  let out = marks;
  const color = styleOf(el, 'color');
  if (color !== null) {
    if (DEFAULT_COLOR.has(color)) out = withStyle(out, 'color', null);
    else out = withStyle(out, 'color', readColor(color) ?? out.color ?? null);
  }
  // A longhand wins over the shorthand, as it does where it is written after it, which is how they are written.
  const family = writtenStyleOf(el, 'font-family');
  const font = (family === null ? null : readFont(family)) ?? short?.font ?? null;
  if (font) out = withStyle(out, 'font', font);
  const given = styleOf(el, 'font-size');
  const size = (given === null ? null : readSize(given)) ?? short?.size ?? null;
  if (size) out = withStyle(out, 'size', size);
  if (!INLINE.has(el.tag)) return out;
  const behind = styleOf(el, 'background-color');
  const all = styleOf(el, 'background');
  // A word processor marks a highlight with a property of its own beside the background.
  const highlight = styleOf(el, 'mso-highlight');
  const background = (behind === null ? null : readColor(behind)) ?? (all === null ? null : readBackground(all)) ?? (highlight === null ? null : readColor(highlight));
  if (background) out = withStyle(out, 'background', background);
  return out;
}

/** The marks and the styles the element's own `style` turns on or off for its text. */
function styledMarks(el: HtmlElement, ctx: Ctx, marks: Marks = ctx.marks): Marks {
  if (!el.attrs['style']) return marks;
  const shorthand = writtenStyleOf(el, 'font');
  const short = shorthand === null ? null : readFontShorthand(shorthand);
  let out = ctx.styles ? textStyles(el, marks, short) : marks;
  // The shorthand sets the weight and the slant too, to none where it names none; their longhands win over it.
  if (short?.size) {
    out = withMark(out, 'bold', short.bold);
    out = withMark(out, 'italic', short.italic);
  }
  const weight = styleOf(el, 'font-weight');
  if (weight === 'bold' || weight === 'bolder') out = withMark(out, 'bold', true);
  else if (weight === 'normal' || weight === 'lighter') out = withMark(out, 'bold', false);
  else if (weight && /^\d+$/.test(weight)) out = withMark(out, 'bold', Number(weight) >= 600);
  const fontStyle = styleOf(el, 'font-style');
  if (fontStyle === 'italic' || fontStyle?.startsWith('oblique')) out = withMark(out, 'italic', true);
  else if (fontStyle === 'normal') out = withMark(out, 'italic', false);
  const decoration = `${styleOf(el, 'text-decoration') ?? ''} ${styleOf(el, 'text-decoration-line') ?? ''}`;
  if (/\bunderline\b/.test(decoration)) out = withMark(out, 'underline', true);
  if (/\bline-through\b/.test(decoration)) out = withMark(out, 'strike', true);
  const vertical = styleOf(el, 'vertical-align');
  if (vertical === 'sub') out = withMark(out, 'sub', true);
  else if (vertical === 'super') out = withMark(out, 'sup', true);
  return out;
}

/** The element's own alignment: `text-align` in `style`, or the `align` attribute where HTML had one. */
function alignOf(el: HtmlElement): Align | undefined {
  const styled = styleOf(el, 'text-align');
  if (styled) {
    const align = ALIGNS[styled];
    if (align) return align;
  }
  if (!ALIGN_ATTR.has(el.tag)) return undefined;
  const attr = el.attrs['align']?.trim().toLowerCase();
  return attr ? ALIGNS[attr] : undefined;
}
