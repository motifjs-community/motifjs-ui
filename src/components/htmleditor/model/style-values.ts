/**
 * The values of the styles the document keeps: a color, a font family, a font size, and of tables and cells a length,
 * a border, a padding. Each one is read from HTML anyone may have written and goes back out in a `style` attribute, so
 * this file is part of the sanitizer: a value is rebuilt from what was understood of it, never passed through, and
 * what is not understood is dropped. Pure.
 */

/** The CSS color names, each as `rrggbb`. */
const NAMED: Readonly<Record<string, string>> = {
  aliceblue: 'f0f8ff', antiquewhite: 'faebd7', aqua: '00ffff', aquamarine: '7fffd4', azure: 'f0ffff', beige: 'f5f5dc', bisque: 'ffe4c4',
  black: '000000', blanchedalmond: 'ffebcd', blue: '0000ff', blueviolet: '8a2be2', brown: 'a52a2a', burlywood: 'deb887', cadetblue: '5f9ea0',
  chartreuse: '7fff00', chocolate: 'd2691e', coral: 'ff7f50', cornflowerblue: '6495ed', cornsilk: 'fff8dc', crimson: 'dc143c', cyan: '00ffff',
  darkblue: '00008b', darkcyan: '008b8b', darkgoldenrod: 'b8860b', darkgray: 'a9a9a9', darkgreen: '006400', darkgrey: 'a9a9a9',
  darkkhaki: 'bdb76b', darkmagenta: '8b008b', darkolivegreen: '556b2f', darkorange: 'ff8c00', darkorchid: '9932cc', darkred: '8b0000',
  darksalmon: 'e9967a', darkseagreen: '8fbc8f', darkslateblue: '483d8b', darkslategray: '2f4f4f', darkslategrey: '2f4f4f',
  darkturquoise: '00ced1', darkviolet: '9400d3', deeppink: 'ff1493', deepskyblue: '00bfff', dimgray: '696969', dimgrey: '696969',
  dodgerblue: '1e90ff', firebrick: 'b22222', floralwhite: 'fffaf0', forestgreen: '228b22', fuchsia: 'ff00ff', gainsboro: 'dcdcdc',
  ghostwhite: 'f8f8ff', gold: 'ffd700', goldenrod: 'daa520', gray: '808080', green: '008000', greenyellow: 'adff2f', grey: '808080',
  honeydew: 'f0fff0', hotpink: 'ff69b4', indianred: 'cd5c5c', indigo: '4b0082', ivory: 'fffff0', khaki: 'f0e68c', lavender: 'e6e6fa',
  lavenderblush: 'fff0f5', lawngreen: '7cfc00', lemonchiffon: 'fffacd', lightblue: 'add8e6', lightcoral: 'f08080', lightcyan: 'e0ffff',
  lightgoldenrodyellow: 'fafad2', lightgray: 'd3d3d3', lightgreen: '90ee90', lightgrey: 'd3d3d3', lightpink: 'ffb6c1', lightsalmon: 'ffa07a',
  lightseagreen: '20b2aa', lightskyblue: '87cefa', lightslategray: '778899', lightslategrey: '778899', lightsteelblue: 'b0c4de',
  lightyellow: 'ffffe0', lime: '00ff00', limegreen: '32cd32', linen: 'faf0e6', magenta: 'ff00ff', maroon: '800000',
  mediumaquamarine: '66cdaa', mediumblue: '0000cd', mediumorchid: 'ba55d3', mediumpurple: '9370db', mediumseagreen: '3cb371',
  mediumslateblue: '7b68ee', mediumspringgreen: '00fa9a', mediumturquoise: '48d1cc', mediumvioletred: 'c71585', midnightblue: '191970',
  mintcream: 'f5fffa', mistyrose: 'ffe4e1', moccasin: 'ffe4b5', navajowhite: 'ffdead', navy: '000080', oldlace: 'fdf5e6', olive: '808000',
  olivedrab: '6b8e23', orange: 'ffa500', orangered: 'ff4500', orchid: 'da70d6', palegoldenrod: 'eee8aa', palegreen: '98fb98',
  paleturquoise: 'afeeee', palevioletred: 'db7093', papayawhip: 'ffefd5', peachpuff: 'ffdab9', peru: 'cd853f', pink: 'ffc0cb', plum: 'dda0dd',
  powderblue: 'b0e0e6', purple: '800080', rebeccapurple: '663399', red: 'ff0000', rosybrown: 'bc8f8f', royalblue: '4169e1',
  saddlebrown: '8b4513', salmon: 'fa8072', sandybrown: 'f4a460', seagreen: '2e8b57', seashell: 'fff5ee', sienna: 'a0522d', silver: 'c0c0c0',
  skyblue: '87ceeb', slateblue: '6a5acd', slategray: '708090', slategrey: '708090', snow: 'fffafa', springgreen: '00ff7f', steelblue: '4682b4',
  tan: 'd2b48c', teal: '008080', thistle: 'd8bfd8', tomato: 'ff6347', turquoise: '40e0d0', violet: 'ee82ee', wheat: 'f5deb3', white: 'ffffff',
  whitesmoke: 'f5f5f5', yellow: 'ffff00', yellowgreen: '9acd32',
};

/** Font families CSS names itself: written as they are, never quoted. */
const GENERIC_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong',
]);

/** The font sizes CSS names. */
const SIZE_NAMES = new Set(['xx-small', 'x-small', 'small', 'medium', 'large', 'x-large', 'xx-large', 'xxx-large', 'smaller', 'larger']);

/** `<font size>` 1 to 7 as the points they have always stood for. */
const FONT_TAG_SIZES = ['7.5pt', '10pt', '12pt', '13.5pt', '18pt', '24pt', '36pt'];

/** The most a size of each unit may be: beyond it the value is someone's mistake or mischief. */
const MOST: Readonly<Record<string, number>> = { px: 1000, pt: 750, em: 60, rem: 60, '%': 6000 };

/** The most family names kept of one list, and the longest a name may be. */
const MOST_FAMILIES = 8;
const LONGEST_FAMILY = 64;

const pair = (value: number): string => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, '0');

/** A number CSS wrote, with or without a percent sign; `NaN` for anything else. */
function numberOf(text: string): number {
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}

/** A channel of `rgb()`: a number up to 255, or a percentage of it. */
function channel(text: string): number {
  return text.endsWith('%') ? (numberOf(text.slice(0, -1)) / 100) * 255 : numberOf(text);
}

/** An alpha: a number up to 1, or a percentage. */
function alphaOf(text: string | undefined): number {
  if (text === undefined) return 1;
  const value = text.endsWith('%') ? numberOf(text.slice(0, -1)) / 100 : numberOf(text);
  return Math.max(0, Math.min(1, value));
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = (((h % 360) + 360) % 360) / 360;
  const sat = Math.max(0, Math.min(1, s));
  const light = Math.max(0, Math.min(1, l));
  if (sat === 0) return [light * 255, light * 255, light * 255];
  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const part = (t: number): number => {
    const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [part(hue + 1 / 3) * 255, part(hue) * 255, part(hue - 1 / 3) * 255];
}

function hexOf(r: number, g: number, b: number, a: number): string | null {
  if (![r, g, b, a].every(Number.isFinite)) return null;
  return `#${pair(r)}${pair(g)}${pair(b)}${a < 1 ? pair(a * 255) : ''}`;
}

/**
 * A color as the document keeps one: `#rrggbb`, or `#rrggbbaa` when it lets what is under it through. Read from a
 * hex form, `rgb()`, `rgba()`, `hsl()`, `hsla()` (commas or spaces) or a CSS color name. `null` for anything else,
 * and for a color that shows nothing (`transparent`, an alpha of 0).
 */
export function readColor(text: string): string | null {
  const value = text.trim().toLowerCase();
  if (!value || value.length > 64) return null;
  if (value[0] === '#') {
    const digits = value.slice(1);
    if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(digits)) return null;
    const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join('') : digits;
    if (full.length === 8 && full.slice(6) === '00') return null;
    return `#${full.length === 8 && full.slice(6) === 'ff' ? full.slice(0, 6) : full}`;
  }
  const named = NAMED[value];
  if (named) return `#${named}`;
  const call = /^(rgba?|hsla?)\(([^()]*)\)$/.exec(value);
  if (!call) return null;
  const [channels, slashed] = call[2].split('/').map((part) => part.trim());
  if (call[2].split('/').length > 2) return null;
  const parts = channels.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 && !(parts.length === 4 && slashed === undefined)) return null;
  const alpha = alphaOf(slashed ?? parts[3]);
  if (!Number.isFinite(alpha) || alpha === 0) return null;
  if (call[1].startsWith('rgb')) return hexOf(channel(parts[0]), channel(parts[1]), channel(parts[2]), alpha);
  const hue = numberOf(parts[0].replace(/deg$/, ''));
  if (!parts[1].endsWith('%') || !parts[2].endsWith('%')) return null;
  const [r, g, b] = hslToRgb(hue, numberOf(parts[1].slice(0, -1)) / 100, numberOf(parts[2].slice(0, -1)) / 100);
  return hexOf(r, g, b, alpha);
}

/** A color of an old attribute (`<font color>`): any color `readColor` knows, or six hex digits with no `#` before them. */
export function readAttributeColor(text: string): string | null {
  const value = text.trim().toLowerCase();
  return /^[0-9a-f]{6}$/.test(value) ? `#${value}` : readColor(value);
}

/** A color of the document as CSS every reader of HTML takes: `#rrggbb`, or `rgba()` for one with an alpha (mail readers know no eight-digit hex). */
export function writeColor(color: string): string {
  if (color.length !== 9) return color;
  const at = (index: number): number => parseInt(color.slice(index, index + 2), 16);
  return `rgba(${at(1)}, ${at(3)}, ${at(5)}, ${Math.round((at(7) / 255) * 100) / 100})`;
}

/**
 * A font family list as the document keeps one: its names separated by `, `, a name of more than one word in single
 * quotes, the names CSS has itself (`sans-serif`) bare. A name may hold letters, digits, spaces, `-`, `_` and `.`;
 * one that holds anything else is left out, and `null` is what an empty list comes to.
 */
export function readFont(text: string): string | null {
  if (text.length > 512) return null;
  const names: string[] = [];
  for (const part of text.split(',')) {
    const name = part.trim().replace(/^(['"])(.*)\1$/, '$2').trim().replace(/\s+/g, ' ');
    if (!name || name.length > LONGEST_FAMILY || !/^[\p{L}\p{N} _.-]+$/u.test(name)) continue;
    const lower = name.toLowerCase();
    if (lower === 'inherit' || lower === 'initial' || lower === 'unset' || lower === 'revert') continue;
    const written = GENERIC_FAMILIES.has(lower) ? lower : /^[A-Za-z][A-Za-z0-9-]*$/.test(name) ? name : `'${name}'`;
    if (!names.includes(written)) names.push(written);
    if (names.length === MOST_FAMILIES) break;
  }
  return names.length ? names.join(', ') : null;
}

/** The first name of a font family list, without its quotes: what a list of fonts shows for it. */
export function fontName(font: string): string {
  return font.split(',')[0].trim().replace(/^'(.*)'$/, '$1');
}

/**
 * A font size as the document keeps one: a number with `px`, `pt`, `em`, `rem` or `%`, or one of the sizes CSS names.
 * `null` for anything else, for nothing (a size of 0 hides text) and for a size beyond any use.
 */
export function readSize(text: string): string | null {
  const value = text.trim().toLowerCase();
  if (SIZE_NAMES.has(value)) return value;
  const found = /^(\d+\.?\d*|\.\d+)(px|pt|em|rem|%)$/.exec(value);
  if (!found) return null;
  const amount = Number(found[1]);
  if (!(amount > 0) || amount > MOST[found[2]]) return null;
  return `${Math.round(amount * 100) / 100}${found[2]}`;
}

/** The size a `<font size>` stands for: 1 to 7, or a step from 3 (`+1`, `-2`). `null` for anything else. */
export function readFontTagSize(text: string): string | null {
  const value = text.trim();
  if (!/^[+-]?\d$/.test(value)) return null;
  const step = value[0] === '+' || value[0] === '-' ? 3 + Number(value) : Number(value);
  return FONT_TAG_SIZES[Math.max(1, Math.min(7, step)) - 1];
}

/** The pieces of a CSS value at its top level: split at spaces, never inside brackets or quotes. */
function pieces(value: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = '';
  let current = '';
  for (const c of value) {
    if (quote) {
      current += c;
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") {
      quote = c;
      current += c;
    } else if (c === '(') {
      depth++;
      current += c;
    } else if (c === ')') {
      depth = Math.max(0, depth - 1);
      current += c;
    } else if (/\s/.test(c) && depth === 0) {
      if (current) out.push(current);
      current = '';
    } else current += c;
  }
  if (current) out.push(current);
  return out;
}

/** The most a length of each unit may be: beyond it the value is someone's mistake or mischief. */
const MOST_LENGTH: Readonly<Record<string, number>> = { px: 10000, pt: 7500, pc: 625, cm: 265, mm: 2650, in: 105, em: 100, rem: 100, '%': 1000 };

/**
 * A length of a table or a cell as the document keeps one: a number with `px`, `pt`, `pc`, `cm`, `mm`, `in`, `em`,
 * `rem`, or `%` where `percent` allows it; `0` for nothing. A bare number is pixels where `bare` says so (an old
 * attribute: `width="600"`), and CSS takes one only as `0`. `null` for anything else and for a huge length.
 */
export function readLength(text: string, options: { percent?: boolean; bare?: boolean } = {}): string | null {
  const found = /^(\d+\.?\d*|\.\d+)(px|pt|pc|cm|mm|in|em|rem|%)?$/.exec(text.trim().toLowerCase());
  if (!found) return null;
  const amount = Number(found[1]);
  if (amount === 0) return '0';
  const unit = found[2] ?? (options.bare ? 'px' : null);
  if (!unit || (unit === '%' && !options.percent) || amount > MOST_LENGTH[unit]) return null;
  return `${Math.round(amount * 100) / 100}${unit}`;
}

/** A padding as the document keeps one: four lengths, top, right, bottom and left, read from one to four of them. */
export function readPadding(text: string): string | null {
  if (text.length > 256) return null;
  const read = pieces(text).map((piece) => readLength(piece, { percent: true }));
  if (!read.length || read.length > 4 || read.some((piece) => piece === null)) return null;
  const [top, right = top, bottom = top, left = right] = read as string[];
  return `${top} ${right} ${bottom} ${left}`;
}

/** A padding of the document as CSS writes it: as few lengths as say the same. */
export function writePadding(padding: string): string {
  const [top, right, bottom, left] = padding.split(' ');
  if (left !== right) return padding;
  if (bottom !== top) return `${top} ${right} ${bottom}`;
  return right === top ? top : `${top} ${right}`;
}

const BORDER_STYLES = new Set(['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset']);
const BORDER_WIDTHS = new Set(['thin', 'medium', 'thick']);

/**
 * A border as the document keeps one: `width style color`, each of them as it was given (a width and a color can be
 * left out), or `none` for a border that draws nothing (no style, `none`, a width of 0). A color the document cannot
 * keep (`windowtext`, a variable) is left out, so the border takes the text's color, as a border with no color does.
 */
export function readBorder(text: string): string | null {
  const value = text.trim().toLowerCase();
  if (!value || value.length > 256) return null;
  let width = '';
  let style = '';
  let color = '';
  for (const piece of pieces(value)) {
    if (piece === 'none' || piece === 'hidden') style = 'none';
    else if (BORDER_STYLES.has(piece)) style = piece;
    else if (BORDER_WIDTHS.has(piece)) width = piece;
    else {
      const length = readLength(piece);
      if (length) width = length;
      else color = readColor(piece) ?? color;
    }
  }
  if (!style || style === 'none' || width === '0') return 'none';
  return [width, style, color].filter(Boolean).join(' ');
}

/** A border of the document as CSS every reader of HTML takes: its color as `writeColor` writes it. */
export function writeBorder(border: string): string {
  return border
    .split(' ')
    .map((piece) => (piece.startsWith('#') ? writeColor(piece) : piece))
    .join(' ');
}

/** A cell's `vertical-align` or `valign` the document keeps: `top`, `middle` or `bottom`; `null` for anything else. */
export function readVerticalAlign(text: string): 'top' | 'middle' | 'bottom' | null {
  const value = text.trim().toLowerCase();
  return value === 'top' || value === 'middle' || value === 'bottom' ? value : null;
}

/** The color of a `background` shorthand: the first of its pieces that is one. An image or a gradient beside it is dropped. */
export function readBackground(text: string): string | null {
  if (text.length > 512) return null;
  for (const piece of pieces(text)) {
    const color = readColor(piece);
    if (color) return color;
  }
  return null;
}

/** What a `font` shorthand says of the text. */
export interface FontShorthand {
  /** `null` when the shorthand has no size: it is then no shorthand the document can read, and says nothing. */
  readonly size: string | null;
  readonly font: string | null;
  /** The weight and the slant it names before its size; a shorthand that names none sets them to none. */
  readonly bold: boolean;
  readonly italic: boolean;
}

const NO_SHORTHAND: FontShorthand = { size: null, font: null, bold: false, italic: false };

/** A `font` shorthand read (`italic bold 12px/1.5 Arial, sans-serif`): its size, its family, its weight and its slant. */
export function readFontShorthand(text: string): FontShorthand {
  if (text.length > 512) return NO_SHORTHAND;
  const all = pieces(text);
  for (let i = 0; i < all.length; i++) {
    const size = readSize(all[i].split('/')[0]);
    if (!size) continue;
    const before = all.slice(0, i).map((piece) => piece.toLowerCase());
    const bold = before.some((piece) => piece === 'bold' || piece === 'bolder' || (/^\d{3,4}$/.test(piece) && Number(piece) >= 600));
    const italic = before.some((piece) => piece === 'italic' || piece === 'oblique');
    // The line height may stand apart from the size (`12px / 1.5`).
    let rest = all.slice(i + 1);
    if (rest[0] === '/') rest = rest.slice(2);
    else if (rest[0]?.startsWith('/')) rest = rest.slice(1);
    return { size, font: rest.length ? readFont(rest.join(' ')) : null, bold, italic };
  }
  return NO_SHORTHAND;
}
