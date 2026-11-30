/** Work on a text block's content: cutting it at offsets, putting pieces in, reading the marks at a place. */
import { inlineLength, normalizeContent, NO_MARKS, sameMarks, type Inline, type Marks, type TextBlock } from './doc';

/** The content between two offsets. */
export function sliceContent(content: readonly Inline[], from: number, to: number): Inline[] {
  const out: Inline[] = [];
  if (to <= from) return out;
  let at = 0;
  for (const inline of content) {
    const length = inlineLength(inline);
    const start = at;
    const end = at + length;
    at = end;
    if (end <= from) continue;
    if (start >= to) break;
    if (inline.kind !== 'text') {
      out.push(inline);
      continue;
    }
    const cut = inline.text.slice(Math.max(0, from - start), Math.min(length, to - start));
    if (cut) out.push(cut === inline.text ? inline : { kind: 'text', text: cut, marks: inline.marks });
  }
  return out;
}

/** The content with `pieces` put in at `offset`. */
export function insertContent(content: readonly Inline[], offset: number, pieces: readonly Inline[]): readonly Inline[] {
  if (!pieces.length) return content;
  const total = contentLength(content);
  return normalizeContent([...sliceContent(content, 0, offset), ...pieces, ...sliceContent(content, offset, total)]);
}

/** The content with the part between two offsets taken out. */
export function removeContent(content: readonly Inline[], from: number, to: number): readonly Inline[] {
  if (to <= from) return content;
  return normalizeContent([...sliceContent(content, 0, from), ...sliceContent(content, to, contentLength(content))]);
}

/** The length of some content. */
export function contentLength(content: readonly Inline[]): number {
  let length = 0;
  for (const inline of content) length += inlineLength(inline);
  return length;
}

/** The piece that holds the character at `offset`, or `null` past the end. */
export function inlineAt(content: readonly Inline[], offset: number): Inline | null {
  let at = 0;
  for (const inline of content) {
    const end = at + inlineLength(inline);
    if (offset < end) return inline;
    at = end;
  }
  return null;
}

/**
 * The marks text typed at `offset` takes: those of the character before it (of the first one at the start), without a
 * link that ends there, so typing after a link does not lengthen it. A code block takes none.
 */
export function marksAt(block: TextBlock, offset: number): Marks {
  if (block.type === 'code' || !block.content.length) return NO_MARKS;
  const before = offset > 0 ? inlineAt(block.content, offset - 1) : null;
  const after = inlineAt(block.content, offset);
  const marks = (before ?? after)?.marks ?? NO_MARKS;
  if (!marks.link) return marks;
  const keepsLink = before && after && after.marks.link && sameMarks({ link: before.marks.link }, { link: after.marks.link });
  if (keepsLink) return marks;
  const { link: _link, ...rest } = marks;
  return rest;
}

/** Content with every piece's marks changed by `change`, between two offsets. */
export function mapMarks(content: readonly Inline[], from: number, to: number, change: (marks: Marks) => Marks): readonly Inline[] {
  if (to <= from) return content;
  const total = contentLength(content);
  const middle = sliceContent(content, from, to).map((inline) => {
    const marks = change(inline.marks);
    return marks === inline.marks ? inline : { ...inline, marks };
  });
  return normalizeContent([...sliceContent(content, 0, from), ...middle, ...sliceContent(content, to, total)]);
}

/** Whether every piece between two offsets passes `test` (false for an empty stretch). */
export function everyPiece(content: readonly Inline[], from: number, to: number, test: (inline: Inline) => boolean): boolean {
  const pieces = sliceContent(content, from, to);
  return pieces.length > 0 && pieces.every(test);
}

/** Content as plain text for a code block: breaks become `\n`, images and marks go. */
export function plainContent(content: readonly Inline[]): readonly Inline[] {
  let value = '';
  for (const inline of content) {
    if (inline.kind === 'text') value += inline.text;
    else if (inline.kind === 'break') value += '\n';
  }
  return value ? [{ kind: 'text', text: value, marks: NO_MARKS }] : [];
}

/** A code block's text as content of another block: its lines joined by breaks. */
export function linesContent(content: readonly Inline[]): readonly Inline[] {
  const out: Inline[] = [];
  for (const inline of content) {
    if (inline.kind !== 'text') {
      out.push(inline);
      continue;
    }
    inline.text.split('\n').forEach((line, i) => {
      if (i > 0) out.push({ kind: 'break', marks: inline.marks });
      if (line) out.push({ kind: 'text', text: line, marks: inline.marks });
    });
  }
  return normalizeContent(out);
}
