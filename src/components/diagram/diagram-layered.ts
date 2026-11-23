/**
 * A node of a layered layout in the layout's own axes: its size across the layers (the way a layer runs) and along
 * them (the way the connections run).
 */
export interface LayerItem {
  cross: number;
  rank: number;
}

/**
 * A connection between two items, by their places in the list, and where it meets each of them: the share of the way
 * across the item, `0.5` for its middle.
 */
export interface LayerLink {
  source: number;
  target: number;
  sourceShare: number;
  targetShare: number;
}

/** Where a layered layout puts the items and the lines that run past layers, in its own axes. */
export interface LayerPlan {
  /** The middle of each item across the layers. */
  cross: number[];
  /** Where each item starts along the layers. */
  rank: number[];
  /** For each link that runs past a layer, the points it passes the layers at, from its source; `null` for the others. */
  routes: ({ cross: number; rank: number }[] | null)[];
  /** How far the layout reaches along the layers. */
  extent: number;
}

/** The most items of a group whose layers are made the best way; a larger group takes the longest path, which is quicker. */
const MOST_FOR_BEST = 2000;
/** How many sweeps over the layers look for fewer crossings, and how many in a row may find none before they stop. */
const SWEEPS = 24;
const IDLE_SWEEPS = 4;
/** How many rounds move the items towards the items they connect to. */
const ROUNDS = 8;
/**
 * A graph with more vertices than this (items and the points of long links) is laid out in fewer sweeps and rounds,
 * and without the swaps of neighbours, so a large one still takes a moment, not many.
 */
const LARGE = 20000;
/** How far a port off the middle of an item counts, in places of a layer, when the order is chosen. */
const SHARE_PULL = 0.9;

/** A link of the layered graph: one layer apart, between items or the points a long link passes the layers at. */
interface Segment {
  upper: number;
  lower: number;
  upperShare: number;
  lowerShare: number;
  weight: number;
}

/** The layered graph of one group of connected items. */
interface Graph {
  /** For each vertex: its layer, its size across and along, and the item it stands for (`-1` for a point of a link). */
  layer: number[];
  cross: number[];
  rank: number[];
  item: number[];
  segments: Segment[];
  /** The segments above and below each vertex. */
  ups: number[][];
  downs: number[][];
  /** For each link of the group, by its place in the whole list: the vertices of its points, from the source; whether it was turned round. */
  chains: Map<number, { points: number[]; turned: boolean }>;
  layers: number[][];
}

/**
 * Lays items out in layers that every link runs across in the same way: the links that close a cycle are turned round,
 * the layers keep the links as short as they can be, long links pass each layer at a point of their own, the order in
 * each layer crosses as few links as it can, and each item stands near the items it links to. Groups of items that do
 * not link to each other stand side by side; items with no link at all stand in rows after them.
 */
export function layeredPlan(items: readonly LayerItem[], links: readonly LayerLink[], nodeGap: number, layerGap: number): LayerPlan {
  const n = items.length;
  const plan: LayerPlan = { cross: new Array(n).fill(0), rank: new Array(n).fill(0), routes: links.map(() => null), extent: 0 };
  if (!n) return plan;
  const groups = groupsOf(n, links);
  const graphs: { members: number[]; graph: Graph; x: number[] }[] = [];
  const alone: number[] = [];
  for (const members of groups) {
    const local = new Map(members.map((item, k) => [item, k]));
    const own = links.map((link, k) => ({ link, k })).filter(({ link }) => link.source !== link.target && local.has(link.source));
    if (!own.length) {
      alone.push(...members);
      continue;
    }
    const graph = graphOf(members, local, own, items);
    order(graph);
    graphs.push({ members, graph, x: place(graph, nodeGap) });
  }
  // Every group takes the same layers: the thickness of a layer is that of its thickest item in any group.
  const thickness: number[] = [];
  for (const { graph } of graphs) {
    graph.layers.forEach((layer, k) => {
      for (const v of layer) thickness[k] = Math.max(thickness[k] ?? 0, graph.item[v] >= 0 ? graph.rank[v] : 0);
    });
  }
  const starts: number[] = [];
  let at = 0;
  for (let k = 0; k < thickness.length; k++) {
    starts.push(at);
    at += (thickness[k] ?? 0) + layerGap;
  }
  let offset = 0;
  for (const { graph, x } of graphs) {
    // The group's left edge: the leftmost of its items and points.
    let left = Infinity;
    let right = -Infinity;
    graph.layer.forEach((_, v) => {
      left = Math.min(left, x[v] - graph.cross[v] / 2);
      right = Math.max(right, x[v] + graph.cross[v] / 2);
    });
    const shift = offset - left;
    graph.layer.forEach((k, v) => {
      const item = graph.item[v];
      if (item < 0) return;
      plan.cross[item] = x[v] + shift;
      plan.rank[item] = starts[k] + ((thickness[k] ?? 0) - graph.rank[v]) / 2;
      plan.extent = Math.max(plan.extent, plan.rank[item] + graph.rank[v]);
    });
    for (const [link, chain] of graph.chains) {
      if (!chain.points.length) continue;
      const points = chain.points.map((v) => ({ cross: x[v] + shift, rank: starts[graph.layer[v]] + (thickness[graph.layer[v]] ?? 0) / 2 }));
      plan.routes[link] = chain.turned ? points.reverse() : points;
    }
    offset += right - left + nodeGap;
  }
  // The items with no link stand in rows after the groups, as many in a row as make the block about square.
  if (alone.length) {
    const columns = Math.ceil(Math.sqrt(alone.length));
    const widths: number[] = [];
    const heights: number[] = [];
    alone.forEach((item, k) => {
      widths[k % columns] = Math.max(widths[k % columns] ?? 0, items[item].cross);
      heights[Math.floor(k / columns)] = Math.max(heights[Math.floor(k / columns)] ?? 0, items[item].rank);
    });
    const lefts: number[] = [];
    for (let c = 0, x = offset; c < widths.length; c++) {
      lefts.push(x);
      x += widths[c] + nodeGap;
    }
    const tops: number[] = [];
    for (let r = 0, y = 0; r < heights.length; r++) {
      tops.push(y);
      y += heights[r] + layerGap;
    }
    alone.forEach((item, k) => {
      const c = k % columns;
      const r = Math.floor(k / columns);
      plan.cross[item] = lefts[c] + widths[c] / 2;
      plan.rank[item] = tops[r] + (heights[r] - items[item].rank) / 2;
      plan.extent = Math.max(plan.extent, plan.rank[item] + items[item].rank);
    });
  }
  return plan;
}

/** The items in groups that link to each other, each group in the order of the items, the groups by their first item. */
function groupsOf(n: number, links: readonly LayerLink[]): number[][] {
  const root = Array.from({ length: n }, (_, k) => k);
  const find = (k: number): number => {
    while (root[k] !== k) {
      root[k] = root[root[k]];
      k = root[k];
    }
    return k;
  };
  for (const link of links) {
    const a = find(link.source);
    const b = find(link.target);
    if (a !== b) root[Math.max(a, b)] = Math.min(a, b);
  }
  const groups = new Map<number, number[]>();
  for (let k = 0; k < n; k++) {
    const r = find(k);
    let group = groups.get(r);
    if (!group) groups.set(r, (group = []));
    group.push(k);
  }
  return [...groups.values()];
}

/** The layered graph of a group: the links that close a cycle turned round, the layers made, a point for each layer a link passes. */
function graphOf(members: readonly number[], local: ReadonlyMap<number, number>, own: readonly { link: LayerLink; k: number }[], items: readonly LayerItem[]): Graph {
  const n = members.length;
  const arcs = own.map(({ link }) => ({ u: local.get(link.source)!, v: local.get(link.target)! }));
  const turned = turnedRound(n, arcs);
  const way = arcs.map((a, k) => (turned[k] ? { u: a.v, v: a.u } : a));
  const layerOf = n > MOST_FOR_BEST ? longestPath(n, merged(way)) : bestLayers(n, merged(way));
  const g: Graph = { layer: [], cross: [], rank: [], item: [], segments: [], ups: [], downs: [], chains: new Map(), layers: [] };
  const vertex = (layer: number, cross: number, rank: number, item: number): number => {
    g.layer.push(layer);
    g.cross.push(cross);
    g.rank.push(rank);
    g.item.push(item);
    g.ups.push([]);
    g.downs.push([]);
    return g.layer.length - 1;
  };
  members.forEach((item, k) => vertex(layerOf[k], items[item].cross, items[item].rank, item));
  const join = (upper: number, lower: number, upperShare: number, lowerShare: number): void => {
    g.segments.push({ upper, lower, upperShare, lowerShare, weight: 1 });
    g.downs[upper].push(g.segments.length - 1);
    g.ups[lower].push(g.segments.length - 1);
  };
  own.forEach(({ link, k }, a) => {
    const { u, v } = way[a];
    // The share at each end of the way the link now runs.
    const upperShare = turned[a] ? link.targetShare : link.sourceShare;
    const lowerShare = turned[a] ? link.sourceShare : link.targetShare;
    const points: number[] = [];
    let last = u;
    for (let layer = layerOf[u] + 1; layer < layerOf[v]; layer++) {
      const point = vertex(layer, 0, 0, -1);
      join(last, point, last === u ? upperShare : 0.5, 0.5);
      points.push(point);
      last = point;
    }
    join(last, v, last === u ? upperShare : 0.5, lowerShare);
    g.chains.set(k, { points, turned: turned[a] });
  });
  return g;
}

/**
 * The links to turn round so that none closes a cycle: a walk from the items in their order, sources first, turns each
 * link that leads back to an item the walk is still in.
 */
function turnedRound(n: number, arcs: readonly { u: number; v: number }[]): boolean[] {
  const out: number[][] = Array.from({ length: n }, () => []);
  const into = new Array(n).fill(0);
  arcs.forEach((a, k) => {
    out[a.u].push(k);
    into[a.v]++;
  });
  const turned = arcs.map(() => false);
  const state = new Uint8Array(n); // 0 not seen, 1 on the walk, 2 done
  const starts = [...Array.from({ length: n }, (_, k) => k).filter((k) => !into[k]), ...Array.from({ length: n }, (_, k) => k)];
  for (const start of starts) {
    if (state[start]) continue;
    const stack: { v: number; next: number }[] = [{ v: start, next: 0 }];
    state[start] = 1;
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.next >= out[top.v].length) {
        state[top.v] = 2;
        stack.pop();
        continue;
      }
      const k = out[top.v][top.next++];
      const w = arcs[k].v;
      if (w === top.v) continue;
      if (state[w] === 1) turned[k] = true;
      else if (!state[w]) {
        state[w] = 1;
        stack.push({ v: w, next: 0 });
      }
    }
  }
  return turned;
}

/** The links between the same two items as one, as heavy as their number; a link from an item to itself is left out. */
function merged(arcs: readonly { u: number; v: number }[]): { u: number; v: number; w: number }[] {
  const byEnds = new Map<string, { u: number; v: number; w: number }>();
  for (const a of arcs) {
    if (a.u === a.v) continue;
    const key = `${a.u} ${a.v}`;
    const known = byEnds.get(key);
    if (known) known.w++;
    else byEnds.set(key, { u: a.u, v: a.v, w: 1 });
  }
  return [...byEnds.values()];
}

/** Each item's layer: one past the deepest of the items that link to it, sources at the top. */
function longestPath(n: number, edges: readonly { u: number; v: number }[]): number[] {
  const out: number[][] = Array.from({ length: n }, () => []);
  const into = new Array(n).fill(0);
  for (const e of edges) {
    out[e.u].push(e.v);
    into[e.v]++;
  }
  const layer = new Array(n).fill(0);
  const queue = Array.from({ length: n }, (_, k) => k).filter((k) => !into[k]);
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    for (const v of out[u]) {
      layer[v] = Math.max(layer[v], layer[u] + 1);
      if (!--into[v]) queue.push(v);
    }
  }
  return layer;
}

/**
 * Each item's layer, the links as short as they can be in all (each as heavy as its weight): the network simplex method
 * on a tree of links that are as short as they may be, starting from the longest path.
 */
function bestLayers(n: number, edges: readonly { u: number; v: number; w: number }[]): number[] {
  const rank = longestPath(n, edges);
  if (n < 2 || !edges.length) return rank;
  const m = edges.length;
  const touching: number[][] = Array.from({ length: n }, () => []);
  // What each item sends down its links less what comes into it: a part of the tree sends the sum of its items.
  const net = new Array(n).fill(0);
  edges.forEach((e, k) => {
    touching[e.u].push(k);
    touching[e.v].push(k);
    net[e.u] += e.w;
    net[e.v] -= e.w;
  });
  const slack = (k: number) => rank[edges[k].v] - rank[edges[k].u] - 1;
  const inTree = new Uint8Array(n);
  const treeEdge = new Uint8Array(m);

  // A tree of tight links over every item: grown along tight links, the tree moved by the least slack to reach further.
  const grow = (from: number): number => {
    let added = 0;
    const stack = [from];
    while (stack.length) {
      const x = stack.pop()!;
      for (const k of touching[x]) {
        if (treeEdge[k] || slack(k) !== 0) continue;
        const y = edges[k].u === x ? edges[k].v : edges[k].u;
        if (inTree[y]) continue;
        inTree[y] = 1;
        treeEdge[k] = 1;
        added++;
        stack.push(y);
      }
    }
    return added;
  };
  inTree[0] = 1;
  let size = 1 + grow(0);
  while (size < n) {
    let best = -1;
    let least = Infinity;
    for (let k = 0; k < m; k++) {
      if (inTree[edges[k].u] === inTree[edges[k].v]) continue;
      const s = slack(k);
      if (s < least) {
        least = s;
        best = k;
      }
    }
    if (best < 0) return rank;
    const delta = inTree[edges[best].u] ? least : -least;
    for (let x = 0; x < n; x++) if (inTree[x]) rank[x] += delta;
    const y = inTree[edges[best].u] ? edges[best].v : edges[best].u;
    inTree[y] = 1;
    treeEdge[best] = 1;
    size += 1 + grow(y);
  }

  const parent = new Int32Array(n);
  const parentEdge = new Int32Array(n);
  const low = new Int32Array(n);
  const lim = new Int32Array(n);
  const cut = new Float64Array(m);
  // The tree from item 0: each item's parent, the numbers that tell a part of the tree, and the cut value of each link.
  const rebuild = (): void => {
    const near: number[][] = Array.from({ length: n }, () => []);
    for (let k = 0; k < m; k++) {
      if (!treeEdge[k]) continue;
      near[edges[k].u].push(k);
      near[edges[k].v].push(k);
    }
    parent.fill(-1);
    parentEdge.fill(-1);
    const preorder: number[] = [];
    const stack: { x: number; next: number }[] = [{ x: 0, next: 0 }];
    let count = 0;
    low[0] = 0;
    preorder.push(0);
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.next >= near[top.x].length) {
        lim[top.x] = count++;
        stack.pop();
        continue;
      }
      const k = near[top.x][top.next++];
      if (k === parentEdge[top.x]) continue;
      const y = edges[k].u === top.x ? edges[k].v : edges[k].u;
      parent[y] = top.x;
      parentEdge[y] = k;
      low[y] = count;
      preorder.push(y);
      stack.push({ x: y, next: 0 });
    }
    const sub = net.slice();
    for (let i = preorder.length - 1; i > 0; i--) sub[parent[preorder[i]]] += sub[preorder[i]];
    cut.fill(0);
    for (let x = 0; x < n; x++) {
      const k = parentEdge[x];
      if (k >= 0) cut[k] = edges[k].u === x ? sub[x] : -sub[x];
    }
  };
  rebuild();
  let from = 0;
  for (let round = 0, most = Math.max(50, 4 * n); round < most; round++) {
    let leave = -1;
    for (let i = 0; i < m; i++) {
      const k = (from + i) % m;
      if (treeEdge[k] && cut[k] < 0) {
        leave = k;
        break;
      }
    }
    if (leave < 0) break;
    from = leave + 1;
    const child = parentEdge[edges[leave].u] === leave ? edges[leave].u : edges[leave].v;
    const childIsTail = edges[leave].u === child;
    const inPart = (x: number) => low[child] <= lim[x] && lim[x] <= lim[child];
    // The link to take in: from the head side of the one leaving to its tail side, the least slack.
    let enter = -1;
    let least = Infinity;
    for (let k = 0; k < m; k++) {
      if (treeEdge[k]) continue;
      const tailHead = childIsTail ? !inPart(edges[k].u) && inPart(edges[k].v) : inPart(edges[k].u) && !inPart(edges[k].v);
      if (!tailHead) continue;
      const s = slack(k);
      if (s < least) {
        least = s;
        enter = k;
      }
    }
    if (enter < 0) break;
    treeEdge[leave] = 0;
    treeEdge[enter] = 1;
    // The part on the far side moves so that the link taken in is tight.
    const delta = childIsTail ? -least : least;
    for (let x = 0; x < n; x++) if (inPart(x)) rank[x] += delta;
    rebuild();
  }
  const top = rank.reduce((least, r) => Math.min(least, r), Infinity);
  return rank.map((r) => r - top);
}

/** The order in each layer: a walk down from the items in their order, then sweeps that cross fewer links, the best kept. */
function order(g: Graph): void {
  const count = g.layer.reduce((most, k) => Math.max(most, k), 0) + 1;
  const layers: number[][] = Array.from({ length: count }, () => []);
  const seen = new Uint8Array(g.layer.length);
  for (let start = 0; start < g.layer.length; start++) {
    if (seen[start]) continue;
    const stack = [start];
    while (stack.length) {
      const v = stack.pop()!;
      if (seen[v]) continue;
      seen[v] = 1;
      layers[g.layer[v]].push(v);
      for (let i = g.downs[v].length - 1; i >= 0; i--) stack.push(g.segments[g.downs[v][i]].lower);
    }
  }
  const pos = new Float64Array(g.layer.length);
  const index = () => layers.forEach((layer) => layer.forEach((v, i) => (pos[v] = i)));
  index();
  let best = layers.map((layer) => layer.slice());
  let fewest = crossings(g, layers, pos);
  const large = g.layer.length > LARGE;
  for (let sweep = 0, idle = 0; sweep < (large ? SWEEPS / 3 : SWEEPS) && fewest > 0 && idle < IDLE_SWEEPS; sweep++) {
    const down = sweep % 2 === 0;
    for (let i = 1; i < count; i++) {
      const k = down ? i : count - 1 - i;
      const layer = layers[k];
      const bary = layer.map((v) => {
        const segs = down ? g.ups[v] : g.downs[v];
        if (!segs.length) return pos[v];
        let sum = 0;
        let weight = 0;
        for (const s of segs) {
          const seg = g.segments[s];
          sum += seg.weight * (down ? pos[seg.upper] + (seg.upperShare - 0.5) * SHARE_PULL : pos[seg.lower] + (seg.lowerShare - 0.5) * SHARE_PULL);
          weight += seg.weight;
        }
        return sum / weight;
      });
      const sorted = layer.map((v, i) => ({ v, b: bary[i], i })).sort((a, b) => a.b - b.b || a.i - b.i);
      layers[k] = sorted.map((s) => s.v);
      layers[k].forEach((v, i) => (pos[v] = i));
    }
    if (!large) transpose(g, layers, pos);
    const now = crossings(g, layers, pos);
    if (now < fewest) {
      fewest = now;
      best = layers.map((layer) => layer.slice());
      idle = 0;
    } else idle++;
  }
  g.layers = best;
}

/** Where an end of a segment stands for the order: its vertex's place, and a port off the middle a little to its side. */
function keyOf(pos: Float64Array, v: number, share: number): number {
  return pos[v] + (share - 0.5) * SHARE_PULL;
}

/** How many segments cross, between every two layers next to each other. */
function crossings(g: Graph, layers: readonly number[][], pos: Float64Array): number {
  let total = 0;
  for (let k = 0; k + 1 < layers.length; k++) {
    const pairs: [number, number][] = [];
    for (const v of layers[k]) for (const s of g.downs[v]) {
      const seg = g.segments[s];
      pairs.push([keyOf(pos, seg.upper, seg.upperShare), keyOf(pos, seg.lower, seg.lowerShare)]);
    }
    pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    total += inversions(pairs.map((p) => p[1]));
  }
  return total;
}

/** How many pairs of `values` stand the wrong way round: a merge sort that counts them. */
function inversions(values: number[]): number {
  if (values.length < 2) return 0;
  let count = 0;
  let list = values.slice();
  let spare = new Array<number>(list.length);
  for (let width = 1; width < list.length; width *= 2) {
    for (let start = 0; start < list.length; start += width * 2) {
      const middle = Math.min(start + width, list.length);
      const end = Math.min(start + width * 2, list.length);
      let a = start;
      let b = middle;
      let k = start;
      while (a < middle && b < end) {
        if (list[b] < list[a]) {
          count += middle - a;
          spare[k++] = list[b++];
        } else spare[k++] = list[a++];
      }
      while (a < middle) spare[k++] = list[a++];
      while (b < end) spare[k++] = list[b++];
    }
    [list, spare] = [spare, list];
  }
  return count;
}

/** Swaps two vertices next to each other wherever that crosses fewer segments, until no swap helps. */
function transpose(g: Graph, layers: number[][], pos: Float64Array): void {
  // The segments of `v` cross those of `w`, `v` on the left, this many times.
  const crossed = (v: number, w: number): number => {
    let count = 0;
    for (const [mine, theirs, up] of [
      [g.ups[v], g.ups[w], true],
      [g.downs[v], g.downs[w], false],
    ] as const) {
      for (const a of mine) {
        const sa = g.segments[a];
        const ka = up ? keyOf(pos, sa.upper, sa.upperShare) : keyOf(pos, sa.lower, sa.lowerShare);
        for (const b of theirs) {
          const sb = g.segments[b];
          const kb = up ? keyOf(pos, sb.upper, sb.upperShare) : keyOf(pos, sb.lower, sb.lowerShare);
          if (ka > kb) count += sa.weight * sb.weight;
        }
      }
    }
    return count;
  };
  for (let pass = 0, better = true; better && pass < 4; pass++) {
    better = false;
    for (const layer of layers) {
      for (let i = 0; i + 1 < layer.length; i++) {
        const v = layer[i];
        const w = layer[i + 1];
        if (crossed(w, v) >= crossed(v, w)) continue;
        layer[i] = w;
        layer[i + 1] = v;
        pos[w] = i;
        pos[v] = i + 1;
        better = true;
      }
    }
  }
}

/**
 * Where each vertex stands across its layer: the layers packed in their order, then rounds that move each vertex towards
 * the vertices it links to, nearest the points of long links so their lines run straight, each layer kept in its order
 * with room between its vertices.
 */
function place(g: Graph, nodeGap: number): number[] {
  const x = new Array(g.layer.length).fill(0);
  const real = (v: number) => g.item[v] >= 0;
  const apart = (a: number, b: number) => g.cross[a] / 2 + g.cross[b] / 2 + (real(a) && real(b) ? nodeGap : real(a) || real(b) ? nodeGap / 2 : nodeGap / 4);
  for (const layer of g.layers) {
    let at = 0;
    layer.forEach((v, i) => {
      if (i) at += apart(layer[i - 1], v);
      x[v] = at;
    });
    const middle = layer.length ? (x[layer[0]] + x[layer[layer.length - 1]]) / 2 : 0;
    for (const v of layer) x[v] -= middle;
  }
  // A line between two points of long links pulls hardest, so it runs straight; between two items, least.
  const pull = (seg: Segment) => (real(seg.upper) && real(seg.lower) ? 1 : real(seg.upper) || real(seg.lower) ? 2 : 8) * seg.weight;
  const settle = (layer: readonly number[], up: boolean, down: boolean): void => {
    const want: number[] = [];
    const weight: number[] = [];
    for (const v of layer) {
      let sum = 0;
      let total = 0;
      const add = (s: number, other: number, otherShare: number, ownShare: number) => {
        const p = pull(g.segments[s]);
        sum += p * (x[other] + (otherShare - 0.5) * g.cross[other] - (ownShare - 0.5) * g.cross[v]);
        total += p;
      };
      if (up) for (const s of g.ups[v]) add(s, g.segments[s].upper, g.segments[s].upperShare, g.segments[s].lowerShare);
      if (down) for (const s of g.downs[v]) add(s, g.segments[s].lower, g.segments[s].lowerShare, g.segments[s].upperShare);
      // A vertex with no link on that side stays where it is, lightly held.
      want.push(total ? sum / total : x[v]);
      weight.push(total || 0.01);
    }
    keepOrder(layer, want, weight, apart, x);
  };
  const count = g.layers.length;
  for (let round = 0, rounds = g.layer.length > LARGE ? ROUNDS / 2 : ROUNDS; round < rounds; round++) {
    for (let k = 1; k < count; k++) settle(g.layers[k], true, false);
    for (let k = count - 2; k >= 0; k--) settle(g.layers[k], false, true);
  }
  for (let round = 0; round < 2; round++) for (const layer of g.layers) settle(layer, true, true);
  return x;
}

/**
 * Puts the vertices of a layer as near the places they want as their order and the room between them allow, the
 * heavier ones nearer (pool adjacent violators, on the places less the room each needs before it).
 */
function keepOrder(layer: readonly number[], want: readonly number[], weight: readonly number[], apart: (a: number, b: number) => number, x: number[]): void {
  const room: number[] = [];
  layer.forEach((v, i) => room.push(i ? room[i - 1] + apart(layer[i - 1], v) : 0));
  const blocks: { start: number; weight: number; sum: number }[] = [];
  layer.forEach((_, i) => {
    blocks.push({ start: i, weight: weight[i], sum: weight[i] * (want[i] - room[i]) });
    while (blocks.length > 1) {
      const last = blocks[blocks.length - 1];
      const before = blocks[blocks.length - 2];
      if (before.sum / before.weight <= last.sum / last.weight) break;
      before.weight += last.weight;
      before.sum += last.sum;
      blocks.pop();
    }
  });
  blocks.forEach((block, b) => {
    const end = b + 1 < blocks.length ? blocks[b + 1].start : layer.length;
    const at = block.sum / block.weight;
    for (let i = block.start; i < end; i++) x[layer[i]] = at + room[i];
  });
}
