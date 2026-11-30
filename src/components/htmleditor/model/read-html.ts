/**
 * Reads HTML, parsed into `HtmlNode`s, into the editor's document model. Every way HTML enters the editor goes
 * through here, so this mapping is the sanitizer: an allowlist where an element not named keeps only its text,
 * every address passes `safeHref`, and everything the model cannot hold is dropped. Pure: no DOM, nothing runs.
 */
import { safeHref } from '../../markdown/safe-href';
import type { Align, Block, Doc, HeadingLevel, Inline, ListKind, MarkName, Marks, TableCell, TableRow, TextBlock, TextBlockType } from './doc';
import { NO_MARKS, normalizeContent, paragraph, withLink, withMark } from './doc';
import type { HtmlElement, HtmlNode } from './html-tree';

/** What `readDoc` may keep beyond the always-allowed content. */
export interface ReadOptions {
  /** Keeps images whose address is a `data:image/(png|jpeg|gif|webp|avif);base64,` URL. */
  dataImages?: boolean;
}

/** Where the walk is; immutable, a child walk gets a copy of its own. */
interface Ctx {
  readonly marks: Marks;
  readonly align?: Align;
  readonly quote?: true;
  readonly list?: ListKind;
  readonly indent?: number;
  /** Inside a table cell, which holds text blocks only: no rules, no nested tables. */
  readonly cell?: true;
  readonly dataImages: boolean;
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
const ALIGN_ATTR = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th']);

/** Reads parsed HTML into a document of at least one block. Anything outside the allowlist keeps only its text. */
export function readDoc(nodes: readonly HtmlNode[], options?: ReadOptions): Doc {
  const sink: Sink = { blocks: [], inline: [], space: null };
  const ctx: Ctx = { marks: NO_MARKS, dataImages: options?.dataImages === true };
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
  if (mark) return walkChildren(node, { ...ctx, marks: styledMarks(node, withMark(ctx.marks, mark, true)) }, sink);
  if (tag === 'a') return walkChildren(node, { ...ctx, marks: styledMarks(node, linkedMarks(node, ctx.marks)) }, sink);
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
    // A bare `center` means centered even without a style of its own.
    return walkContainer(node, tag === 'center' && !alignOf(node) ? { ...ctx, align: 'center' } : ctx, sink);
  }
  // Unknown and purely presentational elements (`span`, `font`, Word's `o:p`, …) are transparent:
  // their text stays, and inline styles still count.
  walkChildren(node, { ...ctx, marks: styledMarks(node, ctx.marks) }, sink);
}

function walkChildren(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  for (const child of el.children) walkNode(child, ctx, sink);
}

/** A flattening container. The caller flushes the run before it, so stray inline stays outside its attributes. */
function walkContainer(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx.marks), align: alignOf(el) ?? ctx.align };
  walkChildren(el, inner, sink);
  flushInline(inner, sink);
}

/** `p`, `figcaption` and headings: explicit elements give a block even when empty, so `<p></p>` survives. */
function walkFixed(el: HtmlElement, ctx: Ctx, sink: Sink, type: TextBlockType, level?: HeadingLevel): void {
  flushInline(ctx, sink);
  // A block's own style (`<p style="font-weight: bold">`) marks its text as an inline element's does.
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx.marks), align: alignOf(el) ?? ctx.align };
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

function walkList(el: HtmlElement, kind: ListKind, depth: number, ctx: Ctx, sink: Sink): void {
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
  const inner: Ctx = { ...ctx, marks: styledMarks(el, ctx.marks), list: kind, indent: depth, align: alignOf(el) ?? ctx.align };
  const before = sink.blocks.length;
  walkChildren(el, inner, sink);
  const content = takeInline(sink);
  // The flat model cannot continue an item past an inner block or a nested list: trailing content, like
  // every extra block inside one `li`, becomes a further item of the same kind and depth.
  if (content.length || sink.blocks.length === before) sink.blocks.push(makeBlock(inner, 'paragraph', content));
}

function addRule(ctx: Ctx, sink: Sink): void {
  flushInline(ctx, sink);
  if (ctx.cell) return;
  sink.blocks.push(ctx.quote ? { kind: 'rule', quote: true } : { kind: 'rule' });
}

function walkTable(el: HtmlElement, ctx: Ctx, sink: Sink): void {
  flushInline(ctx, sink);
  const rows: TableRow[] = [];
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    if (child.tag === 'caption') walkContainer(child, ctx, sink); // its text: a paragraph before the table
    else if (child.tag === 'tr') readRow(child, ctx, rows, sink);
    else if (child.tag === 'thead' || child.tag === 'tbody' || child.tag === 'tfoot') {
      for (const tr of child.children) {
        if (typeof tr !== 'string' && tr.tag === 'tr') readRow(tr, ctx, rows, sink);
      }
    }
  }
  if (ctx.cell || !rows.length) return; // a table in a cell was flattened; one with no rows is dropped
  sink.blocks.push(ctx.quote ? { kind: 'table', rows, quote: true } : { kind: 'table', rows });
}

function readRow(tr: HtmlElement, ctx: Ctx, rows: TableRow[], sink: Sink): void {
  const cells: TableCell[] = [];
  for (const child of tr.children) {
    if (typeof child === 'string' || (child.tag !== 'td' && child.tag !== 'th')) continue;
    if (ctx.cell) walkContainer(child, ctx, sink); // no nested tables: its cells flatten into paragraphs
    else cells.push(readCell(child, ctx));
  }
  if (cells.length) rows.push({ cells });
}

function readCell(el: HtmlElement, ctx: Ctx): TableCell {
  const inner: Ctx = { marks: styledMarks(el, ctx.marks), align: alignOf(el), cell: true, dataImages: ctx.dataImages };
  const sub: Sink = { blocks: [], inline: [], space: null };
  walkChildren(el, inner, sub);
  flushInline(inner, sub);
  const blocks = sub.blocks.filter((block): block is TextBlock => block.kind === 'text');
  const cell: { header?: true; colspan?: number; rowspan?: number; blocks: readonly TextBlock[] } = {
    blocks: blocks.length ? blocks : [paragraph()]
  };
  if (el.tag === 'th') cell.header = true;
  const colspan = spanOf(el.attrs['colspan']);
  if (colspan) cell.colspan = colspan;
  const rowspan = spanOf(el.attrs['rowspan']);
  if (rowspan) cell.rowspan = rowspan;
  return cell;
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

/** The last value of `name` in the element's `style`, lower-cased, `!important` dropped; `null` when not given. */
function styleOf(el: HtmlElement, name: string): string | null {
  const style = el.attrs['style'];
  if (!style) return null;
  let found: string | null = null;
  for (const part of style.split(';')) {
    const colon = part.indexOf(':');
    if (colon < 0 || part.slice(0, colon).trim().toLowerCase() !== name) continue;
    found = part.slice(colon + 1).replace(/!important/gi, '').trim().toLowerCase();
  }
  return found;
}

/** Marks the element's own `style` turns on or off; every other property (colors, fonts, sizes) is ignored. */
function styledMarks(el: HtmlElement, marks: Marks): Marks {
  if (!el.attrs['style']) return marks;
  let out = marks;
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
