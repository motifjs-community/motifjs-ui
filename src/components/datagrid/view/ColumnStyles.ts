import type { Component, ComponentBase } from '@motifx/core';
import { part, removePart } from '../../../core/draw-parts';
import { onLayout } from '../../../core/measure';
import { text } from '../../../core/part-writes';
import type { ColumnModel } from '../model/ColumnModel';
import type { StickyOffset } from '../model/sticky-offset';

const escapeAttr = (v: string) => v.replace(/["\\]/g, '\\$&');
const NO_WRAP: ReadonlySet<string> = new Set();

/**
 * Per-column CSS of one grid: columns not shown, the tracks of the columns pinned to the end, alignment, wrapping and sticky offsets, written as rules keyed
 * by `data-field` (a pinned band's header by `data-band`, at the offset of its columns). Changing a width or pinning a column rewrites this sheet only; no cell gets a
 * binding of its own and no row is touched. A rule finds the rows through the parts that hold them (the head, the body,
 * the foot, the copy of a dragged row), which carry the grid's id, and goes on by child combinators only: the rows of a
 * grid inside this one (in a row's details, in a cell) are that grid's. A constructable stylesheet adopted by the document (or
 * shadow root) where there is one, which also works under a strict Content Security Policy; else a
 * `<style>` element inside the grid.
 */
export class ColumnStyles<T> {
  private css = '';
  /** The text the sheet holds: written again only when it changes, since writing a sheet has every element's style calculated again. */
  private written: string | null = null;
  private sheet: CSSStyleSheet | null = null;
  private root: Document | ShadowRoot | null = null;
  private style: Component<HTMLStyleElement> | null = null;
  private stopWatch: (() => void) | null = null;

  constructor(
    private readonly columns: ColumnModel<T>,
    private readonly gridId: string,
  ) {}

  /**
   * `placed`: every column's cells get their track by number, so a row may leave out the cells of columns not drawn (virtual
   * columns). `wrap`: the columns whose cells wrap their text; with any, a data row (in the body, and its copy while it is
   * dragged) is as tall as its tallest cell.
   */
  update(visible: string[], offsets: Map<string, StickyOffset>, align: Map<string, string>, bands: readonly { id: string; first: number; count: number }[] = [], placed = false, wrap: ReadonlySet<string> = NO_WRAP) {
    const rows = `[data-grid-id="${this.gridId}"] > .mx-data-grid__row`;
    const rules: string[] = [];
    const shown = new Set(visible);
    if (wrap.size) {
      // Only the cells that wrap make a row taller: the others stretch to its height and their content counts for none of it.
      const dataRows = `[data-grid-id="${this.gridId}"]:is(.mx-data-grid__body, .mx-data-grid__ghost-rows) > .mx-data-grid__row:not(.mx-data-grid__group-row, .mx-data-grid__group-footer)`;
      rules.push(`${dataRows}{block-size:auto;min-block-size:var(--_row-height)}`);
      rules.push(`${dataRows} > .mx-data-grid__cell{contain:size}`);
    }
    for (const field of this.columns.state.order) {
      const sel = `${rows} > [data-field="${escapeAttr(field)}"]`;
      if (!shown.has(field)) {
        rules.push(`${sel}{display:none}`);
        continue;
      }
      const sticky = offsets.get(field);
      // The columns pinned to the end take the last tracks, after the room before them (`template`).
      if (placed) rules.push(`${sel}{grid-column:${this.columns.gridColumnOf(field, visible)};grid-row:1}`);
      else if (sticky?.side === 'end') rules.push(`${sel}{grid-column:${this.columns.gridColumnOf(field, visible)}}`);
      const a = align.get(field);
      if (a && a !== 'start') {
        rules.push(`${sel}.mx-data-grid__cell{text-align:${a}}`);
        rules.push(`${sel} > .mx-data-grid__title{text-align:${a}}`);
      }
      // Its lines as the grid's look has them (`--_wrap-line`), the first where a cell of one line has its text.
      if (wrap.has(field)) rules.push(`${sel}.mx-data-grid__cell:not(.mx-data-grid__summary-cell){contain:inline-size;white-space:pre-line;overflow-wrap:anywhere;text-overflow:clip;line-height:var(--_wrap-line);padding-block:var(--_wrap-space)}`);
      if (sticky) {
        rules.push(`${sel}{position:sticky;inset-inline-${sticky.side}:${sticky.offset}px;z-index:var(--_z-sticky)}`);
        if (sticky.edge) rules.push(`${sel}{box-shadow:var(--_sticky-${sticky.side})}`);
      }
    }
    for (const band of bands) {
      const first = offsets.get(visible[band.first]);
      const last = offsets.get(visible[band.first + band.count - 1]);
      if (!first || !last) continue;
      const near = first.side === 'start' ? first : last;
      const edge = first.side === 'start' ? last.edge : first.edge;
      const sel = `${rows} > [data-band="${escapeAttr(band.id)}"]`;
      rules.push(`${sel}{position:sticky;inset-inline-${near.side}:${near.offset}px;z-index:var(--_z-sticky)}`);
      if (edge) rules.push(`${sel}{box-shadow:var(--_sticky-${near.side})}`);
    }
    // In the kit's layer, so a design language's stylesheet can change the look (the sticky edge) like any other rule.
    this.css = rules.length ? `@layer mx.components {\n${rules.join('\n')}\n}` : '';
    this.apply();
  }

  attach(owner: ComponentBase) {
    // Page-level stylesheet: allowed exception (owner's decision) to reading the element, its root and its window here.
    const host = owner.element as HTMLElement;
    const root = host.getRootNode() as Document | ShadowRoot;
    // A sheet is adopted only by documents of the window that made it.
    const Sheet = host.ownerDocument.defaultView?.CSSStyleSheet;
    const canAdopt = 'adoptedStyleSheets' in root && typeof Sheet === 'function' && typeof Sheet.prototype.replaceSync === 'function';
    if (canAdopt) {
      try {
        this.sheet = new Sheet();
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.sheet];
        this.root = root;
      } catch {
        this.sheet = null;
      }
    }
    if (!this.sheet) this.style = part<HTMLStyleElement>(owner, 'style', '');
    this.apply();
    // The grid moved into a window the app opened, or back: the sheet goes along.
    this.stopWatch?.();
    const doc = host.ownerDocument;
    this.stopWatch = onLayout(owner, 'look', () => {
      if (host.ownerDocument === doc) return;
      this.drop();
      this.attach(owner);
    });
  }

  detach() {
    this.stopWatch?.();
    this.stopWatch = null;
    this.drop();
  }

  private drop() {
    this.written = null;
    if (this.sheet && this.root) this.root.adoptedStyleSheets = this.root.adoptedStyleSheets.filter((s) => s !== this.sheet);
    removePart(this.style);
    this.sheet = null;
    this.root = null;
    this.style = null;
  }

  private apply() {
    if (this.css === this.written || (!this.sheet && !this.style)) return;
    this.written = this.css;
    if (this.sheet) this.sheet.replaceSync(this.css);
    else if (this.style) text(this.style, this.css);
  }
}
