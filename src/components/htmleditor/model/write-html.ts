/**
 * Writes the editor's document back to HTML: the only place output HTML comes from. One line per top-level block,
 * marks nested in one fixed order, consecutive list items grouped into lists and quoted blocks into one blockquote,
 * so that reading what was written gives the document back.
 */
import type { Align, Block, Doc, Inline, InlineImage, Link, ListKind, MarkName, Marks, TableBlock, TableCell, TableRow, TextBlock } from './doc';
import { MARK_NAMES } from './doc';
import { writeColor } from './style-values';

const MARK_TAGS: Readonly<Record<MarkName, string>> = { bold: 'strong', italic: 'em', underline: 'u', strike: 's', code: 'code', sub: 'sub', sup: 'sup' };

/** The document as HTML, top-level blocks joined with `\n`; nothing else is pretty-printed. */
export function writeHtml(doc: Doc): string {
  return writeBlocks(doc.blocks, '\n', false);
}

function writeBlocks(blocks: readonly Block[], separator: string, inQuote: boolean): string {
  const parts: string[] = [];
  for (let i = 0; i < blocks.length; ) {
    const block = blocks[i];
    if (!inQuote && block.quote) {
      const start = i;
      do i++; while (i < blocks.length && blocks[i].quote);
      parts.push(`<blockquote>${writeBlocks(blocks.slice(start, i), '', true)}</blockquote>`);
      continue;
    }
    if (listItem(block, inQuote)) {
      const items: TextBlock[] = [];
      let next = blocks[i];
      while (listItem(next, inQuote)) {
        items.push(next);
        next = blocks[++i];
      }
      parts.push(writeList(items));
      continue;
    }
    parts.push(writeBlock(block));
    i++;
  }
  return parts.join(separator);
}

/** Whether `block` belongs to the list group being collected (a quoted item starts a quote group instead). */
function listItem(block: Block | undefined, inQuote: boolean): block is TextBlock {
  return !!block && block.kind === 'text' && !!block.list && (inQuote || !block.quote);
}

function writeBlock(block: Block): string {
  if (block.kind === 'rule') return '<hr>';
  if (block.kind === 'table') return writeTable(block);
  return writeTextBlock(block, block.align);
}

function writeTextBlock(block: TextBlock, align: Align | undefined): string {
  if (block.type === 'heading') {
    const tag = `h${block.level ?? 1}`;
    return `<${tag}${alignStyle(align)}>${writeInline(block.content)}</${tag}>`;
  }
  if (block.type === 'code') return `<pre${alignStyle(align)}><code>${escapeText(codeText(block))}</code></pre>`;
  return `<p${alignStyle(align)}>${writeInline(block.content)}</p>`;
}

function alignStyle(align: Align | undefined): string {
  return align ? ` style="text-align: ${align}"` : '';
}

/** A code block's lines; it holds plain text, but a stray break still writes as a line. */
function codeText(block: TextBlock): string {
  let out = '';
  for (const inline of block.content) out += inline.kind === 'text' ? inline.text : inline.kind === 'break' ? '\n' : '';
  return out;
}

function writeList(items: readonly TextBlock[]): string {
  let out = '';
  const stack: ListKind[] = [];
  for (const item of items) {
    const kind = item.list ?? 'bullet';
    // One level deeper than the last item at most: a jump is clamped.
    const depth = Math.min(item.indent ?? 0, stack.length);
    if (depth === stack.length) {
      // Deeper: the new list opens inside the still-open `<li>` (or starts the group).
      out += `<${listTag(kind)}>`;
      stack.push(kind);
    } else {
      while (stack.length > depth + 1) out += `</li></${listTag(stack.pop() ?? 'bullet')}>`;
      out += '</li>';
      if (stack[depth] !== kind) {
        out += `</${listTag(stack[depth])}><${listTag(kind)}>`;
        stack[depth] = kind;
      }
    }
    out += `<li${alignStyle(item.align)}>${itemBody(item)}`;
  }
  while (stack.length) out += `</li></${listTag(stack.pop() ?? 'bullet')}>`;
  return out;
}

function listTag(kind: ListKind): string {
  return kind === 'number' ? 'ol' : 'ul';
}

/** A paragraph item's inline content sits directly in the `<li>`; a heading or code item keeps its element. */
function itemBody(item: TextBlock): string {
  return item.type === 'paragraph' ? writeInline(item.content) : writeTextBlock(item, undefined);
}

function writeTable(table: TableBlock): string {
  const rows = table.rows;
  const headed = rows.length > 0 && rows[0].cells.length > 0 && rows[0].cells.every((cell) => cell.header);
  const body = headed ? rows.slice(1) : rows;
  let out = '<table>';
  if (headed) out += `<thead>${writeRow(rows[0])}</thead>`;
  if (body.length) out += `<tbody>${body.map(writeRow).join('')}</tbody>`;
  return `${out}</table>`;
}

function writeRow(row: TableRow): string {
  let out = '<tr>';
  for (const cell of row.cells) {
    const tag = cell.header ? 'th' : 'td';
    out += `<${tag}`;
    if (cell.colspan !== undefined && cell.colspan > 1) out += ` colspan="${cell.colspan}"`;
    if (cell.rowspan !== undefined && cell.rowspan > 1) out += ` rowspan="${cell.rowspan}"`;
    out += `>${cellBody(cell)}</${tag}>`;
  }
  return `${out}</tr>`;
}

function cellBody(cell: TableCell): string {
  const only = cell.blocks.length === 1 ? cell.blocks[0] : null;
  if (only && only.type === 'paragraph' && !only.align && !only.list && !only.quote) return writeInline(only.content);
  return writeBlocks(cell.blocks, '', false);
}

// --- Inline content: marks nest in one fixed order and neighbours share the open elements they agree on. ---

/** One open mark element; `link` only on an `<a>`, `style` only on the `<span>` of the styles. */
interface OpenMark {
  readonly tag: string;
  readonly link?: Link;
  readonly style?: string;
}

/**
 * The styles of a run as the declarations of one `style` attribute, in a fixed order; `''` when it has none. The
 * values are the ones `style-values.ts` made, so nothing here can close the attribute or start another property.
 */
export function styleText(marks: Marks): string {
  const parts: string[] = [];
  if (marks.color) parts.push(`color: ${writeColor(marks.color)}`);
  if (marks.background) parts.push(`background-color: ${writeColor(marks.background)}`);
  if (marks.font) parts.push(`font-family: ${marks.font}`);
  if (marks.size) parts.push(`font-size: ${marks.size}`);
  return parts.join('; ');
}

/**
 * The content with the spaces HTML would collapse written as no-break spaces: at the start and the end of a line and
 * after another space, so text typed with them shows them wherever its HTML goes.
 */
function keptSpaces(content: readonly Inline[]): readonly Inline[] {
  let flat = '';
  for (const inline of content) flat += inline.kind === 'text' ? inline.text : inline.kind === 'break' ? '\n' : 'x';
  if (!/(^|[  \n]) | (\n|$)/.test(flat)) return content;
  let at = 0;
  return content.map((inline) => {
    if (inline.kind !== 'text') {
      at++;
      return inline;
    }
    let text = '';
    for (const c of inline.text) {
      const before = at === 0 ? '\n' : flat[at - 1];
      const after = at + 1 >= flat.length ? '\n' : flat[at + 1];
      text += c === ' ' && (before === ' ' || before === ' ' || before === '\n' || after === '\n') ? ' ' : c;
      at += c.length;
    }
    return text === inline.text ? inline : { ...inline, text };
  });
}

function writeInline(content: readonly Inline[]): string {
  let out = '';
  let open: OpenMark[] = [];
  for (const inline of keptSpaces(content)) {
    const chain = chainOf(inline.marks);
    let common = 0;
    while (common < open.length && common < chain.length && sameOpen(open[common], chain[common])) common++;
    for (let i = open.length - 1; i >= common; i--) out += `</${open[i].tag}>`;
    for (let i = common; i < chain.length; i++) out += openTag(chain[i]);
    open = chain;
    out += inline.kind === 'text' ? escapeText(inline.text) : inline.kind === 'break' ? '<br>' : imageTag(inline);
  }
  for (let i = open.length - 1; i >= 0; i--) out += `</${open[i].tag}>`;
  return out;
}

/**
 * The elements a run's marks open, outermost first: the link, one `<span>` for the styles, then `MARK_NAMES` order.
 * The span is inside the link, so a color given to a link's text wins over the link's own, as it shows in the editor.
 */
function chainOf(marks: Marks): OpenMark[] {
  const chain: OpenMark[] = [];
  if (marks.link) chain.push({ tag: 'a', link: marks.link });
  const style = styleText(marks);
  if (style) chain.push({ tag: 'span', style });
  for (const name of MARK_NAMES) if (marks[name]) chain.push({ tag: MARK_TAGS[name] });
  return chain;
}

function sameOpen(a: OpenMark, b: OpenMark): boolean {
  if (a.tag !== b.tag || a.style !== b.style) return false;
  if (!a.link && !b.link) return true;
  if (!a.link || !b.link) return false;
  return a.link.href === b.link.href && a.link.title === b.link.title && a.link.newTab === b.link.newTab;
}

function openTag(mark: OpenMark): string {
  if (mark.style) return `<span style="${escapeAttr(mark.style)}">`;
  if (!mark.link) return `<${mark.tag}>`;
  let out = `<a href="${escapeAttr(mark.link.href)}"`;
  if (mark.link.title !== undefined) out += ` title="${escapeAttr(mark.link.title)}"`;
  if (mark.link.newTab) out += ' target="_blank" rel="noopener noreferrer"';
  return `${out}>`;
}

function imageTag(image: InlineImage): string {
  let out = `<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt)}"`;
  if (image.width !== undefined) out += ` width="${image.width}"`;
  if (image.height !== undefined) out += ` height="${image.height}"`;
  return `${out}>`;
}

function escapeText(value: string): string {
  return value.replace(/[&<> ]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&nbsp;'));
}

function escapeAttr(value: string): string {
  return value.replace(/[&"<>]/g, (c) => (c === '&' ? '&amp;' : c === '"' ? '&quot;' : c === '<' ? '&lt;' : '&gt;'));
}
