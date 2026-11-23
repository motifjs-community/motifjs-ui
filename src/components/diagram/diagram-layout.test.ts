import { describe, expect, it } from 'vitest';
import { planLayout, type LayoutBox, type LayoutLink, type LayoutSettings } from './diagram-layout';

const box = (width = 100, height = 40): LayoutBox => ({ width, height });
const link = (source: number, target: number): LayoutLink => ({ source, target, sourceShare: 0.5, targetShare: 0.5 });
const settings = (more: Partial<LayoutSettings> = {}): LayoutSettings => ({ type: 'layered', direction: 'down', nodeGap: 40, layerGap: 80, columns: undefined, ...more });
const middleX = (places: { x: number }[], k: number, width = 100) => places[k].x + width / 2;

/** Whether two placed boxes overlap. */
function overlap(a: { x: number; y: number }, b: { x: number; y: number }, w = 100, h = 40): boolean {
  return a.x < b.x + w && b.x < a.x + w && a.y < b.y + h && b.y < a.y + h;
}

describe('layered layout', () => {
  it('puts a chain in layers one under another, a layer gap apart', () => {
    const { places } = planLayout([box(), box(), box()], [link(0, 1), link(1, 2)], settings());
    expect(places.map((p) => p.y)).toEqual([0, 120, 240]);
    expect(places[0].x).toBe(places[1].x);
    expect(places[1].x).toBe(places[2].x);
  });

  it('puts the two branches of a diamond side by side, the ends over and under their middle', () => {
    const { places } = planLayout([box(), box(), box(), box()], [link(0, 1), link(0, 2), link(1, 3), link(2, 3)], settings());
    expect(places[1].y).toBe(places[2].y);
    expect(Math.abs(places[2].x - places[1].x)).toBeGreaterThanOrEqual(140);
    const middle = (middleX(places, 1) + middleX(places, 2)) / 2;
    expect(middleX(places, 0)).toBeCloseTo(middle, 5);
    expect(middleX(places, 3)).toBeCloseTo(middle, 5);
  });

  it('turns a cycle round and still gives each node a layer of its own', () => {
    const { places } = planLayout([box(), box(), box()], [link(0, 1), link(1, 2), link(2, 0)], settings());
    expect(new Set(places.map((p) => p.y)).size).toBe(3);
    expect(places[0].y).toBe(0);
  });

  it('keeps the layers short: a node with one link to a deep node stands just above it', () => {
    // a -> d, b -> c -> d: by the longest path a would stand at the top, two layers above d.
    const { places } = planLayout([box(), box(), box(), box()], [link(0, 3), link(1, 2), link(2, 3)], settings());
    expect(places[0].y).toBe(places[2].y);
    expect(places[3].y - places[0].y).toBe(120);
  });

  it('runs a long link past the layers at points of its own, clear of the nodes it passes', () => {
    const { places, routes } = planLayout([box(), box(), box()], [link(0, 1), link(1, 2), link(0, 2)], settings());
    expect(routes[0]).toBeNull();
    expect(routes[2]).toHaveLength(1);
    const point = routes[2]![0];
    expect(point.y).toBe(120 + 20);
    // The point stands beside the middle node, not on it.
    expect(point.x < places[1].x || point.x > places[1].x + 100).toBe(true);
  });

  it('orders a layer so that links do not cross', () => {
    // a -> d and b -> c: the walk order puts c before d; the sweeps swap them.
    const { places } = planLayout([box(), box(), box(), box()], [link(0, 3), link(1, 2)], settings());
    const aFirst = places[0].x < places[1].x;
    const dFirst = places[3].x < places[2].x;
    expect(aFirst).toBe(dFirst);
  });

  it('leaves no two nodes on top of each other in a busy graph', () => {
    const n = 30;
    const boxes = Array.from({ length: n }, () => box());
    const links: LayoutLink[] = [];
    for (let k = 1; k < n; k++) links.push(link(Math.floor((k - 1) / 2), k), link(k, (k * 7) % n));
    const { places } = planLayout(boxes, links, settings());
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) expect(overlap(places[a], places[b])).toBe(false);
  });

  it('lays the layers out the four ways', () => {
    const boxes = [box(), box()];
    const links = [link(0, 1)];
    const down = planLayout(boxes, links, settings({ direction: 'down' })).places;
    const up = planLayout(boxes, links, settings({ direction: 'up' })).places;
    const right = planLayout(boxes, links, settings({ direction: 'right' })).places;
    const left = planLayout(boxes, links, settings({ direction: 'left' })).places;
    expect(down[1].y).toBeGreaterThan(down[0].y);
    expect(up[1].y).toBeLessThan(up[0].y);
    expect(right[1].x).toBe(right[0].x + 100 + 80);
    expect(left[1].x).toBeLessThan(left[0].x);
    expect(Math.min(...up.map((p) => p.y))).toBe(0);
    expect(Math.min(...left.map((p) => p.x))).toBe(0);
  });

  it('puts groups that do not link to each other side by side, and lone nodes in rows after them', () => {
    const { places } = planLayout([box(), box(), box(), box(), box(), box()], [link(0, 1), link(2, 3)], settings());
    expect(places[2].x).toBeGreaterThanOrEqual(places[0].x + 140);
    expect(places[4].x).toBeGreaterThanOrEqual(places[2].x + 140);
    expect(places[4].y).toBe(0);
    expect(places[5].y).toBe(0);
  });

  it('takes the ports into account: the node a lower port links to stands lower', () => {
    // A table on the left, its first row linked to b and its last row to a: in a layout to the right, a stands under b.
    const links: LayoutLink[] = [
      { source: 0, target: 1, sourceShare: 0.9, targetShare: 0.5 },
      { source: 0, target: 2, sourceShare: 0.1, targetShare: 0.5 },
    ];
    const { places } = planLayout([box(160, 200), box(), box()], links, settings({ direction: 'right' }));
    expect(places[1].y).toBeGreaterThan(places[2].y);
  });
});

describe('tree layout', () => {
  it('puts a parent over the middle of its children, a node gap apart', () => {
    const { places } = planLayout([box(), box(), box(), box()], [link(0, 1), link(0, 2), link(0, 3)], settings({ type: 'tree' }));
    expect(places.slice(1).map((p) => p.y)).toEqual([120, 120, 120]);
    expect(places[2].x - places[1].x).toBe(140);
    expect(places[3].x - places[2].x).toBe(140);
    expect(middleX(places, 0)).toBe(middleX(places, 2));
  });

  it('keeps branches clear of each other and shares the room between small ones', () => {
    // 0 -> 1, 2, 3; 1 and 3 have two children each, 2 none.
    const links = [link(0, 1), link(0, 2), link(0, 3), link(1, 4), link(1, 5), link(3, 6), link(3, 7)];
    const { places } = planLayout(Array.from({ length: 8 }, () => box()), links, settings({ type: 'tree' }));
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) expect(overlap(places[a], places[b])).toBe(false);
    expect(places[2].x - places[1].x).toBeCloseTo(places[3].x - places[2].x, 5);
  });

  it('hangs a node joined twice under the first that reaches it, and makes a forest of several roots', () => {
    const { places } = planLayout([box(), box(), box(), box()], [link(0, 2), link(1, 2), link(1, 3)], settings({ type: 'tree' }));
    expect(places[0].y).toBe(0);
    expect(places[1].y).toBe(0);
    expect(places[2].y).toBe(120);
    expect(middleX(places, 0)).toBe(middleX(places, 2));
  });
});

describe('grid layout', () => {
  it('puts the nodes in rows of the columns asked for, each in the middle of its cell', () => {
    const { places } = planLayout([box(100, 40), box(60, 40), box(100, 80), box(), box()], [], settings({ type: 'grid', columns: 2 }));
    expect(places[0]).toEqual({ x: 0, y: 0 });
    expect(places[1]).toEqual({ x: 140 + 20, y: 0 });
    expect(places[2]).toEqual({ x: 0, y: 80 });
    expect(places[3]).toEqual({ x: 140, y: 80 + 20 });
    expect(places[4]).toEqual({ x: 0, y: 200 });
  });

  it('makes the grid about square without columns', () => {
    const { places } = planLayout(Array.from({ length: 9 }, () => box()), [], settings({ type: 'grid' }));
    expect(new Set(places.map((p) => p.y)).size).toBe(3);
  });
});
