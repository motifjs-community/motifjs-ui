import { errorHandler, type Component, type ComponentBase } from '@motifx/core';
import { part, removePart } from '../../core/draw-parts';
import { css, kept, mark, put } from '../../core/part-writes';
import { onWindow } from '../../core/window-events';
import { svgComponent } from '../../parts/chart/svg-parts';
import { swallowClickOnRelease, swallowNextClick } from './swallow-next-click';
import type { DiagramConnection } from './diagram-connection';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgeEnd } from './diagram-edge-end';
import type { DiagramLineLook } from './diagram-line-look';
import type { DiagramLinksHost } from './diagram-links-host';
import type { DiagramNode } from './diagram-node';
import { centerOf, portPoint, routeOf } from './diagram-paths';
import type { DiagramPoint } from './diagram-point';
import type { DiagramPort } from './diagram-port';
import type { DiagramPortPlace } from './diagram-port-place';
import type { DiagramRect } from './diagram-rect';
import type { DiagramSide } from './diagram-side';
import { DiagramAutoPan } from './DiagramAutoPan';
import { DiagramBends } from './DiagramBends';
import { DiagramEdgeView, type EdgeTold } from './DiagramEdgeView';
import type { DiagramNodeView } from './DiagramNodeView';

/** How far a press moves before it draws a connection and is not a click, in pixels. */
const DRAG_FROM = 3;
/** The way into a node through each side, for the end of a line drawn to the pointer. */
const FACING: Record<DiagramSide, DiagramSide> = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' };
/** The way out of a node through each side. */
const OUT: Record<DiagramSide, DiagramPoint> = { top: { x: 0, y: -1 }, right: { x: 1, y: 0 }, bottom: { x: 0, y: 1 }, left: { x: -1, y: 0 } };

/** Whether a port starts connections (`'source'`) or ends them (`'target'`). */
function serves(port: DiagramPort, end: DiagramEdgeEnd): boolean {
  return !port.direction || port.direction === 'both' || port.direction === end;
}

/**
 * The connections of a diagram: a line for each, matched by `id`; only the lines of what changed are drawn again. A
 * drag from a port draws a new connection, and a drag of an end moves it, both under the diagram's rules.
 */
export class DiagramLinks<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  private readonly surface: ComponentBase;
  private readonly edgeLayer: ComponentBase;
  private readonly labelLayer: ComponentBase;
  private readonly handleLayer: ComponentBase;
  private readonly host: DiagramLinksHost<N, E>;
  private readonly autoPan: DiagramAutoPan;
  /** The handles that move, add and take away the points of the selected lines; the keys do the same through it. */
  readonly bends: DiagramBends<E>;
  private readonly views = new Map<string, DiagramEdgeView<E>>();
  /** What every line tells the diagram: one object for all the lines, however many. */
  private readonly told: EdgeTold<E> = {
    pressed: (v, e) => this.edgePressed(v, e),
    clicked: (v, e) => this.host.edgeClicked(v.edge, e),
    pointer: (what, v, e) => this.host.edgeTold(what, v.edge, e),
  };
  /** The selected connections, by `id`, and the handles over their ends, which take an end to move it. */
  private readonly selected = new Set<string>();
  private readonly handles = new Map<string, { source: Component<HTMLDivElement>; target: Component<HTMLDivElement> }>();
  /** The lines of each node, by its `id`. */
  private readonly atNode = new Map<string, Set<DiagramEdgeView<E>>>();
  /** The lines to draw with the next frame. */
  private readonly dirty = new Set<DiagramEdgeView<E>>();
  /** Where each node stood when it last moved, for the lines that went around it there. */
  private readonly lastRects = new Map<string, DiagramRect>();
  /** The lines that go around the nodes, as last drawn: a node that moves looks at these alone. */
  private readonly goingAround = new Set<DiagramEdgeView<E>>();
  /** Lines that go around the nodes worked out as if nothing stood in their way while out of view: they find their way once shown. */
  private readonly plain = new Set<DiagramEdgeView<E>>();
  /**
   * Where lines are on the page, in a large diagram: those that reach into `inner`, and those on the page already that
   * reach into `outer`, the selected and the one whose end is moved; `null` puts every line on the page.
   */
  private region: { inner: DiagramRect; outer: DiagramRect } | null = null;
  /** The lines in the order of the connections, for the order of their parts. */
  private ordered: DiagramEdgeView<E>[] = [];
  /** The line of the connection being drawn. */
  private readonly line: Component<SVGPathElement>;
  /** Presses a port or an end of a line took: the surface does not pan for them. */
  private readonly taken = new WeakSet<Event>();
  private look: DiagramLineLook = { marker: 10, corner: 8, gap: 20 };
  /** How near a port the pointer must come for a connection to snap to it, in pixels. */
  private reach = 20;
  /**
   * The connection being drawn: the end that stays (a port, or a node whose side is chosen), which end of the
   * connection it is, where that end stands while an end of a line is moved (it does not move with the pointer), the
   * line moved, where the pointer is, and the ports the connection may end at.
   */
  private session: {
    fixed: { node: string; port?: string };
    fixedEnd: DiagramEdgeEnd;
    stay: { point: DiagramPoint; side: DiagramSide } | null;
    moving: DiagramEdgeView<E> | null;
    pointerId: number;
    from: DiagramPoint;
    client: DiagramPoint;
    origin: DiagramPoint;
    pointer: DiagramPoint;
    moved: boolean;
    target: { view: DiagramNodeView<N>; port: DiagramPort; side: DiagramSide; point: DiagramPoint; connection: DiagramConnection; fixedEnd: DiagramEdgeEnd; allowed: boolean } | null;
    available: Map<DiagramNodeView<N>, Set<string>>;
  } | null = null;
  private stops: (() => void)[] = [];
  /**
   * Set while nodes glide to their places: the lines that go around the nodes are drawn as if nothing stood in their
   * way, which is quick, and find their way again once the nodes stand still.
   */
  quick = false;

  constructor(surface: ComponentBase, edgeLayer: ComponentBase, labelLayer: ComponentBase, handleLayer: ComponentBase, host: DiagramLinksHost<N, E>) {
    this.surface = surface;
    this.edgeLayer = edgeLayer;
    this.labelLayer = labelLayer;
    this.handleLayer = handleLayer;
    this.host = host;
    this.line = svgComponent(edgeLayer, 'path', 'mx-diagram__connection');
    kept(this.line, false);
    this.bends = new DiagramBends<E>(surface, handleLayer, {
      viewport: () => host.viewport(),
      room: () => host.room(),
      move: (viewport) => host.move(viewport),
      origin: () => host.origin(),
      snapStep: () => host.snapStep(),
      redraw: (view) => {
        this.dirty.add(view);
        host.askDraw();
      },
      reshaping: (e) => host.reshaping(e),
      reshaped: (e) => host.reshaped(e),
    });
    // A pan near an edge moves the diagram under the pointer: what it points at is found again.
    this.autoPan = new DiagramAutoPan(surface, host, () => {
      const s = this.session;
      if (s) this.follow(s.client.x, s.client.y);
    });
  }

  /** Matches the connections to their lines by `id`: a new one gets a line, a gone one loses it, all are drawn again. */
  edgesChanged(): void {
    const seen = new Set<string>();
    const order: DiagramEdgeView<E>[] = [];
    this.atNode.clear();
    for (const edge of this.host.edges()) {
      if (edge?.id == null || seen.has(edge.id)) {
        errorHandler.reportSuppressed('Diagram', new Error(`Every connection needs an id of its own; this one is left out: ${JSON.stringify(edge?.id)}`));
        continue;
      }
      seen.add(edge.id);
      let view = this.views.get(edge.id);
      if (!view) {
        view = new DiagramEdgeView<E>(this.edgeLayer, this.labelLayer, edge, this.told);
        // In a large diagram, a new line comes onto the page once it is seen to lie in view.
        if (this.region) view.setLive(false);
        this.views.set(edge.id, view);
      }
      view.edge = edge;
      order.push(view);
      for (const id of [edge.source, edge.target]) {
        let lines = this.atNode.get(id);
        if (!lines) this.atNode.set(id, (lines = new Set()));
        lines.add(view);
      }
      this.dirty.add(view);
    }
    for (const [id, view] of this.views) {
      if (seen.has(id)) continue;
      this.views.delete(id);
      this.goingAround.delete(view);
      this.plain.delete(view);
      this.dirty.delete(view);
      this.selected.delete(id);
      view.remove();
    }
    this.order(order);
    this.host.askDraw();
  }

  /** Marks the selected connections, by `id`: each shows a handle over its ends, drawn with the next frame. */
  select(ids: ReadonlySet<string>): void {
    this.selected.clear();
    for (const [id, view] of this.views) {
      view.markSelected(ids.has(id));
      if (ids.has(id)) this.selected.add(id);
    }
    this.host.askDraw();
  }

  /**
   * A node moved or changed its size: its lines are drawn again, those of the nodes hidden in it when it is a collapsed
   * group, and the lines that go around the nodes it moved into the way of, or out of it.
   */
  nodeChanged(id: string): void {
    this.host.nodesMoved();
    const lines = new Set(this.atNode.get(id) ?? []);
    const node = this.host.view(id);
    if (node?.isGroup && node.node.collapsed) {
      for (const line of this.views.values()) if (this.host.shown(line.edge.source) === node || this.host.shown(line.edge.target) === node) lines.add(line);
    }
    if (node?.isSized && !this.quick) {
      const now = node.rect;
      const was = this.lastRects.get(id);
      this.lastRects.set(id, now);
      for (const line of this.goingAround) {
        if (lines.has(line) || !line.corners.length) continue;
        const box = boundsOf(line.corners, this.look.gap);
        if (overlaps(box, now) || (was && overlaps(box, was))) lines.add(line);
      }
    }
    if (!lines.size) return;
    for (const view of lines) this.dirty.add(view);
    this.host.askDraw();
  }

  /** Whether a line finds its own way around the nodes: orthogonal, with no points of its own. */
  private goesAround(view: DiagramEdgeView<E>): boolean {
    const shape = view.edge.path ?? this.host.shape();
    return (shape === 'orthogonal' || shape === 'rounded-orthogonal') && !view.edge.points?.length;
  }

  /**
   * Puts on the page the lines in view, and takes off those far out of it (see `region`); `null` puts every line on it.
   * A line put on the page that was worked out plainly is drawn again with its way.
   */
  cull(inner: DiagramRect | null, outer: DiagramRect | null): void {
    this.region = inner && outer ? { inner, outer } : null;
    let made = false;
    for (const view of this.views.values()) {
      if (view.setLive(this.wanted(view))) made = true;
      if (view.live && this.plain.has(view)) this.dirty.add(view);
    }
    if (made) this.order(this.ordered);
  }

  /** The corners of every line drawn, for a sketch of the diagram. */
  sketches(): DiagramPoint[][] {
    const out: DiagramPoint[][] = [];
    for (const view of this.views.values()) if (view.ends && view.corners.length) out.push(view.corners);
    return out;
  }

  /** Whether a line is to be on the page: see `region`. */
  private wanted(view: DiagramEdgeView<E>): boolean {
    const r = this.region;
    if (!r || this.selected.has(view.edge.id) || this.session?.moving === view) return true;
    const b = view.bounds;
    return !!b && (overlaps(b, r.inner) || (view.live && overlaps(b, r.outer)));
  }

  /** The nodes were read again: every line is drawn again (an unchanged one writes nothing). */
  nodesChanged(): void {
    this.host.nodesMoved();
    for (const view of this.views.values()) this.dirty.add(view);
    this.host.askDraw();
  }

  /** What an image of the diagram draws of the lines, in the order of the connections: those drawn between two of `nodes` (by `id`), or every one drawn. */
  pictures(nodes: ReadonlySet<string> | null): { marks: ComponentBase[]; labels: ComponentBase[] }[] {
    const out: { marks: ComponentBase[]; labels: ComponentBase[] }[] = [];
    for (const edge of this.host.edges()) {
      const picture = this.views.get(edge.id)?.picture;
      if (!picture) continue;
      if (nodes) {
        // A line drawn to a collapsed group counts as the group's.
        const source = this.host.shown(edge.source)?.node.id;
        const target = this.host.shown(edge.target)?.node.id;
        if (source === undefined || target === undefined || !nodes.has(source) || !nodes.has(target)) continue;
      }
      out.push(picture);
    }
    return out;
  }

  /** Draws the lines marked to draw, and the connection being drawn; called in a write of the diagram's frame. */
  draw(look: DiagramLineLook, reach: number): void {
    this.look = look;
    this.reach = reach;
    // The nodes a line goes around: those on the surface, but an open group, which holds nodes of its own.
    let obstacles: DiagramRect[] | null = null;
    const around = () => (obstacles ??= [...this.host.views()].filter((v) => v.isSized && !(v.isGroup && !v.node.collapsed)).map((v) => v.rect));
    let made = false;
    for (const view of this.dirty) {
      const ends = this.endsOf(view.edge);
      const goes = this.goesAround(view);
      if (goes) this.goingAround.add(view);
      else this.goingAround.delete(view);
      // Out of view, a line that goes around the nodes is worked out plainly, which is quick: it finds its way once shown.
      const full = goes && !this.quick && view.live;
      if (goes && !full && !this.quick) this.plain.add(view);
      else this.plain.delete(view);
      if (!ends) view.hide();
      else view.draw(ends.source.point, ends.source.side, ends.target.point, ends.target.side, view.edge.path ?? this.host.shape(), look, full ? around() : []);
      if (view.setLive(this.wanted(view))) made = true;
    }
    this.dirty.clear();
    if (made) this.order(this.ordered);
    this.drawHandles();
    if (this.session) this.drawLine();
  }

  /**
   * The handles over the ends of the selected connections, and over the points of their lines, a size on the screen at
   * any zoom; none for a line that may not move.
   */
  private drawHandles(): void {
    const zoom = this.host.viewport().zoom;
    const reshapable = [...this.selected].map((id) => this.views.get(id)).filter((v): v is DiagramEdgeView<E> => !!v?.ends && v.edge.reconnectable !== false && this.host.connectable());
    this.bends.draw(reshapable, zoom);
    for (const [id, pair] of this.handles) {
      const view = this.views.get(id);
      if (this.selected.has(id) && view?.ends && view.edge.reconnectable !== false && this.host.connectable()) continue;
      removePart(pair.source);
      removePart(pair.target);
      this.handles.delete(id);
    }
    for (const id of this.selected) {
      const view = this.views.get(id);
      if (!view?.ends || view.edge.reconnectable === false || !this.host.connectable()) continue;
      let pair = this.handles.get(id);
      if (!pair) {
        pair = { source: this.handle(view, 'source'), target: this.handle(view, 'target') };
        this.handles.set(id, pair);
      }
      for (const end of ['source', 'target'] as const) {
        const at = view.ends[end];
        css(pair[end], 'transform', `translate(${round(at.x)}px, ${round(at.y)}px) scale(${round(1 / zoom)}) translate(-50%, -50%)`);
      }
    }
  }

  private handle(view: DiagramEdgeView<E>, end: DiagramEdgeEnd): Component<HTMLDivElement> {
    const handle = part<HTMLDivElement>(this.handleLayer, 'div', 'mx-diagram__handle');
    handle.attr.add({ 'aria-hidden': 'true', 'data-end': end });
    handle.motif.on('pointerdown', (_: unknown, e: PointerEvent) => {
      if (this.session || e.button !== 0) return;
      this.grabEnd(view, end, e);
    });
    return handle;
  }

  /** How many connections a node has. */
  countAt(id: string): number {
    return this.atNode.get(id)?.size ?? 0;
  }

  /** The line of a connection, by `id`. */
  lineOf(id: string): DiagramEdgeView<E> | undefined {
    return this.views.get(id);
  }

  /**
   * The lines drawn at a node, those of the nodes hidden in it when it is a collapsed group too, clockwise from the top
   * by where their other ends are.
   */
  linesAt(node: DiagramNodeView<N>): DiagramEdgeView<E>[] {
    const rect = node.rect;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    const found: { line: DiagramEdgeView<E>; angle: number }[] = [];
    for (const line of this.views.values()) {
      if (!line.ends) continue;
      const atSource = this.host.shown(line.edge.source) === node;
      const atTarget = this.host.shown(line.edge.target) === node;
      if (!atSource && !atTarget) continue;
      const other = atSource && !atTarget ? line.ends.target : line.ends.source;
      const angle = Math.atan2(other.x - x, y - other.y);
      found.push({ line, angle: angle < 0 ? angle + Math.PI * 2 : angle });
    }
    return found.sort((a, b) => a.angle - b.angle).map((f) => f.line);
  }

  /**
   * The connection a line makes with its `end` taken to `node`, the other end kept: on the first of the node's own
   * ports that allows it, on no port at a node that names none; `null` when it is not allowed.
   */
  movedEnd(line: DiagramEdgeView<E>, end: DiagramEdgeEnd, node: DiagramNodeView<N>): DiagramConnection | null {
    const edge = line.edge;
    const ports = node.hasOwnPorts ? node.ports.map((p) => p.id) : [undefined];
    for (const port of ports) {
      const connection: DiagramConnection =
        end === 'target'
          ? { source: edge.source, sourcePort: edge.sourcePort, target: node.node.id, targetPort: port }
          : { source: node.node.id, sourcePort: port, target: edge.target, targetPort: edge.targetPort };
      if (this.allows(connection, edge)) return connection;
    }
    return null;
  }

  /**
   * The connection the keys make from `from` to `to`, on the first of their own ports that allow it, on no port at a
   * node that names none; `null` when none is allowed. From a node whose ports only end connections it runs backwards,
   * as a drag from such a port draws it.
   */
  connectionBetween(from: DiagramNodeView<N>, to: DiagramNodeView<N>): DiagramConnection | null {
    const ports = (view: DiagramNodeView<N>) => (view.hasOwnPorts ? view.ports : [undefined]);
    const forwards = ports(from).some((port) => !port || serves(port, 'source'));
    for (const own of ports(from)) {
      for (const other of ports(to)) {
        const connection: DiagramConnection = forwards
          ? { source: from.node.id, sourcePort: own?.id, target: to.node.id, targetPort: other?.id }
          : { source: to.node.id, sourcePort: other?.id, target: from.node.id, targetPort: own?.id };
        if (this.allows(connection, null)) return connection;
      }
    }
    return null;
  }

  /** Whether a press was taken by a port or by an end of a line. */
  took(e: Event): boolean {
    return this.taken.has(e);
  }

  /** Adds a connection when the rules allow it, after `onConnecting`; returns the edge added, or `null`. */
  connect(connection: DiagramConnection, byUser: boolean): E | null {
    if (!this.allows(connection, null)) return null;
    const edge = { id: this.newId(), source: connection.source, target: connection.target } as E;
    if (connection.sourcePort !== undefined) edge.sourcePort = connection.sourcePort;
    if (connection.targetPort !== undefined) edge.targetPort = connection.targetPort;
    const args = { connection, edge, byUser, cancel: false };
    this.host.connecting(args);
    if (args.cancel) return null;
    this.host.edges().push(args.edge);
    this.edgesChanged();
    this.host.connected({ edge: args.edge, byUser });
    return args.edge;
  }

  /** Whether `connection` may be made: `moving`, a connection whose end is being moved, does not count against it. */
  allows(connection: DiagramConnection, moving: E | null): boolean {
    const source = this.host.view(connection.source);
    const target = this.host.view(connection.target);
    if (!source || !target) return false;
    if (source.node.connectable === false || target.node.connectable === false) return false;
    const sourcePort = source.port(connection.sourcePort);
    const targetPort = target.port(connection.targetPort);
    if ((connection.sourcePort !== undefined && !sourcePort) || (connection.targetPort !== undefined && !targetPort)) return false;
    // A connection runs from a port that starts connections to one that ends them: never input to input, output to output.
    if ((sourcePort && !serves(sourcePort, 'source')) || (targetPort && !serves(targetPort, 'target'))) return false;
    if (connection.source === connection.target && connection.sourcePort === connection.targetPort) return false;
    if ((sourcePort?.type !== undefined || targetPort?.type !== undefined) && sourcePort?.type !== targetPort?.type) return false;
    for (const edge of this.host.edges()) {
      if (edge === moving) continue;
      if (edge.source === connection.source && edge.target === connection.target && edge.sourcePort === connection.sourcePort && edge.targetPort === connection.targetPort) return false;
    }
    if (this.full(connection.source, sourcePort, moving) || this.full(connection.target, targetPort, moving)) return false;
    return this.host.allows(connection);
  }

  /**
   * A press on a port draws a connection from it: from an output forwards, from an input backwards, from a port that
   * does both the way the port it ends at allows.
   */
  startConnect(view: DiagramNodeView<N>, port: DiagramPort, e: PointerEvent): void {
    if (this.session || e.button !== 0 || !this.host.connectable() || view.node.connectable === false) return;
    this.taken.add(e);
    this.begin({ node: view.node.id, port: port.id }, serves(port, 'source') ? 'source' : 'target', null, null, e);
  }

  dispose(): void {
    this.end();
    this.bends.dispose();
  }

  // Drawing.

  /** The two ends of a connection on their nodes, each with the side it leaves by; `null` while a node is missing or not laid out. */
  private endsOf(edge: E): { source: { point: DiagramPoint; side: DiagramSide }; target: { point: DiagramPoint; side: DiagramSide } } | null {
    // An end in a collapsed group ends at the group, by the port that faces the other end; both in the same one, it is hidden.
    const source = this.host.shown(edge.source);
    const target = this.host.shown(edge.target);
    if (!source?.isSized || !target?.isSized) return null;
    const sourcePort = source.node.id === edge.source ? edge.sourcePort : undefined;
    const targetPort = target.node.id === edge.target ? edge.targetPort : undefined;
    if (source === target && (sourcePort === undefined || targetPort === undefined)) return null;
    // An end on a port is placed first: the other end, if it chooses its port, turns to it.
    const fixedSource = source.port(sourcePort);
    const from = this.endAt(source, sourcePort, fixedSource ? centerOf(target.rect) : this.anchorOf(target, targetPort), 'source');
    const to = this.endAt(target, targetPort, from.point, 'target');
    return { source: from, target: to };
  }

  /**
   * Where an end stands on `view`: its port; or, without one, the port that serves that end (an output for a source,
   * an input for a target) and faces `toward` best: the side ports by the way they face, the node's own by nearness.
   */
  private endAt(view: DiagramNodeView<N>, portId: string | undefined, toward: DiagramPoint, end: DiagramEdgeEnd): { point: DiagramPoint; side: DiagramSide } {
    // A port on several sides takes the one nearest the other end.
    const placed = view.placeOf(portId, toward);
    if (placed) return { point: placed.point, side: placed.side };
    const places = view.places;
    const serving = places.filter((p) => serves(p.port, end));
    const candidates = serving.length ? serving : places;
    const center = centerOf(view.rect);
    const way = { x: toward.x - center.x, y: toward.y - center.y };
    let best: { point: DiagramPoint; side: DiagramSide } | null = null;
    let score = -Infinity;
    for (const p of candidates) {
      const s = view.hasOwnPorts ? -Math.hypot(p.point.x - toward.x, p.point.y - toward.y) : OUT[p.side].x * way.x + OUT[p.side].y * way.y;
      if (s > score) {
        score = s;
        best = { point: p.point, side: p.side };
      }
    }
    return best ?? { point: center, side: 'right' };
  }

  /** What the other end turns to: its port when it has one (the middle of its places, for one on several sides), else the middle of its node. */
  private anchorOf(view: DiagramNodeView<N>, portId: string | undefined): DiagramPoint {
    const places = portId === undefined ? [] : view.places.filter((p) => p.port.id === portId);
    if (!places.length) return centerOf(view.rect);
    return { x: places.reduce((sum, p) => sum + p.point.x, 0) / places.length, y: places.reduce((sum, p) => sum + p.point.y, 0) / places.length };
  }

  /** Puts the lines in the order of the connections, later ones over earlier ones; the drawn connection stays on top. */
  /** Puts the parts of the lines in the order of the connections; a line not made yet has none. */
  private order(order: DiagramEdgeView<E>[]): void {
    this.ordered = order;
    const items = this.edgeLayer.controls.items;
    let k = 0;
    for (const view of order) {
      const group = view.group;
      if (!group) continue;
      if (items[k] !== group) this.edgeLayer.controls.move(group, items[k] ?? null);
      k++;
    }
    if (items[items.length - 1] !== this.line) this.edgeLayer.controls.move(this.line, null);
  }

  /** The line of the connection being drawn: from the end that stays to the port it would take, or to the pointer. */
  private drawLine(): void {
    const s = this.session!;
    const fixed = this.host.view(s.fixed.node);
    if (!fixed?.isSized || !s.moved) {
      kept(this.line, false);
      return;
    }
    const target = s.target;
    const reaching = target ? target.point : s.pointer;
    // A port that does both may turn the connection round for the port it would end at.
    const fixedEnd = target?.fixedEnd ?? s.fixedEnd;
    const stay = s.stay ?? this.endAt(fixed, s.fixed.port, reaching, fixedEnd);
    const go = target ? { point: reaching, side: target.side } : { point: s.pointer, side: this.sideFrom(stay.point, s.pointer) };
    const [a, b] = fixedEnd === 'source' ? [stay, go] : [go, stay];
    const shape = s.moving?.edge.path ?? this.host.shape();
    const route = routeOf(shape, a.point, a.side, b.point, b.side, { source: 0, target: 0 }, this.look);
    put(this.line, 'd', route.d);
    kept(this.line, true);
  }

  /** The side a line drawn from `from` enters the pointer by. */
  private sideFrom(from: DiagramPoint, pointer: DiagramPoint): DiagramSide {
    const dx = pointer.x - from.x;
    const dy = pointer.y - from.y;
    if (Math.abs(dx) >= Math.abs(dy)) return FACING[dx >= 0 ? 'right' : 'left'];
    return FACING[dy >= 0 ? 'bottom' : 'top'];
  }

  // Drawing a connection, and moving an end of one.

  /** A press near an end of a line moves that end. */
  private edgePressed(view: DiagramEdgeView<E>, e: PointerEvent): void {
    if (this.session || e.button !== 0 || !this.host.connectable() || view.edge.reconnectable === false || !view.ends) return;
    const origin = this.host.origin();
    const v = this.host.viewport();
    const at = { x: (e.clientX - origin.x - v.x) / v.zoom, y: (e.clientY - origin.y - v.y) / v.zoom };
    const reach = this.reach / v.zoom;
    const toSource = Math.hypot(at.x - view.ends.source.x, at.y - view.ends.source.y);
    const toTarget = Math.hypot(at.x - view.ends.target.x, at.y - view.ends.target.y);
    if (Math.min(toSource, toTarget) > reach) return;
    this.grabEnd(view, toTarget <= toSource ? 'target' : 'source', e);
  }

  /** Takes an end of a line to move it: the other end stays where it is drawn, its place and its side, until the drop. */
  private grabEnd(view: DiagramEdgeView<E>, end: DiagramEdgeEnd, e: PointerEvent): void {
    this.taken.add(e);
    const edge = view.edge;
    const fixedEnd: DiagramEdgeEnd = end === 'target' ? 'source' : 'target';
    const fixed = fixedEnd === 'source' ? { node: edge.source, port: edge.sourcePort } : { node: edge.target, port: edge.targetPort };
    const ends = view.ends;
    const stay = ends ? (fixedEnd === 'source' ? { point: ends.source, side: ends.sourceSide } : { point: ends.target, side: ends.targetSide }) : null;
    view.markMoving(true);
    this.begin(fixed, fixedEnd, stay, view, e);
  }

  private begin(fixed: { node: string; port?: string }, fixedEnd: DiagramEdgeEnd, stay: { point: DiagramPoint; side: DiagramSide } | null, moving: DiagramEdgeView<E> | null, e: PointerEvent): void {
    const origin = this.host.origin();
    const client = { x: e.clientX, y: e.clientY };
    this.session = { fixed, fixedEnd, stay, moving, pointerId: e.pointerId, from: client, client, origin, pointer: this.pointAt(origin, client), moved: false, target: null, available: new Map() };
    this.stops.push(
      onWindow(this.surface, 'pointermove', (ev) => this.pointerMove(ev)),
      onWindow(this.surface, 'pointerup', (ev) => this.pointerUp(ev)),
      onWindow(this.surface, 'pointercancel', (ev) => this.pointerUp(ev)),
      onWindow(
        this.surface,
        'keydown',
        (ev) => {
          if (ev.key !== 'Escape') return;
          ev.preventDefault();
          ev.stopPropagation();
          if (this.session?.moved) swallowClickOnRelease(this.surface);
          this.end();
        },
        true,
      ),
    );
  }

  private pointerMove(e: PointerEvent): void {
    const s = this.session;
    if (!s || e.pointerId !== s.pointerId) return;
    this.follow(e.clientX, e.clientY);
    if (s.moved) this.autoPan.follow(s.client, s.origin);
  }

  /** The pointer at a point of the page: what the connection would end at, marked, and the line drawn with the next frame. */
  private follow(x: number, y: number): void {
    const s = this.session!;
    s.client = { x, y };
    s.pointer = this.pointAt(s.origin, s.client);
    if (!s.moved) {
      if (Math.hypot(x - s.from.x, y - s.from.y) < DRAG_FROM) return;
      s.moved = true;
      // Taken only once it is a drag: a capture from the press would send the click of a mere press to the surface.
      this.surface.attr.add({ setPointerCapture: s.pointerId });
      mark(this.surface, 'data-connecting', true);
      this.markAvailable();
    }
    const target = this.targetAt(s.pointer);
    if (s.target?.view !== target?.view || s.target?.port !== target?.port || s.target?.allowed !== target?.allowed) {
      s.target?.view.markPort(null, null);
      target?.view.markPort(target.port.id, target.allowed ? 'target' : 'refused');
    }
    s.target = target;
    this.host.askDraw();
  }

  /** Marks every port the connection being drawn may end at, and the port it starts from, so the user sees them all. */
  private markAvailable(): void {
    const s = this.session!;
    for (const view of this.host.views()) {
      if (!view.isSized) continue;
      const ids = new Set<string>();
      for (const port of view.ports) {
        const own = view.node.id === s.fixed.node && port.id === s.fixed.port;
        if (own || this.orient(view, port).allowed) ids.add(port.id);
      }
      if (!ids.size) continue;
      s.available.set(view, ids);
      view.markAvailable(ids);
    }
  }

  private pointerUp(e: PointerEvent): void {
    const s = this.session;
    if (!s || e.pointerId !== s.pointerId) return;
    const target = s.moved ? s.target : null;
    this.end();
    if (s.moved) swallowNextClick(this.surface);
    if (!target?.allowed) return;
    if (s.moving) this.reconnect(s.moving, s.fixedEnd === 'source' ? 'target' : 'source', target.connection);
    else this.connect(target.connection, true);
  }

  private end(): void {
    for (const stop of this.stops.splice(0)) stop();
    this.autoPan.stop();
    const s = this.session;
    if (!s) return;
    this.session = null;
    s.target?.view.markPort(null, null);
    for (const view of s.available.keys()) view.markAvailable(null);
    s.moving?.markMoving(false);
    mark(this.surface, 'data-connecting', false);
    kept(this.line, false);
  }

  /**
   * The connection the session would make with `port`, from the end that stays the way it started; a port that does
   * both turns it round when only the other way is allowed (an output dropped on it, or an input).
   */
  private orient(view: DiagramNodeView<N>, port: DiagramPort): { connection: DiagramConnection; fixedEnd: DiagramEdgeEnd; allowed: boolean } {
    const s = this.session!;
    const make = (fixedEnd: DiagramEdgeEnd): DiagramConnection =>
      fixedEnd === 'source'
        ? { source: s.fixed.node, sourcePort: s.fixed.port, target: view.node.id, targetPort: port.id }
        : { source: view.node.id, sourcePort: port.id, target: s.fixed.node, targetPort: s.fixed.port };
    const moving = s.moving?.edge ?? null;
    const first = make(s.fixedEnd);
    if (this.allows(first, moving)) return { connection: first, fixedEnd: s.fixedEnd, allowed: true };
    const fixedPort = s.moving ? null : this.host.view(s.fixed.node)?.port(s.fixed.port);
    if (fixedPort && serves(fixedPort, 'source') && serves(fixedPort, 'target')) {
      const other: DiagramEdgeEnd = s.fixedEnd === 'source' ? 'target' : 'source';
      const second = make(other);
      if (this.allows(second, null)) return { connection: second, fixedEnd: other, allowed: true };
    }
    return { connection: first, fixedEnd: s.fixedEnd, allowed: false };
  }

  /** The port a connection would take at `point`, on the side nearest it: the nearest within reach, or the nearest of the node it is over. */
  private targetAt(point: DiagramPoint): { view: DiagramNodeView<N>; port: DiagramPort; side: DiagramSide; point: DiagramPoint; connection: DiagramConnection; fixedEnd: DiagramEdgeEnd; allowed: boolean } | null {
    const s = this.session!;
    const reach = this.reach / this.host.viewport().zoom;
    let best: { view: DiagramNodeView<N>; place: DiagramPortPlace } | null = null;
    let nearest = Infinity;
    for (const view of this.host.views()) {
      if (!view.isSized) continue;
      const rect = view.rect;
      const over = point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
      for (const place of view.places) {
        if (view.node.id === s.fixed.node && place.port.id === s.fixed.port) continue;
        const d = Math.hypot(place.point.x - point.x, place.point.y - point.y);
        if ((d <= reach || over) && d < nearest) {
          nearest = d;
          best = { view, place };
        }
      }
    }
    if (!best) return null;
    const { view, place } = best;
    return { view, port: place.port, side: place.side, point: place.point, ...this.orient(view, place.port) };
  }

  /** Moves an end of a connection after `onReconnecting`: its fields are written, and it is drawn again. */
  reconnect(view: DiagramEdgeView<E>, end: DiagramEdgeEnd, connection: DiagramConnection): void {
    const edge = view.edge;
    const previous: DiagramConnection = { source: edge.source, sourcePort: edge.sourcePort, target: edge.target, targetPort: edge.targetPort };
    if (previous.source === connection.source && previous.sourcePort === connection.sourcePort && previous.target === connection.target && previous.targetPort === connection.targetPort) return;
    const args = { edge, end, connection, cancel: false };
    this.host.reconnecting(args);
    if (args.cancel) return;
    if (end === 'source') {
      edge.source = connection.source;
      edge.sourcePort = connection.sourcePort;
    } else {
      edge.target = connection.target;
      edge.targetPort = connection.targetPort;
    }
    this.edgesChanged();
    this.host.reconnected({ edge, end, previous });
  }

  /** Whether a port takes no more connections: `moving` does not count. */
  private full(node: string, port: DiagramPort | null, moving: E | null): boolean {
    if (!port || port.maxConnections === undefined) return false;
    let count = 0;
    for (const edge of this.host.edges()) {
      if (edge === moving) continue;
      if ((edge.source === node && edge.sourcePort === port.id) || (edge.target === node && edge.targetPort === port.id)) count++;
    }
    return count >= port.maxConnections;
  }

  private newId(): string {
    const ids = new Set(this.host.edges().map((e) => e.id));
    let n = ids.size + 1;
    while (ids.has(`edge-${n}`)) n++;
    return `edge-${n}`;
  }

  /** The point of the diagram under a point of the page, the view as it is now. */
  private pointAt(origin: DiagramPoint, client: DiagramPoint): DiagramPoint {
    const v = this.host.viewport();
    return { x: (client.x - origin.x - v.x) / v.zoom, y: (client.y - origin.y - v.y) / v.zoom };
  }
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** The rectangle around points, `margin` wider on every side. */
function boundsOf(points: readonly DiagramPoint[], margin: number): DiagramRect {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs) - margin;
  const y = Math.min(...ys) - margin;
  return { x, y, width: Math.max(...xs) + margin - x, height: Math.max(...ys) + margin - y };
}

function overlaps(a: DiagramRect, b: DiagramRect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
