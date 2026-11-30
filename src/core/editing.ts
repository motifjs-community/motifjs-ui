/**
 * The editing layer: the one place, besides the focus and the measuring layers, where the kit touches the DOM, for
 * the editors that edit rich text (`HtmlEditor`). It reads the page's selection and puts it, maps its places to the
 * parts an editor drew (as nodes, which the editor holds as its parts' own), reads the text an input method wrote
 * and takes out what it added past the editor's parts, and reads HTML into plain objects in a document of its own,
 * out of the page, so nothing in it runs or loads.
 */
import type { ComponentBase } from '@motifx/core';
import type { HtmlNode } from '../components/htmleditor/model/html-tree';

/** A place in the page: a node and an offset in it, as the selection gives one. */
export interface DomPoint {
  readonly node: Node;
  readonly offset: number;
}

/** The page's selection: from where it started to where it ends. */
export interface DomSelection {
  readonly anchor: DomPoint;
  readonly focus: DomPoint;
}

/** The node a part draws: what an editor keeps to find its parts in a selection. */
export function nodeOf(part: ComponentBase): Node {
  return part.element as Node;
}

function selectionOf(node: Node): globalThis.Selection | null {
  return node.ownerDocument?.getSelection() ?? null;
}

/** The page's selection while both its ends are in `root`'s element, else `null`. */
export function selectionIn(root: ComponentBase): DomSelection | null {
  const element = nodeOf(root);
  const selection = selectionOf(element);
  if (!selection || !selection.anchorNode || !selection.focusNode) return null;
  if (!element.contains(selection.anchorNode) || !element.contains(selection.focusNode)) return null;
  return { anchor: { node: selection.anchorNode, offset: selection.anchorOffset }, focus: { node: selection.focusNode, offset: selection.focusOffset } };
}

/** Puts the page's selection from `anchor` to `focus`; nothing when it is there already. */
export function selectDom(anchor: DomPoint, focus: DomPoint): void {
  const selection = selectionOf(anchor.node);
  if (!selection) return;
  if (selection.anchorNode === anchor.node && selection.anchorOffset === anchor.offset && selection.focusNode === focus.node && selection.focusOffset === focus.offset) return;
  selection.setBaseAndExtent(anchor.node, anchor.offset, focus.node, focus.offset);
}

/** The node's parent, or `null`. */
export function parentNodeOf(node: Node): Node | null {
  return node.parentNode;
}

/** The node's place among its parent's children. */
export function indexInParent(node: Node): number {
  let index = 0;
  for (let at = node.previousSibling; at; at = at.previousSibling) index++;
  return index;
}

/** The child of a node at an index, or `null` past its last child. */
export function childNodeAt(node: Node, index: number): Node | null {
  return node.childNodes[index] ?? null;
}

/** Whether `node` is a text. */
export function isTextNode(node: Node): node is Text {
  return node.nodeType === 3;
}

/** The text a text node holds now (an input method may have changed it). */
export function textOfNode(node: Node): string {
  return isTextNode(node) ? node.data : '';
}

/** Whether `node` is inside `within` (or is it). */
export function nodeWithin(node: Node, within: Node): boolean {
  return within.contains(node);
}

/** Compares `node`'s start with a place: negative before it, 0 at it, positive after it. */
export function compareToPoint(node: Node, point: DomPoint): number {
  const doc = node.ownerDocument;
  if (!doc) return 0;
  const range = doc.createRange();
  range.setStart(point.node, point.offset);
  return range.comparePoint(node, 0);
}

/** The places a `beforeinput` is about (what the browser would change), as the browser tells them. */
export function targetRangesOf(e: InputEvent): { start: DomPoint; end: DomPoint }[] {
  const ranges = typeof e.getTargetRanges === 'function' ? e.getTargetRanges() : [];
  return ranges.map((range) => ({ start: { node: range.startContainer, offset: range.startOffset }, end: { node: range.endContainer, offset: range.endOffset } }));
}

/** The place in the text under a point of the page (where something is dropped), or `null`. */
export function pointFromCoordinates(near: ComponentBase, x: number, y: number): DomPoint | null {
  const doc = nodeOf(near).ownerDocument as (Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null }) | null;
  if (!doc) return null;
  if (doc.caretPositionFromPoint) {
    const position = doc.caretPositionFromPoint(x, y);
    return position ? { node: position.offsetNode, offset: position.offset } : null;
  }
  const range = doc.caretRangeFromPoint?.(x, y);
  return range ? { node: range.startContainer, offset: range.startOffset } : null;
}

/**
 * The text a block holds now, as an editor counts it: texts as they are, a break or an image as U+FFFC, and nothing of
 * the nodes in `skip` (another block inside it, a stand-in break). What an input method wrote is in it.
 */
export function blockTextNow(host: Node, skip: ReadonlySet<Node>): string {
  let out = '';
  const walk = (node: Node): void => {
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (skip.has(child)) continue;
      if (isTextNode(child)) out += child.data;
      else if (child.nodeType === 1) {
        const tag = (child as Element).localName;
        if (tag === 'br' || tag === 'img') out += '￼';
        else walk(child);
      }
    }
  };
  walk(host);
  return out;
}

/**
 * Takes out of a block what the browser or an input method put there besides the editor's own nodes (`known`) and
 * the blocks inside it (`keep`), so the editor draws the block again from its document alone.
 */
export function dropForeignNodes(host: Node, known: ReadonlySet<Node>, keep: ReadonlySet<Node>): void {
  const walk = (node: Node): void => {
    for (let child = node.firstChild; child; ) {
      const next = child.nextSibling;
      if (keep.has(child)) {
        child = next;
        continue;
      }
      if (!known.has(child)) node.removeChild(child);
      else walk(child);
      child = next;
    }
  };
  walk(host);
}

/** Elements whose content is never text of the document. */
const SKIPPED = new Set(['script', 'style', 'template', 'noscript', 'iframe', 'object', 'embed', 'svg', 'math', 'head', 'title', 'meta', 'link']);

function nodesOf(parent: ParentNode): HtmlNode[] {
  const out: HtmlNode[] = [];
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === 3) out.push((node as Text).data);
    else if (node.nodeType === 1) {
      const element = node as Element;
      const tag = element.localName.toLowerCase();
      if (SKIPPED.has(tag)) continue;
      const attrs: Record<string, string> = {};
      for (const attr of Array.from(element.attributes)) attrs[attr.name.toLowerCase()] = attr.value;
      out.push({ tag, attrs, children: nodesOf(element) });
    }
  }
  return out;
}

/**
 * HTML as plain objects: the content of its `<body>`, elements with their attributes and texts, comments and the
 * content of scripts, styles and other foreign elements left out. Parsed in a document of its own: nothing runs or
 * loads.
 */
export function readHtml(html: string): HtmlNode[] {
  if (!html) return [];
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return nodesOf(doc.body);
}
