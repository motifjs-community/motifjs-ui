import type { LayerItem, LayerLink } from './diagram-layered';

/** Where a tree layout puts the items, in its own axes: the middle of each across the levels, where it starts along them. */
export interface TreePlan {
  cross: number[];
  rank: number[];
  extent: number;
}

/** The outline of a part of a tree: how far it reaches to each side of its top's middle, level by level from its top. */
interface Outline {
  left: number[];
  right: number[];
}

/**
 * Lays items out as a tree: the items no link comes into are its roots, each other item hangs under the first item that
 * reaches it in the fewest steps, and the links that close a cycle or join two branches do not count. Each level of the
 * tree is a layer as thick as its thickest item; each item stands over the middle of its children, and the branches
 * stand as close as their outlines allow, the room between small branches shared out evenly.
 */
export function treePlan(items: readonly LayerItem[], links: readonly LayerLink[], nodeGap: number, layerGap: number): TreePlan {
  const n = items.length;
  const plan: TreePlan = { cross: new Array(n).fill(0), rank: new Array(n).fill(0), extent: 0 };
  if (!n) return plan;
  const out: number[][] = Array.from({ length: n }, () => []);
  const into = new Array(n).fill(0);
  for (const link of links) {
    if (link.source === link.target) continue;
    out[link.source].push(link.target);
    into[link.target]++;
  }
  const children: number[][] = Array.from({ length: n }, () => []);
  const depth = new Array(n).fill(0);
  const seen = new Uint8Array(n);
  const roots: number[] = [];
  // Breadth first from each root in the order of the items, then from the first item of a cycle no root reaches.
  const visit: number[] = [];
  const reach = (root: number) => {
    roots.push(root);
    seen[root] = 1;
    const start = visit.length;
    visit.push(root);
    for (let head = start; head < visit.length; head++) {
      const v = visit[head];
      for (const w of out[v]) {
        if (seen[w]) continue;
        seen[w] = 1;
        depth[w] = depth[v] + 1;
        children[v].push(w);
        visit.push(w);
      }
    }
  };
  for (let k = 0; k < n; k++) if (!into[k] && !seen[k]) reach(k);
  for (let k = 0; k < n; k++) if (!seen[k]) reach(k);

  const thickness: number[] = [];
  for (let k = 0; k < n; k++) thickness[depth[k]] = Math.max(thickness[depth[k]] ?? 0, items[k].rank);
  const starts: number[] = [];
  for (let d = 0, at = 0; d < thickness.length; d++) {
    starts.push(at);
    at += thickness[d] + layerGap;
  }

  // Each item's children are placed against each other from the deepest items up; an item keeps how far each child stands from it.
  // An outline is let go once its parent has taken it in.
  const outlines: (Outline | undefined)[] = new Array(n);
  const offsets: number[][] = new Array(n);
  for (let i = visit.length - 1; i >= 0; i--) {
    const v = visit[i];
    const own = children[v].map((c) => outlines[c]!);
    offsets[v] = spread(own, nodeGap);
    const half = items[v].cross / 2;
    outlines[v] = joined(own, offsets[v], { left: [-half], right: [half] });
    for (const c of children[v]) outlines[c] = undefined;
  }
  const rootOffsets = spread(
    roots.map((r) => outlines[r]!),
    nodeGap,
  );
  roots.forEach((root, k) => {
    plan.cross[root] = rootOffsets[k];
    const stack = [root];
    while (stack.length) {
      const v = stack.pop()!;
      children[v].forEach((c, j) => {
        plan.cross[c] = plan.cross[v] + offsets[v][j];
        stack.push(c);
      });
    }
  });
  let left = Infinity;
  for (let k = 0; k < n; k++) left = Math.min(left, plan.cross[k] - items[k].cross / 2);
  for (let k = 0; k < n; k++) {
    plan.cross[k] -= left;
    plan.rank[k] = starts[depth[k]] + (thickness[depth[k]] - items[k].rank) / 2;
    plan.extent = Math.max(plan.extent, plan.rank[k] + items[k].rank);
  }
  return plan;
}

/**
 * How far each branch stands from the middle under its parent: placed from the left as close as the outlines allow,
 * then from the right, and the two taken half and half, so the room between small branches is shared out evenly
 * (both keep every two branches apart, and so does their middle way).
 */
function spread(outlines: readonly Outline[], gap: number): number[] {
  const k = outlines.length;
  if (!k) return [];
  if (k === 1) return [0];
  const fromLeft = new Array(k).fill(0);
  let edge = copy(outlines[0], 0);
  for (let i = 1; i < k; i++) {
    const o = outlines[i];
    let shift = -Infinity;
    for (let d = 0; d < Math.min(edge.right.length, o.left.length); d++) shift = Math.max(shift, edge.right[d] - o.left[d] + gap);
    fromLeft[i] = shift;
    edge = joined([edge, o], [0, shift], null);
  }
  const fromRight = new Array(k).fill(0);
  edge = copy(outlines[k - 1], 0);
  for (let i = k - 2; i >= 0; i--) {
    const o = outlines[i];
    let shift = Infinity;
    for (let d = 0; d < Math.min(edge.left.length, o.right.length); d++) shift = Math.min(shift, edge.left[d] - o.right[d] - gap);
    fromRight[i] = shift;
    edge = joined([edge, o], [0, shift], null);
  }
  const middleLeft = (fromLeft[0] + fromLeft[k - 1]) / 2;
  const middleRight = (fromRight[0] + fromRight[k - 1]) / 2;
  return fromLeft.map((x, i) => (x - middleLeft + fromRight[i] - middleRight) / 2);
}

/** The outline of branches standing at `offsets`, under `top` when given (the item they hang from, a level above them). */
function joined(outlines: readonly Outline[], offsets: readonly number[], top: Outline | null): Outline {
  const below: Outline = { left: [], right: [] };
  outlines.forEach((o, i) => {
    for (let d = 0; d < o.left.length; d++) {
      below.left[d] = Math.min(below.left[d] ?? Infinity, o.left[d] + offsets[i]);
      below.right[d] = Math.max(below.right[d] ?? -Infinity, o.right[d] + offsets[i]);
    }
  });
  return top ? { left: [...top.left, ...below.left], right: [...top.right, ...below.right] } : below;
}

function copy(o: Outline, shift: number): Outline {
  return { left: o.left.map((x) => x + shift), right: o.right.map((x) => x + shift) };
}
