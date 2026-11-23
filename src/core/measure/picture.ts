import type { ComponentBase } from '@motifx/core';
import { elementOf, viewOf } from './element-of';
import { canMeasure, rectOf } from './read';
import type { Rect } from './rect';
import { noteRead } from './rounds';

const SVG = 'http://www.w3.org/2000/svg';
/** One range per window, used again and let go of after each read: every range left in a page is kept up to date at each change of the page, which slows them all. */
const ranges = new WeakMap<object, Range>();

/** A line of text as the window laid it out: what it says, and where it stands on the screen. */
export interface TextLine {
  readonly text: string;
  readonly rect: Rect;
}

/** What an image of a component draws of its element. */
export interface Picture {
  /** The element's name, in lower case: `div`, `span`, `path`. */
  readonly tag: string;
  /** Whether it is an SVG element, which draws itself by its attributes. */
  readonly svg: boolean;
  /** Where it stands on the screen. */
  readonly rect: Rect;
  /**
   * The text written straight in it (its own, and the texts among its children, a list's or a branch's too), in the
   * lines the window broke it into, spaces run together as the page shows them; an SVG element's in one line.
   */
  readonly lines: readonly TextLine[];
}

/**
 * What an image of `component` draws of it, read now: for an image a component writes as SVG itself, such as a
 * diagram's. `null` for a component without an element of its own (a fragment, a text: the texts are in the lines of
 * the element that holds them), and where the window lays nothing out.
 */
export function pictureOf(component: ComponentBase): Picture | null {
  const el = elementOf(component);
  const view = viewOf(component);
  if (!el || !view || !canMeasure(component)) return null;
  const rect = rectOf(component);
  noteRead();
  const svg = el.namespaceURI === SVG;
  const texts = Array.from(el.childNodes).filter((node): node is Text => node.nodeType === 3);
  if (svg) {
    const text = texts.map((t) => t.data).join('').replace(/\s+/g, ' ').trim();
    return { tag: el.localName, svg, rect, lines: text ? [{ text, rect }] : [] };
  }
  const lines: { words: string[]; rect: Rect }[] = [];
  let range = ranges.get(view);
  if (!range) ranges.set(view, (range = view.document.createRange()));
  for (const node of texts) {
    for (const match of node.data.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      // A word broken over two lines stands where it starts.
      const box = range.getClientRects()[0];
      if (!box || (!box.width && !box.height)) continue;
      const last = lines[lines.length - 1];
      if (last && Math.abs(box.top - last.rect.top) < Math.max(1, box.height / 2)) {
        last.words.push(match[0]);
        last.rect = around(last.rect, box);
      } else lines.push({ words: [match[0]], rect: { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height } });
    }
  }
  range.selectNodeContents(view.document);
  range.collapse(true);
  return { tag: el.localName, svg, rect, lines: lines.map((line) => ({ text: line.words.join(' '), rect: line.rect })) };
}

function around(a: Rect, b: Rect): Rect {
  const left = Math.min(a.left, b.left);
  const top = Math.min(a.top, b.top);
  const right = Math.max(a.right, b.right);
  const bottom = Math.max(a.bottom, b.bottom);
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}
