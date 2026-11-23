import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';

/** The most points the grid of a route may have; a larger one is not searched (the caller draws a plain step). */
const MOST_POINTS = 250_000;
/** How many times obstacles left out are added back when the route found crosses them. */
const ROUNDS = 3;
/** What a unit of a turn's distance from the middle of the ends costs: enough to choose between ways alike, too little to choose a longer one. */
const TIE = 0.001;

interface Box {
  readonly l: number;
  readonly t: number;
  readonly r: number;
  readonly b: number;
}

/** A queue of grid states by their estimated cost, the cheapest first. */
class Queue {
  private readonly costs: number[] = [];
  private readonly keys: number[] = [];

  get size(): number {
    return this.keys.length;
  }

  push(cost: number, key: number): void {
    const costs = this.costs;
    const keys = this.keys;
    let k = keys.length;
    costs.push(cost);
    keys.push(key);
    while (k > 0) {
      const up = (k - 1) >> 1;
      if (costs[up] <= cost) break;
      costs[k] = costs[up];
      keys[k] = keys[up];
      k = up;
    }
    costs[k] = cost;
    keys[k] = key;
  }

  pop(): number {
    const costs = this.costs;
    const keys = this.keys;
    const top = keys[0];
    const lastCost = costs.pop()!;
    const lastKey = keys.pop()!;
    const n = keys.length;
    if (!n) return top;
    let k = 0;
    for (;;) {
      let child = 2 * k + 1;
      if (child >= n) break;
      if (child + 1 < n && costs[child + 1] < costs[child]) child++;
      if (costs[child] >= lastCost) break;
      costs[k] = costs[child];
      keys[k] = keys[child];
      k = child;
    }
    costs[k] = lastCost;
    keys[k] = lastKey;
    return top;
  }
}

/**
 * A right-angled way from `start` to `end` around `obstacles`, kept `margin` away from each: the shortest for the
 * turns it takes, each turn costing as much as `turn` of length. `startOut` is the way the line already runs at the
 * start (a turn there costs), `endOut` the way out of the node at the end (the line arrives against it); `null` for
 * any. Obstacles far from both ends are left out, and added back when the way found crosses them. Returns the corners,
 * the ends among them; `null` when there is no way or the search would be too large.
 */
export function routeAround(
  start: DiagramPoint,
  startOut: DiagramPoint | null,
  end: DiagramPoint,
  endOut: DiagramPoint | null,
  obstacles: readonly DiagramRect[],
  margin: number,
  turn: number,
): DiagramPoint[] | null {
  const all = obstacles.map((o) => ({ l: o.x - margin, t: o.y - margin, r: o.x + o.width + margin, b: o.y + o.height + margin }));
  // A box an end stands in is left out: the end is the stub of its own node, a margin out of it.
  const usable = all.filter((box) => !inside(start, box) && !inside(end, box));
  // Near the two ends first: the boxes that reach into the rectangle between them, a turn's length around it.
  const reach = turn * 2;
  const area = { l: Math.min(start.x, end.x) - reach, t: Math.min(start.y, end.y) - reach, r: Math.max(start.x, end.x) + reach, b: Math.max(start.y, end.y) + reach };
  let used = usable.filter((box) => box.r > area.l && box.l < area.r && box.b > area.t && box.t < area.b);
  for (let round = 0; ; round++) {
    const corners = search(start, startOut, end, endOut, used, turn);
    if (!corners) return null;
    const crossed = usable.filter((box) => !used.includes(box) && crosses(corners, box));
    if (!crossed.length || round >= ROUNDS) return corners;
    used = [...used, ...crossed];
  }
}

/** The search over the grid of the lines through the ends, the middle between them and the sides of the boxes. */
function search(start: DiagramPoint, startOut: DiagramPoint | null, end: DiagramPoint, endOut: DiagramPoint | null, boxes: readonly Box[], turn: number): DiagramPoint[] | null {
  const xs = unique([start.x, end.x, (start.x + end.x) / 2, ...boxes.flatMap((box) => [box.l, box.r])]);
  const ys = unique([start.y, end.y, (start.y + end.y) / 2, ...boxes.flatMap((box) => [box.t, box.b])]);
  const width = xs.length;
  const height = ys.length;
  if (width * height > MOST_POINTS) return null;
  const blocked = new Uint8Array(width * height);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const point = { x: xs[i], y: ys[j] };
      if (boxes.some((box) => inside(point, box))) blocked[j * width + i] = 1;
    }
  }
  const si = xs.indexOf(start.x);
  const sj = ys.indexOf(start.y);
  const ei = xs.indexOf(end.x);
  const ej = ys.indexOf(end.y);
  const goal = ej * width + ei;
  // A state is a grid point and the way the line arrives at it: across (0) or up and down (1).
  const best = new Float64Array(width * height * 2).fill(Infinity);
  const from = new Int32Array(width * height * 2).fill(-1);
  const done = new Uint8Array(width * height * 2);
  const queue = new Queue();
  const guess = (i: number, j: number) => Math.abs(xs[i] - end.x) + Math.abs(ys[j] - end.y);
  const startAxes = startOut ? [startOut.x !== 0 ? 0 : 1] : [0, 1];
  for (const axis of startAxes) {
    const key = (sj * width + si) * 2 + axis;
    best[key] = 0;
    queue.push(guess(si, sj), key);
  }
  const endAxis = endOut ? (endOut.x !== 0 ? 0 : 1) : -1;
  const middleX = (start.x + end.x) / 2;
  const middleY = (start.y + end.y) / 2;
  // A move along a line of the grid is open when the box sides do not cut it: the grid holds every side, so a box
  // either covers the whole step or none of it, and its middle tells which.
  const open = (x1: number, y1: number, x2: number, y2: number) => {
    const middle = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    return !boxes.some((box) => inside(middle, box));
  };
  while (queue.size) {
    const key = queue.pop();
    // Queued again at a lower cost meanwhile: the cheaper one was taken first.
    if (done[key]) continue;
    done[key] = 1;
    const cell = key >> 1;
    const axis = key & 1;
    const cost = best[key];
    if (cell === goal) return corners(key, from, xs, ys, width, start, end);
    const i = cell % width;
    const j = (cell - i) / width;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= width || nj >= height) continue;
      const next = nj * width + ni;
      if (blocked[next] || !open(xs[i], ys[j], xs[ni], ys[nj])) continue;
      const nextAxis = di !== 0 ? 0 : 1;
      let step = Math.abs(xs[ni] - xs[i]) + Math.abs(ys[nj] - ys[j]);
      // A turn costs; between ways alike, the one whose runs lie nearer the middle of the two ends wins.
      if (nextAxis !== axis) step += turn + TIE * (nextAxis === 1 ? Math.abs(xs[i] - middleX) : Math.abs(ys[j] - middleY));
      // The last run into the end lies along the way out of its node: arriving the other way turns once more.
      if (next === goal && endAxis >= 0 && nextAxis !== endAxis) step += turn;
      const nextKey = next * 2 + nextAxis;
      if (cost + step >= best[nextKey]) continue;
      best[nextKey] = cost + step;
      from[nextKey] = key;
      queue.push(cost + step + guess(ni, nj), nextKey);
    }
  }
  return null;
}

/** The corners of the way found, from the start: the points where it turns, and its ends. */
function corners(key: number, from: Int32Array, xs: readonly number[], ys: readonly number[], width: number, start: DiagramPoint, end: DiagramPoint): DiagramPoint[] {
  const points: DiagramPoint[] = [];
  for (let k = key; k >= 0; k = from[k]) {
    const cell = k >> 1;
    const i = cell % width;
    points.push({ x: xs[i], y: ys[(cell - i) / width] });
  }
  points.reverse();
  points[0] = start;
  points[points.length - 1] = end;
  return simplify(points);
}

/** The corners of a right-angled line without the points that lie on a straight run. */
function simplify(points: readonly DiagramPoint[]): DiagramPoint[] {
  const out: DiagramPoint[] = [];
  for (const point of points) {
    const last = out[out.length - 1];
    if (last && last.x === point.x && last.y === point.y) continue;
    const before = out[out.length - 2];
    if (before && last && ((before.x === last.x && last.x === point.x) || (before.y === last.y && last.y === point.y))) out[out.length - 1] = point;
    else out.push(point);
  }
  return out;
}

function inside(point: DiagramPoint, box: Box): boolean {
  return point.x > box.l && point.x < box.r && point.y > box.t && point.y < box.b;
}

/** Whether a right-angled line runs through the inside of a box. */
function crosses(points: readonly DiagramPoint[], box: Box): boolean {
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1];
    const b = points[k];
    if (a.y === b.y && a.y > box.t && a.y < box.b && Math.max(a.x, b.x) > box.l && Math.min(a.x, b.x) < box.r) return true;
    if (a.x === b.x && a.x > box.l && a.x < box.r && Math.max(a.y, b.y) > box.t && Math.min(a.y, b.y) < box.b) return true;
  }
  return false;
}

function unique(values: number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}
