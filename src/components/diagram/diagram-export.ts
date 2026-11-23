import type { ComponentBase } from '@motifx/core';
import { boxOf, measure, measureNow, pictureOf, styleOf, type Picture, type Rect, type TextLine } from '../../core/measure';
import { windowOf } from '../../core/page-documents';
import { surfaceBehind } from '../../parts/chart/chart-text';
import type { DiagramExportOptions } from './diagram-export-options';
import type { DiagramRect } from './diagram-rect';
import type { DiagramViewport } from './diagram-viewport';

/** What an image of a diagram is drawn from: the diagram and its view, and the parts of the nodes and of the lines to draw, in the order they lie. */
export interface DiagramImageSource {
  surface: ComponentBase;
  viewport: DiagramViewport;
  nodes: readonly ComponentBase[];
  lines: readonly { marks: readonly ComponentBase[]; labels: readonly ComponentBase[] }[];
}

/** An image of a diagram: an SVG document that stands alone, and its size in the diagram's units. */
interface DiagramImage {
  svg: string;
  width: number;
  height: number;
}

const BOX = [
  'display',
  'visibility',
  'opacity',
  'background-color',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'overflow-x',
  'overflow-y',
  'color',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'letter-spacing',
  'text-decoration-line',
  'text-transform',
  'direction',
  'mask-image',
  '-webkit-mask-image',
] as const;
type BoxStyle = Record<(typeof BOX)[number], string>;
const PAINT = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'visibility', 'display'] as const;
/** What an image keeps of an SVG element's own attributes: where it is and what it draws. Its paint is written instead of its class and style. */
const SHAPE = ['d', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'points', 'transform', 'viewBox', 'preserveAspectRatio', 'text-anchor', 'dominant-baseline'];
/** Parts a press or a hover uses, which an image leaves out. */
const LEFT_OUT = ['mx-diagram__port', 'mx-diagram__resizer', 'mx-diagram__toggle', 'mx-diagram__edge-hit'];
const SIDES = ['top', 'right', 'bottom', 'left'] as const;
/** The largest side and the largest number of pixels every browser draws an image of on a canvas. */
const MOST_SIDE = 16384;
const MOST_PIXELS = 16_777_216;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ESCAPES[c]);
const px = (value: string) => parseFloat(value) || 0;
const seen = (color: string) => !!color && color !== 'transparent' && !/rgba?\(.*[,/]\s*0\)$/.test(color);
const num = (value: number) => String(Math.round(value * 100) / 100);

/**
 * Writes the parts of a diagram as SVG shapes in the diagram's units: an HTML part as the box its background and borders
 * draw, its texts in the lines the page laid them out in, a glyph as its mask in its color, an image as itself; an SVG
 * part as itself, its paint written on it. It reads the page: it runs in a read of the measuring layer.
 */
class ImageWriter {
  defs = '';
  private ids = 0;
  private readonly origin: { x: number; y: number };
  private readonly viewport: DiagramViewport;
  /** Around everything drawn, in the diagram's units. */
  bounds: { left: number; top: number; right: number; bottom: number } | null = null;

  constructor(surface: ComponentBase, viewport: DiagramViewport) {
    const box = boxOf(surface);
    this.origin = { x: box.left + box.clientLeft, y: box.top + box.clientTop };
    this.viewport = viewport;
  }

  /** A place on the screen in the diagram's units. */
  area(rect: Rect): DiagramRect {
    const v = this.viewport;
    return { x: (rect.left - this.origin.x - v.x) / v.zoom, y: (rect.top - this.origin.y - v.y) / v.zoom, width: rect.width / v.zoom, height: rect.height / v.zoom };
  }

  grow(rect: Rect): void {
    if (!rect.width && !rect.height) return;
    const a = this.area(rect);
    const b = this.bounds;
    this.bounds = b
      ? { left: Math.min(b.left, a.x), top: Math.min(b.top, a.y), right: Math.max(b.right, a.x + a.width), bottom: Math.max(b.bottom, a.y + a.height) }
      : { left: a.x, top: a.y, right: a.x + a.width, bottom: a.y + a.height };
  }

  /** A part of either kind, and what is in it. */
  part(c: ComponentBase, picture: Picture): string {
    if (LEFT_OUT.some((name) => c.class.has(name))) return '';
    return picture.svg ? (picture.tag === 'svg' ? this.svgRoot(c, picture) : this.svgPart(c, picture)) : this.html(c, picture);
  }

  /** The parts in `c`, through the fragments in it; texts are in the lines of the element that holds them. */
  children(c: ComponentBase): string {
    let out = '';
    for (const child of c.controls.items) {
      if (child.isDisposed || !child.isVisible) continue;
      const picture = pictureOf(child);
      out += picture ? this.part(child, picture) : this.children(child);
    }
    return out;
  }

  private html(c: ComponentBase, picture: Picture): string {
    const s = styleOf(c, BOX) as BoxStyle;
    if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return '';
    const r = this.area(picture.rect);
    const radii = this.radii(s, r);
    const widths = SIDES.map((side) => (/^(none|hidden)$/.test(s[`border-${side}-style`]) ? 0 : px(s[`border-${side}-width`])));
    const mask = /url\(\s*["']?(.*?)["']?\s*\)/.exec(s['mask-image'] || s['-webkit-mask-image'] || '')?.[1];
    let box = '';
    let content = '';
    if (mask) content += this.masked(r, mask, s['background-color']);
    else if (seen(s['background-color'])) box += `<path d="${roundedPath(r, radii, 0)}" fill="${escape(s['background-color'])}"/>`;
    box += this.borders(r, radii, widths, s);
    if (picture.tag === 'img') {
      const source = c.attr.get('src');
      if (source) content += `<image href="${escape(source)}" x="${num(r.x)}" y="${num(r.y)}" width="${num(r.width)}" height="${num(r.height)}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    for (const line of picture.lines) content += this.text(line, s);
    content += this.children(c);
    // What overflows a part that clips it is cut at the inside of its borders.
    if (content && (s['overflow-x'] !== 'visible' || s['overflow-y'] !== 'visible')) {
      const id = `c${this.ids++}`;
      const inner = { x: r.x + widths[3], y: r.y + widths[0], width: Math.max(0, r.width - widths[1] - widths[3]), height: Math.max(0, r.height - widths[0] - widths[2]) };
      this.defs += `<clipPath id="${id}"><path d="${roundedPath(inner, radii.map((q) => Math.max(0, q - Math.max(...widths))), 0)}"/></clipPath>`;
      content = `<g clip-path="url(#${id})">${content}</g>`;
    }
    const all = box + content;
    const opacity = parseFloat(s.opacity);
    return all && opacity < 1 ? `<g opacity="${num(opacity)}">${all}</g>` : all;
  }

  /** The radius of each corner, from the top left round, no larger than the box allows. */
  private radii(s: BoxStyle, r: DiagramRect): number[] {
    const most = Math.min(r.width, r.height) / 2;
    return (['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'] as const).map((name) => {
      const value = s[name];
      const first = parseFloat(value) || 0;
      return Math.min(most, /%/.test(value.split(' ')[0]) ? (first / 100) * Math.min(r.width, r.height) : first);
    });
  }

  /** The borders: one line round the box when all four are alike, else each side its own. */
  private borders(r: DiagramRect, radii: number[], widths: number[], s: BoxStyle): string {
    const colors = SIDES.map((side) => s[`border-${side}-color`]);
    const styles = SIDES.map((side) => s[`border-${side}-style`]);
    if (widths.every((w) => w === widths[0]) && colors.every((c) => c === colors[0]) && styles.every((t) => t === styles[0])) {
      if (!widths[0] || !seen(colors[0])) return '';
      return `<path d="${roundedPath(r, radii, widths[0] / 2)}" fill="none" stroke="${escape(colors[0])}" stroke-width="${num(widths[0])}"${dashes(styles[0], widths[0])}/>`;
    }
    let out = '';
    SIDES.forEach((side, k) => {
      const w = widths[k];
      if (!w || !seen(colors[k])) return;
      const h = w / 2;
      const d =
        side === 'top'
          ? `M${num(r.x)} ${num(r.y + h)}H${num(r.x + r.width)}`
          : side === 'bottom'
            ? `M${num(r.x)} ${num(r.y + r.height - h)}H${num(r.x + r.width)}`
            : side === 'left'
              ? `M${num(r.x + h)} ${num(r.y)}V${num(r.y + r.height)}`
              : `M${num(r.x + r.width - h)} ${num(r.y)}V${num(r.y + r.height)}`;
      out += `<path d="${d}" fill="none" stroke="${escape(colors[k])}" stroke-width="${num(w)}"${dashes(styles[k], w)}/>`;
    });
    return out;
  }

  /** A glyph: its color shows through its mask, as the page draws it. */
  private masked(r: DiagramRect, address: string, color: string): string {
    if (!seen(color)) return '';
    const id = `m${this.ids++}`;
    const at = `x="${num(r.x)}" y="${num(r.y)}" width="${num(r.width)}" height="${num(r.height)}"`;
    this.defs += `<mask id="${id}" maskUnits="userSpaceOnUse" ${at} style="mask-type:alpha"><image href="${escape(address)}" ${at} preserveAspectRatio="xMidYMid meet"/></mask>`;
    return `<rect ${at} fill="${escape(color)}" mask="url(#${id})"/>`;
  }

  /** A line of text where the page laid it out: in the middle of its place, as wide as the page made it. */
  private text(line: TextLine, s: BoxStyle): string {
    if (!seen(s.color)) return '';
    const r = this.area(line.rect);
    const words = s['text-transform'] === 'uppercase' ? line.text.toUpperCase() : s['text-transform'] === 'lowercase' ? line.text.toLowerCase() : s['text-transform'] === 'capitalize' ? line.text.replace(/(^|\s)(\S)/g, (_, a: string, b: string) => a + b.toUpperCase()) : line.text;
    const style = `font-family:${s['font-family']};font-size:${s['font-size']};font-style:${s['font-style']};font-weight:${s['font-weight']};letter-spacing:${s['letter-spacing'] === 'normal' ? '0' : s['letter-spacing']};text-decoration:${s['text-decoration-line']};direction:${s.direction};fill:${s.color};`;
    return `<text x="${num(r.x + r.width / 2)}" y="${num(r.y + r.height / 2)}" text-anchor="middle" dominant-baseline="central" textLength="${num(r.width)}" lengthAdjust="spacingAndGlyphs" style="${escape(style)}">${escape(words)}</text>`;
  }

  /** An SVG element in a part: placed where it stands, its drawing in its own units. */
  private svgRoot(c: ComponentBase, picture: Picture): string {
    const r = this.area(picture.rect);
    const viewBox = c.attr.get('viewBox');
    return `<svg x="${num(r.x)}" y="${num(r.y)}" width="${num(r.width)}" height="${num(r.height)}"${viewBox ? ` viewBox="${escape(viewBox)}"` : ''} overflow="visible">${this.children(c)}</svg>`;
  }

  /** An SVG element as itself, its paint written on it. */
  svgPart(c: ComponentBase, picture: Picture): string {
    const paint = styleOf(c, PAINT);
    if (paint.display === 'none' || paint.visibility === 'hidden') return '';
    let attributes = '';
    for (const name of SHAPE) {
      const value = c.attr.get(name);
      if (value !== null) attributes += ` ${name}="${escape(value)}"`;
    }
    let style = '';
    for (const name of PAINT) if (name !== 'display' && name !== 'visibility' && paint[name]) style += `${name}:${paint[name]};`;
    const inner = escape(picture.lines[0]?.text ?? '') + this.children(c);
    return `<${picture.tag}${attributes} style="${escape(style)}">${inner}</${picture.tag}>`;
  }
}

/** A box with rounded corners, `inset` inside its edge, as a path. */
function roundedPath(r: DiagramRect, radii: readonly number[], inset: number): string {
  const x = r.x + inset;
  const y = r.y + inset;
  const w = Math.max(0, r.width - inset * 2);
  const h = Math.max(0, r.height - inset * 2);
  const [a, b, c, d] = radii.map((q) => Math.max(0, Math.min(q - inset, w / 2, h / 2)));
  if (!a && !b && !c && !d) return `M${num(x)} ${num(y)}H${num(x + w)}V${num(y + h)}H${num(x)}Z`;
  return (
    `M${num(x + a)} ${num(y)}H${num(x + w - b)}` +
    (b ? `A${num(b)} ${num(b)} 0 0 1 ${num(x + w)} ${num(y + b)}` : '') +
    `V${num(y + h - c)}` +
    (c ? `A${num(c)} ${num(c)} 0 0 1 ${num(x + w - c)} ${num(y + h)}` : '') +
    `H${num(x + d)}` +
    (d ? `A${num(d)} ${num(d)} 0 0 1 ${num(x)} ${num(y + h - d)}` : '') +
    `V${num(y + a)}` +
    (a ? `A${num(a)} ${num(a)} 0 0 1 ${num(x + a)} ${num(y)}` : '') +
    'Z'
  );
}

/** The dashes of a dashed or dotted border, as wide as its line. */
function dashes(style: string, width: number): string {
  if (style === 'dashed') return ` stroke-dasharray="${num(width * 3)} ${num(width * 2)}"`;
  if (style === 'dotted') return ` stroke-dasharray="0 ${num(width * 2)}" stroke-linecap="round"`;
  return '';
}

function readImage(source: DiagramImageSource, options: DiagramExportOptions): DiagramImage {
  const writer = new ImageWriter(source.surface, source.viewport);
  let body = '';
  // The lines lie under their labels, and the labels under the nodes.
  for (const line of source.lines) {
    for (const mark of line.marks) {
      if (!mark.attr.get('d')) continue;
      const picture = pictureOf(mark);
      if (!picture) continue;
      writer.grow(picture.rect);
      body += writer.svgPart(mark, picture);
    }
  }
  for (const part of [...source.lines.flatMap((line) => line.labels), ...source.nodes]) {
    if (part.isDisposed || !part.isVisible) continue;
    const picture = pictureOf(part);
    if (!picture) continue;
    writer.grow(picture.rect);
    body += writer.part(part, picture);
  }
  const padding = options.padding ?? 16;
  const b = writer.bounds ?? { left: 0, top: 0, right: 0, bottom: 0 };
  const left = Math.floor(b.left - padding);
  const top = Math.floor(b.top - padding);
  const width = Math.ceil(b.right + padding) - left;
  const height = Math.ceil(b.bottom + padding) - top;
  const background = options.background ?? surfaceBehind(source.surface);
  const sheet = seen(background) ? `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="${escape(background)}"/>` : '';
  const defs = writer.defs ? `<defs>${writer.defs}</defs>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${left} ${top} ${width} ${height}">${defs}${sheet}${body}</svg>`;
  return { svg, width, height };
}

/**
 * The diagram as an SVG document, read at once: an export needs its answer now, so the reads waiting in the window run
 * with this one. Asked for inside a run of the measuring layer, where nothing runs at once, it is read fresh. Nothing is
 * put on the page.
 */
export function diagramImage(source: DiagramImageSource, options: DiagramExportOptions): DiagramImage {
  let image: DiagramImage | null = null;
  const stop = measure(
    source.surface,
    () => readImage(source, options),
    (value) => (image = value),
  );
  measureNow(source.surface);
  stop();
  return image ?? readImage(source, options);
}

/** The diagram drawn on a canvas, off the page, at `scale` or as near it as the browser can hold: the browser reads the SVG as an image first, which is not immediate. */
export function diagramCanvas(source: DiagramImageSource, options: DiagramExportOptions): Promise<HTMLCanvasElement> {
  const doc = windowOf(source.surface)?.document;
  if (!doc) return Promise.reject(new Error('The diagram could not be drawn as an image.'));
  const { svg, width, height } = diagramImage(source, options);
  const wanted = options.scale ?? 2;
  const scale = Math.min(wanted, MOST_SIDE / width, MOST_SIDE / height, Math.sqrt(MOST_PIXELS / (width * height)));
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = doc.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(width * scale));
      canvas.height = Math.max(1, Math.floor(height * scale));
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    image.onerror = () => reject(new Error('The diagram could not be drawn as an image.'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}
