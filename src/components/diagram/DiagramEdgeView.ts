import type { Component, ComponentBase } from '@motifx/core';
import { part, removePart } from '../../core/draw-parts';
import { css, kept, mark, put, text, toggleClass } from '../../core/part-writes';
import { svgComponent } from '../../parts/chart/svg-parts';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramLineLook } from './diagram-line-look';
import type { DiagramMarker } from './diagram-marker';
import type { DiagramLine } from './diagram-line';
import type { DiagramPointerAct } from './diagram-node-host';
import { statusWords } from './DiagramNodeView';
import { markerInset, markerPath, routeOf } from './diagram-paths';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';
import type { DiagramSide } from './diagram-side';

/** The parts of a line on the page: the group, the wider line the pointer finds it by, the line and its marks. */
interface EdgeParts {
  group: Component<SVGGElement>;
  hit: Component<SVGPathElement>;
  line: Component<SVGPathElement>;
  sourceMark: Component<SVGPathElement>;
  targetMark: Component<SVGPathElement>;
}

/** What a line tells its diagram: a press, a click, and the rest the pointer does on it. */
export interface EdgeTold<E extends DiagramEdge> {
  pressed: (view: DiagramEdgeView<E>, e: PointerEvent) => void;
  clicked: (view: DiagramEdgeView<E>, e: MouseEvent) => void;
  pointer: (what: Exclude<DiagramPointerAct, 'click'>, view: DiagramEdgeView<E>, e: MouseEvent) => void;
}

/** How far a line's labels and marks may reach out of the box around its corners, in the diagram's units. */
const LABEL_ROOM = 80;

/**
 * A connection on the surface: its line, the wider line the pointer finds it by, the marks at its ends and its label.
 * Its way is worked out at every draw; its parts are made the first time it is shown, and leave the page while it is not
 * (a line out of view in a large diagram).
 */
export class DiagramEdgeView<E extends DiagramEdge = DiagramEdge> {
  private readonly edges: ComponentBase;
  private readonly labels: ComponentBase;
  private readonly told: EdgeTold<E>;
  private parts: EdgeParts | null = null;
  /** The tip of its status, while it has one. */
  private tip: Component<SVGTitleElement> | null = null;
  /** The line as last worked out, written to its parts while it is shown. */
  private drawn: { route: DiagramLine; sourceMarker: DiagramMarker; targetMarker: DiagramMarker; look: DiagramLineLook } | null = null;
  private selected = false;
  private moving = false;
  private label: Component<HTMLDivElement> | null = null;
  /** The texts at its ends. */
  private endLabels: Record<'source' | 'target', Component<HTMLDivElement> | null> = { source: null, target: null };
  /** The app's classes and style properties written last, so those it takes away are taken off. */
  private drawnClasses: string[] = [];
  private drawnStyle: string[] = [];
  edge: E;
  /** Where its ends stood when it was last drawn, on the nodes, with the sides they leave by; `null` while it is not drawn. */
  ends: { source: DiagramPoint; sourceSide: DiagramSide; target: DiagramPoint; targetSide: DiagramSide } | null = null;
  /** The points the line ran through when it was last drawn: its ends and corners (a curve's own points), and the shape it was drawn with. */
  corners: DiagramPoint[] = [];
  shape: NonNullable<DiagramEdge['path']> = 'curve';
  /** Around the line, its marks and its labels as last worked out, in the diagram's units; `null` while it is not drawn. */
  bounds: DiagramRect | null = null;
  /** Whether it is on the page: it lies in view, or the diagram shows every line. */
  live = true;

  constructor(edges: ComponentBase, labels: ComponentBase, edge: E, told: EdgeTold<E>) {
    this.edge = edge;
    this.edges = edges;
    this.labels = labels;
    this.told = told;
  }

  /** The group of its parts; `null` until it is first shown. */
  get group(): Component<SVGGElement> | null {
    return this.parts?.group ?? null;
  }

  /** Puts it on the page or takes it off: its parts are made the first time. Returns whether they were made now. */
  setLive(on: boolean): boolean {
    if (this.live === on) return false;
    this.live = on;
    if (!on) {
      kept(this.parts?.group ?? null, false);
      for (const label of [this.label, this.endLabels.source, this.endLabels.target]) kept(label, false);
      return false;
    }
    const made = !this.parts && !!this.drawn;
    this.write();
    return made;
  }

  /**
   * Draws the line between two points on their nodes, each with the side it leaves by, through the connection's own
   * points; an orthogonal line goes around `obstacles`, the nodes.
   */
  draw(source: DiagramPoint, sourceSide: DiagramSide, target: DiagramPoint, targetSide: DiagramSide, shape: NonNullable<DiagramEdge['path']>, look: DiagramLineLook, obstacles: readonly DiagramRect[]): void {
    const edge = this.edge;
    const sourceMarker: DiagramMarker = edge.sourceMarker ?? 'none';
    const targetMarker: DiagramMarker = edge.targetMarker ?? 'arrow';
    const insets = { source: markerInset(sourceMarker, look.marker), target: markerInset(targetMarker, look.marker) };
    const route = routeOf(shape, source, sourceSide, target, targetSide, insets, look, edge.points ?? [], obstacles);
    this.ends = { source, sourceSide, target, targetSide };
    this.corners = route.corners;
    this.shape = shape;
    this.drawn = { route, sourceMarker, targetMarker, look };
    const room = look.gap * 2 + look.marker * 2 + (edge.label || edge.sourceLabel || edge.targetLabel ? LABEL_ROOM : 0);
    this.bounds = boundsAround([source, target, ...route.corners], room);
    if (this.live) this.write();
  }

  /** Writes the line as last worked out to its parts, made now if it has none. */
  private write(): void {
    const drawn = this.drawn;
    const ends = this.ends;
    if (!drawn || !ends) return;
    const p = (this.parts ??= this.make());
    const { route, sourceMarker, targetMarker, look } = drawn;
    const edge = this.edge;
    put(p.group, 'data-id', edge.id);
    mark(p.group, 'data-dashed', edge.dashed || edge.animated);
    mark(p.group, 'data-animated', edge.animated);
    this.drawLook(p.group);
    this.drawStatus(p.group);
    kept(p.group, true);
    put(p.line, 'd', route.d);
    put(p.hit, 'd', route.d);
    this.drawMark(p.sourceMark, sourceMarker, ends.source, route.sourceBack, look.marker);
    this.drawMark(p.targetMark, targetMarker, ends.target, route.targetBack, look.marker);
    this.drawLabel(route.label);
    this.drawEndLabel('source', edge.sourceLabel, ends.source, ends.sourceSide, look.marker);
    this.drawEndLabel('target', edge.targetLabel, ends.target, ends.targetSide, look.marker);
  }

  private make(): EdgeParts {
    const group = svgComponent(this.edges, 'g', 'mx-diagram__edge');
    const parts: EdgeParts = {
      group,
      hit: svgComponent(group, 'path', 'mx-diagram__edge-hit'),
      line: svgComponent(group, 'path', 'mx-diagram__edge-line'),
      sourceMark: svgComponent(group, 'path', 'mx-diagram__edge-marker'),
      targetMark: svgComponent(group, 'path', 'mx-diagram__edge-marker'),
    };
    group.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.told.pressed(this, e));
    group.motif.on('click', (_: unknown, e: MouseEvent) => this.told.clicked(this, e));
    group.motif.on('dblclick', (_: unknown, e: MouseEvent) => this.told.pointer('dblclick', this, e));
    group.motif.on('contextmenu', (_: unknown, e: MouseEvent) => this.told.pointer('contextmenu', this, e));
    group.motif.on('pointerenter', (_: unknown, e: PointerEvent) => this.told.pointer('enter', this, e));
    group.motif.on('pointerleave', (_: unknown, e: PointerEvent) => this.told.pointer('leave', this, e));
    mark(group, 'data-selected', this.selected);
    mark(group, 'data-moving', this.moving);
    return parts;
  }

  /** Not drawn: one of its nodes is missing or not laid out yet. */
  hide(): void {
    this.ends = null;
    this.drawn = null;
    this.bounds = null;
    kept(this.parts?.group ?? null, false);
    kept(this.label, false);
    kept(this.endLabels.source, false);
    kept(this.endLabels.target, false);
  }

  /** What an image of the diagram draws of it: its line and marks, and its labels; `null` while it is not drawn or not on the page. */
  get picture(): { marks: ComponentBase[]; labels: ComponentBase[] } | null {
    const p = this.parts;
    if (!this.ends || !p || !this.live) return null;
    const labels: ComponentBase[] = [];
    for (const label of [this.label, this.endLabels.source, this.endLabels.target]) if (label) labels.push(label);
    return { marks: [p.line, p.sourceMark, p.targetMark], labels };
  }

  /** Marks it while one of its ends is being moved. */
  markMoving(on: boolean): void {
    this.moving = on;
    if (this.parts) mark(this.parts.group, 'data-moving', on);
  }

  markSelected(on: boolean): void {
    this.selected = on;
    if (this.parts) mark(this.parts.group, 'data-selected', on);
    for (const label of [this.label, this.endLabels.source, this.endLabels.target]) if (label) mark(label, 'data-selected', on);
  }

  /** The app's color, width, classes and style properties; those it took away since the last draw come off. */
  private drawLook(group: Component<SVGGElement>): void {
    const edge = this.edge;
    css(group, 'color', edge.color ?? '');
    // The line reads its width from this slot, so a width of the app's own reaches the line and its marks.
    css(group, '--_diagram-edge-width', edge.width != null ? `${edge.width}px` : '');
    const classes = (edge.cssClass ?? '').split(/\s+/).filter(Boolean);
    for (const name of this.drawnClasses) if (!classes.includes(name)) toggleClass(group, name, false);
    for (const name of classes) toggleClass(group, name, true);
    this.drawnClasses = classes;
    const style = edge.style ?? {};
    for (const name of this.drawnStyle) if (!(name in style)) css(group, name, '');
    for (const [name, value] of Object.entries(style)) css(group, name, value);
    this.drawnStyle = Object.keys(style);
  }

  /** Writes its status again, as `setEdgeStatus` changed it: nothing else of the line changes. */
  drawState(): void {
    if (this.parts) this.drawStatus(this.parts.group);
  }

  /** Its status: the look's color of it on the line and its marks, and the status in the line's tip. */
  private drawStatus(group: Component<SVGGElement>): void {
    const status = this.edge.status;
    put(group, 'data-status', status ?? null);
    if (!status) {
      removePart(this.tip);
      this.tip = null;
      return;
    }
    this.tip ??= svgComponent(group, 'title', 'mx-diagram__edge-tip');
    text(this.tip, statusWords(status, this.edge.statusText));
  }

  remove(): void {
    removePart(this.label);
    removePart(this.endLabels.source);
    removePart(this.endLabels.target);
    removePart(this.parts?.group ?? null);
    this.parts = null;
  }

  private drawMark(markPart: Component<SVGPathElement>, marker: DiagramMarker, tip: DiagramPoint, back: DiagramPoint, size: number): void {
    put(markPart, 'data-shape', marker === 'none' ? null : marker);
    put(markPart, 'd', markerPath(marker, tip, back, size) || null);
  }

  private drawLabel(at: DiagramPoint): void {
    const value = this.edge.label ?? '';
    if (!value) {
      removePart(this.label);
      this.label = null;
      return;
    }
    if (!this.label) {
      this.label = part<HTMLDivElement>(this.labels, 'div', 'mx-diagram__edge-label');
      mark(this.label, 'data-selected', this.selected);
    }
    text(this.label, value);
    put(this.label, 'data-edge', this.edge.id);
    kept(this.label, true);
    css(this.label, 'transform', `translate(${round(at.x)}px, ${round(at.y)}px) translate(-50%, -50%)`);
  }

  /**
   * The text at an end: by the node, on the side of the line away from its mark's toes; above a line that leaves by a
   * side, after one that leaves by the top or the bottom.
   */
  private drawEndLabel(end: 'source' | 'target', value: string | undefined, tip: DiagramPoint, side: DiagramSide, size: number): void {
    let label = this.endLabels[end];
    if (!value) {
      removePart(label);
      this.endLabels[end] = null;
      return;
    }
    if (!label) {
      label = part<HTMLDivElement>(this.labels, 'div', 'mx-diagram__edge-end-label');
      put(label, 'data-end', end);
      mark(label, 'data-selected', this.selected);
      this.endLabels[end] = label;
    }
    text(label, value);
    put(label, 'data-edge', this.edge.id);
    put(label, 'data-side', side);
    kept(label, true);
    const out = size * 0.4;
    const aside = size * 0.5 + 2;
    const place: Record<DiagramSide, [number, number, string]> = {
      right: [tip.x + out, tip.y - aside, '0, -100%'],
      left: [tip.x - out, tip.y - aside, '-100%, -100%'],
      top: [tip.x + aside, tip.y - out, '0, -100%'],
      bottom: [tip.x + aside, tip.y + out, '0, 0'],
    };
    const [x, y, shift] = place[side];
    css(label, 'transform', `translate(${round(x)}px, ${round(y)}px) translate(${shift})`);
  }
}

/** The box around `points`, `margin` out of them. */
function boundsAround(points: readonly DiagramPoint[], margin: number): DiagramRect {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const p of points) {
    left = Math.min(left, p.x);
    top = Math.min(top, p.y);
    right = Math.max(right, p.x);
    bottom = Math.max(bottom, p.y);
  }
  return { x: left - margin, y: top - margin, width: right - left + margin * 2, height: bottom - top + margin * 2 };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
