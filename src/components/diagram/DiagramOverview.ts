import type { Component, ComponentBase } from '@motifx/core';
import { put } from '../../core/part-writes';
import { svgComponent } from '../../parts/chart/svg-parts';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';

/**
 * The sketch of a diagram with too many nodes in view to draw in full: each node a box, a group an outline, the
 * selected ones marked, and each line a plain line through its corners, every kind one path of its own, so a drawing
 * of thousands costs a few elements.
 */
export class DiagramOverview {
  private readonly lines: Component<SVGPathElement>;
  private readonly groups: Component<SVGPathElement>;
  private readonly nodes: Component<SVGPathElement>;
  private readonly chosen: Component<SVGPathElement>;

  constructor(layer: ComponentBase) {
    const svg = svgComponent(layer, 'svg', 'mx-diagram__overview');
    svg.attr.add({ 'aria-hidden': 'true', focusable: 'false' });
    this.lines = svgComponent(svg, 'path', 'mx-diagram__overview-line');
    this.groups = svgComponent(svg, 'path', 'mx-diagram__overview-node');
    this.groups.attr.add({ 'data-group': '' });
    this.nodes = svgComponent(svg, 'path', 'mx-diagram__overview-node');
    this.chosen = svgComponent(svg, 'path', 'mx-diagram__overview-node');
    this.chosen.attr.add({ 'data-selected': '' });
  }

  draw(nodes: readonly { rect: DiagramRect; group: boolean; selected: boolean }[], lines: readonly (readonly DiagramPoint[])[]): void {
    let groups = '';
    let plain = '';
    let chosen = '';
    for (const { rect, group, selected } of nodes) {
      const box = `M${num(rect.x)} ${num(rect.y)}h${num(rect.width)}v${num(rect.height)}h${num(-rect.width)}Z`;
      if (group) groups += box;
      else if (selected) chosen += box;
      else plain += box;
    }
    let path = '';
    for (const points of lines) {
      points.forEach((p, k) => (path += `${k ? 'L' : 'M'}${num(p.x)} ${num(p.y)}`));
    }
    put(this.groups, 'd', groups || null);
    put(this.nodes, 'd', plain || null);
    put(this.chosen, 'd', chosen || null);
    put(this.lines, 'd', path || null);
  }
}

function num(value: number): string {
  return String(Math.round(value));
}
