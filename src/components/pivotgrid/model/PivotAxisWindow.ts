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
  members(levels: readonly data.PivotLevel<T>[], slices: readonly data.PivotSlice[], more: { childCounts?: boolean; find?: readonly (readonly unknown[])[]; sortBySummary?: data.PivotSummarySort<T> }, signal: AbortSignal): Promise<data.PivotMembersResult>;
  counts(levels: readonly data.PivotLevel<T>[], paths: readonly (readonly unknown[])[], signal: AbortSignal): Promise<data.PivotCountsResult>;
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
  /** The parts kept: those used longest ago go first. */
  readonly cacheBlocks: number;
  /** The members opened or closed one by one, by their paths. */
  readonly explicit: readonly { readonly path: readonly unknown[]; readonly open: boolean }[];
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

  constructor(
    public member: data.PivotMember,
    readonly parent: AxisNode | null,
  ) {}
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
      open = open.flatMap((node) => node.opened);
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
    const wanted = new Map<AxisNode, Set<number>>();
    for (let i = Math.max(0, first); i < Math.min(end, this.length); i++) {
      const at = this.locate(i);
      if (!at.leaf) continue;
      const block = Math.floor(at.leaf.index / this.options.block);
      if (at.missing) {
        const blocks = wanted.get(at.leaf.parent) ?? new Set<number>();
        blocks.add(block);
        wanted.set(at.leaf.parent, blocks);
      } else if (at.leaf.parent.blocks.has(block)) {
        // A part in view is used now: it stays longest.
        at.leaf.parent.blocks.set(block, ++this.used);
      }
    }
    return this.readParts(wanted);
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
    const reads = [...byDepth].map(async ([depth, slices]) => {
      try {
        const level = this.options.levels[depth];
        const r = await this.source.members(this.dataLevels(depth + 1), slices, { sortBySummary: level.summary }, parts.signal);
        if (parts.signal.aborted) return;
        r.slices.forEach((slice, i) => this.fill(parents.get(depth)![i], slice, slices[i].skip ?? 0, false));
        came = true;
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
    parent.opened = can ? [...parent.opened, node].sort((a, b) => a.index - b.index) : parent.opened.filter((n) => n !== node);
    if (can && node.total < 0) {
      let open = [node];
      for (let depth = path.length; depth < this.options.levels.length && open.length; depth++) {
        await this.expand(open, depth);
        open = open.flatMap((n) => n.opened);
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
      if (!parent || !parent.open || !(index >= 0 && index < parent.total)) return -1;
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

  /**
   * The number of children and the open children of members of one depth: their children come whole where their level
   * opens whole or is ordered here, else they are counted and the children opened one by one are found by their paths.
   */
  private async expand(nodes: readonly AxisNode[], depth: number): Promise<void> {
    const levels = this.options.levels;
    const level = levels[depth];
    const deeper = depth + 1 < levels.length;
    const signal = this.controller.signal;
    const whole = nodes.filter(() => !!level.order || (deeper && level.open));
    const paged = nodes.filter((n) => !whole.includes(n));
    const tasks: Promise<void>[] = [];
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
      tasks.push(
        this.source.members(this.dataLevels(depth + 1), counted.map((n) => ({ parent: n.member.path, skip: 0, take: block })), { sortBySummary: level.summary }, signal).then((r) => {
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
      if (whole) {
        node.open = this.isOpen(m.path);
        if (node.open) {
          if (m.childCount !== undefined) node.total = m.childCount;
          parent.opened.push(node);
        }
      }
      this.read(m.path, m.values);
    });
    if (!whole) parent.blocks.set(Math.floor(skip / this.options.block), ++this.used);
  }

  /** Lets go of the parts used longest ago, past `cacheBlocks`: their closed members are read again when wanted. */
  private forget() {
    if (this.holds) return;
    const blocks: { parent: AxisNode; block: number; used: number }[] = [];
    const visit = (node: AxisNode) => {
      if (!node.whole) for (const [block, used] of node.blocks) blocks.push({ parent: node, block, used });
      for (const child of node.opened) visit(child);
    };
    visit(this.root);
    if (blocks.length <= this.options.cacheBlocks) return;
    blocks.sort((a, b) => a.used - b.used);
    for (const { parent, block } of blocks.slice(0, blocks.length - this.options.cacheBlocks)) {
      parent.blocks.delete(block);
      const from = block * this.options.block;
      for (let index = from; index < from + this.options.block; index++) {
        const node = parent.known.get(index);
        const id = node && JSON.stringify(node.member.path);
        if (!node || node.open || this.pinned.has(id!)) continue;
        parent.known.delete(index);
        if (this.byPath.get(id!) === node) this.byPath.delete(id!);
      }
    }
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
    const own = [...this.before(node), ...this.after(node)];
    node.lines = node.childLines + own.reduce((sum, p) => sum + p.lines, 0);
    node.positions = node.childPositions + own.length;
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
    for (;;) {
      for (const p of this.before(node)) {
        if (offset < p.lines) return own(node.member, p);
        offset -= p.lines;
        line += p.lines;
        position++;
      }
      if (offset < node.childLines) {
        chain.push({ node, start: line });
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
