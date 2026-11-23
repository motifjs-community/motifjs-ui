import type { Diagram, DiagramPoint, DiagramRect } from '@motifx-community/ui';

const GRID = 10;
/** The room kept between a new node and those already there. */
const MARGIN = 24;

const snap = (value: number) => Math.round(value / GRID) * GRID;

function overlaps(a: DiagramRect, b: DiagramRect): boolean {
    return a.x < b.x + b.width + MARGIN && b.x < a.x + a.width + MARGIN && a.y < b.y + b.height + MARGIN && b.y < a.y + a.height + MARGIN;
}

/**
 * Where a new node of about `size` stands near `wanted` (its top left corner) without covering another: down from
 * there, then a column further on, on the grid.
 */
export function freePlace(diagram: Diagram, wanted: DiagramPoint, size: { width: number; height: number }): DiagramPoint {
    const taken = diagram.nodes.map((node) => diagram.nodeRect(node.id)).filter((rect): rect is DiagramRect => !!rect);
    for (let column = 0; column < 8; column++) {
        for (let row = 0; row < 12; row++) {
            const place = { x: snap(wanted.x + column * (size.width + MARGIN * 2)), y: snap(wanted.y + row * (size.height + MARGIN)) };
            if (!taken.some((rect) => overlaps(rect, { ...place, ...size }))) return place;
        }
    }
    return { x: snap(wanted.x), y: snap(wanted.y) };
}
