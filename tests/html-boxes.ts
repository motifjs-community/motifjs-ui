import { readColor } from '../src/components/htmleditor/model/style-values';

// The tables and cells of some HTML as a browser draws them, for tests that read HTML into the HtmlEditor and write it
// back: a row's fill and a table's `cellpadding` reach the cells, so a property written another way (an attribute
// read, a style written) still counts as kept.

type Props = Record<string, string>;

/** A box a browser draws: a table or a cell, with what it is drawn with. */
export interface Box {
  readonly kind: 'table' | 'cell';
  readonly props: Props;
}

/** The last value of `name` in an element's `style`. */
function styleOf(el: Element, name: string): string | null {
  let found: string | null = null;
  for (const part of (el.getAttribute('style') ?? '').split(';')) {
    const colon = part.indexOf(':');
    if (colon >= 0 && part.slice(0, colon).trim().toLowerCase() === name) found = part.slice(colon + 1).replace(/!important/gi, '').trim().toLowerCase();
  }
  return found;
}

function length(value: string | null): string | null {
  if (value === null || value === '') return null;
  const found = /^(\d+\.?\d*|\.\d+)([a-z%]*)$/.exec(value.trim().toLowerCase());
  if (!found) return null;
  const amount = Number(found[1]);
  return amount === 0 ? '0' : `${amount}${found[2] || 'px'}`;
}

function sides(value: string | null): string | null {
  if (value === null) return null;
  const parts = value.split(/\s+/).map(length);
  if (!parts.length || parts.some((part) => part === null)) return null;
  const [t, r = t, b = t, l = r] = parts;
  return [t, r, b, l].join(' ');
}

/** A border as `width style color`, each piece read whatever order it came in. */
function border(value: string | null): string | null {
  if (value === null) return null;
  if (value === 'none' || value === '0' || value === 'hidden') return 'none';
  let width = '';
  let style = '';
  let color = '';
  for (const piece of value.split(/\s+(?![^(]*\))/)) {
    if (/^(solid|dashed|dotted|double|groove|ridge|inset|outset|none|hidden)$/.test(piece)) style = piece;
    else if (length(piece) || /^(thin|medium|thick)$/.test(piece)) width = length(piece) ?? piece;
    else color = readColor(piece) ?? '';
  }
  if (style === 'none' || style === 'hidden') return 'none';
  return `${width} ${style} ${color}`.trim();
}

function align(value: string | null | undefined): string | null {
  const v = value?.trim().toLowerCase();
  return v === 'left' || v === 'center' || v === 'right' || v === 'justify' ? v : null;
}

function valign(value: string | null | undefined): string | null {
  const v = value?.trim().toLowerCase();
  return v === 'top' || v === 'middle' || v === 'bottom' ? v : null;
}

function fill(el: Element): string | null {
  const behind = styleOf(el, 'background-color');
  const all = styleOf(el, 'background');
  const attr = el.getAttribute('bgcolor');
  const piece = all?.split(/\s+(?![^(]*\))/).map((p) => readColor(p)).find(Boolean) ?? null;
  return (behind && readColor(behind)) || piece || (attr && readColor(attr)) || null;
}

function size(el: Element, name: 'width' | 'height'): string | null {
  return length(styleOf(el, name)) ?? length(el.getAttribute(name));
}

function put(props: Props, name: string, value: string | null | undefined): void {
  if (value) props[name] = value;
}

/** Where a table stands across what holds it: centered or at the right (its `align`, or `auto` margins); left is where it stands anyway. */
function place(table: Element): string | null {
  const attr = table.getAttribute('align')?.trim().toLowerCase();
  if (attr === 'center' || attr === 'right') return attr;
  const margin = (styleOf(table, 'margin') ?? '').split(/\s+/).filter(Boolean);
  const right = styleOf(table, 'margin-right') ?? margin[1] ?? margin[0];
  const left = styleOf(table, 'margin-left') ?? margin[3] ?? margin[1] ?? margin[0];
  return left === 'auto' && right === 'auto' ? 'center' : left === 'auto' ? 'right' : null;
}

/** Where what holds a table places it with an old `align` (a cell, its row, a `div`) or as a `center`, up to its cell. */
function placeFromHolder(table: Element): string | null {
  for (let at = table.parentElement; at && at.tagName !== 'BODY'; at = at.parentElement) {
    if (at.tagName === 'CENTER') return 'center';
    const attr = at.getAttribute('align')?.trim().toLowerCase();
    if (attr === 'center' || attr === 'right') return attr;
    if (at.tagName === 'TD' || at.tagName === 'TH') {
      const row = at.parentElement?.getAttribute('align')?.trim().toLowerCase();
      return row === 'center' || row === 'right' ? row : null;
    }
  }
  return null;
}

/**
 * Where a cell's content stands across: the cell's own alignment or its row's, else the one every block in it has (a
 * text's alignment, a table's place). Either way the same content stands in the same place.
 */
function contentAlign(cell: Element, row: Element | null): string | null {
  const own = align(styleOf(cell, 'text-align')) ?? align(cell.getAttribute('align')) ?? (row ? align(row.getAttribute('align')) : null);
  if (own) return own;
  const blocks = [...cell.children].filter((child) => /^(P|DIV|H[1-6]|UL|OL|PRE|BLOCKQUOTE|TABLE)$/.test(child.tagName));
  if (!blocks.length) return null;
  const values = blocks.map((child) => (child.tagName === 'TABLE' ? place(child) : (align(styleOf(child, 'text-align')) ?? align(child.getAttribute('align')))));
  return values.every((value) => value && value === values[0]) ? values[0] : null;
}

/** The tables and cells of some HTML, in document order, with what a browser draws each with. */
export function boxes(html: string): Box[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const out: Box[] = [];
  for (const el of doc.body.querySelectorAll('table, td, th')) {
    const props: Props = {};
    if (el.tagName === 'TABLE') {
      put(props, 'width', size(el, 'width'));
      put(props, 'height', size(el, 'height'));
      put(props, 'background', fill(el));
      const attrBorder = Number(el.getAttribute('border') ?? 0);
      for (const side of ['top', 'right', 'bottom', 'left']) {
        put(props, `border-${side}`, border(styleOf(el, `border-${side}`)) ?? border(styleOf(el, 'border')) ?? (attrBorder > 0 ? `${attrBorder}px solid` : null));
      }
      put(props, 'spacing', length(styleOf(el, 'border-spacing')) ?? length(el.getAttribute('cellspacing')));
      put(props, 'collapse', styleOf(el, 'border-collapse') === 'collapse' ? 'collapse' : null);
      put(props, 'align', place(el) ?? placeFromHolder(el));
      out.push({ kind: 'table', props });
      continue;
    }
    const row = el.parentElement;
    const table = el.closest('table')!;
    put(props, 'width', size(el, 'width'));
    put(props, 'height', size(el, 'height') ?? (row ? size(row, 'height') : null));
    put(props, 'background', fill(el) ?? (row ? fill(row) : null));
    const tableBorder = Number(table.getAttribute('border') ?? 0);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      put(props, `border-${side}`, border(styleOf(el, `border-${side}`)) ?? border(styleOf(el, 'border')) ?? (tableBorder > 0 ? '1px solid' : null));
    }
    const pad = sides(styleOf(el, 'padding'));
    const cellpadding = length(table.getAttribute('cellpadding'));
    const base = (pad ?? (cellpadding ? [cellpadding, cellpadding, cellpadding, cellpadding].join(' ') : null))?.split(' ') ?? null;
    const own = ['top', 'right', 'bottom', 'left'].map((side) => length(styleOf(el, `padding-${side}`)));
    if (base || own.some(Boolean)) put(props, 'padding', [0, 1, 2, 3].map((i) => own[i] ?? base?.[i] ?? '0').join(' '));
    put(props, 'align', contentAlign(el, row));
    put(props, 'valign', valign(styleOf(el, 'vertical-align')) ?? valign(el.getAttribute('valign')) ?? (row ? valign(row.getAttribute('valign')) : null));
    out.push({ kind: 'cell', props });
  }
  return out;
}

/** The text of some HTML without its whitespace: the spaces between cells and rows are the markup's, not the text's. */
export function textOf(html: string): string {
  return (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/\s+/g, '');
}

/** What each sample keeps through `roundTrip`: a line per sample, and the properties given and kept over them all. */
export function keptReport(samples: Record<string, string>, roundTrip: (html: string) => string): { lines: string[]; given: number; kept: number } {
  const lines: string[] = [];
  let given = 0;
  let kept = 0;
  for (const [name, html] of Object.entries(samples)) {
    const before = boxes(html);
    const after = boxes(roundTrip(html));
    const pairs = before.reduce((n, box) => n + Object.keys(box.props).length, 0);
    let same = 0;
    if (before.length === after.length) {
      before.forEach((box, i) => {
        for (const [prop, value] of Object.entries(box.props)) if (after[i].props[prop] === value && after[i].kind === box.kind) same++;
      });
    }
    given += pairs;
    kept += same;
    const tables = (b: Box[]) => b.filter((box) => box.kind === 'table').length;
    lines.push(`${name}: tables ${tables(before)} -> ${tables(after)}, cells ${before.length - tables(before)} -> ${after.length - tables(after)}, properties kept ${same}/${pairs}, text ${textOf(html) === textOf(roundTrip(html)) ? 'same' : 'differs'}`);
  }
  lines.push(`all: properties kept ${kept}/${given}`);
  return { lines, given, kept };
}
