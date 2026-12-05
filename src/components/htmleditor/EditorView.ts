/**
 * What an `HtmlEditor` shows of its document: parts drawn from the flat blocks, grouped into lists and quotes as
 * HTML has them (so they read as lists and quotes), and the way between a place of the document and a place of the
 * page. Drawing again keeps every part whose block is the same object and fills in place the one whose block changed;
 * a block whose content kept its shape only has its texts written again, so typing (and an input method writing into
 * the page) never replaces a node.
 */
import { motifComponent, type ComponentBase } from '@motifx/core';
import { loose, removePart } from '../../core/draw-parts';
import { compareToPoint, indexInParent, nodeOf, parentNodeOf, type DomPoint } from '../../core/editing';
import { css, mark, put, text as writeText } from '../../core/part-writes';
import { blockLength, inlineLength, MARK_NAMES, type Block, type BlockPath, type Inline, type Marks, type Pos, type RuleBlock, type TableBlock, type TableCell, type TextBlock } from './model/doc';
import { writeColor } from './model/style-values';
import { cellDeclarations, styleText, tableDeclarations } from './model/write-html';
import { fillBehind, inkOn, samePalette, shownColors, type Palette } from './readable-colors';

/** A piece of a block's content as drawn: its node, where it starts in the block and its length. */
interface Leaf {
  readonly part: ComponentBase;
  readonly node: Node;
  start: number;
  length: number;
  readonly kind: 'text' | 'break' | 'image' | 'stand-in';
}

interface TextView {
  readonly kind: 'text';
  readonly part: ComponentBase;
  /** Holds the content: the part itself, or the heading or code inside a list item, the `<code>` of a `<pre>`. */
  readonly host: ComponentBase;
  readonly tag: string;
  block: TextBlock | null;
  path: BlockPath;
  shape: string;
  /** The fill of the cell or the table it stands in, as the document has it. */
  fill: string | undefined;
  /** The parts of the content placed in the host itself (their own parts go with them). */
  inline: ComponentBase[];
  leaves: Leaf[];
  /** The spans that hold a run's color, font and size, with the marks they show. */
  spans: { part: ComponentBase; marks: Marks }[];
  /** Lists inside a list item, after its content. */
  nested: View[];
}

interface RuleView {
  readonly kind: 'rule';
  readonly part: ComponentBase;
  readonly tag: 'hr';
  block: RuleBlock;
}

interface CellView {
  readonly part: ComponentBase;
  readonly tag: string;
  views: View[];
  /** The CSS properties written for how it is drawn. */
  painted: string[];
}

interface RowView {
  readonly part: ComponentBase;
  cells: CellView[];
}

interface TableView {
  readonly kind: 'table';
  readonly part: ComponentBase;
  readonly tag: 'table';
  readonly body: ComponentBase;
  block: TableBlock | null;
  rows: RowView[];
  painted: string[];
  /** The fill of what holds it, as the document has it. */
  fill: string | undefined;
}

interface WrapView {
  readonly kind: 'quote' | 'list';
  readonly part: ComponentBase;
  readonly tag: string;
  first: Block;
  children: View[];
}

type View = TextView | RuleView | TableView | WrapView;

interface TextWant {
  readonly kind: 'text';
  readonly block: TextBlock;
  readonly path: BlockPath;
  readonly tag: string;
  readonly fill: string | undefined;
  readonly nested: Want[];
}

type Want =
  | TextWant
  | { readonly kind: 'rule'; readonly block: RuleBlock }
  | { readonly kind: 'table'; readonly block: TableBlock; readonly path: BlockPath; readonly fill: string | undefined }
  | { readonly kind: 'quote'; readonly first: Block; readonly children: Want[] }
  | { readonly kind: 'list'; readonly first: Block; readonly ordered: boolean; readonly children: Want[] };

const pathKey = (path: BlockPath): string => path.join(',');

function tagOf(block: TextBlock): string {
  return block.type === 'heading' ? `h${block.level ?? 1}` : block.type === 'code' ? 'pre' : 'p';
}

/** The tag a want is drawn as; a list item names what it holds, so a heading item and a paragraph item are not the same part. */
function wantTag(want: Want): string {
  switch (want.kind) {
    case 'text':
      return want.tag === 'li' ? `li:${want.block.type === 'paragraph' ? '' : tagOf(want.block)}` : want.tag;
    case 'rule':
      return 'hr';
    case 'table':
      return 'table';
    case 'quote':
      return 'blockquote';
    case 'list':
      return want.ordered ? 'ol' : 'ul';
  }
}

function wantKey(want: Want): object {
  return want.kind === 'quote' || want.kind === 'list' ? want.first : want.block;
}

function viewKey(view: View): object | null {
  return 'first' in view ? view.first : view.block;
}

/** The structure of a block's content, texts left out: two blocks of one shape differ in their texts alone. */
function shapeOf(block: TextBlock): string {
  let out = '';
  for (const inline of block.content) {
    out += inline.kind === 'text' ? 't' : inline.kind === 'break' ? 'b' : `i${inline.src}\u0001${inline.alt}\u0001${inline.width ?? ''}\u0001${inline.height ?? ''}`;
    out += marksKey(inline.marks) + '|';
  }
  if (!block.content.length) out = 'empty';
  else if (block.content[block.content.length - 1].kind === 'break') out += 'tail';
  return block.type === 'code' ? `code:${out}` : out;
}

function marksKey(marks: Marks): string {
  let out = marks.link ? `a${marks.link.href}\u0001${marks.link.title ?? ''}\u0001${marks.link.newTab ? 1 : 0}` : '';
  const style = styleText(marks);
  if (style) out += `,s${style}`;
  for (const name of MARK_NAMES) if (marks[name]) out += `,${name}`;
  return out;
}

/**
 * The wrappers a piece of content stands in, outermost first: the link, a span for its color, font and size, then
 * the marks in their order. The same nesting as the HTML written, so the text shows as its HTML will.
 */
function wrappersOf(marks: Marks): { key: string; tag: string; marks: Marks }[] {
  const out: { key: string; tag: string; marks: Marks }[] = [];
  if (marks.link) out.push({ key: `a${marks.link.href}\u0001${marks.link.title ?? ''}\u0001${marks.link.newTab ? 1 : 0}`, tag: 'a', marks });
  const style = styleText(marks);
  if (style) out.push({ key: `s${style}`, tag: 'span', marks });
  const tags: Record<string, string> = { bold: 'strong', italic: 'em', underline: 'u', strike: 's', code: 'code', sub: 'sub', sup: 'sup' };
  for (const name of MARK_NAMES) if (marks[name]) out.push({ key: name, tag: tags[name], marks });
  return out;
}

/**
 * Writes the color, the background, the font and the size of a run on the span that holds it. With a dark theme's
 * `palette` its color shows as it reads on what it stands on (`fill`, else the editor's background).
 */
function paint(span: ComponentBase, marks: Marks, palette: Palette | null, fill: string | undefined): void {
  const shown = palette ? shownColors(marks, fillBehind(fill, palette), palette).color : null;
  css(span, 'color', shown ?? (marks.color ? writeColor(marks.color) : ''));
  css(span, 'background-color', marks.background ? writeColor(marks.background) : '');
  css(span, 'font-family', marks.font ?? '');
  css(span, 'font-size', marks.size ?? '');
}

/**
 * Writes CSS declarations (`name: value`) on a part as properties of its own, after taking off those written `before`
 * that are gone. Returns the names now written.
 */
function paintBox(part: ComponentBase, declarations: readonly string[], before: readonly string[]): string[] {
  const written = declarations.map((declaration) => {
    const colon = declaration.indexOf(':');
    return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()] as const;
  });
  const names = written.map(([name]) => name);
  for (const name of before) if (!names.includes(name)) css(part, name, '');
  for (const [name, value] of written) css(part, name, value);
  return names;
}

/** Blocks as wants: runs of quoted blocks in one quote (in the document only), runs of list items in nested lists. */
/** `fill`: the fill of the cell or the table the blocks stand in. */
function wantsOf(blocks: readonly Block[], pathOf: (index: number) => BlockPath, quotes: boolean, fill?: string): Want[] {
  const out: Want[] = [];
  let i = 0;
  while (i < blocks.length) {
    const quoted = quotes && !!blocks[i].quote;
    let j = i;
    while (j < blocks.length && (quotes && !!blocks[j].quote) === quoted) j++;
    const run = listsOf(blocks, i, j, pathOf, fill);
    if (quoted) out.push({ kind: 'quote', first: blocks[i], children: run });
    else out.push(...run);
    i = j;
  }
  return out;
}

function listsOf(blocks: readonly Block[], from: number, to: number, pathOf: (index: number) => BlockPath, fill: string | undefined): Want[] {
  const out: Want[] = [];
  let k = from;
  while (k < to) {
    const block = blocks[k];
    if (block.kind === 'text' && block.list) {
      const [list, next] = listFrom(blocks, k, to, 0, pathOf, fill);
      out.push(list);
      k = next;
      continue;
    }
    if (block.kind === 'text') out.push({ kind: 'text', block, path: pathOf(k), tag: tagOf(block), fill, nested: [] });
    else if (block.kind === 'rule') out.push({ kind: 'rule', block });
    else out.push({ kind: 'table', block, path: pathOf(k), fill });
    k++;
  }
  return out;
}

function listFrom(blocks: readonly Block[], start: number, to: number, depth: number, pathOf: (index: number) => BlockPath, fill: string | undefined): [Want, number] {
  const first = blocks[start] as TextBlock;
  const kind = first.list;
  const items: TextWant[] = [];
  let k = start;
  while (k < to) {
    const block = blocks[k];
    if (block.kind !== 'text' || !block.list) break;
    const indent = block.indent ?? 0;
    if (indent < depth) break;
    if (indent > depth && items.length) {
      const [nested, next] = listFrom(blocks, k, to, depth + 1, pathOf, fill);
      items[items.length - 1].nested.push(nested);
      k = next;
      continue;
    }
    if (block.list !== kind && items.length) break;
    items.push({ kind: 'text', block, path: pathOf(k), tag: 'li', fill, nested: [] });
    k++;
  }
  return [{ kind: 'list', first, ordered: kind === 'number', children: items }, k];
}

/** The class of an element of the text: the unit that paints it. */
const CLASSES: Record<string, string> = {
  p: 'paragraph',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  pre: 'code-block',
  li: 'item',
  ul: 'list',
  ol: 'list',
  blockquote: 'quote',
  hr: 'rule',
  table: 'table',
  td: 'cell',
  th: 'cell',
  a: 'link',
  strong: 'strong',
  code: 'inline-code',
  img: 'image',
};

/** An element of the text, not placed yet, with the class of its unit. */
function element(tag: string, className = CLASSES[tag]): ComponentBase {
  return loose(tag, className ? `mx-html-editor__${className}` : '');
}

/** A text node part, not placed yet. */
function looseText(value: string): ComponentBase {
  return motifComponent('text', (node: ComponentBase) => node.setText(value)) as ComponentBase;
}

/** Puts `part` at `index` of `parent`'s parts, moving it only when it is not there. */
function place(parent: ComponentBase, part: ComponentBase, index: number): void {
  const items = parent.controls.items;
  if (items[index] === part) return;
  if (items.includes(part)) parent.controls.moveToIndex(part, index);
  else parent.controls.insert(index, part);
}

export class EditorView {
  private views: View[] = [];
  private byPath = new Map<string, TextView>();
  private byNode = new Map<Node, TextView>();
  private leafByNode = new Map<Node, Leaf>();
  private order: TextView[] = [];
  /** A dark theme's colors, while the text's own colors show as they read on it; `null`: as written. */
  private palette: Palette | null = null;

  constructor(private readonly surface: ComponentBase) {}

  /** Shows the text's own colors as they read on a dark theme's `palette`, or as written with `null`; draws them again in place. */
  setPalette(palette: Palette | null): void {
    if (samePalette(palette, this.palette)) return;
    this.palette = palette;
    this.repaint(this.views);
  }

  /** Draws `blocks` (the document's), keeping what did not change. */
  render(blocks: readonly Block[]): void {
    this.byPath = new Map();
    this.byNode = new Map();
    this.leafByNode = new Map();
    this.order = [];
    this.views = this.reconcile(this.surface, this.views, wantsOf(blocks, (i) => [i], true), 0);
  }

  // Places.

  /** The page's place of a place in the document. */
  toDom(pos: Pos): DomPoint {
    const view = this.byPath.get(pathKey(pos.path));
    if (!view) return { node: nodeOf(this.surface), offset: 0 };
    let last: Leaf | null = null;
    for (const leaf of view.leaves) {
      if (leaf.kind === 'stand-in') continue;
      if (leaf.kind === 'text' && pos.offset >= leaf.start && pos.offset <= leaf.start + leaf.length) return { node: leaf.node, offset: pos.offset - leaf.start };
      if (leaf.kind !== 'text' && pos.offset === leaf.start) return { node: parentNodeOf(leaf.node)!, offset: indexInParent(leaf.node) };
      last = leaf;
    }
    if (last) return { node: parentNodeOf(last.node)!, offset: indexInParent(last.node) + 1 };
    return { node: nodeOf(view.host), offset: 0 };
  }

  /** The document's place of a place in the page, or `null` when it is outside the document's blocks. */
  fromDom(point: DomPoint): Pos | null {
    const leaf = this.leafByNode.get(point.node);
    if (leaf) {
      const view = this.viewOfNode(point.node);
      if (view) return { path: view.path, offset: leaf.start + Math.min(point.offset, leaf.length) };
    }
    const view = this.viewOfNode(point.node);
    if (view) {
      for (const each of view.leaves) if (each.kind !== 'stand-in' && compareToPoint(each.node, point) >= 0) return { path: view.path, offset: each.start };
      return { path: view.path, offset: view.block ? blockLength(view.block) : 0 };
    }
    // Between blocks (in a list, a table, the surface itself): the start of the next block, else the end of the last.
    for (const each of this.order) if (compareToPoint(nodeOf(each.part), point) >= 0) return { path: each.path, offset: 0 };
    const lastView = this.order[this.order.length - 1];
    return lastView ? { path: lastView.path, offset: lastView.block ? blockLength(lastView.block) : 0 } : null;
  }

  /** The node holding a block's content, and the nodes in it that are not its own text (blocks inside it, stand-ins). */
  blockNodes(path: BlockPath): { host: Node; skip: Set<Node>; known: Set<Node>; keep: Set<Node> } | null {
    const view = this.byPath.get(pathKey(path));
    if (!view) return null;
    const keep = new Set<Node>(view.nested.map((nested) => nodeOf(nested.part)));
    const skip = new Set<Node>(keep);
    for (const leaf of view.leaves) if (leaf.kind === 'stand-in') skip.add(leaf.node);
    const known = new Set<Node>();
    const collect = (part: ComponentBase): void => {
      known.add(nodeOf(part));
      for (const child of part.controls.items) collect(child);
    };
    for (const part of view.inline) collect(part);
    return { host: nodeOf(view.host), skip, known, keep };
  }

  /** The image drawn at a place, to mark as selected. */
  imageAt(pos: Pos): ComponentBase | null {
    const view = this.byPath.get(pathKey(pos.path));
    const leaf = view?.leaves.find((each) => each.kind === 'image' && each.start === pos.offset);
    return leaf?.part ?? null;
  }

  /** Where the image an event came from is in the document, or `null` when it came from none. */
  imageOfEvent(e: Event): Pos | null {
    for (const view of this.order) {
      for (const leaf of view.leaves) if (leaf.kind === 'image' && leaf.part.motif.isEventFrom(e)) return { path: view.path, offset: leaf.start };
    }
    return null;
  }

  private viewOfNode(node: Node): TextView | null {
    const root = nodeOf(this.surface);
    for (let at: Node | null = node; at && at !== root; at = parentNodeOf(at)) {
      const view = this.byNode.get(at);
      if (view) return view;
    }
    return null;
  }

  // Drawing.

  private reconcile(parent: ComponentBase, old: View[], wants: Want[], offset: number): View[] {
    const used = new Set<View>();
    const byKey = new Map<object, View>();
    for (const view of old) {
      const key = viewKey(view);
      if (key) byKey.set(key, view);
    }
    const found = wants.map((want) => {
      const view = byKey.get(wantKey(want));
      if (!view || used.has(view) || view.tag !== wantTag(want)) return null;
      used.add(view);
      return view;
    });
    // A changed block takes the place of an old one of the same tag, in order: it is filled in place.
    const rest = old.filter((view) => !used.has(view));
    found.forEach((view, i) => {
      if (view) return;
      const tag = wantTag(wants[i]);
      const match = rest.find((each) => !used.has(each) && each.tag === tag);
      if (!match) return;
      used.add(match);
      found[i] = match;
    });
    for (const view of old) if (!used.has(view)) removePart(view.part);
    return wants.map((want, i) => {
      const view = found[i] ?? this.create(want);
      this.update(view, want);
      place(parent, view.part, offset + i);
      return view;
    });
  }

  private create(want: Want): View {
    const tag = wantTag(want);
    switch (want.kind) {
      case 'text': {
        const part = element(want.tag === 'li' ? 'li' : want.tag);
        let host: ComponentBase = part;
        if (want.tag === 'li' && want.block.type !== 'paragraph') {
          host = element(tagOf(want.block));
          part.controls.add(host);
        }
        if (want.block.type === 'code') {
          const code = element('code', 'code-text');
          host.controls.add(code);
          host = code;
        }
        return { kind: 'text', part, host, tag, block: null, path: want.path, shape: '', fill: want.fill, inline: [], leaves: [], spans: [], nested: [] };
      }
      case 'rule':
        return { kind: 'rule', part: element('hr'), tag: 'hr', block: want.block };
      case 'table': {
        const part = element('table');
        const body = loose('tbody');
        part.controls.add(body);
        return { kind: 'table', part, tag: 'table', body, block: null, rows: [], painted: [], fill: want.fill };
      }
      default:
        return { kind: want.kind, part: element(tag), tag, first: want.first, children: [] };
    }
  }

  private update(view: View, want: Want): void {
    if (view.kind === 'text' && want.kind === 'text') this.updateText(view, want);
    else if (view.kind === 'rule' && want.kind === 'rule') view.block = want.block;
    else if (view.kind === 'table' && want.kind === 'table') this.updateTable(view, want.block, want.path, want.fill);
    else if ((view.kind === 'quote' || view.kind === 'list') && (want.kind === 'quote' || want.kind === 'list')) {
      view.first = want.first;
      view.children = this.reconcile(view.part, view.children, want.children, 0);
    }
  }

  private updateText(view: TextView, want: TextWant): void {
    view.path = want.path;
    const moved = view.fill !== want.fill;
    view.fill = want.fill;
    if (view.block !== want.block) {
      view.block = want.block;
      css(view.part, 'text-align', want.block.align ?? '');
      this.drawContent(view);
    } else if (moved) {
      // The same block on another fill: its colors read against that one.
      for (const span of view.spans) paint(span.part, span.marks, this.palette, view.fill);
    }
    if (want.tag === 'li' || view.nested.length) view.nested = this.reconcile(view.part, view.nested, want.nested, view.host === view.part ? view.inline.length : 1);
    this.byPath.set(pathKey(view.path), view);
    this.byNode.set(nodeOf(view.part), view);
    this.byNode.set(nodeOf(view.host), view);
    for (const leaf of view.leaves) if (leaf.kind === 'text') this.leafByNode.set(leaf.node, leaf);
    this.order.push(view);
  }

  private drawContent(view: TextView): void {
    const block = view.block!;
    const shape = shapeOf(block);
    if (shape === view.shape) {
      // The same shape: the texts are written again, every node stays.
      let at = 0;
      let k = 0;
      for (const inline of block.content) {
        const leaf = view.leaves[k++];
        leaf.start = at;
        leaf.length = inlineLength(inline);
        if (inline.kind === 'text') writeText(leaf.part, inline.text);
        at += leaf.length;
      }
      for (; k < view.leaves.length; k++) view.leaves[k].start = at;
      return;
    }
    for (const part of view.inline) removePart(part);
    view.inline = [];
    view.leaves = [];
    view.spans = [];
    view.shape = shape;
    const before = view.host === view.part ? (view.nested[0]?.part ?? null) : null;
    const top = (part: ComponentBase): void => {
      const items = view.host.controls.items;
      const at = before ? items.indexOf(before) : -1;
      if (at >= 0) view.host.controls.insert(at, part);
      else view.host.controls.add(part);
      view.inline.push(part);
    };
    const stack: { key: string; part: ComponentBase }[] = [];
    const add = (part: ComponentBase): void => {
      if (stack.length) stack[stack.length - 1].part.controls.add(part);
      else top(part);
    };
    let at = 0;
    for (const inline of block.content) {
      const wanted = wrappersOf(inline.marks);
      let common = 0;
      while (common < stack.length && common < wanted.length && stack[common].key === wanted[common].key) common++;
      stack.length = common;
      for (let k = common; k < wanted.length; k++) {
        const wrapper = element(wanted[k].tag);
        const link = wanted[k].tag === 'a' ? wanted[k].marks.link : undefined;
        if (link) {
          put(wrapper, 'href', link.href);
          put(wrapper, 'title', link.title ?? null);
        }
        if (wanted[k].tag === 'span') {
          paint(wrapper, wanted[k].marks, this.palette, view.fill);
          view.spans.push({ part: wrapper, marks: wanted[k].marks });
        }
        add(wrapper);
        stack.push({ key: wanted[k].key, part: wrapper });
      }
      at += this.drawInline(view, inline, at, add);
    }
    // An empty block, or one ending in a break, needs a stand-in break to show its last line.
    if (!block.content.length || block.content[block.content.length - 1].kind === 'break') {
      const standIn = loose('br');
      mark(standIn, 'data-stand-in', true);
      top(standIn);
      view.leaves.push({ part: standIn, node: nodeOf(standIn), start: at, length: 0, kind: 'stand-in' });
    }
  }

  private drawInline(view: TextView, inline: Inline, at: number, add: (part: ComponentBase) => void): number {
    let part: ComponentBase;
    if (inline.kind === 'text') {
      part = looseText(inline.text);
      add(part);
    } else if (inline.kind === 'break') {
      part = loose('br');
      add(part);
    } else {
      part = element('img');
      put(part, 'src', inline.src);
      put(part, 'alt', inline.alt);
      put(part, 'width', inline.width ? String(inline.width) : null);
      put(part, 'height', inline.height ? String(inline.height) : null);
      add(part);
    }
    const length = inlineLength(inline);
    view.leaves.push({ part, node: nodeOf(part), start: at, length, kind: inline.kind === 'text' ? 'text' : inline.kind === 'break' ? 'break' : 'image' });
    return length;
  }

  private updateTable(view: TableView, table: TableBlock, path: BlockPath, fill: string | undefined): void {
    view.block = table;
    view.fill = fill;
    this.paintTable(view);
    // What stands in a cell stands on its fill, else on the table's, else on what holds the table.
    const tableFill = table.style?.background ?? fill;
    const rows: RowView[] = [];
    table.rows.forEach((row, r) => {
      let rowView = view.rows[r];
      if (!rowView) {
        rowView = { part: loose('tr'), cells: [] };
        place(view.body, rowView.part, r);
      }
      const cells: CellView[] = [];
      row.cells.forEach((cell, c) => {
        const tag = cell.header ? 'th' : 'td';
        let cellView: CellView | undefined = rowView.cells[c];
        if (cellView && cellView.tag !== tag) {
          removePart(cellView.part);
          cellView = undefined;
        }
        if (!cellView) cellView = { part: element(tag), tag, views: [], painted: [] };
        put(cellView.part, 'colspan', cell.colspan && cell.colspan > 1 ? String(cell.colspan) : null);
        put(cellView.part, 'rowspan', cell.rowspan && cell.rowspan > 1 ? String(cell.rowspan) : null);
        this.paintCell(cellView, cell);
        place(rowView.part, cellView.part, c);
        cellView.views = this.reconcile(cellView.part, cellView.views, wantsOf(cell.blocks, (b) => [...path, r, c, b], false, cell.style?.background ?? tableFill), 0);
        cells.push(cellView);
      });
      for (const extra of rowView.cells.slice(row.cells.length)) removePart(extra.part);
      rowView.cells = cells;
      rows.push(rowView);
    });
    for (const extra of view.rows.slice(table.rows.length)) removePart(extra.part);
    view.rows = rows;
  }

  /**
   * How a table is drawn. The editor draws its tables' borders as one: a table with space between its cells draws them
   * apart. On a dark theme a filled one gives its text a color that reads on its fill.
   */
  private paintTable(view: TableView): void {
    const table = view.block!;
    const declarations = tableDeclarations(table);
    if (table.spacing && !table.collapse) declarations.push('border-collapse: separate');
    const ink = this.palette && table.style?.background ? inkOn(fillBehind(table.style.background, this.palette), this.palette) : null;
    if (ink) declarations.push(`color: ${ink}`);
    view.painted = paintBox(view.part, declarations, view.painted);
  }

  /** How a cell is drawn; on a dark theme a filled one gives its text a color that reads on its fill. */
  private paintCell(view: CellView, cell: TableCell): void {
    const declarations = cellDeclarations(cell);
    const ink = this.palette && cell.style?.background ? inkOn(fillBehind(cell.style.background, this.palette), this.palette) : null;
    if (ink) declarations.push(`color: ${ink}`);
    view.painted = paintBox(view.part, declarations, view.painted);
  }

  /** Draws the colors of the views again, in place: after the theme's colors changed. */
  private repaint(views: readonly View[]): void {
    for (const view of views) {
      if (view.kind === 'text') {
        for (const span of view.spans) paint(span.part, span.marks, this.palette, view.fill);
        this.repaint(view.nested);
      } else if (view.kind === 'quote' || view.kind === 'list') {
        this.repaint(view.children);
      } else if (view.kind === 'table' && view.block) {
        const table = view.block;
        this.paintTable(view);
        view.rows.forEach((row, r) =>
          row.cells.forEach((cellView, c) => {
            const cell = table.rows[r]?.cells[c];
            if (!cell) return;
            this.paintCell(cellView, cell);
            this.repaint(cellView.views);
          })
        );
      }
    }
  }
}
