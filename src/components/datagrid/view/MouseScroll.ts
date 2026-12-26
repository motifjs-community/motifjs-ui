import { untracked, type ComponentBase } from '@motifx/core';
import { boxOf, everyFrame, scrollTo, type ScrollPlace } from '../../../core/measure';
import { mark } from '../../../core/part-writes';
import { onDocument, onWindow } from '../../../core/window-events';
import { ACTIONS_FIELD, ADAPTIVE_FIELD, DRAG_FIELD, EXPAND_FIELD } from '../model/ColumnModel';
import type { GridModel } from '../model/GridModel';
import { leftToCell } from './DragSelect';
import type { GridBody } from './GridBody';
import { holdText } from '../../../core/text-hold';

/** A press of the mouse that may become a drag that scrolls. */
interface Press {
  pointerId: number;
  button: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  /** Where the last frame left the pointer: the rows follow its moves from there. */
  lastX: number;
  lastY: number;
  started: boolean;
  /** The pointer's last places, for its speed when it is let go. */
  trail: { t: number; x: number; y: number }[];
}

/** How far back the pointer's speed is measured, in milliseconds. */
const TRAIL = 100;
/** A pointer slower than this when let go, in pixels per millisecond, leaves the rows where they are. */
const LEAST_SPEED = 0.15;
/** The speed kept after each 16 ms of gliding. */
const FRICTION = 0.95;

/**
 * Scrolling the rows with the mouse, as a finger does on a touch screen (`settings.mouseScroll`): a press on the rows
 * that moves past `dragSelectionThreshold` takes the rows along with the pointer, both ways, and when it is let go they
 * glide on and slow down. A shorter move stays a click. The middle button does the same. Shift leaves the press to the
 * drag selection, and a press on what a cell holds that takes its own clicks (an editor, a link, a button, a field), on
 * a row's own buttons or in a row's details is not taken. Touch is left to the browser, which scrolls already.
 */
export class MouseScroll<T> {
  private pressed: Press | null = null;
  private readonly stops: (() => void)[] = [];
  private stopGlide: (() => void) | null = null;

  constructor(
    private readonly model: GridModel<T>,
    private readonly body: GridBody<T>,
    private readonly grid: () => ComponentBase | null,
  ) {
    // No text is selected from a press that may scroll.
    body.motif.on('selectstart', (_, e) => {
      if (this.pressed) e.preventDefault();
    });
  }

  /** The rows are being scrolled by a drag. */
  get active(): boolean {
    return !!this.pressed?.started;
  }

  dispose() {
    this.end();
    this.glideEnds();
  }

  /** The rows were scrolled another way (the wheel): a glide stops there. */
  interrupt() {
    this.glideEnds();
  }

  /** A press in the rows: taken when it may scroll them. Returns whether it is. */
  press(e: PointerEvent): boolean {
    const { model } = this;
    // Any press stops a glide where it is, as a finger does.
    this.glideEnds();
    if (!untracked(() => model.settings.get('mouseScroll')) || this.pressed) return false;
    if (e.pointerType === 'touch' || (e.button !== 0 && e.button !== 1) || e.altKey) return false;
    if (e.button === 0 && e.shiftKey) return false;
    if (!this.body.motif.isEventFrom(e) || this.body.detailFrom(e)) return false;
    const view = this.body.rowFrom(e);
    if (view && view.index >= 0) {
      const field = untracked(() => model.columns.visible()).find((f) => view.cellPart(f)?.motif.isEventFrom(e));
      if (field === EXPAND_FIELD || field === ADAPTIVE_FIELD || field === DRAG_FIELD || field === ACTIONS_FIELD) return false;
      if (field !== undefined && leftToCell(model, view, field, e)) return false;
    }
    // The middle button would start the browser's own scrolling.
    if (e.button === 1) e.preventDefault();
    this.pressed = { pointerId: e.pointerId, button: e.button, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, started: false, trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
    mark(this.body, 'data-drag-scroll', true);
    this.listen();
    return true;
  }

  private listen() {
    const at = this.body;
    const quiet = (e: Event) => e.preventDefault();
    this.stops.push(
      onWindow(at, 'pointermove', (e) => this.onMove(e)),
      onWindow(at, 'pointerup', (e) => this.onUp(e)),
      onWindow(at, 'pointercancel', (e) => e.pointerId === this.pressed?.pointerId && this.end()),
      onWindow(at, 'blur', () => this.end()),
      // Nothing is dragged by the browser from this press.
      onDocument(at, 'dragstart', quiet, true),
    );
  }

  private onMove(e: PointerEvent) {
    const p = this.pressed;
    if (!p || e.pointerId !== p.pointerId) return;
    p.x = e.clientX;
    p.y = e.clientY;
    p.trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    while (p.trail.length > 2 && e.timeStamp - p.trail[0].t > TRAIL) p.trail.shift();
    if (p.started) return;
    const threshold = untracked(() => this.model.settings.get('dragSelectionThreshold'));
    if (Math.max(Math.abs(p.x - p.startX), Math.abs(p.y - p.startY)) < threshold) return;
    this.start(p);
  }

  /** Past the threshold: the rows follow the pointer from where it was pressed. */
  private start(p: Press) {
    p.started = true;
    p.lastX = p.startX;
    p.lastY = p.startY;
    const grid = this.grid();
    if (grid) mark(grid, 'data-mouse-scrolling', true);
    if (grid) holdText(grid, true);
    // The viewport, the body's parent, takes the pointer.
    this.body.parent?.attr.add({ setPointerCapture: p.pointerId });
    this.stops.push(
      everyFrame(
        this.body,
        () => (this.viewport() ? boxOf(this.viewport()!) : null),
        (box) => {
          if (!box || this.pressed !== p) return;
          const dx = p.x - p.lastX;
          const dy = p.y - p.lastY;
          p.lastX = p.x;
          p.lastY = p.y;
          this.scrollBy(box, dx, dy);
        },
      ),
    );
  }

  private onUp(e: PointerEvent) {
    const p = this.pressed;
    if (!p || e.pointerId !== p.pointerId) return;
    if (!p.started) {
      this.end();
      return;
    }
    // The click that follows is not a click on the cell.
    const swallow = (ev: MouseEvent) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    setTimeout(onWindow(this.body, p.button === 1 ? 'auxclick' : 'click', swallow, true), 0);
    // The speed of the last moves: the rows glide on at it.
    const first = p.trail[0];
    const last = p.trail[p.trail.length - 1];
    const dt = last.t - first.t;
    const recent = e.timeStamp - last.t < 50;
    const vx = dt > 0 && recent ? (last.x - first.x) / dt : 0;
    const vy = dt > 0 && recent ? (last.y - first.y) / dt : 0;
    // The moves that came after the last frame are taken in first.
    const box = this.viewport() ? boxOf(this.viewport()!) : null;
    if (box) this.scrollBy(box, p.x - p.lastX, p.y - p.lastY);
    this.end();
    if (Math.hypot(vx, vy) >= LEAST_SPEED) this.glide(vx, vy);
  }

  /** The rows glide on at the pointer's speed, slowing down, until they stop or reach an end. */
  private glide(vx: number, vy: number) {
    let at = performance.now();
    this.stopGlide = everyFrame(
      this.body,
      () => (this.viewport() ? boxOf(this.viewport()!) : null),
      (box) => {
        if (!box) return false;
        const now = performance.now();
        const dt = Math.min(64, now - at);
        at = now;
        const keep = FRICTION ** (dt / 16);
        vx *= keep;
        vy *= keep;
        if (Math.hypot(vx, vy) < 0.02 || !this.scrollBy(box, vx * dt, vy * dt)) {
          this.stopGlide = null;
          return false;
        }
      },
    );
  }

  private glideEnds() {
    const stop = this.stopGlide;
    this.stopGlide = null;
    stop?.();
  }

  /** Scrolls the rows the way the pointer moved: `dx`, `dy` on the screen. Returns whether they moved. */
  private scrollBy(box: ReturnType<typeof boxOf>, dx: number, dy: number): boolean {
    const viewport = this.viewport();
    if (!viewport || (!dx && !dy)) return false;
    // Right to left the start is on the right: a pointer moving right goes further from it.
    const along = box.rtl ? -dx : dx;
    const place: ScrollPlace = {};
    const top = clamp(box.scrollTop - dy, box.scrollHeight - box.clientHeight);
    const start = clamp(box.scrollStart - along, box.scrollWidth - box.clientWidth);
    if (Math.round(top) !== Math.round(box.scrollTop)) place.top = top;
    if (Math.round(start) !== Math.round(box.scrollStart)) place.start = start;
    if (place.top === undefined && place.start === undefined) return false;
    return scrollTo(viewport, place);
  }

  private viewport() {
    const vp = this.body.parent;
    return vp && !vp.isDisposed ? vp : null;
  }

  private end() {
    const p = this.pressed;
    for (const stop of this.stops.splice(0)) stop();
    if (!p) return;
    this.pressed = null;
    if (!this.body.isDisposed) mark(this.body, 'data-drag-scroll', false);
    if (!p.started) return;
    const grid = this.grid();
    if (grid) mark(grid, 'data-mouse-scrolling', false);
    if (grid) holdText(grid, false);
    this.body.parent?.attr.add({ releasePointerCapture: p.pointerId });
  }
}

function clamp(value: number, most: number): number {
  return Math.max(0, Math.min(Math.max(0, most), value));
}
