import type { Component, ComponentBase } from '@motifx/core';
import { part } from '../../core/draw-parts';
import { css, kept, mark, put } from '../../core/part-writes';
import { onWindow } from '../../core/window-events';
import { swallowClickOnRelease, swallowNextClick } from './swallow-next-click';
import type { DiagramDraggingHost } from './diagram-dragging-host';
import type { DiagramNode } from './diagram-node';
import { giveSize, type DiagramNodeSize } from './diagram-node-size';
import type { DiagramNodeMove } from './diagram-node-move';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';
import type { DiagramResizeSide } from './diagram-resize-side';
import { DiagramAutoPan } from './DiagramAutoPan';
import type { DiagramNodeView } from './DiagramNodeView';

/** How far a press moves before it drags and is not a click, in pixels. */
const DRAG_FROM = 3;
/** How near an edge or the middle of another node a dragged node snaps to it, in pixels on the screen. */
const LINE_UP = 6;

/**
 * The user moving nodes and selecting them: a drag of a node moves it with the other selected nodes, snapped to the
 * grid when asked; a click selects, Shift or Ctrl adds or takes away; Shift and a drag of the surface selects the nodes
 * inside a rectangle. Escape puts the dragged nodes back. Near an edge the view pans and the drag goes on.
 */
export class DiagramDragging<N extends DiagramNode = DiagramNode> {
  private readonly surface: ComponentBase;
  private readonly host: DiagramDraggingHost<N>;
  private readonly autoPan: DiagramAutoPan;
  private readonly box: Component<HTMLDivElement>;
  /**
   * The node drag under way: the node pressed, whether the press may drag it (off a drag handle it only selects), the
   * nodes moved with where they started (the nodes of a moved group with it), the group a drop would take them into.
   */
  private drag: {
    view: DiagramNodeView<N>;
    drags: boolean;
    pointerId: number;
    from: DiagramPoint;
    client: DiagramPoint;
    origin: DiagramPoint;
    grab: DiagramPoint;
    moved: boolean;
    additive: boolean;
    starts: { view: DiagramNodeView<N>; x: number; y: number }[];
    target: DiagramNodeView<N> | null;
  } | null = null;
  /** The resize under way: the node, the handle, its place and size as it began (and the size it gave), and the pointer's way. */
  private resize: {
    view: DiagramNodeView<N>;
    side: DiagramResizeSide;
    pointerId: number;
    from: DiagramPoint;
    client: DiagramPoint;
    origin: DiagramPoint;
    grab: DiagramPoint;
    start: DiagramRect;
    given: DiagramNodeSize;
    moved: boolean;
  } | null = null;
  /** The rectangle being dragged: where it began in the diagram, and the selection it adds to. */
  private marquee: {
    pointerId: number;
    from: DiagramPoint;
    client: DiagramPoint;
    origin: DiagramPoint;
    start: DiagramPoint;
    moved: boolean;
    kept: { nodes: string[]; edges: string[] };
  } | null = null;
  private stops: (() => void)[] = [];

  constructor(surface: ComponentBase, host: DiagramDraggingHost<N>) {
    this.surface = surface;
    this.host = host;
    this.box = part<HTMLDivElement>(surface, 'div', 'mx-diagram__marquee');
    this.box.attr.add({ 'aria-hidden': 'true' });
    kept(this.box, false);
    // A pan near an edge moves the diagram under the pointer: the nodes or the rectangle follow it again.
    this.autoPan = new DiagramAutoPan(surface, host, () => {
      if (this.drag) this.followDrag();
      if (this.marquee) this.followMarquee();
      if (this.resize) this.followResize();
    });
  }

  /** Whether a drag, a resize or a rectangle is under way. */
  get busy(): boolean {
    return !!(this.drag || this.marquee || this.resize);
  }

  /** A press on a node, not on one of its ports: a drag moves it (where `drags`), a click selects it. */
  nodePressed(view: DiagramNodeView<N>, e: PointerEvent, drags = true): void {
    if (this.busy || e.button !== 0) return;
    const client = { x: e.clientX, y: e.clientY };
    const origin = this.host.origin();
    this.drag = { view, drags, pointerId: e.pointerId, from: client, client, origin, grab: this.pointAt(origin, client), moved: false, additive: e.shiftKey || e.ctrlKey || e.metaKey, starts: [], target: null };
    this.listen();
  }

  /** A press on a resize handle of a selected node: a drag resizes it from that side or corner. */
  resizePressed(view: DiagramNodeView<N>, side: DiagramResizeSide, e: PointerEvent): void {
    if (this.busy || e.button !== 0 || !this.host.canResize(view)) return;
    const client = { x: e.clientX, y: e.clientY };
    const origin = this.host.origin();
    const given = { width: view.node.width, height: view.node.height };
    this.resize = { view, side, pointerId: e.pointerId, from: client, client, origin, grab: this.pointAt(origin, client), start: view.rect, given, moved: false };
    this.listen();
  }

  /** A press on the empty surface: with Shift it drags a rectangle that selects; returns whether it took the press. */
  surfacePressed(e: PointerEvent): boolean {
    if (this.busy || e.button !== 0 || !e.shiftKey || !this.host.selectable()) return false;
    const client = { x: e.clientX, y: e.clientY };
    const origin = this.host.origin();
    this.marquee = { pointerId: e.pointerId, from: client, client, origin, start: this.pointAt(origin, client), moved: false, kept: this.host.selection() };
    this.listen();
    return true;
  }

  dispose(): void {
    this.end(false);
  }

  private listen(): void {
    this.stops.push(
      onWindow(this.surface, 'pointermove', (e) => this.pointerMove(e)),
      onWindow(this.surface, 'pointerup', (e) => this.pointerUp(e)),
      onWindow(this.surface, 'pointercancel', (e) => this.pointerUp(e)),
      onWindow(
        this.surface,
        'keydown',
        (e) => {
          if (e.key !== 'Escape') return;
          e.preventDefault();
          e.stopPropagation();
          if ((this.drag ?? this.marquee ?? this.resize)?.moved) swallowClickOnRelease(this.surface);
          this.end(true);
        },
        true,
      ),
    );
  }

  private pointerMove(e: PointerEvent): void {
    const s = this.drag ?? this.marquee ?? this.resize;
    if (!s || e.pointerId !== s.pointerId) return;
    s.client = { x: e.clientX, y: e.clientY };
    if (!s.moved) {
      if (Math.hypot(s.client.x - s.from.x, s.client.y - s.from.y) < DRAG_FROM) return;
      if ((this.drag && !this.startDrag()) || (this.resize && !this.host.resizing(this.resize.view.node))) {
        // A press that moved is no click, though nothing moves: its release keeps the selection the press made.
        swallowClickOnRelease(this.surface);
        this.end(false);
        return;
      }
      s.moved = true;
      // Taken only once it is a drag: a capture from the press would send the click of a mere press to the surface.
      this.surface.attr.add({ setPointerCapture: s.pointerId });
      if (this.resize) put(this.surface, 'data-resizing', this.resize.side);
    }
    if (this.drag) this.followDrag();
    else if (this.resize) this.followResize();
    else this.followMarquee();
    this.autoPan.follow(s.client, s.origin);
  }

  /**
   * The drag begins: a node not selected becomes the selection (or joins it with Shift or Ctrl); the movable ones of the
   * selection go, and the nodes of a moving group go with it.
   */
  private startDrag(): boolean {
    const d = this.drag!;
    const host = this.host;
    if (!d.drags) return false;
    if (!host.isSelected(d.view) && host.canSelect(d.view)) this.selectNode(d.view, d.additive ? 'add' : 'alone');
    if (!host.canDrag(d.view)) return false;
    const views = host.isSelected(d.view) ? host.selectedViews().filter((v) => v !== d.view && host.canDrag(v)) : [];
    // The node pressed leads: it is the one snapped to the grid, the others keep their distance to it.
    const moving = [d.view, ...views];
    for (const view of [...moving]) for (const inner of host.descendants(view)) if (!moving.includes(inner)) moving.push(inner);
    if (!host.moving(moving.map((v) => v.node))) return false;
    d.starts = moving.map((view) => ({ view, x: view.node.x, y: view.node.y }));
    for (const s of d.starts) s.view.markDragging(true);
    mark(this.surface, 'data-dragging', true);
    return true;
  }

  private followDrag(): void {
    const d = this.drag!;
    const at = this.pointAt(d.origin, d.client);
    let dx = at.x - d.grab.x;
    let dy = at.y - d.grab.y;
    const step = this.host.snapStep();
    const lead = d.starts[0];
    if (step && lead) {
      dx = Math.round((lead.x + dx) / step) * step - lead.x;
      dy = Math.round((lead.y + dy) / step) * step - lead.y;
    }
    if (lead && this.host.guides()) {
      const lined = this.lineUp(lead.view, lead.x + dx, lead.y + dy, new Set(d.starts.map((s) => s.view)));
      dx += lined.dx;
      dy += lined.dy;
      this.host.drawGuides(lined.path);
    }
    for (const s of d.starts) this.place(s.view, s.x + dx, s.y + dy);
    // The group the leading node is over now would take the dragged nodes in, shown before the drop.
    const target = lead ? this.host.dropTarget(lead.view, new Set(d.starts.map((s) => s.view))) : null;
    if (target !== d.target) {
      d.target?.markDropTarget(false);
      target?.markDropTarget(true);
      d.target = target;
    }
  }

  /**
   * The node resized from its handle: the sides the handle moves follow the pointer, held to the node's smallest size
   * and snapped to the grid when asked; the other sides stay.
   */
  private followResize(): void {
    const r = this.resize!;
    const at = this.pointAt(r.origin, r.client);
    const dx = at.x - r.grab.x;
    const dy = at.y - r.grab.y;
    const s = r.start;
    const min = r.view.minSize;
    const step = this.host.snapStep();
    const snap = (value: number) => (step ? Math.round(value / step) * step : value);
    let left = s.x;
    let top = s.y;
    let right = s.x + s.width;
    let bottom = s.y + s.height;
    if (r.side.includes('w')) left = Math.min(snap(s.x + dx), right - min.width);
    if (r.side.includes('e')) right = Math.max(snap(right + dx), left + min.width);
    if (r.side.includes('n')) top = Math.min(snap(s.y + dy), bottom - min.height);
    if (r.side.includes('s')) bottom = Math.max(snap(bottom + dy), top + min.height);
    const node = r.view.node;
    node.x = left;
    node.y = top;
    node.width = right - left;
    node.height = bottom - top;
    r.view.drawPlace();
    r.view.drawSize();
    this.host.placed(r.view);
  }

  /**
   * Lines the leading node up, at `x`, `y`, with the nodes that stay: the nearest of its left, middle and right to one of
   * theirs within reach, and the same from top to bottom. Returns the shift that lines it up and the guides to draw.
   */
  private lineUp(view: DiagramNodeView<N>, x: number, y: number, moving: Set<DiagramNodeView<N>>): { dx: number; dy: number; path: string | null } {
    const reach = LINE_UP / this.host.viewport().zoom;
    const { width, height } = view.rect;
    const across = [x, x + width / 2, x + width];
    const down = [y, y + height / 2, y + height];
    let bestX: { shift: number; at: number; other: DiagramNodeView<N> } | null = null;
    let bestY: { shift: number; at: number; other: DiagramNodeView<N> } | null = null;
    for (const other of this.host.views()) {
      if (moving.has(other) || !other.isSized) continue;
      const r = other.rect;
      for (const at of [r.x, r.x + r.width / 2, r.x + r.width]) {
        for (const mine of across) {
          const shift = at - mine;
          if (Math.abs(shift) <= reach && (!bestX || Math.abs(shift) < Math.abs(bestX.shift))) bestX = { shift, at, other };
        }
      }
      for (const at of [r.y, r.y + r.height / 2, r.y + r.height]) {
        for (const mine of down) {
          const shift = at - mine;
          if (Math.abs(shift) <= reach && (!bestY || Math.abs(shift) < Math.abs(bestY.shift))) bestY = { shift, at, other };
        }
      }
    }
    const lines: string[] = [];
    const top = y + (bestY?.shift ?? 0);
    const left = x + (bestX?.shift ?? 0);
    if (bestX) {
      const r = bestX.other.rect;
      lines.push(`M${round(bestX.at)} ${round(Math.min(top, r.y))}V${round(Math.max(top + height, r.y + r.height))}`);
    }
    if (bestY) {
      const r = bestY.other.rect;
      lines.push(`M${round(Math.min(left, r.x))} ${round(bestY.at)}H${round(Math.max(left + width, r.x + r.width))}`);
    }
    return { dx: bestX?.shift ?? 0, dy: bestY?.shift ?? 0, path: lines.length ? lines.join('') : null };
  }

  private followMarquee(): void {
    const m = this.marquee!;
    const v = this.host.viewport();
    const at = this.pointAt(m.origin, m.client);
    // The rectangle starts where the drag began in the diagram, which a pan moves on the screen.
    const startX = m.start.x * v.zoom + v.x;
    const startY = m.start.y * v.zoom + v.y;
    const endX = m.client.x - m.origin.x;
    const endY = m.client.y - m.origin.y;
    css(this.box, 'left', `${Math.min(startX, endX)}px`);
    css(this.box, 'top', `${Math.min(startY, endY)}px`);
    css(this.box, 'width', `${Math.abs(endX - startX)}px`);
    css(this.box, 'height', `${Math.abs(endY - startY)}px`);
    kept(this.box, true);
    const left = Math.min(m.start.x, at.x);
    const right = Math.max(m.start.x, at.x);
    const top = Math.min(m.start.y, at.y);
    const bottom = Math.max(m.start.y, at.y);
    const inside: string[] = [];
    for (const view of this.host.views()) {
      if (!view.isSized || !this.host.canSelect(view)) continue;
      const r = view.rect;
      if (r.x >= left && r.y >= top && r.x + r.width <= right && r.y + r.height <= bottom) inside.push(view.node.id);
    }
    this.host.select([...new Set([...m.kept.nodes, ...inside])], m.kept.edges);
  }

  private pointerUp(e: PointerEvent): void {
    const s = this.drag ?? this.marquee ?? this.resize;
    if (!s || e.pointerId !== s.pointerId) return;
    const drag = this.drag;
    const resize = this.resize;
    const moved = s.moved;
    if (moved) swallowNextClick(this.surface);
    if (drag && !moved && this.host.canSelect(drag.view)) this.selectNode(drag.view, drag.additive ? 'toggle' : 'alone');
    const moves = drag && moved ? this.dropped(drag) : [];
    this.end(false);
    if (moves.length) this.host.moved(moves);
    if (resize && moved) this.host.resized(resize.view.node, resize.start, resize.view.rect, resize.given);
  }

  /**
   * The moves of a drop: each node where it went, and a node whose group did not move with it into the group it was
   * dropped over, or out of its group onto the surface.
   */
  private dropped(drag: NonNullable<DiagramDragging<N>['drag']>): DiagramNodeMove<N>[] {
    const ids = new Set(drag.starts.map((s) => s.view.node.id));
    const into = drag.target?.node.id;
    const moves: DiagramNodeMove<N>[] = [];
    for (const s of drag.starts) {
      const node = s.view.node;
      const from = { x: s.x, y: s.y };
      const to = { x: node.x, y: node.y };
      const free = node.parent === undefined || !ids.has(node.parent);
      if (free && node.parent !== into) {
        const fromParent = node.parent;
        node.parent = into;
        moves.push({ node, from, to, fromParent, toParent: into });
      } else if (from.x !== to.x || from.y !== to.y) moves.push({ node, from, to });
    }
    return moves;
  }

  /** Ends the drag, the resize or the rectangle; `undo` puts dragged or resized nodes back and the selection a rectangle changed. */
  private end(undo: boolean): void {
    for (const stop of this.stops.splice(0)) stop();
    this.autoPan.stop();
    const d = this.drag;
    const m = this.marquee;
    const r = this.resize;
    this.drag = null;
    this.marquee = null;
    this.resize = null;
    if (d) {
      for (const s of d.starts) {
        if (undo) this.place(s.view, s.x, s.y);
        s.view.markDragging(false);
      }
      d.target?.markDropTarget(false);
      mark(this.surface, 'data-dragging', false);
      this.host.drawGuides(null);
    }
    if (m) {
      kept(this.box, false);
      if (undo) this.host.select(m.kept.nodes, m.kept.edges);
    }
    if (r) {
      put(this.surface, 'data-resizing', null);
      if (undo && r.moved) {
        r.view.node.x = r.start.x;
        r.view.node.y = r.start.y;
        giveSize(r.view.node, r.given);
        r.view.drawPlace();
        r.view.drawSize();
        this.host.placed(r.view);
      }
    }
  }

  private place(view: DiagramNodeView<N>, x: number, y: number): void {
    if (view.node.x === x && view.node.y === y) return;
    view.node.x = x;
    view.node.y = y;
    view.drawPlace();
    this.host.placed(view);
  }

  private selectNode(view: DiagramNodeView<N>, how: 'alone' | 'add' | 'toggle'): void {
    const now = this.host.selection();
    const id = view.node.id;
    if (how === 'alone') this.host.select([id], []);
    else if (how === 'add' || !now.nodes.includes(id)) this.host.select([...now.nodes.filter((n) => n !== id), id], now.edges);
    else this.host.select(now.nodes.filter((n) => n !== id), now.edges);
  }

  private pointAt(origin: DiagramPoint, client: DiagramPoint): DiagramPoint {
    const v = this.host.viewport();
    return { x: (client.x - origin.x - v.x) / v.zoom, y: (client.y - origin.y - v.y) / v.zoom };
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
