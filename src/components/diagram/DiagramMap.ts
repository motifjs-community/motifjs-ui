import type { Bind, Component, IBaseProp, IDisposable } from '@motifx/core';
import { Control } from '../../core/control';
import { onLayout, rectOf, type Size } from '../../core/measure';
import { onLanguage } from '../../core/on-language';
import { kept, mark, put } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import { onWindow } from '../../core/window-events';
import { svgComponent } from '../../parts/chart/svg-parts';
import type { DiagramMapProps } from './diagram-map-props';
import type { DiagramMapTarget } from './diagram-map-target';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';

const OWN = ['diagram', 'label'] as const;
/** How far a press moves before it drags the view and is not a click, in pixels. */
const DRAG_FROM = 3;
/** How far an arrow key pans the diagram's view, in pixels; with Shift four times as far. */
const KEY_STEP = 40;
/** The room the map keeps around the nodes and the view, as a share of its larger side. */
const ROOM = 0.05;
/** The pixels of a wheel's line, and how strongly a pixel of the wheel zooms, as the diagram's own wheel does. */
const WHEEL_LINE = 16;
const WHEEL_ZOOM = 0.002;

/**
 * The whole of a diagram at a glance: its nodes, the part in view outlined and the rest dimmed. A click takes the view
 * there, a drag moves it, the wheel zooms; with the keys, the arrows pan and plus and minus zoom. The map has no
 * buttons: the diagram's commands zoom and fit. A diagram shows one in a corner of its own with `miniMap`; this
 * component puts it anywhere else, such as a side panel.
 *
 * @example
 * <Diagram ref={(d) => (diagram = d)} nodes={nodes} />
 * <DiagramMap ref={(m) => (m.diagram = diagram)} />
 */
export class DiagramMap extends Control<HTMLDivElement, DiagramMapProps> {
  readonly surface: Component<SVGSVGElement>;
  /** The nodes, each kind of them one path: the groups under the others, the selected over them; thousands cost three elements. */
  private readonly groups: Component<SVGPathElement>;
  private readonly nodes: Component<SVGPathElement>;
  private readonly chosen: Component<SVGPathElement>;
  private readonly shade: Component<SVGPathElement>;
  private readonly frame: Component<SVGRectElement>;
  private room: Size = { width: 0, height: 0 };
  /** Around the nodes, in the diagram's units; `null` without nodes. */
  private nodeBounds: DiagramRect | null = null;
  /** The part of the diagram the map shows; kept while the view is dragged, so the map does not move under the pointer. */
  private box: DiagramRect = { x: 0, y: 0, width: 1, height: 1 };
  private held = false;
  private watched: DiagramMapTarget | null = null;
  private watches: IDisposable[] = [];
  /** The press under way: the pointer, where it went down, how far from the middle of the view it took it, and whether it dragged. */
  private session: { pointerId: number; from: DiagramPoint; at: DiagramPoint; grab: DiagramPoint; moved: boolean } | null = null;
  private stops: (() => void)[] = [];

  constructor(props?: IBaseProp<DiagramMapProps>) {
    super('div', props);
    const own = (this.props ?? {}) as DiagramMapProps;
    this.class.add('mx-diagram-map');
    this.attr.add({ role: 'group' });
    put(this, 'tabindex', '0');
    this.surface = svgComponent(this, 'svg', 'mx-diagram-map__surface');
    this.surface.attr.add({ 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
    this.groups = svgComponent(this.surface, 'path', 'mx-diagram-map__node');
    this.groups.attr.add({ 'data-group': '' });
    this.nodes = svgComponent(this.surface, 'path', 'mx-diagram-map__node');
    this.chosen = svgComponent(this.surface, 'path', 'mx-diagram-map__node');
    this.chosen.attr.add({ 'data-selected': '' });
    this.shade = svgComponent(this.surface, 'path', 'mx-diagram-map__mask');
    this.frame = svgComponent(this.surface, 'rect', 'mx-diagram-map__view');
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    this.observeProperty('diagram', () => this.watch());
    this.observeProperty('label', () => this.writeLabel());
    onLanguage(this, () => this.writeLabel());
    onLayout(this, 'size', (size) => {
      this.room = size;
      this.drawView();
    });
    this.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.pressed(e));
    this.motif.on('wheel', (_: unknown, e: WheelEvent) => this.wheel(e));
    this.motif.on('keydown', (_: unknown, e: KeyboardEvent) => this.keyDown(e));
    this.motif.setDisposable(() => {
      this.end();
      this.unwatch();
    });
    this.writeLabel();
    this.watch();
  }

  get diagram(): DiagramMapTarget | null {
    return this.getProperty<DiagramMapTarget | null | undefined>('diagram') ?? null;
  }
  set diagram(value: Bind<DiagramMapTarget | null>) {
    this.assignProperty('diagram', value);
  }
  get label(): string {
    return this.getProperty<string | undefined>('label') ?? '';
  }
  set label(value: Bind<string>) {
    this.assignProperty('label', value);
  }

  /** The diagram, while it is there. */
  private get target(): DiagramMapTarget | null {
    const diagram = this.watched;
    return diagram && !diagram.isDisposed ? diagram : null;
  }

  /** Follows the diagram given: its nodes, its view and its selection. */
  private watch(): void {
    const diagram = this.diagram;
    if (diagram === this.watched) return;
    this.unwatch();
    this.watched = diagram;
    if (diagram) {
      this.watches.push(
        diagram.onContentChanged(() => this.draw()),
        diagram.onViewportChanged(() => this.drawView()),
        diagram.onSelectionChanged(() => this.drawNodes()),
      );
    }
    this.draw();
  }

  private unwatch(): void {
    for (const watch of this.watches.splice(0)) watch.dispose();
    this.watched = null;
  }

  private writeLabel(): void {
    put(this, 'aria-label', this.label || uiLocale.strings.diagramMapName);
    put(this, 'aria-roledescription', uiLocale.strings.diagramMapRole);
    put(this, 'aria-description', uiLocale.strings.diagramMapHelp);
  }

  // Drawing.

  private draw(): void {
    this.drawNodes();
    this.drawView();
  }

  /** A box for each node on the diagram's surface: a group outlined, a selected one marked. */
  private drawNodes(): void {
    const drawn = this.target?.drawnNodes() ?? [];
    const selected = new Set(this.target?.selectedNodes.map((n) => n.id));
    let groups = '';
    let plain = '';
    let chosen = '';
    let bounds: { left: number; top: number; right: number; bottom: number } | null = null;
    for (const { node, rect, group } of drawn) {
      const box = `M${num(rect.x)} ${num(rect.y)}h${num(rect.width)}v${num(rect.height)}h${num(-rect.width)}Z`;
      if (group) groups += box;
      else if (selected.has(node.id)) chosen += box;
      else plain += box;
      bounds = bounds
        ? { left: Math.min(bounds.left, rect.x), top: Math.min(bounds.top, rect.y), right: Math.max(bounds.right, rect.x + rect.width), bottom: Math.max(bounds.bottom, rect.y + rect.height) }
        : { left: rect.x, top: rect.y, right: rect.x + rect.width, bottom: rect.y + rect.height };
    }
    put(this.groups, 'd', groups || null);
    put(this.nodes, 'd', plain || null);
    put(this.chosen, 'd', chosen || null);
    this.nodeBounds = bounds ? { x: bounds.left, y: bounds.top, width: bounds.right - bounds.left, height: bounds.bottom - bounds.top } : null;
  }

  /** The part of the diagram the map shows, the view outlined in it and the rest of it dimmed. */
  private drawView(): void {
    const diagram = this.target;
    const { width, height } = this.room;
    const on = !!diagram && width > 0 && height > 0;
    kept(this.frame, on);
    kept(this.shade, on);
    if (!diagram || !on) return;
    const view = diagram.visibleArea;
    if (!this.held) this.box = this.boxOf(view);
    const b = this.box;
    put(this.surface, 'viewBox', `${num(b.x)} ${num(b.y)} ${num(b.width)} ${num(b.height)}`);
    put(this.frame, 'x', num(view.x));
    put(this.frame, 'y', num(view.y));
    put(this.frame, 'width', num(view.width));
    put(this.frame, 'height', num(view.height));
    put(this.shade, 'd', `M${num(b.x)} ${num(b.y)}h${num(b.width)}v${num(b.height)}h${num(-b.width)}Z` + `M${num(view.x)} ${num(view.y)}h${num(view.width)}v${num(view.height)}h${num(-view.width)}Z`);
  }

  /** What the map shows: the nodes and the view, with room around them, as wide for its height as the map is. */
  private boxOf(view: DiagramRect): DiagramRect {
    const n = this.nodeBounds;
    const left = Math.min(view.x, n?.x ?? view.x);
    const top = Math.min(view.y, n?.y ?? view.y);
    let width = Math.max(view.x + view.width, n ? n.x + n.width : -Infinity) - left;
    let height = Math.max(view.y + view.height, n ? n.y + n.height : -Infinity) - top;
    const room = Math.max(width, height) * ROOM;
    width = Math.max(1, width + room * 2);
    height = Math.max(1, height + room * 2);
    let x = left - room;
    let y = top - room;
    const ratio = this.room.width / this.room.height;
    if (width / height < ratio) {
      const wider = height * ratio;
      x -= (wider - width) / 2;
      width = wider;
    } else {
      const higher = width / ratio;
      y -= (higher - height) / 2;
      height = higher;
    }
    return { x, y, width, height };
  }

  /** The point of the diagram under a point of the page. */
  private pointAt(clientX: number, clientY: number): DiagramPoint {
    const r = rectOf(this.surface);
    const b = this.box;
    return { x: b.x + ((clientX - r.left) / Math.max(1, r.width)) * b.width, y: b.y + ((clientY - r.top) / Math.max(1, r.height)) * b.height };
  }

  // The pointer and the keys.

  private pressed(e: PointerEvent): void {
    const diagram = this.target;
    if (!diagram || this.session || e.button !== 0 || !this.isEnabled || !diagram.pannable) return;
    // Taken by the map: the press neither selects text nor starts the page's own drag; the keys come to the map.
    e.preventDefault();
    this.focus();
    const at = this.pointAt(e.clientX, e.clientY);
    const view = diagram.visibleArea;
    const inside = at.x >= view.x && at.x <= view.x + view.width && at.y >= view.y && at.y <= view.y + view.height;
    this.held = true;
    this.session = {
      pointerId: e.pointerId,
      from: { x: e.clientX, y: e.clientY },
      at,
      // A press on the view drags it from where it was taken; anywhere else, the view's middle comes to the pointer.
      grab: inside ? { x: at.x - (view.x + view.width / 2), y: at.y - (view.y + view.height / 2) } : { x: 0, y: 0 },
      moved: false,
    };
    this.stops.push(
      onWindow(this, 'pointermove', (ev) => this.pointerMove(ev)),
      onWindow(this, 'pointerup', (ev) => this.released(ev)),
      onWindow(this, 'pointercancel', (ev) => this.released(ev)),
    );
  }

  private pointerMove(e: PointerEvent): void {
    const s = this.session;
    const diagram = this.target;
    if (!s || !diagram || e.pointerId !== s.pointerId) return;
    if (!s.moved) {
      if (Math.hypot(e.clientX - s.from.x, e.clientY - s.from.y) < DRAG_FROM) return;
      s.moved = true;
      this.attr.add({ setPointerCapture: s.pointerId });
      mark(this, 'data-dragging', true);
    }
    const at = this.pointAt(e.clientX, e.clientY);
    diagram.centerOn({ x: at.x - s.grab.x, y: at.y - s.grab.y });
  }

  private released(e: PointerEvent): void {
    const s = this.session;
    if (!s || e.pointerId !== s.pointerId) return;
    this.end();
    // A click glides the view to the point.
    if (!s.moved && e.type === 'pointerup') this.target?.centerOn(s.at, { animate: true });
    this.drawView();
  }

  private end(): void {
    for (const stop of this.stops.splice(0)) stop();
    this.session = null;
    this.held = false;
    mark(this, 'data-dragging', false);
  }

  /** The wheel zooms the diagram around the point of it under the pointer. */
  private wheel(e: WheelEvent): void {
    const diagram = this.target;
    if (!diagram || !this.isEnabled || !diagram.zoomable) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? this.room.height : 1;
    const v = diagram.viewport;
    const zoom = Math.min(Math.max(v.zoom * Math.exp(-e.deltaY * unit * WHEEL_ZOOM), diagram.minZoom), diagram.maxZoom);
    const at = this.pointAt(e.clientX, e.clientY);
    // The point stays where it is on the diagram's surface.
    diagram.setViewport({ x: v.x + at.x * (v.zoom - zoom), y: v.y + at.y * (v.zoom - zoom), zoom });
  }

  /** The arrows show more of the diagram on their side; plus and minus zoom. */
  private keyDown(e: KeyboardEvent): void {
    const diagram = this.target;
    if (!diagram || !this.isEnabled || e.ctrlKey || e.metaKey || e.altKey) return;
    const v = diagram.viewport;
    const step = e.shiftKey ? KEY_STEP * 4 : KEY_STEP;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const move = moves[e.key];
    if (move) {
      if (!diagram.pannable) return;
      e.preventDefault();
      diagram.setViewport({ x: v.x + move[0], y: v.y + move[1], zoom: v.zoom });
      return;
    }
    if (!diagram.zoomable) return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      diagram.zoomIn();
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      diagram.zoomOut();
    }
  }
}

function num(value: number): string {
  return String(Math.round(value * 100) / 100);
}
