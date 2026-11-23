import type { ComponentBase } from '@motifx/core';
import { boxOf, measure } from '../../core/measure';
import { mark } from '../../core/part-writes';
import { onWindow } from '../../core/window-events';
import { swallowNextClick } from './swallow-next-click';
import type { DiagramPanningHost } from './diagram-panning-host';
import type { DiagramPoint } from './diagram-point';
import type { DiagramViewport } from './diagram-viewport';

/** How far a press moves before it is a pan and not a click, in pixels. */
const DRAG_FROM = 3;
/** The pixels of a wheel's line, and how strongly a pixel of the wheel zooms. */
const WHEEL_LINE = 16;
const WHEEL_ZOOM = 0.002;

/**
 * The user's panning and zooming with a pointer: a drag of the surface, the middle button anywhere, a drag anywhere
 * while Space is held, one finger or two, and the wheel.
 */
export class DiagramPanning {
  private readonly surface: ComponentBase;
  private readonly host: DiagramPanningHost;
  /** The pointers down, where they are now on the page. */
  private readonly pointers = new Map<number, DiagramPoint>();
  /** The gesture under way: the view and the pointers as it began, and where the surface starts on the page. */
  private gesture: { from: DiagramViewport; at: Map<number, DiagramPoint>; origin: DiagramPoint; moved: boolean } | null = null;
  private stops: (() => void)[] = [];
  private spaceHeld = false;
  /** The wheel's turns since the last frame: a pan in pixels, a zoom factor and where the pointer was. */
  private wheelTurns: { x: number; y: number; zoom: number; at: DiagramPoint } | null = null;

  constructor(surface: ComponentBase, host: DiagramPanningHost) {
    this.surface = surface;
    this.host = host;
  }

  pointerDown(e: PointerEvent): void {
    const host = this.host;
    const touch = e.pointerType === 'touch';
    if (this.pointers.has(e.pointerId) || (e.button !== 0 && e.button !== 1)) return;
    // A second finger joins the gesture of the first: two fingers zoom.
    const joins = touch && this.gesture !== null && this.pointers.size === 1;
    if (!joins) {
      if (this.gesture) return;
      // A press on a node is the node's, but for the middle button and while Space is held.
      if (e.button === 0 && !this.spaceHeld && host.fromNode(e)) return;
      if (!host.pannable() && !(touch && host.zoomable())) return;
    }
    // The middle button would start the browser's own scrolling.
    if (e.button === 1) e.preventDefault();
    host.stop();
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!joins) this.listen();
    this.begin();
  }

  get isSpaceHeld(): boolean {
    return this.spaceHeld;
  }

  /** Space held: a drag anywhere pans, on a node too. */
  holdSpace(on: boolean): void {
    if (this.spaceHeld === on) return;
    this.spaceHeld = on;
    mark(this.surface, 'data-space', on);
  }

  wheel(e: WheelEvent): void {
    const host = this.host;
    const zooming = e.ctrlKey || e.metaKey;
    if (zooming ? !host.zoomable() : !host.pannable()) return;
    e.preventDefault();
    host.stop();
    const unit = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? host.room().height : 1;
    let dx = e.deltaX * unit;
    let dy = e.deltaY * unit;
    // A mouse wheel turned with Shift pans across.
    if (e.shiftKey && !dx) {
      dx = dy;
      dy = 0;
    }
    const turns = (this.wheelTurns ??= { x: 0, y: 0, zoom: 1, at: { x: e.clientX, y: e.clientY } });
    turns.at = { x: e.clientX, y: e.clientY };
    if (zooming) turns.zoom *= Math.exp(-dy * WHEEL_ZOOM);
    else {
      turns.x += dx;
      turns.y += dy;
    }
    measure(this.surface, this.readOrigin, this.applyWheel);
  }

  dispose(): void {
    this.end();
  }

  private listen(): void {
    this.stops.push(
      onWindow(this.surface, 'pointermove', (e) => this.pointerMove(e)),
      onWindow(this.surface, 'pointerup', (e) => this.pointerUp(e)),
      onWindow(this.surface, 'pointercancel', (e) => this.pointerUp(e)),
    );
  }

  /** Starts the gesture again from the pointers down now, so a finger added or lifted does not make the view jump. */
  private begin(): void {
    this.gesture = { from: this.host.viewport(), at: new Map(this.pointers), origin: this.readOrigin(), moved: this.gesture?.moved ?? false };
  }

  private pointerMove(e: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture || !this.pointers.has(e.pointerId)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [p, q] = [...this.pointers.values()];
    const [p0, q0] = [...gesture.at.values()];
    if (!gesture.moved) {
      if (!q && Math.hypot(p.x - p0.x, p.y - p0.y) < DRAG_FROM) return;
      gesture.moved = true;
      mark(this.surface, 'data-panning', true);
      // Taken only once it is a pan: a capture from the press would send the click of a mere press to the surface.
      for (const id of this.pointers.keys()) this.surface.attr.add({ setPointerCapture: id });
    }
    const host = this.host;
    const from = gesture.from;
    if (!q || !q0) {
      if (host.pannable()) host.move({ x: from.x + p.x - p0.x, y: from.y + p.y - p0.y, zoom: from.zoom });
      return;
    }
    const o = gesture.origin;
    const middle0 = { x: (p0.x + q0.x) / 2 - o.x, y: (p0.y + q0.y) / 2 - o.y };
    const middle = { x: (p.x + q.x) / 2 - o.x, y: (p.y + q.y) / 2 - o.y };
    const spread = Math.hypot(p.x - q.x, p.y - q.y) / Math.max(1, Math.hypot(p0.x - q0.x, p0.y - q0.y));
    const zoomed = host.zoomable() ? host.zoomed(from, from.zoom * spread, middle0) : from;
    const shift = host.pannable() ? { x: middle.x - middle0.x, y: middle.y - middle0.y } : { x: 0, y: 0 };
    host.move({ x: zoomed.x + shift.x, y: zoomed.y + shift.y, zoom: zoomed.zoom });
  }

  private pointerUp(e: PointerEvent): void {
    if (!this.pointers.delete(e.pointerId)) return;
    if (this.pointers.size) {
      this.begin();
      return;
    }
    const moved = this.gesture?.moved ?? false;
    this.end();
    if (moved) swallowNextClick(this.surface);
  }

  private end(): void {
    for (const stop of this.stops.splice(0)) stop();
    this.pointers.clear();
    this.gesture = null;
    mark(this.surface, 'data-panning', false);
  }

  /** Where the inside of the surface starts on the page: the view is placed from there. */
  private readonly readOrigin = (): DiagramPoint => {
    const box = boxOf(this.surface);
    return { x: box.left + box.clientLeft, y: box.top + box.clientTop };
  };

  private readonly applyWheel = (origin: DiagramPoint): void => {
    const turns = this.wheelTurns;
    this.wheelTurns = null;
    if (!turns) return;
    let next = this.host.viewport();
    if (turns.x || turns.y) next = { x: next.x - turns.x, y: next.y - turns.y, zoom: next.zoom };
    if (turns.zoom !== 1) next = this.host.zoomed(next, next.zoom * turns.zoom, { x: turns.at.x - origin.x, y: turns.at.y - origin.y });
    this.host.move(next);
  };
}
