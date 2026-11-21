import type { OffsetList } from './OffsetList';

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/**
 * Lines of different sizes along a scroll the browser caps (columns across a wide table). While they fit in `max` the
 * scroll shows them where they are; past it the scroll room stays at `max` and a scroll position maps to a place in the
 * whole in proportion, as `ScrollGeometry` does for rows, the lines in view placed from the scroll position.
 */
export class ScaledOffsets {
  /** The scroll room above which the scroll is scaled; well under every browser's limit. */
  static readonly MAX_SIZE = 10_000_000;

  constructor(
    readonly lines: OffsetList,
    /** The room in view along the scroll. */
    readonly viewport: number,
    readonly max = ScaledOffsets.MAX_SIZE,
  ) {}

  /** The size of every line together. */
  get total(): number {
    return this.lines.total;
  }

  /** The scroll room the lines take. */
  get room(): number {
    return Math.min(this.total, this.max);
  }

  get scaled(): boolean {
    return this.total > this.max;
  }

  /** The farthest place in the whole the view can start at. */
  get maxStart(): number {
    return Math.max(0, this.total - this.viewport);
  }

  /** The place in the whole where the view starts, for a scroll position. */
  virtualFromScroll(scroll: number): number {
    if (!this.scaled) return clamp(scroll, 0, this.maxStart);
    const range = this.room - this.viewport;
    return range <= 0 ? 0 : clamp(scroll / range, 0, 1) * this.maxStart;
  }

  /** The scroll position that starts the view at a place in the whole. */
  scrollFromVirtual(virtual: number): number {
    const v = clamp(virtual, 0, this.maxStart);
    if (!this.scaled) return v;
    const full = this.maxStart;
    return full <= 0 ? 0 : (v / full) * (this.room - this.viewport);
  }

  /** Where a line starts in the scroll room, for a scroll position and the place in the whole it shows. */
  placeOf(index: number, scroll: number, virtual: number): number {
    return this.scaled ? scroll + this.lines.offsetOf(index) - virtual : this.lines.offsetOf(index);
  }

  /** The place in the whole that brings a line fully into view, moving as little as possible. */
  reveal(virtual: number, index: number): number {
    const start = this.lines.offsetOf(index);
    const end = start + this.lines.sizeOf(index);
    let v = virtual;
    if (start < virtual) v = start;
    else if (end > virtual + this.viewport) v = Math.min(start, end - this.viewport);
    return clamp(v, 0, this.maxStart);
  }
}
