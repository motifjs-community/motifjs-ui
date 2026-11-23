import type { DiagramEdgePath } from './diagram-edge-path';
import type { DiagramLine } from './diagram-line';
import type { DiagramLineLook } from './diagram-line-look';
import type { DiagramMarker } from './diagram-marker';
import type { DiagramPathEnds } from './diagram-path-ends';
import type { DiagramPathResult } from './diagram-path-result';
import type { DiagramPoint } from './diagram-point';
import type { DiagramPort } from './diagram-port';
import type { DiagramRect } from './diagram-rect';
import { routeAround } from './diagram-route';
import type { DiagramSide } from './diagram-side';

/** The way out of a node through each side. */
const OUT: Record<DiagramSide, DiagramPoint> = { top: { x: 0, y: -1 }, right: { x: 1, y: 0 }, bottom: { x: 0, y: 1 }, left: { x: -1, y: 0 } };

/** Where a port stands: on `side` of the node, `offset` of the way along it. */
export function portPoint(rect: DiagramRect, side: DiagramSide, offset: number): DiagramPoint {
  if (side === 'top') return { x: rect.x + rect.width * offset, y: rect.y };
  if (side === 'bottom') return { x: rect.x + rect.width * offset, y: rect.y + rect.height };
  if (side === 'left') return { x: rect.x, y: rect.y + rect.height * offset };
  return { x: rect.x + rect.width, y: rect.y + rect.height * offset };
}

/** The side of a node that faces a point: across when the point is farther across than up or down, else up or down. */
export function sideToward(rect: DiagramRect, toward: DiagramPoint): DiagramSide {
  const dx = toward.x - (rect.x + rect.width / 2);
  const dy = toward.y - (rect.y + rect.height / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'bottom' : 'top';
}

/** The sides a port stands on. */
export function sidesOf(port: DiagramPort): readonly DiagramSide[] {
  return typeof port.side === 'string' ? [port.side] : port.side;
}

/** Whether a line of this shape turns at right angles: its runs move sideways, and its points of its own are where it turns. */
export function turnsSquare(shape: unknown): boolean {
  return shape === 'step' || shape === 'rounded-step' || shape === 'orthogonal' || shape === 'rounded-orthogonal';
}

export function centerOf(rect: DiagramRect): DiagramPoint {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

/** How long a diamond is, for its width `size`. */
const DIAMOND = 1.6;

/**
 * How far a mark at an end takes the line back from the node: to the back of a shape that is filled over the line or
 * open inside; a crow's foot and its bars and rings stand on a line that reaches the node.
 */
export function markerInset(marker: DiagramMarker, size: number): number {
  if (marker === 'arrow') return size * 0.8;
  if (marker === 'circle' || marker === 'triangle-open') return size;
  if (marker === 'diamond' || marker === 'diamond-open') return size * DIAMOND;
  return 0;
}

/**
 * The line of a connection from `source` to `target` (each a point on a node and the side it leaves by) through the
 * connection's own `points`, its ends taken back by `insets` for their marks; `orthogonal` lines go around
 * `obstacles`, the nodes. With it, the way back along the line at each end, which a mark points against.
 */
export function routeOf(
  shape: DiagramEdgePath | ((ends: DiagramPathEnds) => DiagramPathResult),
  source: DiagramPoint,
  sourceSide: DiagramSide,
  target: DiagramPoint,
  targetSide: DiagramSide,
  insets: { source: number; target: number },
  look: DiagramLineLook,
  points: readonly DiagramPoint[] = [],
  obstacles: readonly DiagramRect[] = [],
): DiagramLine {
  if (shape === 'straight') {
    // Each end leaves toward the next point: the other end without points of its own.
    const out = unit({ x: (points[0] ?? target).x - source.x, y: (points[0] ?? target).y - source.y });
    const back = unit({ x: (points[points.length - 1] ?? source).x - target.x, y: (points[points.length - 1] ?? source).y - target.y });
    const from = { x: source.x + out.x * insets.source, y: source.y + out.y * insets.source };
    const to = { x: target.x + back.x * insets.target, y: target.y + back.y * insets.target };
    const corners = [from, ...points, to];
    return { d: linePath(corners), label: points.length ? halfway(corners) : middle(source, target), sourceBack: out, targetBack: back, corners };
  }
  const so = OUT[sourceSide];
  const to = OUT[targetSide];
  const from = { x: source.x + so.x * insets.source, y: source.y + so.y * insets.source };
  const end = { x: target.x + to.x * insets.target, y: target.y + to.y * insets.target };
  const backs = { sourceBack: so, targetBack: to };
  if (typeof shape === 'function') return { ...shape({ source: from, sourceSide, target: end, targetSide, points }), ...backs, corners: [from, ...points, end] };
  if (shape === 'curve') {
    if (!points.length) {
      const reach = Math.max(24, Math.hypot(end.x - from.x, end.y - from.y) * 0.4);
      const c1 = { x: from.x + so.x * reach, y: from.y + so.y * reach };
      const c2 = { x: end.x + to.x * reach, y: end.y + to.y * reach };
      const label = { x: 0.125 * from.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x, y: 0.125 * from.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y };
      return { d: `M${n(from.x)} ${n(from.y)}C${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(end.x)} ${n(end.y)}`, label, ...backs, corners: [from, end] };
    }
    return { d: smoothPath([from, ...points, end], so, to), label: halfway([from, ...points, end]), ...backs, corners: [from, ...points, end] };
  }
  const rounded = shape === 'rounded-step' || shape === 'rounded-orthogonal';
  let corners: DiagramPoint[] | null = null;
  if (points.length) corners = throughPoints(from, so, points, end, to);
  else if (shape === 'orthogonal' || shape === 'rounded-orthogonal') {
    // Out of each node by a step first; around the nodes half a step away, a turn costing two steps of length.
    const a = { x: from.x + so.x * look.gap, y: from.y + so.y * look.gap };
    const b = { x: end.x + to.x * look.gap, y: end.y + to.y * look.gap };
    const way = routeAround(a, so, b, to, obstacles, look.gap / 2, look.gap * 2);
    if (way) corners = simplify([from, ...way, end]);
  }
  corners ??= stepPoints(from, so, end, to, look.gap);
  return { d: rounded ? roundedPath(corners, look.corner) : linePath(corners), label: halfway(corners), ...backs, corners };
}

/**
 * A curve through `points`: each run's handles a sixth of the way between the points around it, and at the ends out
 * of the nodes, along `fromOut` and against `toOut`.
 */
function smoothPath(points: readonly DiagramPoint[], fromOut: DiagramPoint, toOut: DiagramPoint): string {
  let d = `M${n(points[0].x)} ${n(points[0].y)}`;
  for (let k = 0; k < points.length - 1; k++) {
    const [p0, p1, p2, p3] = [points[k - 1], points[k], points[k + 1], points[k + 2]];
    const third = Math.hypot(p2.x - p1.x, p2.y - p1.y) / 3;
    const c1 = p0 ? { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 } : { x: p1.x + fromOut.x * third, y: p1.y + fromOut.y * third };
    const c2 = p3 ? { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 } : { x: p2.x + toOut.x * third, y: p2.y + toOut.y * third };
    d += `C${n(c1.x)} ${n(c1.y)} ${n(c2.x)} ${n(c2.y)} ${n(p2.x)} ${n(p2.y)}`;
  }
  return d;
}

/**
 * The corners of a right-angled line from `from`, leaving along `fromOut`, through `points` to `end`, entering against
 * `toOut`: where two points are not in line, it goes on the way it runs and turns once, and it enters the node along
 * the way out of it.
 */
function throughPoints(from: DiagramPoint, fromOut: DiagramPoint, points: readonly DiagramPoint[], end: DiagramPoint, toOut: DiagramPoint): DiagramPoint[] {
  const out = [from];
  let across = fromOut.x !== 0;
  for (const p of points) {
    const last = out[out.length - 1];
    if (last.x !== p.x && last.y !== p.y) {
      out.push(across ? { x: p.x, y: last.y } : { x: last.x, y: p.y });
      across = !across;
    } else if (last.y === p.y && last.x !== p.x) across = true;
    else if (last.x === p.x && last.y !== p.y) across = false;
    out.push(p);
  }
  const last = out[out.length - 1];
  if (last.x !== end.x && last.y !== end.y) out.push(toOut.x !== 0 ? { x: last.x, y: end.y } : { x: end.x, y: last.y });
  out.push(end);
  return simplify(out);
}

/** A mark at `tip`, pointing against `back`, the way back along the line. */
export function markerPath(marker: DiagramMarker, tip: DiagramPoint, back: DiagramPoint, size: number): string {
  if (marker === 'none') return '';
  const half = size / 2;
  // A point `along` the line back from the tip, `aside` across it.
  const at = (along: number, aside = 0): string => `${n(tip.x + back.x * along - back.y * aside)} ${n(tip.y + back.y * along + back.x * aside)}`;
  const ring = (along: number, r: number): string => {
    const cx = tip.x + back.x * along;
    const cy = tip.y + back.y * along;
    return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
  };
  const bar = (along: number): string => `M${at(along, half)}L${at(along, -half)}`;
  // The toes stand on the node and meet a size back along the line: each its own stroke, so nothing between them fills.
  const foot = `M${at(0, half)}L${at(size)}M${at(0)}L${at(size)}M${at(0, -half)}L${at(size)}`;
  switch (marker) {
    case 'arrow':
    case 'triangle-open':
      return `M${at(0)}L${at(size, half)}L${at(size, -half)}Z`;
    case 'arrow-open':
      return `M${at(size, half)}L${at(0)}L${at(size, -half)}`;
    case 'circle':
      return ring(half, half);
    case 'diamond':
    case 'diamond-open':
      return `M${at(0)}L${at((size * DIAMOND) / 2, half)}L${at(size * DIAMOND)}L${at((size * DIAMOND) / 2, -half)}Z`;
    case 'one':
      return bar(size * 0.45) + bar(size * 0.8);
    case 'many':
      return foot;
    case 'zero-or-one':
      return bar(size * 0.45) + ring(size * 1.1, size * 0.3);
    case 'one-or-many':
      return foot + bar(size * 1.3);
    case 'zero-or-many':
      return foot + ring(size * 1.45, size * 0.3);
  }
}

/**
 * The corners of a line that leaves `from` by `fromOut` and enters `to` against `toOut`, both `gap` out of their
 * nodes first: one corner where the two ways meet, two where they run side by side or apart.
 */
function stepPoints(from: DiagramPoint, fromOut: DiagramPoint, to: DiagramPoint, toOut: DiagramPoint, gap: number): DiagramPoint[] {
  const a = { x: from.x + fromOut.x * gap, y: from.y + fromOut.y * gap };
  const b = { x: to.x + toOut.x * gap, y: to.y + toOut.y * gap };
  const fromAcross = fromOut.x !== 0;
  const toAcross = toOut.x !== 0;
  let between: DiagramPoint[];
  if (fromAcross && toAcross) {
    if (fromOut.x === toOut.x) {
      const x = fromOut.x > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x);
      between = [{ x, y: a.y }, { x, y: b.y }];
    } else if ((b.x - a.x) * fromOut.x >= 0) {
      const x = (a.x + b.x) / 2;
      between = [{ x, y: a.y }, { x, y: b.y }];
    } else {
      const y = (a.y + b.y) / 2;
      between = [{ x: a.x, y }, { x: b.x, y }];
    }
  } else if (!fromAcross && !toAcross) {
    if (fromOut.y === toOut.y) {
      const y = fromOut.y > 0 ? Math.max(a.y, b.y) : Math.min(a.y, b.y);
      between = [{ x: a.x, y }, { x: b.x, y }];
    } else if ((b.y - a.y) * fromOut.y >= 0) {
      const y = (a.y + b.y) / 2;
      between = [{ x: a.x, y }, { x: b.x, y }];
    } else {
      const x = (a.x + b.x) / 2;
      between = [{ x, y: a.y }, { x, y: b.y }];
    }
  } else if (fromAcross) {
    const corner = { x: b.x, y: a.y };
    between = (corner.x - a.x) * fromOut.x >= 0 && (b.y - corner.y) * toOut.y <= 0 ? [corner] : [{ x: a.x, y: b.y }];
  } else {
    const corner = { x: a.x, y: b.y };
    between = (corner.y - a.y) * fromOut.y >= 0 && (b.x - corner.x) * toOut.x <= 0 ? [corner] : [{ x: b.x, y: a.y }];
  }
  return simplify([from, a, ...between, b, to]);
}

/** The points without repeats, and without points in the middle of a straight run. */
function simplify(points: DiagramPoint[]): DiagramPoint[] {
  const out: DiagramPoint[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - p.x) < 0.01 && Math.abs(last.y - p.y) < 0.01) continue;
    const before = out[out.length - 2];
    if (before && last && Math.abs((last.x - before.x) * (p.y - last.y) - (last.y - before.y) * (p.x - last.x)) < 0.01) out.pop();
    out.push(p);
  }
  return out;
}

function linePath(points: DiagramPoint[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${n(p.x)} ${n(p.y)}`).join('');
}

/** The line through `points` with each corner rounded, never by more than half of either run it joins. */
function roundedPath(points: DiagramPoint[], corner: number): string {
  let d = `M${n(points[0].x)} ${n(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [prev, p, next] = [points[i - 1], points[i], points[i + 1]];
    const r = Math.min(corner, Math.hypot(p.x - prev.x, p.y - prev.y) / 2, Math.hypot(next.x - p.x, next.y - p.y) / 2);
    const into = unit({ x: p.x - prev.x, y: p.y - prev.y });
    const out = unit({ x: next.x - p.x, y: next.y - p.y });
    d += `L${n(p.x - into.x * r)} ${n(p.y - into.y * r)}Q${n(p.x)} ${n(p.y)} ${n(p.x + out.x * r)} ${n(p.y + out.y * r)}`;
  }
  const last = points[points.length - 1];
  return `${d}L${n(last.x)} ${n(last.y)}`;
}

/** The point halfway along a line of runs. */
function halfway(points: DiagramPoint[]): DiagramPoint {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let left = lengths.reduce((sum, length) => sum + length, 0) / 2;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] && lengths[i] > 0) {
      const t = left / lengths[i];
      return { x: points[i].x + (points[i + 1].x - points[i].x) * t, y: points[i].y + (points[i + 1].y - points[i].y) * t };
    }
    left -= lengths[i];
  }
  return points[0];
}

function middle(a: DiagramPoint, b: DiagramPoint): DiagramPoint {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function unit(v: DiagramPoint): DiagramPoint {
  const length = Math.hypot(v.x, v.y);
  return length ? { x: v.x / length, y: v.y / length } : { x: 1, y: 0 };
}

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}
