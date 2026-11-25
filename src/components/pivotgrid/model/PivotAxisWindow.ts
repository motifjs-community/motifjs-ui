import type { data } from '@motifx-community/data';
import type { PivotSiblings } from './PivotDisplay';
import type { PivotHeaderCell } from './pivot-header-cell';
import type { PivotLine } from './pivot-line';

/** A line of an axis loaded in parts: a `PivotLine`, or a member not read yet (`loading`, the last key of its path `{ loading: place }`). */
export interface PivotWindowLine extends Omit<PivotLine, 'kind'> {
  readonly kind: PivotLine['kind'] | 'loading';
}

/** A header cell of an axis loaded in parts: a `PivotHeaderCell`, or that of a member not read yet. */
export interface PivotWindowHeader extends Omit<PivotHeaderCell, 'kind'> {
  readonly kind: PivotHeaderCell['kind'] | 'loading';
}

/** A level of an axis loaded in parts: how the data layer reads and orders it, and how its members open. */
export interface PivotWindowLevel<T = unknown> {
  readonly level: data.PivotLevel<T>;
  /** Orders the members of the level here, as the axis shows them; their parent's children then come whole. */
  readonly order?: (a: data.PivotMember, b: data.PivotMember) => number;
  /** Orders them on the data layer by a data field. */
  readonly summary?: data.PivotSummarySort<T>;
  /** An open member of the level has a total line. */
  readonly totals: boolean;
  /** The members of the level are open unless they are closed one by one. */
  readonly open: boolean;
}

/** The members and numbers an axis loaded in parts reads; the pivot adds its filter, kept members and data fields. */
export interface PivotAxisSource<T = unknown> {
  members(
    levels: readonly data.PivotLevel<T>[],
    slices: readonly data.PivotSlice[],
    more: { childCounts?: boolean; descendants?: number; find?: readonly (readonly unknown[])[]; sortBySummary?: data.PivotSummarySort<T> },
    signal: AbortSignal,
  ): Promise<data.PivotMembersResult>;
  counts(levels: readonly data.PivotLevel<T>[], paths: readonly (readonly unknown[])[], signal: AbortSignal): Promise<data.PivotCountsResult>;
  /** How many members stand below the children of members open by default, a part of children at a time (`loadPivotBlocks`). */
  blocks(levels: readonly data.PivotLevel<T>[], parents: readonly (readonly unknown[])[], size: number, depth: number, more: { sortBySummary?: data.PivotSummarySort<T> }, signal: AbortSignal): Promise<data.PivotBlocksResult>;
}

/** How an axis loaded in parts lays out its lines, as `PivotLayout` lays out a whole axis. */
export interface PivotAxisWindowOptions<T = unknown> {
  readonly levels: readonly PivotWindowLevel<T>[];
  /** The lines of one member: the data fields, where they run along the axis; else 1. */
  readonly unit: number;
  /** Totals come before the members they total. */
  readonly prior: boolean;
  /** The row headers stand in one column, an open member heading its children. */
  readonly tree: boolean;
  /** The axis has a grand total line. */
  readonly grand: boolean;
  /** The members a part loads at once. */
  readonly block: number;
  /** The parts kept, in members: as many as this number of parts of `block` hold. Those used longest ago go first. */
  readonly cacheBlocks: number;
  /** The members opened or closed one by one, by their paths. */
  readonly explicit: readonly { readonly path: readonly unknown[]; readonly open: boolean }[];
  /**
   * A member may have every child left out (`nonEmpty` with a custom summary, which only memory computes): it stands
   * closed, which counts cannot tell, so a level open by default has its members read whole.
   */
  readonly emptyParents?: boolean;
  /**
   * The source counts the parts of members open by default (`blocks`, and `descendants` of `members`): they are placed
   * by counts. Without it a level open by default has its members read whole.
   */
  readonly counts?: boolean;
}

/** A member of the axis as far as it is known: its place among its parent's children, and, open, its children. */
class AxisNode {
  values: readonly unknown[] = [];
  open = false;
  /** Read from a part (an open member found by its path is known by its key alone until then). */
  read = false;
  /** The number of its children; -1 until known. */
  total = -1;
  /** Its children read so far, by their places. */
  readonly known = new Map<number, AxisNode>();
  /** Its open children, by their places. */
  opened: AxisNode[] = [];
  /** Before each open child: the lines and the places of the children before it. */
  starts: { line: number; position: number }[] = [];
  /** Its children came whole. */
  whole = false;
  /** The parts of its children read: their numbers, and when each was used last. */
  readonly blocks = new Map<number, number>();
  index = -1;
  lines = 1;
  positions = 1;
  childLines = 0;
  childPositions = 0;
  /** The members below it on each level of the open levels under it, and the closed one after them: its children first. */
  descendants: readonly number[] | null = null;
  /** Its children are open by default and have a level below: they are placed by the counts of their parts. */
  dense: Dense | null = null;

  constructor(
    public member: data.PivotMember,
    readonly parent: AxisNode | null,
  ) {}
}

/**
 * The children of a member open by default, placed a part at a time: what stands below each part counted (`counts`, read
 * once), the parts whose children are read, and where each part starts among its lines and places.
 */
interface Dense {
  counts: (readonly number[])[] | null;
  /** The parts kept whatever `cacheBlocks` says: they hold members opened or closed one by one. */
  readonly kept: Set<number>;
  starts: { line: number; position: number }[];
}

/**
 * Where a line stands: the line, the first line of its member and their number, the open members above it, and for a
 * closed member its parent and place, and whether it waits for its part.
 */
interface Located {
  line: PivotWindowLine;
  start: number;
  span: number;
  chain: { node: AxisNode; start: number }[];
  leaf: { parent: AxisNode; index: number } | null;
  missing: boolean;
  /**
   * A line among the children of a member open by default, of a part not read yet (`block` -1: its counts not read yet),
   * and its place among the lines of the part (of all the children, without counts).
   */
  dense?: { node: AxisNode; block: number; line: number };
}

/**
 * An axis of a pivot loaded in parts, for a view that shows a part of a large result: the members open and the number of
 * every open member's children are known from the start, the members themselves are read in parts as the view reaches
 * them. Its lines are those `PivotLayout` gives once every part is read; a member not read yet stands as a `loading`
 * line. A level opened whole, or ordered here, has its members read whole: the members open must be known to place the
 * others.
 */
export class PivotAxisWindow<T = unknown> {
  private readonly root: AxisNode;
  /** The members opened or closed one by one, by their paths' keys, with their paths as given. */
  private readonly explicit = new Map<string, { path: readonly unknown[]; open: boolean }>();
  private readonly loading = new Set<string>();
  /** The reads of parts on their way. */
  private readonly flying = new Set<Promise<void>>();
  /** The members known, by their paths as `JSON` text. */
  private readonly byPath = new Map<string, AxisNode>();
  /** The paths of the members kept through `cacheBlocks`, as `JSON` text. */
  private readonly pinned = new Set<string>();
  private readonly controller = new AbortController();
  /** What stops the parts on their way: a new one after each `drop`. */
  private parts = new AbortController();
  private used = 0;
  /** `used` as the last `want` began: the parts used since are those it asks for, and stay. */
  private since = 0;
  /** The copies and exports keeping every part read now. */
  private holds = 0;
  /** Members opened whose children are all left out (`nonEmpty`), by path: they stand as ones that do not open. */
  private readonly bare = new Set<string>();

  constructor(
    private readonly options: PivotAxisWindowOptions<T>,
    private readonly source: PivotAxisSource<T>,
    private readonly read: (path: readonly unknown[], values: readonly unknown[]) => void = () => {},
  ) {
    this.root = new AxisNode({ key: undefined, path: [], count: 0 }, null);
    for (const e of options.explicit) this.explicit.set(JSON.stringify(e.path), { path: [...e.path], open: e.open });
  }

  /** The number of lines. */
  get length(): number {
    return this.root.lines;
  }

  /** The levels of headers: one per level (and one for data field titles), or one in the tree layout (two with titles). */
  get depth(): number {
    const titles = this.options.unit > 1 ? 1 : 0;
    return (this.options.tree ? 1 : Math.max(1, this.options.levels.length)) + titles;
  }

  /** Reads the number of the top members and of every open member's children, level by level. */
  async prepare(): Promise<void> {
    const levels = this.options.levels;
    this.root.open = levels.length > 0;
    let open = this.root.open ? [this.root] : [];
    for (let depth = 0; depth < levels.length && open.length; depth++) {
      await this.expand(open, depth);
      open = open.flatMap((node) => this.frontier(node));
    }
    this.shut(this.root);
    this.measure(this.root);
  }

  /** The line at a place. */
  line(i: number): PivotWindowLine {
    return this.locate(i).line;
  }

  /** The lines from `first` up to `end`. */
  lines(first: number, end: number): PivotWindowLine[] {
    const out: PivotWindowLine[] = [];
    for (let i = Math.max(0, first); i < Math.min(end, this.length); i++) out.push(this.line(i));
    return out;
  }

  /** The header cells over the lines from `first` up to `end`, each with all of its lines (as `PivotLayout` gives them). */
  headers(first: number, end: number): PivotWindowHeader[] {
    const levels = this.options.levels.length;
    const titles = this.options.unit > 1;
    const out = new Map<string, PivotWindowHeader>();
    for (let i = Math.max(0, first); i < Math.min(end, this.length); i++) {
      const at = this.locate(i);
      const line = at.line;
      if (this.options.tree) {
        const heads = line.kind === 'header' || (line.kind === 'total' && this.options.prior);
        out.set(`t${at.start}`, { line: at.start, span: at.span, depth: 0, depthSpan: 1, kind: heads ? 'member' : line.kind, member: line.member, measure: -1, open: heads ? true : this.openOf(line) });
      } else {
        const depth = Math.max(1, levels);
        for (const { node, start } of at.chain) {
          if (node === this.root) continue;
          const k = node.member.path.length;
          out.set(`a${start}|${k}`, { line: start, span: node.childLines, depth: k - 1, depthSpan: 1, kind: 'member', member: node.member, measure: -1, open: true });
        }
        const own = line.kind === 'grand' ? 1 : line.member.path.length;
        out.set(`o${at.start}`, { line: at.start, span: at.span, depth: own - 1, depthSpan: depth - own + 1, kind: line.kind === 'header' ? 'member' : line.kind, member: line.member, measure: -1, open: this.openOf(line) });
      }
      if (titles && line.measure >= 0) out.set(`m${i}`, { line: i, span: 1, depth: this.depth - 1, depthSpan: 1, kind: 'measure', member: line.member, measure: line.measure, open: null });
    }
    return [...out.values()];
  }

  /**
   * Reads the parts the lines from `first` up to `end` wait for; resolves once they came, to whether it read any (a part
   * already on its way is read by the call that asked for it).
   */
  async want(first: number, end: number): Promise<boolean> {
    let any = false;
    this.since = this.used;
    // A part of children open by default, or their counts, bring members whose own parts the lines wait for: looked
    // for again, as many times as there are levels at most.
    for (let round = 0; round <= this.options.levels.length; round++) {
      const { read, deeper } = await this.wantOnce(first, end);
      any ||= read;
      if (!read || !deeper) break;
    }
    return any;
  }

  /** One round of `want`: whether it read any, and whether what it read may bring parts the lines wait for. */
  private async wantOnce(first: number, end: number): Promise<{ read: boolean; deeper: boolean }> {
    const wanted = new Map<AxisNode, Set<number>>();
    const counts = new Set<AxisNode>();
    const add = (parent: AxisNode, block: number) => {
      const blocks = wanted.get(parent) ?? new Set<number>();
      blocks.add(block);
      wanted.set(parent, blocks);
    };
    for (let i = Math.max(0, first); i < Math.min(end, this.length); i++) {
      const at = this.locate(i);
      // The parts of members open by default that the line stands in are used now: they stay longest.
      at.chain.forEach(({ node }, k) => {
        const next = at.chain[k + 1]?.node;
        if (node.dense && next) node.blocks.set(Math.floor(next.index / this.options.block), ++this.used);
      });
      if (at.dense) {
        const node = at.dense.node;
        // Without counts: a member whose children fit in one part has that part read, which counts them too.
        const block = this.options.block;
        if (at.dense.block >= 0) add(node, at.dense.block);
        else if (node.total >= 0 && node.total <= block) add(node, 0);
        else {
          counts.add(node);
          // A child takes a line at least, so the first lines stand in the first part, the last in the last: read with
          // the counts, not after them.
          const last = Math.ceil(node.total / block) - 1;
          if (at.dense.line < block) add(node, 0);
          else if (last > 0 && node.childLines - at.dense.line <= node.total - last * block) add(node, last);
        }
        continue;
      }
      if (!at.leaf) continue;
      const block = Math.floor(at.leaf.index / this.options.block);
      if (at.missing) add(at.leaf.parent, block);
      else if (at.leaf.parent.blocks.has(block)) at.leaf.parent.blocks.set(block, ++this.used);
    }
    const [parts, counted] = await Promise.all([this.readParts(wanted), this.readCounts([...counts])]);
    return { read: parts || counted, deeper: counts.size > 0 || [...wanted.keys()].some((parent) => !!parent.dense) };
  }

  /** Reads the counts of the parts of members open by default, one request per level; whether it read any. */
  private async readCounts(nodes: readonly AxisNode[]): Promise<boolean> {
    const parts = this.parts;
    const byDepth = new Map<number, AxisNode[]>();
    for (const node of nodes) {
      const id = `${JSON.stringify(node.member.path)}#counts`;
      if (this.loading.has(id) || node.dense?.counts) continue;
      this.loading.add(id);
      const depth = node.member.path.length;
      byDepth.set(depth, [...(byDepth.get(depth) ?? []), node]);
    }
    let came = false;
    const reads = [...byDepth].map(async ([depth, list]) => {
      try {
        await this.countBlocks(list, depth, parts.signal);
        if (!parts.signal.aborted) came = true;
      } catch (error) {
        if (!parts.signal.aborted) throw error;
      } finally {
        if (this.parts === parts) for (const node of list) this.loading.delete(`${JSON.stringify(node.member.path)}#counts`);
      }
    });
    for (const read of reads) {
      this.flying.add(read);
      void read.finally(() => this.flying.delete(read)).catch(() => undefined);
    }
    await Promise.all(reads);
    if (came) this.measure(this.root);
    return came;
  }

  /** Reads what stands below each part of the children of members open by default, all on one level. */
  private async countBlocks(nodes: readonly AxisNode[], depth: number, signal: AbortSignal): Promise<void> {
    const level = this.options.levels[depth];
    const r = await this.source.blocks(this.dataLevels(depth + 1 + this.run(depth)), nodes.map((n) => n.member.path), this.options.block, this.run(depth), { sortBySummary: level.summary }, signal);
    if (signal.aborted) return;
    r.blocks.forEach((b, i) => {
      const node = nodes[i];
      node.dense ??= { counts: null, kept: new Set(), starts: [] };
      node.dense.counts = b.counts.map((c) => [...c]);
      node.total = b.total;
    });
  }

  /**
   * Reads the parts that hold the siblings just before and after these members, where they are not known: what a
   * variation or a calculation of a data field reads. Resolves to whether it read any.
   */
  async wantSiblings(paths: readonly (readonly unknown[])[]): Promise<boolean> {
    const wanted = new Map<AxisNode, Set<number>>();
    for (const path of paths) {
      const node = this.nodeAt(path);
      const parent = node?.parent;
      if (!node || !parent) continue;
      for (const i of [node.index - 1, node.index + 1]) {
        if (i < 0 || i >= parent.total || parent.known.has(i)) continue;
        const blocks = wanted.get(parent) ?? new Set<number>();
        blocks.add(Math.floor(i / this.options.block));
        wanted.set(parent, blocks);
      }
    }
    return wanted.size ? this.readParts(wanted) : false;
  }

  /** A member's siblings as the axis orders them, and its place among them; `null` for the grand total and a member not known. */
  siblings(path: readonly unknown[]): PivotSiblings | null {
    const node = this.nodeAt(path);
    const parent = node?.parent;
    if (!node || !parent || node.index < 0) return null;
    return { index: node.index, count: Math.max(0, parent.total), at: (i) => parent.known.get(i)?.member.path };
  }

  /** How the members of a level are ordered here, where the axis orders them itself (`order`). */
  orderOf(depth: number): PivotWindowLevel<T>['order'] {
    return this.options.levels[depth]?.order;
  }

  /** Whether a member's siblings stand in an order of the axis's own (`order`): they are all known, and added up here. */
  orderedHere(path: readonly unknown[]): boolean {
    return !!path.length && !!this.options.levels[path.length - 1]?.order;
  }

  /** Reads the parts of these parents' children, one request per level; whether it read any. */
  private async readParts(wanted: ReadonlyMap<AxisNode, ReadonlySet<number>>): Promise<boolean> {
    const parts = this.parts;
    const byDepth = new Map<number, data.PivotSlice[]>();
    const parents = new Map<number, AxisNode[]>();
    for (const [parent, blocks] of wanted) {
      for (const block of blocks) {
        const id = `${JSON.stringify(parent.member.path)}#${block}`;
        if (this.loading.has(id)) continue;
        this.loading.add(id);
        const depth = parent.member.path.length;
        const slices = byDepth.get(depth) ?? [];
        slices.push({ parent: parent.member.path, skip: block * this.options.block, take: this.options.block });
        byDepth.set(depth, slices);
        parents.set(depth, [...(parents.get(depth) ?? []), parent]);
      }
    }
    let came = false;
    let placed = false;
    const reads = [...byDepth].map(async ([depth, slices]) => {
      try {
        const level = this.options.levels[depth];
        // The children of members open by default come with what stands below each: their lines are known at once.
        // Where a member may have every child left out, the number of each one's children tells it at once too.
        const below = this.denseAt(depth) ? this.run(depth) : 0;
        const counted = !!this.options.emptyParents && depth + 1 < this.options.levels.length;
        const r = await this.source.members(
          this.dataLevels(depth + 1 + Math.max(below, counted ? 1 : 0)),
          slices,
          { sortBySummary: level.summary, ...(below ? { descendants: below } : {}), ...(counted ? { childCounts: true } : {}) },
          parts.signal,
        );
        if (parts.signal.aborted) return;
        r.slices.forEach((slice, i) => this.fill(parents.get(depth)![i], slice, slices[i].skip ?? 0, false));
        came = true;
        if (below) placed = true;
      } catch (error) {
        // A part let go of is no failure.
        if (!parts.signal.aborted) throw error;
      } finally {
        // After a drop the parts are asked for anew, under the same names.
        if (this.parts === parts) for (const s of slices) this.loading.delete(`${JSON.stringify(s.parent)}#${Math.floor((s.skip ?? 0) / this.options.block)}`);
      }
    });
    for (const read of reads) {
      this.flying.add(read);
      void read.finally(() => this.flying.delete(read)).catch(() => undefined);
    }
    await Promise.all(reads);
    // The members of a part of children open by default take the place its counts held: the same lines, measured.
    if (placed) this.measure(this.root);
    this.forget();
    return came;
  }

  /** Resolves once the parts on their way now have come: `want` passes over the parts another call reads. */
  async idle(): Promise<void> {
    await Promise.allSettled([...this.flying]);
  }

  /** Lets go of the parts on their way, unless a copy holds them: the view moved far from them. */
  drop() {
    if (this.holds) return;
    this.parts.abort();
    this.parts = new AbortController();
    this.loading.clear();
  }

  /** Opens or closes a member one by one; a member opened has the number of its children (and its open children) read. */
  async setOpen(path: readonly unknown[], open: boolean): Promise<void> {
    this.explicit.set(JSON.stringify(path), { path: [...path], open });
    const node = this.nodeAt(path);
    if (!node || node === this.root) return;
    const can = open && path.length < this.options.levels.length && !this.bare.has(JSON.stringify(path));
    if (node.open === can) return;
    node.open = can;
    const parent = node.parent!;
    // Among children open by default the parts that hold it and the members above it are kept: their counts no longer
    // tell their lines.
    for (let n = node; n.parent; n = n.parent) n.parent.dense?.kept.add(Math.floor(n.index / this.options.block));
    if (!parent.dense) parent.opened = can ? [...parent.opened, node].sort((a, b) => a.index - b.index) : parent.opened.filter((n) => n !== node);
    if (can && this.denseAt(path.length)) node.dense ??= { counts: null, kept: new Set(), starts: [] };
    // Opened, a member whose children are not counted yet has them counted, and its open members found, level by level.
    const unknown = node.dense ? !node.dense.counts && (!node.descendants || this.explicitBelow(path)) : node.total < 0;
    if (can && unknown) {
      let open = [node];
      for (let depth = path.length; depth < this.options.levels.length && open.length; depth++) {
        await this.expand(open, depth);
        open = open.flatMap((n) => this.frontier(n));
      }
    }
    this.shut(this.root);
    this.measure(this.root);
  }

  /** Closes for good the open members found to have no children: only `nonEmpty` leaves a member none. */
  private shut(node: AxisNode) {
    node.opened = node.opened.filter((child) => {
      if (child.total !== 0) {
        this.shut(child);
        return true;
      }
      child.open = false;
      this.bare.add(JSON.stringify(child.member.path));
      return false;
    });
  }

  /**
   * The place of the line a key names (`placeKey`): a member known, its total, the grand total, or the member at a place
   * not read yet (its key holds `{ loading: place }`); -1 for a member not known.
   */
  indexOf(key: string): number {
    const bar = key.indexOf('|');
    const last = key.lastIndexOf('|');
    if (bar < 0 || last <= bar) return -1;
    const kind = key.slice(0, bar);
    const measure = Number(key.slice(last + 1));
    let path: unknown[];
    try {
      path = JSON.parse(key.slice(bar + 1, last)) as unknown[];
    } catch {
      return -1;
    }
    const through = Math.max(0, measure);
    if (kind === 'grand') {
      const before = this.before(this.root).reduce((sum, p) => sum + p.lines, 0);
      return before ? through : before + this.root.childLines + through;
    }
    const tail = path[path.length - 1];
    if (tail && typeof tail === 'object' && 'loading' in tail) {
      const parent = this.nodeAt(path.slice(0, -1));
      const index = Number((tail as { loading: unknown }).loading);
      if (!parent || !parent.open || !(index >= 0 && index < Math.max(1, parent.total))) return -1;
      // A line of a part of children open by default not read yet: its place in the part.
      if (parent.dense && 'line' in tail) {
        const line = Number((tail as { line: unknown }).line);
        return Number.isInteger(line) && line >= 0 ? this.childStart(parent, index) + line : -1;
      }
      return this.childStart(parent, index) + through;
    }
    const node = this.nodeAt(path);
    if (!node || node === this.root) return -1;
    const start = this.startOf(node);
    if (kind === 'member') {
      if (!node.open) return start + through;
      // An open member's own line is its heading line, in the tree layout.
      return this.before(node).some((p) => p.kind === 'header') ? start : -1;
    }
    if (kind !== 'total' || !node.open) return -1;
    let at = start;
    for (const p of this.before(node)) {
      if (p.kind === 'total') return at + through;
      at += p.lines;
    }
    at += node.childLines;
    for (const p of this.after(node)) if (p.kind === 'total') return at + through;
    return -1;
  }

  /**
   * Keeps every part read (`true`) until it is let go of as often (`false`): the parts of a copy stay until it is made,
   * those of an export's run until it is written. Let go of by all, the parts past `cacheBlocks` go.
   */
  hold(on: boolean) {
    this.holds = Math.max(0, this.holds + (on ? 1 : -1));
    if (!this.holds) this.forget();
  }

  /** Keeps the members these keys name through `cacheBlocks`: the active cell, the corners of the cell ranges. */
  pin(keys: readonly string[]) {
    this.pinned.clear();
    for (const key of keys) {
      const bar = key.indexOf('|');
      const last = key.lastIndexOf('|');
      if (bar >= 0 && last > bar) this.pinned.add(key.slice(bar + 1, last));
    }
  }

  /** Stops what it reads. */
  dispose() {
    this.controller.abort();
    this.parts.abort();
  }

  /** The first line of a member: its parent's first line of children and the lines of the children before it. */
  private startOf(node: AxisNode): number {
    if (!node.parent) return 0;
    return this.childStart(node.parent, node.index);
  }

  /** Where the child at a place of an open member starts. */
  private childStart(parent: AxisNode, index: number): number {
    const own = parent.parent ? this.startOf(parent) : 0;
    const before = this.before(parent).reduce((sum, p) => sum + p.lines, 0);
    const dense = parent.dense;
    if (dense) {
      // Among children open by default: the start of its part, and the lines of the children before it there.
      const k = Math.floor(index / this.options.block);
      let offset = dense.starts[k]?.line ?? 0;
      for (let i = k * this.options.block; i < index; i++) offset += parent.known.get(i)?.lines ?? this.options.unit;
      return own + before + offset;
    }
    const opened = parent.opened;
    let lo = 0;
    let hi = opened.length - 1;
    let k = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (opened[mid].index <= index) {
        k = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    let offset: number;
    if (k < 0) offset = index * this.options.unit;
    else if (opened[k].index === index) offset = parent.starts[k].line;
    else offset = parent.starts[k].line + opened[k].lines + (index - opened[k].index - 1) * this.options.unit;
    return own + before + offset;
  }

  /** The data layer's levels down to `n`. */
  private dataLevels(n: number): data.PivotLevel<T>[] {
    return this.options.levels.slice(0, Math.min(n, this.options.levels.length)).map((l) => l.level);
  }

  private isOpen(path: readonly unknown[]): boolean {
    if (path.length >= this.options.levels.length) return false;
    return this.explicit.get(JSON.stringify(path))?.open ?? this.options.levels[path.length - 1].open;
  }

  /** Whether the members of a level (0 the top one) are open by default and have a level below: their parent is placed by counts. */
  private denseAt(level: number): boolean {
    const levels = this.options.levels;
    return level + 1 < levels.length && levels[level].open && !levels[level].order && !this.options.emptyParents && !!this.options.counts;
  }

  /** The levels below the members of a level open by default that counts reach: those open by default after it, and the closed one after them. */
  private run(level: number): number {
    let last = level;
    while (this.denseAt(last + 1)) last++;
    return last + 1 - level;
  }

  /** The lines and places an open member of a level shows itself, before and after its children (see `before`, `after`). */
  private own(level: number): { lines: number; positions: number } {
    const o = this.options;
    const totals = o.levels[level].totals;
    const items = [...(o.tree ? [totals && o.prior ? o.unit : 1] : totals && o.prior ? [o.unit] : []), ...(totals && !o.prior ? [o.unit] : [])];
    return { lines: items.reduce((sum, n) => sum + n, 0), positions: items.length };
  }

  /**
   * The lines and places of members counted level by level from a level open by default (`counts`, as `loadPivotBlocks`
   * gives them): those of the open levels show themselves, those of the last level stand closed.
   */
  private counted(level: number, counts: readonly number[]): { lines: number; positions: number } {
    const last = counts.length - 1;
    let lines = (counts[last] ?? 0) * this.options.unit;
    let positions = counts[last] ?? 0;
    for (let j = 0; j < last; j++) {
      const own = this.own(level + j);
      lines += counts[j] * own.lines;
      positions += counts[j] * own.positions;
    }
    return { lines, positions };
  }

  /** Whether members opened or closed one by one stand below a member. */
  private explicitBelow(path: readonly unknown[]): boolean {
    const id = JSON.stringify(path);
    for (const e of this.explicit.values()) if (e.path.length > path.length && JSON.stringify(e.path.slice(0, path.length)) === id) return true;
    return false;
  }

  /** The open members below one that the next round of `prepare` and `setOpen` reads further. */
  private frontier(node: AxisNode): AxisNode[] {
    if (!node.dense) return node.opened;
    return [...node.known.values()].filter((child) => child.open && this.explicitBelow(child.member.path));
  }

  /**
   * The number of children and the open children of members of one depth: their children come whole where their level
   * opens whole or is ordered here, else they are counted and the children opened one by one are found by their paths.
   */
  private async expand(nodes: readonly AxisNode[], depth: number): Promise<void> {
    const levels = this.options.levels;
    const level = levels[depth];
    const deeper = depth + 1 < levels.length;
    const signal = this.controller.signal;
    const whole = nodes.filter(() => !!level.order || (deeper && level.open && (!!this.options.emptyParents || !this.options.counts)));
    const dense = whole.length ? [] : nodes.filter(() => this.denseAt(depth));
    const paged = nodes.filter((n) => !whole.includes(n) && !dense.includes(n));
    const tasks: Promise<void>[] = [];
    if (dense.length) tasks.push(this.expandDense(dense, depth, signal));
    if (whole.length) {
      tasks.push(
        this.source.members(this.dataLevels(depth + 2), whole.map((n) => ({ parent: n.member.path })), { childCounts: deeper, sortBySummary: level.summary }, signal).then((r) => {
          if (!signal.aborted) r.slices.forEach((slice, i) => this.fill(whole[i], slice, 0, true));
        }),
      );
    }
    // A member whose children are not counted yet has its first part read: its answer counts them too.
    const counted = paged.filter((n) => n.total < 0);
    if (counted.length) {
      const block = this.options.block;
      const childCounts = !!this.options.emptyParents && deeper;
      tasks.push(
        this.source.members(this.dataLevels(depth + (childCounts ? 2 : 1)), counted.map((n) => ({ parent: n.member.path, skip: 0, take: block })), { sortBySummary: level.summary, ...(childCounts ? { childCounts } : {}) }, signal).then((r) => {
          if (!signal.aborted) r.slices.forEach((slice, i) => this.fill(counted[i], slice, 0, false));
        }),
      );
    }
    const find = deeper ? paged.flatMap((parent) => this.openedBelow(parent)) : [];
    if (find.length) {
      tasks.push(
        this.source.members(this.dataLevels(depth + 1), [{ parent: paged[0].member.path, take: 0 }], { find, sortBySummary: level.summary }, signal).then((r) => {
          (r.found ?? []).forEach((index, i) => {
            if (index < 0) return;
            const path = find[i];
            const parent = paged.find((p) => JSON.stringify(p.member.path) === JSON.stringify(path.slice(0, depth)))!;
            const node = parent.known.get(index) ?? new AxisNode({ key: path[depth], path, count: 0 }, parent);
            node.index = index;
            node.open = true;
            this.know(parent, index, node);
            if (!parent.opened.includes(node)) parent.opened.push(node);
          });
        }),
      );
    }
    await Promise.all(tasks);
    for (const n of nodes) n.opened.sort((a, b) => a.index - b.index);
  }

  /**
   * Members whose children are open by default: what stands below each part of their children is counted, and the
   * children above members opened or closed one by one are found, their parts read and kept.
   */
  private async expandDense(nodes: readonly AxisNode[], depth: number, signal: AbortSignal): Promise<void> {
    const level = this.options.levels[depth];
    const block = this.options.block;
    for (const node of nodes) node.dense ??= { counts: null, kept: new Set(), starts: [] };
    const find = new Map<string, unknown[]>();
    for (const e of this.explicit.values()) {
      if (e.path.length <= depth) continue;
      const parent = nodes.find((n) => JSON.stringify(n.member.path) === JSON.stringify(e.path.slice(0, depth)));
      if (parent) find.set(JSON.stringify(e.path.slice(0, depth + 1)), [...e.path.slice(0, depth + 1)]);
    }
    // The first part of each comes first, with the number of all: where it holds every child its counts are its own,
    // and the counts of the parts are read only where there are more.
    const counting = (async () => {
      const uncounted = nodes.filter((n) => !n.dense!.counts);
      const first = uncounted.filter((n) => !n.blocks.has(0));
      if (first.length) await this.readParts(new Map(first.map((n) => [n, new Set([0])])));
      if (signal.aborted) return;
      const more = uncounted.filter((n) => !n.dense!.counts);
      if (more.length) await this.countBlocks(more, depth, signal);
    })();
    const paths = [...find.values()];
    const places = paths.length ? this.source.members(this.dataLevels(depth + 1), [{ parent: nodes[0].member.path, take: 0 }], { find: paths, sortBySummary: level.summary }, signal) : null;
    const [, found] = await Promise.all([counting, places]);
    if (signal.aborted || !found) return;
    // The parts that hold them, read with what stands below their children, and kept.
    const wanted = new Map<AxisNode, Set<number>>();
    (found.found ?? []).forEach((index, i) => {
      if (index < 0) return;
      const parent = nodes.find((n) => JSON.stringify(n.member.path) === JSON.stringify(paths[i].slice(0, depth)))!;
      const k = Math.floor(index / block);
      parent.dense!.kept.add(k);
      if (!parent.blocks.has(k)) wanted.set(parent, (wanted.get(parent) ?? new Set<number>()).add(k));
    });
    if (wanted.size) await this.readParts(wanted);
  }

  /** The children of a member opened one by one, on the parent's own keys. */
  private openedBelow(parent: AxisNode): unknown[][] {
    const depth = parent.member.path.length;
    const id = JSON.stringify(parent.member.path);
    const out: unknown[][] = [];
    for (const e of this.explicit.values()) {
      if (e.open && e.path.length === depth + 1 && JSON.stringify(e.path.slice(0, depth)) === id) out.push([...parent.member.path, e.path[depth]]);
    }
    return out;
  }

  /** Takes the members of a slice read from `skip`: whole, they are every child, in the order the level gives here. */
  private fill(parent: AxisNode, slice: data.PivotSliceResult, skip: number, whole: boolean) {
    parent.total = slice.total;
    const level = this.options.levels[parent.member.path.length];
    const members = whole && level.order ? [...slice.members].sort((a, b) => level.order!(a, b)) : slice.members;
    if (whole) {
      parent.whole = true;
      parent.opened = [];
    }
    members.forEach((m, i) => {
      const index = skip + i;
      const node = parent.known.get(index) ?? new AxisNode(m, parent);
      node.member = { key: m.key, path: m.path, count: m.count };
      node.values = m.values;
      node.index = index;
      node.read = true;
      this.know(parent, index, node);
      // A member whose children are all left out stands as one that does not open (see `shut`).
      if (m.childCount === 0 && m.path.length < this.options.levels.length) this.bare.add(JSON.stringify(m.path));
      if (whole) {
        node.open = this.isOpen(m.path);
        if (node.open) {
          if (m.childCount !== undefined) node.total = m.childCount;
          parent.opened.push(node);
        }
      } else if (parent.dense) {
        // A child of a member open by default is open too, unless closed one by one; what stands below it came with it.
        node.open = this.isOpen(m.path);
        if (m.descendants) {
          node.descendants = [...m.descendants];
          node.total = m.descendants[0] ?? 0;
        }
        if (this.denseAt(m.path.length)) node.dense ??= { counts: null, kept: new Set(), starts: [] };
      }
      this.read(m.path, m.values);
    });
    if (!whole) parent.blocks.set(Math.floor(skip / this.options.block), ++this.used);
    // A first part of children open by default that holds them all gives their counts: no other part to place.
    const dense = parent.dense;
    if (dense && !dense.counts && !whole && skip === 0 && slice.total <= this.options.block) {
      const below = this.run(parent.member.path.length);
      const sums = new Array<number>(below + 1).fill(0);
      sums[0] = members.length;
      for (const m of members) m.descendants?.forEach((n, j) => (sums[j + 1] += n));
      dense.counts = members.length ? [sums] : [];
    }
  }

  /** Lets go of the parts used longest ago, past `cacheBlocks`: their closed members are read again when wanted. */
  private forget() {
    if (this.holds) return;
    const blocks: { parent: AxisNode; block: number; used: number }[] = [];
    // A part of children open by default counts as used when the parts below it were: it goes after them, as they go
    // with it. Returns the latest use of the parts at a member and below.
    const visit = (node: AxisNode): number => {
      const below = new Map<number, number>();
      let latest = 0;
      for (const child of node.dense ? [...node.known.values()].filter((c) => c.open) : node.opened) {
        const used = visit(child);
        latest = Math.max(latest, used);
        if (node.dense) {
          const k = Math.floor(child.index / this.options.block);
          below.set(k, Math.max(below.get(k) ?? 0, used));
        }
      }
      if (!node.whole) {
        for (const [block, own] of node.blocks) {
          const used = Math.max(own, below.get(block) ?? 0);
          latest = Math.max(latest, used);
          if (!node.dense?.kept.has(block)) blocks.push({ parent: node, block, used });
        }
      }
      return latest;
    };
    visit(this.root);
    // Counted in members: the parts of members with few children are many and small.
    const size = (b: { parent: AxisNode; block: number }) => Math.max(0, Math.min(this.options.block, b.parent.total - b.block * this.options.block));
    const limit = this.options.cacheBlocks * this.options.block;
    let held = blocks.reduce((sum, b) => sum + size(b), 0);
    if (held <= limit) return;
    blocks.sort((a, b) => a.used - b.used);
    let placed = false;
    for (const { parent, block, used } of blocks) {
      // What is asked for now stays, however much it is: let go of, it would be asked for again at once.
      if (held <= limit || used > this.since) break;
      const from = block * this.options.block;
      const nodes: AxisNode[] = [];
      for (let index = from; index < from + this.options.block; index++) {
        const node = parent.known.get(index);
        if (node) nodes.push(node);
      }
      if (parent.dense) {
        // A part of children open by default goes whole, what stands below them too, its counts taking its place again;
        // unless it holds a member kept (the active cell, a corner of a range).
        if (nodes.some((n) => this.holdsPinned(n))) continue;
        held -= size({ parent, block });
        parent.blocks.delete(block);
        for (const node of nodes) {
          parent.known.delete(node.index);
          this.unknow(node);
        }
        placed = true;
        continue;
      }
      held -= size({ parent, block });
      parent.blocks.delete(block);
      for (const node of nodes) {
        const id = JSON.stringify(node.member.path);
        if (node.open || this.pinned.has(id)) continue;
        parent.known.delete(node.index);
        if (this.byPath.get(id) === node) this.byPath.delete(id);
      }
    }
    if (placed) this.measure(this.root);
  }

  /** Whether a member or one below it is kept through `cacheBlocks` (see `pin`). */
  private holdsPinned(node: AxisNode): boolean {
    if (this.pinned.has(JSON.stringify(node.member.path))) return true;
    for (const child of node.known.values()) if (this.holdsPinned(child)) return true;
    return false;
  }

  /** Forgets a member and every member known below it. */
  private unknow(node: AxisNode) {
    const id = JSON.stringify(node.member.path);
    if (this.byPath.get(id) === node) this.byPath.delete(id);
    for (const child of node.known.values()) this.unknow(child);
  }

  /** A member known by its path. */
  private nodeAt(path: readonly unknown[]): AxisNode | null {
    return path.length ? (this.byPath.get(JSON.stringify(path)) ?? null) : this.root;
  }

  /** Takes a member as known under its parent, at its place. */
  private know(parent: AxisNode, index: number, node: AxisNode) {
    parent.known.set(index, node);
    this.byPath.set(JSON.stringify(node.member.path), node);
  }

  /** The lines and places of a member and of what it shows below it, its open children measured first. */
  private measure(node: AxisNode) {
    const unit = this.options.unit;
    if (node !== this.root && !node.open) {
      node.lines = unit;
      node.positions = 1;
      return;
    }
    if (node.dense) this.measureDense(node, node.dense);
    else {
      let lines = 0;
      let positions = 0;
      node.starts = [];
      for (const child of node.opened) {
        this.measure(child);
        node.starts.push({ line: child.index * unit + lines, position: child.index + positions });
        lines += child.lines - unit;
        positions += child.positions - 1;
      }
      const total = Math.max(0, node.total);
      node.childLines = total * unit + lines;
      node.childPositions = total + positions;
    }
    const own = [...this.before(node), ...this.after(node)];
    node.lines = node.childLines + own.reduce((sum, p) => sum + p.lines, 0);
    node.positions = node.childPositions + own.length;
  }

  /**
   * The lines of the children of a member open by default: a part read adds up its children, a part not read is worked
   * out from its counts; without counts yet, from the member's own (`descendants`).
   */
  private measureDense(node: AxisNode, dense: Dense) {
    const level = node.member.path.length;
    dense.starts = [];
    if (!dense.counts) {
      const c = this.counted(level, node.descendants ?? [0]);
      node.childLines = c.lines;
      node.childPositions = c.positions;
      return;
    }
    const block = this.options.block;
    let lines = 0;
    let positions = 0;
    dense.counts.forEach((counts, k) => {
      dense.starts.push({ line: lines, position: positions });
      if (node.blocks.has(k)) {
        const end = Math.min(node.total, (k + 1) * block);
        for (let index = k * block; index < end; index++) {
          const child = node.known.get(index)!;
          this.measure(child);
          lines += child.lines;
          positions += child.positions;
        }
      } else {
        const c = this.counted(level, counts);
        lines += c.lines;
        positions += c.positions;
      }
    });
    node.childLines = lines;
    node.childPositions = positions;
  }

  /** The lines a member shows before its children: the grand total first, an open member's heading line or total. */
  private before(node: AxisNode): { kind: PivotLine['kind']; lines: number }[] {
    const o = this.options;
    if (node === this.root) return o.grand && (o.prior || !o.levels.length) ? [{ kind: 'grand', lines: o.unit }] : [];
    const own = o.levels[node.member.path.length - 1].totals;
    if (o.tree) return own && o.prior ? [{ kind: 'total', lines: o.unit }] : [{ kind: 'header', lines: 1 }];
    return own && o.prior ? [{ kind: 'total', lines: o.unit }] : [];
  }

  /** The lines a member shows after its children: its total, the grand total last. */
  private after(node: AxisNode): { kind: PivotLine['kind']; lines: number }[] {
    const o = this.options;
    if (node === this.root) return o.grand && !o.prior && o.levels.length ? [{ kind: 'grand', lines: o.unit }] : [];
    const own = o.levels[node.member.path.length - 1].totals;
    return own && !o.prior ? [{ kind: 'total', lines: o.unit }] : [];
  }

  /** Where a line stands, found down from the top through the open members. */
  private locate(i: number): Located {
    const unit = this.options.unit;
    const chain: { node: AxisNode; start: number }[] = [];
    let node = this.root;
    let offset = i;
    let line = 0;
    let position = 0;
    const own = (member: data.PivotMember, p: { kind: PivotLine['kind']; lines: number }): Located => {
      const measure = p.kind === 'header' || unit <= 1 ? -1 : offset;
      return { line: { member, kind: p.kind, measure, position }, start: line, span: p.lines, chain: [...chain], leaf: null, missing: false };
    };
    walk: for (;;) {
      for (const p of this.before(node)) {
        if (offset < p.lines) return own(node.member, p);
        offset -= p.lines;
        line += p.lines;
        position++;
      }
      if (offset < node.childLines) {
        chain.push({ node, start: line });
        if (node.dense) {
          const dense = node.dense;
          const block = this.options.block;
          // A line of a part not read yet, or of a member whose counts are not read yet: one loading line each.
          const waiting = (k: number, from: { line: number; position: number }): Located => ({
            line: { member: { key: undefined, path: [...node.member.path, { loading: Math.max(0, k) * block, line: offset - from.line }], count: 0 }, kind: 'loading', measure: -1, position: position + from.position },
            start: line + offset,
            span: 1,
            chain,
            leaf: null,
            missing: true,
            dense: { node, block: k, line: offset - from.line },
          });
          if (!dense.counts) return waiting(-1, { line: 0, position: 0 });
          let lo = 0;
          let hi = dense.starts.length - 1;
          let k = 0;
          while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (dense.starts[mid].line <= offset) {
              k = mid;
              lo = mid + 1;
            } else hi = mid - 1;
          }
          if (!node.blocks.has(k)) return waiting(k, dense.starts[k]);
          let at = dense.starts[k].line;
          let pos = dense.starts[k].position;
          const end = Math.min(node.total, (k + 1) * block);
          for (let index = k * block; index < end; index++) {
            const child = node.known.get(index)!;
            if (offset < at + child.lines) {
              if (child.open) {
                offset -= at;
                line += at;
                position += pos;
                node = child;
                continue walk;
              }
              const measure = unit > 1 ? (offset - at) % unit : -1;
              return { line: { member: child.member, kind: 'member', measure, position: position + pos }, start: line + at, span: unit, chain, leaf: { parent: node, index }, missing: !child.read };
            }
            at += child.lines;
            pos += child.positions;
          }
          throw new RangeError(`no line ${i} among the children of ${JSON.stringify(node.member.path)}`);
        }
        const starts = node.starts;
        let lo = 0;
        let hi = starts.length - 1;
        let k = -1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (starts[mid].line <= offset) {
            k = mid;
            lo = mid + 1;
          } else hi = mid - 1;
        }
        let from = { line: 0, position: 0, index: 0 };
        if (k >= 0) {
          const s = starts[k];
          const child = node.opened[k];
          if (offset < s.line + child.lines) {
            offset -= s.line;
            line += s.line;
            position += s.position;
            node = child;
            continue;
          }
          from = { line: s.line + child.lines, position: s.position + child.positions, index: child.index + 1 };
        }
        const leaf = Math.floor((offset - from.line) / unit);
        const index = from.index + leaf;
        const measure = unit > 1 ? (offset - from.line) % unit : -1;
        const child = node.known.get(index);
        const start = line + from.line + leaf * unit;
        const at = position + from.position + leaf;
        const leafOf = { parent: node, index };
        if (child?.read) return { line: { member: child.member, kind: 'member', measure, position: at }, start, span: unit, chain, leaf: leafOf, missing: false };
        const member = child?.member ?? { key: undefined, path: [...node.member.path, { loading: index }], count: 0 };
        return { line: { member, kind: child ? 'member' : 'loading', measure, position: at }, start, span: unit, chain, leaf: leafOf, missing: true };
      }
      offset -= node.childLines;
      line += node.childLines;
      position += node.childPositions;
      for (const p of this.after(node)) {
        if (offset < p.lines) return own(node.member, p);
        offset -= p.lines;
        line += p.lines;
        position++;
      }
      throw new RangeError(`no line ${i} on an axis of ${this.length}`);
    }
  }

  /** Whether a member's own cell opens: `false` for a closed member with a level below; `null` otherwise. */
  private openOf(line: PivotWindowLine): boolean | null {
    if (line.kind !== 'member' || line.member.path.length >= this.options.levels.length) return null;
    return this.bare.has(JSON.stringify(line.member.path)) ? null : false;
  }
}
