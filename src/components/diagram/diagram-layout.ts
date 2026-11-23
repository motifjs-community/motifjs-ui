import { layeredPlan, type LayerItem } from './diagram-layered';
import type { DiagramLayoutDirection } from './diagram-layout-direction';
import type { DiagramLayoutType } from './diagram-layout-type';
import type { DiagramPoint } from './diagram-point';
import { treePlan } from './diagram-tree';

/** A node to place: its size in the diagram's units. */
export interface LayoutBox {
  width: number;
  height: number;
}

/**
 * A connection between two boxes, by their places in the list, and where it meets each: the share of the way across
 * the box along its layer (from the left for `'down'` and `'up'`, from the top for `'right'` and `'left'`), `0.5` for
 * its middle.
 */
export interface LayoutLink {
  source: number;
  target: number;
  sourceShare: number;
  targetShare: number;
}

/** What a layout makes: the top left corner of each box, the layout starting at 0, 0; and for each link the points it passes layers at, or `null`. */
export interface LayoutResult {
  places: DiagramPoint[];
  routes: (DiagramPoint[] | null)[];
}

export interface LayoutSettings {
  type: DiagramLayoutType;
  direction: DiagramLayoutDirection;
  nodeGap: number;
  layerGap: number;
  columns: number | undefined;
}

/** Places the boxes: in layers or as a tree laid out the way `direction` says, or in rows. */
export function planLayout(boxes: readonly LayoutBox[], links: readonly LayoutLink[], settings: LayoutSettings): LayoutResult {
  if (settings.type === 'grid') return { places: gridPlaces(boxes, settings), routes: links.map(() => null) };
  const upright = settings.direction === 'down' || settings.direction === 'up';
  const items: LayerItem[] = boxes.map((b) => (upright ? { cross: b.width, rank: b.height } : { cross: b.height, rank: b.width }));
  const plan = settings.type === 'tree' ? { ...treePlan(items, links, settings.nodeGap, settings.layerGap), routes: links.map(() => null) } : layeredPlan(items, links, settings.nodeGap, settings.layerGap);
  const back = settings.direction === 'up' || settings.direction === 'left';
  // The layout's axes to the diagram's: along the layers is down or across, and runs back for `up` and `left`.
  const point = (cross: number, rank: number): DiagramPoint => {
    const along = back ? plan.extent - rank : rank;
    return upright ? { x: cross, y: along } : { x: along, y: cross };
  };
  // The top left corner: running back, the far end of the box along the layers is its start.
  const places = items.map((item, k) => point(plan.cross[k] - item.cross / 2, back ? plan.rank[k] + item.rank : plan.rank[k]));
  const routes = plan.routes.map((route) => route?.map((p) => point(p.cross, p.rank)) ?? null);
  return { places, routes };
}

/** Rows of `columns` boxes in their order, each column as wide as its widest box and each row as high as its highest, each box in the middle of its cell. */
function gridPlaces(boxes: readonly LayoutBox[], settings: LayoutSettings): DiagramPoint[] {
  const n = boxes.length;
  const columns = Math.max(1, Math.min(n, Math.round(settings.columns ?? Math.ceil(Math.sqrt(n)))));
  const widths: number[] = [];
  const heights: number[] = [];
  boxes.forEach((b, k) => {
    widths[k % columns] = Math.max(widths[k % columns] ?? 0, b.width);
    heights[Math.floor(k / columns)] = Math.max(heights[Math.floor(k / columns)] ?? 0, b.height);
  });
  const lefts: number[] = [];
  for (let c = 0, x = 0; c < widths.length; c++) {
    lefts.push(x);
    x += widths[c] + settings.nodeGap;
  }
  const tops: number[] = [];
  for (let r = 0, y = 0; r < heights.length; r++) {
    tops.push(y);
    y += heights[r] + settings.nodeGap;
  }
  return boxes.map((b, k) => {
    const c = k % columns;
    const r = Math.floor(k / columns);
    return { x: lefts[c] + (widths[c] - b.width) / 2, y: tops[r] + (heights[r] - b.height) / 2 };
  });
}
