import { ComponentBase, effect, untracked, type Component } from '@motifx/core';
import { Control } from '../../core/control';
import { clearParts, loose, part, removePart } from '../../core/draw-parts';
import { canTakeFocus } from '../../core/focus';
import { measure, onLayout, rectOf, type Size } from '../../core/measure';
import { nextId } from '../../core/next-id';
import { css, kept, mark, put, text, toggleClass } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeContext } from './diagram-node-context';
import type { DiagramNodeHost, DiagramPointerAct } from './diagram-node-host';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramNodeStatus } from './diagram-node-status';
import { portPoint, sidesOf } from './diagram-paths';
import type { DiagramPoint } from './diagram-point';
import type { DiagramPort } from './diagram-port';
import type { DiagramPortPlace } from './diagram-port-place';
import type { DiagramRect } from './diagram-rect';
import type { DiagramResizeSide } from './diagram-resize-side';
import type { DiagramSide } from './diagram-side';

/** The ports of a node that names none: the middle of each side; a flow comes in at the top and the left and goes out at the right and the bottom. */
const SIDE_PORTS: readonly DiagramPort[] = [
  { id: 'top', side: 'top', direction: 'target' },
  { id: 'right', side: 'right', direction: 'source' },
  { id: 'bottom', side: 'bottom', direction: 'source' },
  { id: 'left', side: 'left', direction: 'target' },
];

const RESIZE_SIDES: readonly DiagramResizeSide[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

const STATUS_WORDS: Record<DiagramNodeStatus, 'diagramStatusRunning' | 'diagramStatusDone' | 'diagramStatusError' | 'diagramStatusWaiting' | 'diagramStatusSkipped'> = {
  running: 'diagramStatusRunning',
  done: 'diagramStatusDone',
  error: 'diagramStatusError',
  waiting: 'diagramStatusWaiting',
  skipped: 'diagramStatusSkipped',
};

/** What a node's status says, in the kit's language: its word, and the node's `statusText` after it. */
export function statusWords(status: DiagramNodeStatus, detail: string | undefined): string {
  const word = uiLocale.strings[STATUS_WORDS[status]] ?? status;
  return detail ? `${word}: ${detail}` : word;
}

/**
 * A node on the surface: the app's object drawn at its place with the content of its kind, its ports and, when it may
 * be resized, its resize handles; its size measured as it is laid out.
 */
export class DiagramNodeView<N extends DiagramNode = DiagramNode> {
  readonly part: Component<HTMLDivElement>;
  /** Where the content of its kind goes: its text, or what the kind made. */
  readonly body: Component<HTMLDivElement>;
  /** The id of its element, which the diagram names as the active node to a screen reader. */
  readonly elementId = nextId('diagram-node');
  private readonly host: DiagramNodeHost<N>;
  /** A part for each port on each of its sides, by port and side. */
  private readonly portParts = new Map<string, { port: string; side: DiagramSide; part: Component<HTMLDivElement> }>();
  private readonly resizers = new Map<DiagramResizeSide, Component<HTMLDivElement>>();
  private readonly context: DiagramNodeContext<N>;
  /** The parts of the content ports stand beside, by port, and where those parts are: the share of the way across and down the node to their middles. */
  private readonly anchors = new Map<string, ComponentBase>();
  private offsets = new Map<string, { across: number; down: number }>();
  /** The ports, as read when it was drawn. */
  private portList: readonly DiagramPort[] = SIDE_PORTS;
  private label: Component<HTMLDivElement> | null = null;
  /** The mark of its status in its corner, while it has one. */
  private statusMark: Component<HTMLSpanElement> | null = null;
  private kind: DiagramNodeKind<N> | null = null;
  /** The kind whose content it holds now. */
  private made: DiagramNodeKind<N> | null = null;
  /** Whether its content is made and laid out: it came into view once, or the diagram shows every node. */
  entered = false;
  /** Whether it is on the page: it lies in view, or the diagram shows every node. */
  live = true;
  /** The part a press drags the node from, when the kind's content named one. */
  private handle: ComponentBase | null = null;
  /** The part that shows its text, when the kind's content named one (`context.textPart`). */
  private textHolder: ComponentBase | null = null;
  /** The editor of its text, over the part that shows it, while the text is edited. */
  private editor: ComponentBase | null = null;
  /** What names it, when the kind's content gave it (`context.label`), and what stops the name following its data. */
  private naming: (() => string) | null = null;
  private stopNaming: (() => void) | null = null;
  /** The app's and the kind's classes and the app's style properties written last, so those taken away come off. */
  private drawnClasses: string[] = [];
  private drawnStyle: string[] = [];
  node: N;
  /** Its border box as laid out, in the diagram's units: the zoom is a transform and does not change it. */
  size: Size = { width: 0, height: 0 };
  /** Hidden in a collapsed group. */
  hidden = false;

  constructor(node: N, host: DiagramNodeHost<N>) {
    this.node = node;
    this.host = host;
    this.part = loose<HTMLDivElement>('div', 'mx-diagram__node');
    this.part.attr.add({ id: this.elementId, role: 'group' });
    this.body = part<HTMLDivElement>(this.part, 'div', 'mx-diagram__node-content');
    const view = this;
    this.context = {
      get node() {
        return view.node;
      },
      host: this.body,
      diagram: host.diagram,
      get selected() {
        return host.isSelected(view);
      },
      dragHandle(handle: ComponentBase) {
        view.handle = handle;
      },
      anchor(id: string, at: ComponentBase | null) {
        if (at) view.anchors.set(id, at);
        else view.anchors.delete(id);
        view.readAnchors();
      },
      label(read: () => string) {
        view.stopNaming?.();
        view.naming = read;
        view.stopNaming = effect(() => {
          const name = read();
          untracked(() => put(view.part, 'aria-label', name || view.node.id));
        });
      },
      textPart(at: ComponentBase) {
        view.textHolder = at;
      },
    };
    this.part.motif.setDisposable(() => this.stopNaming?.());
    this.part.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.pressed(e));
    this.draw();
  }

  /** Makes its content and lays it out: the first time it comes into view, or at once in a diagram that shows every node. */
  enter(): void {
    if (this.entered) return;
    this.entered = true;
    // What the pointer does on it is told once it is shown: a node never seen costs no listeners.
    const tell = (what: DiagramPointerAct) => (_: unknown, e: MouseEvent) => {
      if (!this.fromHandle(e)) this.host.told(what, this, e);
    };
    this.part.motif.on('click', tell('click'));
    this.part.motif.on('dblclick', tell('dblclick'));
    this.part.motif.on('contextmenu', tell('contextmenu'));
    this.part.motif.on('pointerenter', tell('enter'));
    this.part.motif.on('pointerleave', tell('leave'));
    onLayout(this.part, 'size', (size) => {
      // Off the page (out of view, or under the sketch of a far view) it keeps the size it had.
      if (!size.width && !size.height) return;
      this.size = size;
      this.host.sized(this);
      this.readAnchors();
    });
    this.draw();
  }

  /** Puts it on the page or takes it off, its content and state kept. */
  setLive(on: boolean): void {
    this.live = on;
    kept(this.part, on && !this.hidden);
  }

  /** Its ports: the node's own, its kind's, or one in the middle of each side. */
  get ports(): readonly DiagramPort[] {
    return this.portList;
  }

  /** Whether the node or its kind names ports of its own. */
  get hasOwnPorts(): boolean {
    return !!(this.node.ports ?? this.kind?.ports);
  }

  /** Every port on each of its sides, where it stands now. */
  get places(): DiagramPortPlace[] {
    const rect = this.rect;
    const places: DiagramPortPlace[] = [];
    for (const port of this.portList) for (const side of sidesOf(port)) places.push({ port, side, point: portPoint(rect, side, this.offsetOf(port, side)) });
    return places;
  }

  /** Where a port stands: on the one of its sides nearest `toward`; `null` for a port it does not have. */
  placeOf(id: string | undefined, toward: DiagramPoint): DiagramPortPlace | null {
    const port = this.port(id);
    if (!port) return null;
    const rect = this.rect;
    let best: DiagramPortPlace | null = null;
    let nearest = Infinity;
    for (const side of sidesOf(port)) {
      const point = portPoint(rect, side, this.offsetOf(port, side));
      const d = Math.hypot(point.x - toward.x, point.y - toward.y);
      if (d < nearest) {
        nearest = d;
        best = { port, side, point };
      }
    }
    return best;
  }

  /** How far along a side a port stands: beside the part its content anchors it to, else at its own offset. */
  offsetOf(port: DiagramPort, side: DiagramSide): number {
    const at = this.offsets.get(port.id);
    if (at) return side === 'left' || side === 'right' ? at.down : at.across;
    return port.offset ?? 0.5;
  }

  /** Whether it holds other nodes. */
  get isGroup(): boolean {
    return !!this.kind?.group;
  }

  /** Whether it collapses to its header: a group, or a node of a kind that says so. */
  get isCollapsible(): boolean {
    return !!(this.kind?.group || this.kind?.collapsible);
  }

  /** Whether the user may resize it (a collapsed node not, until it opens), and the smallest size a resize leaves. */
  get isResizable(): boolean {
    if (this.isCollapsible && this.node.collapsed) return false;
    return this.node.resizable ?? this.kind?.resizable ?? false;
  }

  get minSize(): Size {
    return { width: this.kind?.minWidth ?? 40, height: this.kind?.minHeight ?? 24 };
  }

  port(id: string | undefined): DiagramPort | null {
    return id === undefined ? null : (this.ports.find((p) => p.id === id) ?? null);
  }

  /** Marks a port as the end a connection being drawn would take, or would be refused at; none for `null`. */
  markPort(id: string | null, state: 'target' | 'refused' | null): void {
    for (const { port, part: p } of this.portParts.values()) {
      mark(p, 'data-target', port === id && state === 'target');
      mark(p, 'data-refused', port === id && state === 'refused');
    }
  }

  /** Marks the ports a connection being drawn may end at; none for `null`. */
  markAvailable(ids: ReadonlySet<string> | null): void {
    for (const { port, part: p } of this.portParts.values()) mark(p, 'data-available', !!ids?.has(port));
  }

  markSelected(on: boolean): void {
    mark(this.part, 'data-selected', on);
  }

  markMovable(on: boolean): void {
    mark(this.part, 'data-movable', on);
  }

  markDragging(on: boolean): void {
    mark(this.part, 'data-dragging', on);
  }

  /** The node the keys are on. */
  markActive(on: boolean): void {
    mark(this.part, 'data-active', on);
  }

  /** A group under it is collapsed: it leaves the surface, in its place. */
  markHidden(on: boolean): void {
    this.hidden = on;
    if (this.entered) kept(this.part, this.live && !on);
  }

  /** A group that will take the node if it is dropped now. */
  markDropTarget(on: boolean): void {
    mark(this.part, 'data-drop-target', on);
  }

  /** What a screen reader calls it: the name its kind's content gives, else its text, else its `id`. */
  get name(): string {
    return (this.naming ? untracked(this.naming) : this.node.text) || this.node.id;
  }

  /** Writes what the node says now; what did not change is not written again. */
  draw(): void {
    const node = this.node;
    const kind = this.host.kindOf(node);
    this.kind = kind;
    this.portList = node.ports ?? (typeof kind.ports === 'function' ? kind.ports(node) : kind.ports) ?? SIDE_PORTS;
    // Not in view yet: its content is made once it comes.
    if (!this.entered) return;
    if (kind !== this.made) this.build(kind);
    put(this.part, 'data-id', node.id);
    put(this.part, 'data-kind', node.kind ?? null);
    this.drawPlace();
    this.drawSize();
    if (kind.content) kind.update?.(this.context);
    else if (this.label) text(this.label, node.text ?? '');
    if (!this.naming) put(this.part, 'aria-label', this.name);
    put(this.part, 'aria-roledescription', uiLocale.strings.diagramNode);
    mark(this.part, 'data-no-connect', node.connectable === false);
    mark(this.part, 'data-group', !!kind.group);
    mark(this.part, 'data-collapsed', this.isCollapsible && !!node.collapsed);
    mark(this.part, 'data-resizable', this.isResizable);
    this.drawLook(kind);
    this.drawStatus();
    this.drawPorts();
    this.drawResizers();
    // What the content wrote may have moved the parts its ports stand beside.
    this.readAnchors();
  }

  /** Moves the node to its place now, while it is dragged: only its place is written. */
  drawPlace(): void {
    css(this.part, 'transform', `translate(${this.node.x}px, ${this.node.y}px)`);
  }

  /**
   * Writes the size the node gives, while it is resized too; without one it takes the size of its content, no smaller
   * than its kind allows. A collapsed group keeps its width and takes the height of its header.
   */
  drawSize(): void {
    const given = this.given;
    const kind = this.kind;
    css(this.part, 'width', given.width !== null ? `${given.width}px` : '');
    css(this.part, 'max-width', given.width !== null ? 'none' : '');
    css(this.part, 'height', given.height !== null ? `${given.height}px` : '');
    // A side given is as given, whatever the look's smallest; a node the user resizes is no smaller than a resize leaves it.
    const min = this.minSize;
    const minWidth = kind?.minWidth ?? (this.isResizable ? min.width : given.width !== null ? 0 : null);
    const minHeight = kind?.minHeight ?? (this.isResizable ? min.height : given.height !== null ? 0 : null);
    // Folded, it is as small as its header, whatever the look's smallest.
    css(this.part, 'min-width', this.folded('horizontal') ? '0' : minWidth !== null ? `${minWidth}px` : '');
    css(this.part, 'min-height', this.folded('vertical') ? '0' : minHeight !== null ? `${minHeight}px` : '');
  }

  /** Whether it has a size to draw with: laid out, given, or likely (a node of a large diagram not seen yet). */
  get isSized(): boolean {
    return !this.hidden && (this.size.width > 0 || this.given.width !== null || this.host.estimate(this).width > 0);
  }

  /** Whether its size is known for sure: laid out, or both sides given. */
  get isMeasured(): boolean {
    const given = this.given;
    return !this.hidden && (this.size.width > 0 || (given.width !== null && given.height !== null));
  }

  /**
   * Its place and size in the diagram's units: a side it gives as given (no smaller than its kind allows), which holds
   * at once while it is resized; else as laid out, or, not laid out yet in a large diagram, as it is likely to be.
   */
  get rect(): DiagramRect {
    const node = this.node;
    const given = this.given;
    const size = this.size.width > 0 ? this.size : this.host.estimate(this);
    const width = given.width !== null ? Math.max(given.width, this.kind?.minWidth ?? 0) : size.width;
    const height = given.height !== null ? Math.max(given.height, this.kind?.minHeight ?? 0) : size.height;
    return { x: node.x, y: node.y, width, height };
  }

  /** The sides of its size it gives: a collapsed group takes one from its header. */
  private get given(): { width: number | null; height: number | null } {
    const node = this.node;
    return {
      width: node.width != null && !this.folded('horizontal') ? node.width : null,
      height: node.height != null && !this.folded('vertical') ? node.height : null,
    };
  }

  /** Whether it is collapsed the way given: `'vertical'` to the height of its header, `'horizontal'` to its width. */
  private folded(way: 'vertical' | 'horizontal'): boolean {
    return this.isCollapsible && !!this.node.collapsed && (this.kind?.collapse ?? 'vertical') === way;
  }

  /** Reads where the parts its ports stand beside are, with the window's next run. */
  private readAnchors(): void {
    if (this.anchors.size || this.offsets.size) measure(this.part, this.anchorsRead, this.anchorsWritten);
  }

  /** The share of the way across and down the node to the middle of each part a port stands beside; a part not laid out is left out. */
  private readonly anchorsRead = (): Map<string, { across: number; down: number }> => {
    const offsets = new Map<string, { across: number; down: number }>();
    const box = rectOf(this.part);
    if (box.width <= 0 || box.height <= 0) return offsets;
    for (const [id, at] of this.anchors) {
      const r = rectOf(at);
      if (r.width <= 0 && r.height <= 0) continue;
      offsets.set(id, { across: (r.left + r.width / 2 - box.left) / box.width, down: (r.top + r.height / 2 - box.top) / box.height });
    }
    return offsets;
  };

  /** The ports stand where their parts are now; their connections are drawn again. */
  private readonly anchorsWritten = (offsets: Map<string, { across: number; down: number }>): void => {
    const same = offsets.size === this.offsets.size && [...offsets].every(([id, at]) => {
      const was = this.offsets.get(id);
      return !!was && Math.abs(was.across - at.across) < 1e-4 && Math.abs(was.down - at.down) < 1e-4;
    });
    if (same) return;
    this.offsets = offsets;
    this.drawPorts();
    this.host.sized(this);
  };

  /** Makes the content of a kind, in place of what the last one made. */
  private build(kind: DiagramNodeKind<N>): void {
    clearParts(this.body);
    this.label = null;
    this.textHolder = null;
    this.handle = null;
    this.anchors.clear();
    this.offsets = new Map();
    this.stopNaming?.();
    this.stopNaming = null;
    this.naming = null;
    this.made = kind;
    if (!kind.content) {
      this.label = part<HTMLDivElement>(this.body, 'div', 'mx-diagram__node-text');
      return;
    }
    const made = kind.content(this.context);
    if (made instanceof ComponentBase) this.body.controls.add(made);
    else if (made !== undefined && made !== null && made !== '') text(this.body, String(made));
  }

  /**
   * A press on the node: a resize handle resizes, a port draws a connection, a control of the content keeps it, and
   * the rest drags the node (off a drag handle, it only selects).
   */
  private pressed(e: PointerEvent): void {
    // The editor of its text keeps the pointer to place the caret and select.
    if (this.editor?.motif.isEventFrom(e)) return;
    for (const [side, p] of this.resizers) {
      if (!p.motif.isEventFrom(e)) continue;
      this.host.resizePressed(this, side, e);
      return;
    }
    for (const { port, part: p } of this.portParts.values()) {
      if (!p.motif.isEventFrom(e)) continue;
      this.host.pressed(this, this.port(port), e, false);
      return;
    }
    if (this.fromControl(this.body, e)) return;
    this.host.pressed(this, null, e, !this.handle || this.handle.motif.isEventFrom(e));
  }

  /** Whether an event comes from a port, a resize handle or the editor of its text: none of them is the node's own. */
  private fromHandle(e: Event): boolean {
    if (this.editor?.motif.isEventFrom(e)) return true;
    for (const p of this.resizers.values()) if (p.motif.isEventFrom(e)) return true;
    for (const { part: p } of this.portParts.values()) if (p.motif.isEventFrom(e)) return true;
    return false;
  }

  /** Whether an event came from the part that shows its text: anywhere on a node of a text, off its ports and handles. */
  isTextEvent(e: Event): boolean {
    if (!this.made?.content) return !this.fromHandle(e);
    return !!this.textHolder?.motif.isEventFrom(e);
  }

  /** The part its text is edited over: the one that shows it, else its content. */
  private get textPlace(): ComponentBase {
    return this.textHolder ?? this.label ?? this.body;
  }

  /** Whether its text is being edited in place. */
  get isEditing(): boolean {
    return !!this.editor;
  }

  /**
   * Puts the editor of its text over the part that shows the text, as wide as it and no narrower than the editor's
   * own smallest; `null` takes it away. The editor is placed with the window's next measuring round, when the node is
   * laid out, and moves and zooms with the node.
   */
  holdEditor(editor: ComponentBase | null): void {
    if (this.editor === editor) return;
    removePart(this.editor);
    this.editor = editor;
    mark(this.part, 'data-editing', !!editor);
    if (!editor) return;
    this.part.controls.add(editor);
    const place = this.textPlace;
    measure(
      this.part,
      () => ({ box: rectOf(this.part), at: rectOf(place) }),
      ({ box, at }) => {
        if (this.editor !== editor || box.width <= 0 || this.size.width <= 0) return;
        // The node is drawn at the view's zoom: its own lengths are the page's divided by it.
        const zoom = box.width / this.size.width;
        css(editor, 'left', `${(at.left - box.left) / zoom}px`);
        css(editor, 'top', `${(at.top - box.top + at.height / 2) / zoom}px`);
        css(editor, 'width', `${at.width / zoom}px`);
      },
    );
  }

  /**
   * Whether an event comes from a control inside `from`: a part that takes focus, a control of the kit whose focus is a
   * part of its own (a field), or one that is off (a button that is off keeps the press too). A layout of the kit, such
   * as a stack, is looked into.
   */
  private fromControl(from: ComponentBase, e: Event): boolean {
    for (const child of from.controls.items) {
      if (!child.motif.isEventFrom(e)) continue;
      if (canTakeFocus(child)) return true;
      if (child instanceof Control && ((child.focusPart !== null && child.focusPart !== child) || !child.isEnabled)) return true;
      return this.fromControl(child, e);
    }
    return false;
  }

  /** The app's and the kind's classes, and the app's style properties; those taken away since the last draw come off. */
  private drawLook(kind: DiagramNodeKind<N>): void {
    const classes = `${kind.cssClass ?? ''} ${this.node.cssClass ?? ''}`.split(/\s+/).filter(Boolean);
    for (const name of this.drawnClasses) if (!classes.includes(name)) toggleClass(this.part, name, false);
    for (const name of classes) toggleClass(this.part, name, true);
    this.drawnClasses = classes;
    const style = this.node.style ?? {};
    for (const name of this.drawnStyle) if (!(name in style)) css(this.part, name, '');
    for (const [name, value] of Object.entries(style)) css(this.part, name, value);
    this.drawnStyle = Object.keys(style);
  }

  /** Its status: a mark in its corner with the status in its tip, and the same said with its name to a screen reader. */
  private drawStatus(): void {
    const status = this.node.status;
    put(this.part, 'data-status', status ?? null);
    if (!status) {
      removePart(this.statusMark);
      this.statusMark = null;
      put(this.part, 'aria-description', null);
      return;
    }
    if (!this.statusMark) {
      this.statusMark = part<HTMLSpanElement>(this.part, 'span', 'mx-glyph mx-diagram__status');
      put(this.statusMark, 'aria-hidden', 'true');
    }
    const said = statusWords(status, this.node.statusText);
    put(this.statusMark, 'title', said);
    put(this.part, 'aria-description', said);
  }

  /** A part for each port on each of its sides, matched by `id` and side, at its place there. */
  private drawPorts(): void {
    const seen = new Set<string>();
    for (const port of this.portList) {
      for (const side of sidesOf(port)) {
                      const key = `${port.id}\n${side}`;
        seen.add(key);
        let entry = this.portParts.get(key);
        if (!entry) {
          const p = part<HTMLDivElement>(this.part, 'div', 'mx-diagram__port');
          p.attr.add({ 'aria-hidden': 'true' });
          entry = { port: port.id, side, part: p };
          this.portParts.set(key, entry);
        }
        put(entry.part, 'data-port', port.id);
        put(entry.part, 'data-side', side);
        put(entry.part, 'data-direction', port.direction && port.direction !== 'both' ? port.direction : null);
        put(entry.part, 'title', port.label || null);
        css(entry.part, '--_at', `${this.offsetOf(port, side) * 100}%`);
      }
    }
    for (const [key, entry] of this.portParts) {
      if (seen.has(key)) continue;
      this.portParts.delete(key);
      removePart(entry.part);
    }
  }

  /** The resize handles of a node the user may resize, at its sides and corners; shown while it is selected. */
  private drawResizers(): void {
    if (!this.isResizable) {
      for (const p of this.resizers.values()) removePart(p);
      this.resizers.clear();
      return;
    }
    for (const side of RESIZE_SIDES) {
      if (this.resizers.has(side)) continue;
      const p = part<HTMLDivElement>(this.part, 'div', 'mx-diagram__resizer');
      p.attr.add({ 'aria-hidden': 'true', 'data-side': side });
      this.resizers.set(side, p);
    }
  }
}
