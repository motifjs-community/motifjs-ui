import type { ColorRgba } from '../../parts/color/color-rgba';
import { formatColor, parseColor } from '../../parts/color/colors';
import type { Marks } from './model/doc';

/**
 * The colors a text's own colors are shown with on a dark theme. A color in the text is the writer's, chosen for the
 * page it was written on; on a dark background a dark one would not read. The page shows such a color lighter, its
 * hue and saturation kept; a highlight keeps its color, the text on it made readable. Only the page shows them so:
 * the document, and the HTML written from it, keep them as written. Pure.
 */

/** What the editor's text stands on and is written with in the theme. */
export interface Palette {
  readonly background: ColorRgba;
  readonly ink: ColorRgba;
}

/** The contrast text needs to read: WCAG's for body text. */
const READABLE = 4.5;

const WHITE: ColorRgba = { r: 255, g: 255, b: 255, a: 1 };
const BLACK: ColorRgba = { r: 0, g: 0, b: 0, a: 1 };

/** A color's relative luminance, as WCAG counts it. */
export function luminance(color: ColorRgba): number {
  const channel = (value: number): number => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

/** The contrast of two colors, as WCAG counts it: 1 to 21. */
export function contrast(a: ColorRgba, b: ColorRgba): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Whether a background is dark: white text reads better on it than black. */
export function isDark(color: ColorRgba): boolean {
  return contrast(WHITE, color) > contrast(BLACK, color);
}

/** What shows of `color` laid over `behind`. */
export function over(color: ColorRgba, behind: ColorRgba): ColorRgba {
  if (color.a >= 1) return color;
  const mix = (top: number, under: number) => top * color.a + under * (1 - color.a);
  return { r: mix(color.r, behind.r), g: mix(color.g, behind.g), b: mix(color.b, behind.b), a: 1 };
}

function toHsl({ r, g, b }: ColorRgba): { h: number; s: number; l: number } {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s, l };
}

function fromHsl(h: number, s: number, l: number): ColorRgba {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255), a: 1 };
}

/**
 * `color` as it reads on `behind`: itself when it does, else the lightness of its hue and saturation nearest its own
 * that does (lighter on a dark background, darker on a light one), and white or black where none does.
 */
export function readableOn(color: ColorRgba, behind: ColorRgba): ColorRgba {
  const shown = over(color, behind);
  if (contrast(shown, behind) >= READABLE) return shown;
  const { h, s, l } = toHsl(shown);
  const lighter = isDark(behind);
  const reads = (lightness: number) => contrast(fromHsl(h, s, lightness), behind) >= READABLE;
  if (!reads(lighter ? 1 : 0)) return lighter ? WHITE : BLACK;
  // The nearest lightness that reads, by halving the stretch between its own (does not read) and the far end (reads).
  let near = l;
  let far = lighter ? 1 : 0;
  for (let i = 0; i < 24; i++) {
    const middle = (near + far) / 2;
    if (reads(middle)) far = middle;
    else near = middle;
  }
  return fromHsl(h, s, far);
}

/**
 * The colors a run of text shows with, standing on `behind` (its cell's fill, or the editor's background): its color
 * made readable on its highlight or on `behind`; on a highlight with no color of its own, the theme's text color made
 * readable too. `color` is `null` where the run keeps the theme's; the highlight shows as written.
 */
export function shownColors(marks: Marks, behind: ColorRgba, palette: Palette): { color: string | null } {
  const highlight = marks.background ? parseColor(marks.background) : null;
  const under = highlight ? over(highlight, behind) : behind;
  const own = marks.color ? parseColor(marks.color) : null;
  if (own) return { color: formatColor(readableOn(own, under)) };
  if (!highlight || contrast(palette.ink, under) >= READABLE) return { color: null };
  return { color: formatColor(readableOn(palette.ink, under)) };
}

/** The text color of a table or a cell filled with `fill`: the theme's made readable on it, `null` where the theme's reads. */
export function inkOn(fill: ColorRgba, palette: Palette): string | null {
  const shown = over(fill, palette.background);
  return contrast(palette.ink, shown) >= READABLE ? null : formatColor(readableOn(palette.ink, shown));
}

/** A fill of the document laid over the editor's background, to read a color against. */
export function fillBehind(fill: string | undefined, palette: Palette): ColorRgba {
  const color = fill ? parseColor(fill) : null;
  return color ? over(color, palette.background) : palette.background;
}

/** Whether two palettes show the same. */
export function samePalette(a: Palette | null, b: Palette | null): boolean {
  if (!a || !b) return a === b;
  return formatColor(a.background) === formatColor(b.background) && formatColor(a.ink) === formatColor(b.ink);
}
