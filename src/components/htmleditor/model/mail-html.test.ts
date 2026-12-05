import { describe, expect, it } from 'vitest';
import { readHtml } from '../../../core/editing';
import { readDoc } from './read-html';
import { readColor } from './style-values';
import { writeHtml } from './write-html';

// Mail as the editor gets it to quote in a reply: each sample follows how a kind of sender writes its HTML. A table and
// a cell are compared by what a browser draws them with (a row's fill and a table's `cellpadding` reach the cells), so a
// property written another way (an attribute read, a style written) still counts as kept.

const NEWSLETTER = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4">
  <tr>
    <td align="center" style="padding: 20px 0;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; border:1px solid #dddddd;">
        <tr>
          <td bgcolor="#1a73e8" align="center" style="padding:24px; color:#ffffff; font-family:Arial, sans-serif; font-size:24px;">Weekly digest</td>
        </tr>
        <tr>
          <td style="padding:20px 30px 10px 30px; font-family:Arial, sans-serif; font-size:16px; color:#333333;">
            <p>Hello Ayşe,</p><p>Here is what happened this week.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 30px 20px 30px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="50%" valign="top" style="padding-right:10px;"><img src="https://example.com/a.png" width="260" alt="Release"><p style="font-family:Arial;font-size:14px;">New release</p></td>
                <td width="50%" valign="top" style="padding-left:10px;"><img src="https://example.com/b.png" width="260" alt="Event"><p style="font-family:Arial;font-size:14px;">Meetup</p></td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td bgcolor="#eeeeee" align="center" style="padding:12px; font-size:12px; color:#777777; border-top:1px solid #dddddd;">You get this mail because you signed up. <a href="https://example.com/unsubscribe">Unsubscribe</a></td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;

const RECEIPT = `<p>Thanks for your order.</p>
<table style="width:100%; border-collapse:collapse; font-family:Helvetica, Arial, sans-serif;">
  <thead><tr style="background-color:#f0f0f0;"><th style="text-align:left; padding:8px; border-bottom:2px solid #333;">Item</th><th style="text-align:right; padding:8px; border-bottom:2px solid #333;">Qty</th><th style="text-align:right; padding:8px; border-bottom:2px solid #333;">Price</th></tr></thead>
  <tbody>
    <tr><td style="padding:8px; border-bottom:1px solid #ddd;">Notebook</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">2</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">€12.00</td></tr>
    <tr><td style="padding:8px; border-bottom:1px solid #ddd;">Pen</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">5</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">€4.50</td></tr>
    <tr><td colspan="2" style="padding:8px; text-align:right; font-weight:bold;">Total</td><td style="padding:8px; text-align:right; font-weight:bold; background-color:#fffbe6;">€16.50</td></tr>
  </tbody>
</table>`;

const WORD_REPLY = `<div class="WordSection1">
<p class="MsoNormal"><span style="font-size:11.0pt;font-family:&quot;Calibri&quot;,sans-serif">Hi team,</span></p>
<table class="MsoTableGrid" border="1" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:none;mso-border-alt:solid windowtext .5pt;mso-yfti-tbllook:1184">
 <tr>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Task</p></td>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;border-left:none;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Owner</p></td>
 </tr>
 <tr>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;border-top:none;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Budget</p></td>
  <td width="208" valign="top" style="width:155.8pt;border-top:none;border-left:none;border-bottom:solid windowtext 1.0pt;border-right:solid windowtext 1.0pt;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Mehmet</p></td>
 </tr>
</table>
<p class="MsoNormal">Regards</p>
</div>`;

const QUOTED_REPLY = `<div dir="ltr">Thanks, see below.</div><br>
<div class="gmail_quote"><div dir="ltr" class="gmail_attr">On Mon, Dec 1, 2026 at 10:00 AM Shop &lt;news@example.com&gt; wrote:<br></div>
<blockquote class="gmail_quote" style="margin:0px 0px 0px 0.8ex;border-left:1px solid rgb(204,204,204);padding-left:1ex">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa"><tr><td align="center">
<table width="560" cellpadding="12" cellspacing="0" style="border:1px solid #e0e0e0"><tr><td style="background-color:#ffffff">Your order has shipped.</td></tr><tr><td align="right" style="font-size:12px;color:#999999">Order #4821</td></tr></table>
</td></tr></table>
</blockquote></div>`;

const HYBRID = `<center style="width:100%; background-color:#222222;">
<div style="max-width:600px; margin:0 auto;">
<table align="center" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin:auto;">
  <tr><td style="padding:20px 0; text-align:center"><img src="https://example.com/logo.png" width="200" height="50" alt="logo"></td></tr>
  <tr><td style="background-color:#ffffff;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
      <tr><td style="padding:20px; font-family:sans-serif; font-size:15px; line-height:20px; color:#555555;"><h1 style="margin:0 0 10px; font-size:25px; line-height:30px; color:#333333; font-weight:normal;">Praesent laoreet</h1><p style="margin:0;">Maecenas sed ante pellentesque.</p></td></tr>
      <tr><td style="padding:0 20px 20px;">
        <table align="center" role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:auto;"><tr><td style="border-radius:4px; background:#222222;"><a href="https://example.com" style="font-family:sans-serif; font-size:15px; text-decoration:none; color:#ffffff;">Primary Button</a></td></tr></table>
      </td></tr>
    </table>
  </td></tr>
</table>
</div>
</center>`;

const SIGNATURE = `<p>Best,</p>
<table cellpadding="0" cellspacing="0" style="font-family:Arial;font-size:13px"><tr>
<td valign="middle" style="padding-right:12px;border-right:2px solid #1a73e8"><img src="https://example.com/me.jpg" width="64" height="64" alt="Photo"></td>
<td valign="middle" style="padding-left:12px"><strong>Can Yılmaz</strong><br>Product lead<br><a href="tel:+905551112233">+90 555 111 22 33</a></td>
</tr></table>`;

const SAMPLES: Record<string, string> = { newsletter: NEWSLETTER, receipt: RECEIPT, 'word reply': WORD_REPLY, 'quoted reply': QUOTED_REPLY, hybrid: HYBRID, signature: SIGNATURE };

type Props = Record<string, string>;

/** A box a browser draws: a table or a cell, with what it is drawn with. */
interface Box {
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
function boxes(html: string): Box[] {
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
function textOf(html: string): string {
  return (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/[\s ]+/g, '');
}

const roundTrip = (html: string): string => writeHtml(readDoc(readHtml(html)));

describe('HtmlEditor: mail quoted in a reply', () => {
  it('reports what each sample keeps (MAIL_REPORT=1 prints it)', () => {
    const lines: string[] = [];
    let given = 0;
    let kept = 0;
    for (const [name, html] of Object.entries(SAMPLES)) {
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
    if (process.env.MAIL_REPORT) console.log(lines.join('\n'));
    expect(given).toBeGreaterThan(0);
  });

  for (const [name, html] of Object.entries(SAMPLES)) {
    it(`keeps every table and cell of the ${name} as a browser draws it, and all of its text`, () => {
      const written = roundTrip(html);
      expect(boxes(written)).toEqual(boxes(html));
      expect(textOf(written)).toBe(textOf(html));
      // Written again, it stays as it is.
      expect(roundTrip(written)).toBe(written);
    });
  }
});
