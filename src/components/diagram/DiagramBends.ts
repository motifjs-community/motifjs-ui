import type { Component, ComponentBase } from '@motifx/core';
import { part, removePart } from '../../core/draw-parts';
import { css, mark, put } from '../../core/part-writes';
import { onWindow } from '../../core/window-events';
import type { DiagramBendsHost } from './diagram-bends-host';
import type { DiagramEdge } from './diagram-edge';
import { turnsSquare } from './diagram-paths';
import type { DiagramPoint } from './diagram-point';
import { DiagramAutoPan } from './DiagramAutoPan';
import type { DiagramEdgeView } from './DiagramEdgeView';
import { swallowClickOnRelease, swallowNextClick } from './swallow-next-click';

/** How far a press moves before it reshapes a line and is not a click, in pixels. */
const DRAG_FROM = 3;

/**
 * A handle on a line: a point of its own (`point`), the middle of a run between its points where a drag adds one
 * (`add`), or the middle of a run of a right-angled line, which a drag moves sideways (`segment`).
 */
interface Bend {
  kind: 'point' | 'add' | 'segment';
  /** The point's place among the line's points, where an added one goes, or the run's first corner. */
  index: number;
  at: DiagramPoint;
  /** Which way a run lies. */
  axis?: 'horizontal' | 'vertical';
}

/**
 * The points of the selected lines: a handle on each point of a line's own, which a drag moves and a double click
 * takes away, one in the middle of each run, which a drag adds a point at; on a right-angled line one in the middle of
 * each run between its turns, which a drag moves sideways, the line keeping the turns it has then, and a double click
 * gives back to its own way. The keys move the same points and runs, add points and take them away. Each change is
 * told before (it may be cancelled) and after.
 */
export class DiagramBends<E extends DiagramEdge = DiagramEdge> {
  private readonly surface: ComponentBase;
  private readonly layer: ComponentBase;
  private readonly host: DiagramBendsHost<E>;
  private readonly autoPan: DiagramAutoPan;
  /** The handles of each line that shows them, by its `id`, and what each stands for. */
  private readonly handles = new Map<string, { view: DiagramEdgeView<E>; parts: Component<HTMLDivElement>[]; bends: Bend[] }>();
  /** The drag under way: the line, the handle, the pointer's way, its points and corners as it began. */
  private session: {
    view: DiagramEdgeView<E>;
    bend: Bend;
    pointerId: number;
    from: DiagramPoint;
    client: DiagramPoint;
    origin: DiagramPoint;
    grab: DiagramPoint;
    moved: boolean;
    previous: DiagramPoint[] | undefined;
    corners: DiagramPoint[];
  } | null = null;
  private stops: (() => void)[] = [];
  /** The place of a line the keys are on (see `places`): its line's `id` and its order there. */
  private keyed: { edge: string; index: number } | null = null;

  constructor(surface: ComponentBase, layer: ComponentBase, host: DiagramBendsHost<E>) {
    this.surface = surface;
    this.layer = layer;
    this.host = host;
    this.autoPan = new DiagramAutoPan(surface, host, () => {
      if (this.session) this.follow();
    });
  }

  /** Whether a point is being dragged. */
  get busy(): boolean {
    return !!this.session;
  }

  /** Draws the handles of `views`, the selected lines that may be reshaped, a size on the screen at any zoom; other lines lose theirs. */
  draw(views: readonly DiagramEdgeView<E>[], zoom: number): void {
    const shown = new Set(views.map((v) => v.edge.id));
    for (const [id, entry] of this.handles) {
      if (shown.has(id)) continue;
      for (const p of entry.parts) removePart(p);
      this.handles.delete(id);
    }
    for (const view of views) {
      const bends = this.bendsOf(view);
      let entry = this.handles.get(view.edge.id);
      if (!entry) this.handles.set(view.edge.id, (entry = { view, parts: [], bends }));
      entry.view = view;
      entry.bends = bends;
      while (entry.parts.length < bends.length) entry.parts.push(this.handle(entry));
      for (const extra of entry.parts.splice(bends.length)) removePart(extra);
      const keyed = this.keyed?.edge === view.edge.id ? this.keyed.index : -1;
      let place = 0;
      bends.forEach((bend, k) => {
        const p = entry.parts[k];
        put(p, 'data-kind', bend.kind);
        put(p, 'data-axis', bend.axis ?? null);
        mark(p, 'data-active', bend.kind !== 'add' && place++ === keyed);
        css(p, 'transform', `translate(${round(bend.at.x)}px, ${round(bend.at.y)}px) scale(${round(1 / zoom)}) translate(-50%, -50%)`);
      });
    }
  }

  dispose(): void {
    this.end();
    for (const entry of this.handles.values()) for (const p of entry.parts) removePart(p);
    this.handles.clear();
  }

  // The keys.

  /**
   * Where the places of a line the keys go through stand, in their order along it: its points of its own, or the runs
   * of a right-angled line, which move sideways; none for a line of the app's own.
   */
  places(view: DiagramEdgeView<E>): DiagramPoint[] {
    return this.bendsOf(view)
      .filter((bend) => bend.kind !== 'add')
      .map((bend) => bend.at);
  }

  /** Marks the place `index` of a line as the one the keys are on; with no line, none. */
  showKey(view: DiagramEdgeView<E> | null, index = -1): void {
    const before = this.keyed ? this.handles.get(this.keyed.edge)?.view : undefined;
    this.keyed = view ? { edge: view.edge.id, index } : null;
    if (before) this.host.redraw(before);
    if (view) this.host.redraw(view);
  }

  /**
   * Moves the place `index` of a line by `dx`, `dy`: a point of its own, or a run of a right-angled line sideways, the
   * line keeping the turns it has then. Returns whether it moved.
   */
  nudge(view: DiagramEdgeView<E>, index: number, dx: number, dy: number): boolean {
    const points = view.edge.points;
    if (!turnsSquare(view.shape)) return !!points?.[index] && this.change(view, points.map((p, k) => (k === index ? { x: p.x + dx, y: p.y + dy } : { ...p })));
    const corners = view.corners;
    const k = index + 1;
    if (k < 1 || k > corners.length - 3) return false;
    const horizontal = Math.abs(corners[k].y - corners[k + 1].y) < 0.5;
    if (horizontal ? !dy : !dx) return false;
    // Its own points are newer than the corners last drawn, after a step the frame has not drawn yet.
    const inner = (points?.length === corners.length - 2 ? points : corners.slice(1, -1)).map((p) => ({ ...p }));
    for (const p of [inner[k - 1], inner[k]]) {
      if (horizontal) p.y += dy;
      else p.x += dx;
    }
    return this.change(view, inner);
  }

  /**
   * Adds a point to a line after its point `index` (`-1`, before the first), halfway along the run there; a right-angled
   * line takes none. Returns the new point's place among the line's points, or `-1`.
   */
  add(view: DiagramEdgeView<E>, index: number): number {
    const corners = view.corners;
    if (corners.length < 2 || typeof view.shape === 'function' || turnsSquare(view.shape)) return -1;
    const points = (view.edge.points ?? []).map((p) => ({ ...p }));
    const at = Math.min(Math.max(index + 1, 0), points.length);
    const runs = [corners[0], ...points, corners[corners.length - 1]];
    points.splice(at, 0, middle(runs[at], runs[at + 1]));
    return this.change(view, points) ? at : -1;
  }

  /**
   * Takes away the place `index` of a line: a point of its own, or, on a right-angled line, the turns it keeps, so that
   * it goes its own way again. Returns whether it did.
   */
  remove(view: DiagramEdgeView<E>, index: number): boolean {
    const points = view.edge.points;
    if (!points?.length) return false;
    if (turnsSquare(view.shape)) return this.change(view, undefined);
    return !!points[index] && this.change(view, points.filter((_, k) => k !== index));
  }

  /** The handles a line shows: none for a line of the app's own. */
  private bendsOf(view: DiagramEdgeView<E>): Bend[] {
    const corners = view.corners;
    if (corners.length < 2 || typeof view.shape === 'function') return [];
    const bends: Bend[] = [];
    // A right-angled line has no points of its own to drag: its runs move sideways.
    if (turnsSquare(view.shape)) {
      // The runs between turns; the first and the last leave a node and stay with it.
      for (let k = 1; k < corners.length - 2; k++) {
        const [a, b] = [corners[k], corners[k + 1]];
        bends.push({ kind: 'segment', index: k, at: middle(a, b), axis: Math.abs(a.y - b.y) < 0.5 ? 'horizontal' : 'vertical' });
      }
      return bends;
    }
    (view.edge.points ?? []).forEach((at, index) => bends.push({ kind: 'point', index, at }));
    for (let k = 0; k < corners.length - 1; k++) bends.push({ kind: 'add', index: k, at: middle(corners[k], corners[k + 1]) });
    return bends;
  }

  private handle(entry: { parts: Component<HTMLDivElement>[]; bends: Bend[]; view: DiagramEdgeView<E> }): Component<HTMLDivElement> {
    const handle = part<HTMLDivElement>(this.layer, 'div', 'mx-diagram__bend');
    handle.attr.add({ 'aria-hidden': 'true' });
    handle.motif.on('pointerdown', (_: unknown, e: PointerEvent) => {
      const bend = entry.bends[entry.parts.indexOf(handle)];
      if (bend) this.pressed(entry.view, bend, e);
    });
    handle.motif.on('dblclick', (_: unknown, e: MouseEvent) => {
      const bend = entry.bends[entry.parts.indexOf(handle)];
      if (!bend) return;
      e.preventDefault();
      this.doubled(entry.view, bend);
    });
    return handle;
  }

  private pressed(view: DiagramEdgeView<E>, bend: Bend, e: PointerEvent): void {
    if (this.session || e.button !== 0) return;
    const client = { x: e.clientX, y: e.clientY };
    const origin = this.host.origin();
    const points = view.edge.points;
    this.session = {
      view,
      bend,
      pointerId: e.pointerId,
      from: client,
      client,
      origin,
      grab: this.pointAt(origin, client),
      moved: false,
      previous: points ? points.map((p) => ({ ...p })) : undefined,
      corners: view.corners.map((p) => ({ ...p })),
    };
    this.stops.push(
      onWindow(this.surface, 'pointermove', (ev) => {
        const s = this.session;
        if (!s || ev.pointerId !== s.pointerId) return;
        s.client = { x: ev.clientX, y: ev.clientY };
        this.follow();
        if (s.moved) this.autoPan.follow(s.client, s.origin);
      }),
      onWindow(this.surface, 'pointerup', (ev) => this.released(ev)),
      onWindow(this.surface, 'pointercancel', (ev) => this.released(ev)),
      onWindow(
        this.surface,
        'keydown',
        (ev) => {
          if (ev.key !== 'Escape') return;
          ev.preventDefault();
          ev.stopPropagation();
          const s = this.session;
          if (s?.moved) {
            swallowClickOnRelease(this.surface);
            this.setPoints(s.view, s.previous);
          }
          this.end();
        },
        true,
      ),
    );
  }

  /** The pointer moved: the point follows it, or the run moves sideways with it, snapped to the grid when asked. */
  private follow(): void {
    const s = this.session!;
    const edge = s.view.edge;
    if (!s.moved) {
      if (Math.hypot(s.client.x - s.from.x, s.client.y - s.from.y) < DRAG_FROM) return;
      const args = { edge, cancel: false };
      this.host.reshaping(args);
      if (args.cancel) {
        this.end();
        return;
      }
      s.moved = true;
      // Taken only once it is a drag: a capture from the press would send the click of a mere press to the surface.
      this.surface.attr.add({ setPointerCapture: s.pointerId });
      mark(this.surface, 'data-reshaping', true);
      if (s.bend.kind === 'add') {
        const points = [...(edge.points ?? [])];
        points.splice(s.bend.index, 0, s.bend.at);
        this.setPoints(s.view, points);
        s.bend = { kind: 'point', index: s.bend.index, at: s.bend.at };
      }
    }
    const at = this.pointAt(s.origin, s.client);
    const dx = at.x - s.grab.x;
    const dy = at.y - s.grab.y;
    const bend = s.bend;
    if (bend.kind === 'point') {
      const points = [...(edge.points ?? [])];
      points[bend.index] = { x: this.snap(bend.at.x + dx), y: this.snap(bend.at.y + dy) };
      this.setPoints(s.view, points);
    } else if (bend.kind === 'segment') {
      // The line keeps the turns it has now as points of its own, and the two ends of the run move together.
      const inner = s.corners.slice(1, -1).map((p) => ({ ...p }));
      const k = bend.index;
      if (bend.axis === 'horizontal') {
        const y = this.snap(s.corners[k].y + dy);
        inner[k - 1].y = y;
        inner[k].y = y;
      } else {
        const x = this.snap(s.corners[k].x + dx);
        inner[k - 1].x = x;
        inner[k].x = x;
      }
      this.setPoints(s.view, inner);
    }
  }

  private released(e: PointerEvent): void {
    const s = this.session;
    if (!s || e.pointerId !== s.pointerId) return;
    this.end();
    if (!s.moved) return;
    swallowNextClick(this.surface);
    this.host.reshaped({ edge: s.view.edge, previous: s.previous });
  }

  /** A double click takes a point away, or gives a right-angled line back to its own way. */
  private doubled(view: DiagramEdgeView<E>, bend: Bend): void {
    const points = view.edge.points;
    if (bend.kind === 'add' || !points?.length) return;
    this.change(view, bend.kind === 'point' ? points.filter((_, k) => k !== bend.index) : undefined);
  }

  /** Gives a line other points at once, told before (it may be cancelled) and after; not while a point is dragged. */
  private change(view: DiagramEdgeView<E>, points: DiagramPoint[] | undefined): boolean {
    const edge = view.edge;
    if (this.session) return false;
    const args = { edge, cancel: false };
    this.host.reshaping(args);
    if (args.cancel) return false;
    const previous = edge.points?.map((p) => ({ ...p }));
    this.setPoints(view, points);
    this.host.reshaped({ edge, previous });
    return true;
  }

  /** Writes a line's points, none for an empty list or `undefined`, and draws it again. */
  private setPoints(view: DiagramEdgeView<E>, points: DiagramPoint[] | undefined): void {
    if (points?.length) view.edge.points = points;
    else delete view.edge.points;
    this.host.redraw(view);
  }

  private end(): void {
    for (const stop of this.stops.splice(0)) stop();
    this.autoPan.stop();
    if (!this.session) return;
    this.session = null;
    mark(this.surface, 'data-reshaping', false);
  }

  private snap(value: number): number {
    const step = this.host.snapStep();
    return step ? Math.round(value / step) * step : value;
  }

  /** The point of the diagram under a point of the page, the view as it is now. */
  private pointAt(origin: DiagramPoint, client: DiagramPoint): DiagramPoint {
    const v = this.host.viewport();
    return { x: (client.x - origin.x - v.x) / v.zoom, y: (client.y - origin.y - v.y) / v.zoom };
  }
}

function middle(a: DiagramPoint, b: DiagramPoint): DiagramPoint {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
