/**
 * Lines of different sizes one after another (columns of their widths): where each starts, and which ones a stretch
 * of the whole covers. Found by halving, so a stretch is found in a few steps however many lines there are.
 */
export class OffsetList {
  /** Where each line starts; one more entry, the end of the last. */
  private readonly starts: number[];

  constructor(sizes: readonly number[]) {
    this.starts = new Array<number>(sizes.length + 1);
    this.starts[0] = 0;
    for (let i = 0; i < sizes.length; i++) this.starts[i + 1] = this.starts[i] + Math.max(0, sizes[i]);
  }

  get count(): number {
    return this.starts.length - 1;
  }

  /** The size of every line together. */
  get total(): number {
    return this.starts[this.starts.length - 1];
  }

  offsetOf(index: number): number {
    return this.starts[Math.max(0, Math.min(index, this.count))];
  }

  sizeOf(index: number): number {
    return this.offsetOf(index + 1) - this.offsetOf(index);
  }

  /** The line at an offset: the last one that starts at or before it (the first before 0, the last past the end). */
  indexAt(offset: number): number {
    if (this.count === 0) return -1;
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  /** The lines a stretch from `start`, `size` long, shows, with `extra` more on each side: `first` in, `end` out. */
  range(start: number, size: number, extra = 0): { first: number; end: number } {
    if (this.count === 0) return { first: 0, end: 0 };
    const first = Math.max(0, this.indexAt(start) - extra);
    const last = this.indexAt(start + Math.max(0, size) - 1);
    return { first, end: Math.min(this.count, last + 1 + extra) };
  }
}
