/**
 * How much taller than the others some rows are (a column that wraps its text), by position among the rows laid out. A
 * row not measured yet counts as tall as every row. The sums before a position are kept in a Fenwick tree, so a row's
 * offset is found in a few steps however many rows there are, and a new measurement changes one entry only.
 */
export class RowHeights {
  private readonly added: Float64Array;
  private readonly summed: Float64Array;
  private taller = 0;
  private sum = 0;

  constructor(readonly size: number) {
    this.added = new Float64Array(size);
    this.summed = new Float64Array(size + 1);
  }

  /** Whether any row is taller than the others. */
  get any(): boolean {
    return this.taller > 0;
  }

  /** What every row adds, together. */
  get total(): number {
    return this.sum;
  }

  /** Gives a position what it adds to the height every row has (0: as tall as the others). Returns whether it changed. */
  set(position: number, added: number): boolean {
    if (position < 0 || position >= this.size) return false;
    const value = added > 0 ? added : 0;
    const before = this.added[position];
    if (value === before) return false;
    this.added[position] = value;
    if (before === 0) this.taller++;
    else if (value === 0) this.taller--;
    const diff = value - before;
    this.sum += diff;
    for (let i = position + 1; i <= this.size; i += i & -i) this.summed[i] += diff;
    return true;
  }

  /** What a position adds (0 out of range). */
  addedAt(position: number): number {
    return position >= 0 && position < this.size ? this.added[position] : 0;
  }

  /** What the positions before `position` add. */
  before(position: number): number {
    let sum = 0;
    for (let i = Math.min(Math.max(0, position), this.size); i > 0; i -= i & -i) sum += this.summed[i];
    return sum;
  }
}
