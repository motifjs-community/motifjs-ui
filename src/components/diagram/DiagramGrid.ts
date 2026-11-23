import type { Component, ComponentBase } from '@motifx/core';
import { nextId } from '../../core/next-id';
import { kept, put } from '../../core/part-writes';
import { svgComponent } from '../../parts/chart/svg-parts';
import type { DiagramBackground } from './diagram-background';
import type { DiagramViewport } from './diagram-viewport';

/** A step of the grid closer than this on the screen is doubled until it is not, so the marks never crowd into a tint. */
const MIN_STEP = 8;

/** The marks on the surface of a diagram: a pattern that moves and scales with the view, its marks a size on the screen. */
export class DiagramGrid {
  readonly svg: Component<SVGSVGElement>;
  private readonly pattern: Component<SVGPatternElement>;
  private readonly mark: Component<SVGPathElement>;

  constructor(owner: ComponentBase) {
    this.svg = svgComponent(owner, 'svg', 'mx-diagram__grid');
    this.svg.attr.add({ 'aria-hidden': 'true', focusable: 'false' });
    const id = nextId('diagram-grid');
    const defs = svgComponent(this.svg, 'defs');
    this.pattern = svgComponent(defs, 'pattern');
    this.pattern.attr.add({ id, patternUnits: 'userSpaceOnUse' });
    this.mark = svgComponent(this.pattern, 'path', 'mx-diagram__grid-mark');
    const fill = svgComponent(this.svg, 'rect');
    fill.attr.add({ width: '100%', height: '100%', fill: `url(#${id})` });
  }

  /** Draws the marks for the view: `cross` is the length of a cross's arms, in pixels. */
  draw(kind: DiagramBackground, gridSize: number, view: DiagramViewport, cross: number): void {
    const shown = kind !== 'none' && gridSize > 0;
    kept(this.svg, shown);
    if (!shown) return;
    let step = gridSize * view.zoom;
    while (step < MIN_STEP) step *= 2;
    const half = step / 2;
    // The tile starts half a step before the grid's point, so a mark drawn in its middle stands on the point.
    put(this.pattern, 'x', round(modulo(view.x, step) - half));
    put(this.pattern, 'y', round(modulo(view.y, step) - half));
    put(this.pattern, 'width', round(step));
    put(this.pattern, 'height', round(step));
    put(this.mark, 'd', this.path(kind, step, cross));
  }

  private path(kind: DiagramBackground, step: number, cross: number): string {
    const c = round(step / 2);
    if (kind === 'lines') return `M0 ${c}H${round(step)}M${c} 0V${round(step)}`;
    if (kind === 'cross') {
      const arm = Math.min(cross, step) / 2;
      return `M${round(step / 2 - arm)} ${c}h${round(arm * 2)}M${c} ${round(step / 2 - arm)}v${round(arm * 2)}`;
    }
    // A line of no length with round ends is a dot as wide as the line.
    return `M${c} ${c}h0`;
  }
}

function modulo(value: number, step: number): number {
  return ((value % step) + step) % step;
}

function round(value: number): string {
  return String(Math.round(value * 100) / 100);
}
