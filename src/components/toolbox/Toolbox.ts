import { createSignal, Emitter, untracked, type Bind, type Component, type ComponentBase, type Event as MotifEvent, type IBaseProp, type Signal } from '@motifx/core';
import { Control } from '../../core/control';
import { clearParts, glyphPart, handOver, loose, part, partBefore, removePart } from '../../core/draw-parts';
import { focusOn, holdsFocus } from '../../core/focus';
import { foldText } from '../../core/fold-text';
import { follow } from '../../core/follow';
import { givenField, givenList, givenValue } from '../../core/given-field';
import { glyph } from '../../core/glyphs';
import type { IconSource } from '../../core/icon-source';
import { boxOf, isRtl, measure, onLayout, onLookChange, rectOf, scrollIntoView } from '../../core/measure';
import { nextId } from '../../core/next-id';
import { onLanguage } from '../../core/on-language';
import { orderControls } from '../../core/order-controls';
import { windowOf } from '../../core/page-documents';
import { callNow, kept, mark, put, text as writeText } from '../../core/part-writes';
import { scrollContain } from '../../core/scroll-contain';
import { showIcon } from '../../core/show-icon';
import { uiLocale } from '../../core/ui-locale';
import { onWindow } from '../../core/window-events';
import { DragGhost } from '../../parts/drag/DragGhost';
import { TextBox } from '../textbox/TextBox';
import { addTooltip } from '../tooltip/add-tooltip';
import type { ToolboxArmedChangedEventArgs } from './toolbox-armed-changed-event-args';
import type { ToolboxCompact } from './toolbox-compact';
import type { ToolboxDragCancelEventArgs } from './toolbox-drag-cancel-event-args';
import type { ToolboxDragCancelReason } from './toolbox-drag-cancel-reason';
import type { ToolboxDragEventArgs } from './toolbox-drag-event-args';
import type { ToolboxDragMoveEventArgs } from './toolbox-drag-move-event-args';
import type { ToolboxDragStartEventArgs } from './toolbox-drag-start-event-args';
import type { ToolboxDropEventArgs } from './toolbox-drop-event-args';
import type { ToolboxExpandedEventArgs } from './toolbox-expanded-event-args';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxItem } from './toolbox-item';
import type { ToolboxKey } from './toolbox-key';
import type { ToolboxPointer } from './toolbox-pointer';
import type { ToolboxProps } from './toolbox-props';
import { toolboxText } from './toolbox-texts';
import { holdText } from '../../core/text-hold';

const OWN = ['groups', 'armed', 'expandedKeys', 'searchEnabled', 'searchValue', 'pointer', 'compact', 'label'] as const;

/** How far a pressed tool moves before it is dragged, as the kit's other drags. */
const THRESHOLD = 4;
/** The drag image sits this far below and after the pointer, so it never covers what is under it. */
const IMAGE_OFFSET = 14;

const PARTS = Symbol('mx.toolbox');

/** A tool as last read. `icon` is what was given: a function makes the icon when it is drawn. */
interface ToolEntry {
  key: ToolboxKey;
  item: ToolboxItem;
  text: string;
  icon: unknown;
  hint: string;
  disabled: boolean;
}

/** A group as last read; `expanded` is its own field, `undefined` where it has none. */
interface GroupEntry {
  key: ToolboxKey;
  group: ToolboxGroup;
  text: string;
  emptyText: string;
  expanded: boolean | undefined;
  tools: ToolEntry[];
}

interface PointerEntry {
  text: string;
  icon: unknown;
  hint: string;
}

/** A row drawn for a tool, or for the pointer (`tool` null). */
interface ToolParts {
  row: Component<HTMLDivElement>;
  iconHost: Component<HTMLSpanElement> | null;
  /** The icon as given when it was drawn: drawn again only when another one is given. */
  icon: unknown;
  iconDrawn: boolean;
  text: Component<HTMLSpanElement>;
  tip: (() => void) | null;
  tipText: string;
  tool: ToolEntry | null;
  group: GroupParts;
}

/** A group drawn: its header and its tools, kept by key. */
interface GroupParts {
  key: ToolboxKey;
  entry: GroupEntry;
  /** The tree item: the header row, then its tools. */
  section: Component<HTMLDivElement>;
  header: Component<HTMLDivElement>;
  label: Component<HTMLSpanElement>;
  tools: Component<HTMLDivElement>;
  pointer: ToolParts | null;
  empty: Component<HTMLDivElement> | null;
  rows: Map<ToolboxKey, ToolParts>;
  /** Its rows on screen, in order (the pointer first). */
  shown: ToolParts[];
  /** As last drawn: on screen, and open (a group with matches is open while searching). */
  visible: boolean;
  open: boolean;
}

/** A row the keys move over: a group's header, or a tool (the pointer included). */
interface Row {
  part: ComponentBase;
  group: GroupParts;
  tool: ToolParts | null;
}

/** A press on a tool, and the drag it may become. */
interface Session {
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  tool: ToolParts;
  phase: 'pressed' | 'dragging' | 'cancelled';
  allowed: boolean;
  stops: (() => void)[];
}

interface Parts {
  body: Component<HTMLDivElement>;
  /** What the toolbox says when it shows no tool: a status, so a search that finds nothing is read out. */
  status: Component<HTMLDivElement>;
  search: TextBox | null;
  model: GroupEntry[];
  pointer: PointerEntry | null;
  drawn: Map<ToolboxKey, GroupParts>;
  expanded: Set<ToolboxKey>;
  /** `expandedKeys` was given: the groups' own fields do not open them when they first show. */
  keysGiven: boolean;
  /** Each group's `expanded` as last read, so only a change there opens or closes it. */
  fieldOpen: Map<ToolboxKey, boolean | undefined>;
  query: string;
  armed: ToolboxKey | null;
  /** The armed id names a tool the toolbox shows. */
  armedKnown: boolean;
  focus: ComponentBase | null;
  compact: boolean;
  /** For `compact="auto"`: the panel's width as last told, and the width the texts need, as measured before the grid. */
  width: number;
  need: number;
  stopSize: (() => void) | null;
  ghost: DragGhost;
  session: Session | null;
  version: Signal<number>;
  stopGroups: () => void;
  stopPointer: () => void;
  ready: boolean;
  /** A property brought in step with what the toolbox did: not a value to apply. */
  syncing: boolean;
  armedChanged: Emitter<ToolboxArmedChangedEventArgs>;
  expandedEvent: Emitter<ToolboxExpandedEventArgs>;
  collapsedEvent: Emitter<ToolboxExpandedEventArgs>;
  dragStart: Emitter<ToolboxDragStartEventArgs>;
  dragMove: Emitter<ToolboxDragMoveEventArgs>;
  drop: Emitter<ToolboxDropEventArgs>;
  dragCancel: Emitter<ToolboxDragCancelEventArgs>;
}

function text(value: unknown): string {
  return value === undefined || value === null ? '' : String(value);
}

/**
 * A panel of tools in groups, as design surfaces keep beside them: a search box, groups that open and close, and
 * under each its tools as compact rows (or glyphs in a grid). A click, Enter or Space arms a tool (the pointer row
 * puts it down), and a tool dragged out follows the pointer as an image; the app decides what an armed tool or a drop
 * does. The list is one Tab stop, a tree for screen readers: the arrows move, open and close, a letter goes to the
 * search box.
 *
 * @example
 * <Toolbox groups={() => this.palette} x-model={() => this.state.tool} pointer={{ text: 'Pointer', icon: () => glyph('arrow-start') }}
 *   onDrop={(e) => this.surface.place(e.item.data, e.x, e.y)} />
 *
 * const toolbox = new Toolbox({ groups, compact: 'auto' });
 * toolbox.onArmedChanged((e) => (designer.tool = e.item?.data ?? null));
 * toolbox.expand('shapes');
 */
export class Toolbox extends Control<HTMLDivElement, ToolboxProps> {
  constructor(props?: IBaseProp<ToolboxProps>) {
    super('div', props);
    const own = (this.props ?? {}) as ToolboxProps;
    const parts = this.parts;
    this.class.add('mx-toolbox');

    this.observeProperty('label', () => this.renderLabel());
    this.observeProperty('searchEnabled', () => this.renderSearch());
    this.observeProperty<string | undefined>('searchValue', (value) => {
      if (parts.search) handOver(parts.search, value ?? '');
      parts.query = foldText((value ?? '').trim());
      if (!parts.ready) return;
      this.draw();
      this.checkFit();
    });
    this.observeProperty('compact', () => this.renderCompact());
    // Another design language, theme or density: the texts have another width.
    this.motif.setDisposable(
      onLookChange(this, () => {
        if (this.peekProperty('compact') !== 'auto') return;
        this.setCompact(false);
        this.checkFit();
      }),
    );
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.onArmedChanged) this.onArmedChanged(own.onArmedChanged);
    if (own.onExpanded) this.onExpanded(own.onExpanded);
    if (own.onCollapsed) this.onCollapsed(own.onCollapsed);
    if (own.onDragStart) this.onDragStart(own.onDragStart);
    if (own.onDragMove) this.onDragMove(own.onDragMove);
    if (own.onDrop) this.onDrop(own.onDrop);
    if (own.onDragCancel) this.onDragCancel(own.onDragCancel);

    this.listen();
    this.takeExpanded(this.peekProperty('expandedKeys'));
    parts.armed = this.peekProperty<ToolboxKey | null>('armed') ?? null;
    this.watchGroups();
    this.watchPointer();
    onLanguage(this, () => {
      this.renderLabel();
      this.renderSearchTexts();
      parts.query = foldText((this.peekProperty<string>('searchValue') ?? '').trim());
      if (parts.ready) this.draw();
    });
    parts.ready = true;
    untracked(() => this.draw());
    // Names written on the component's tag belong to the list of tools inside it.
    queueMicrotask(() => {
      for (const name of ['aria-label', 'aria-labelledby', 'aria-describedby']) {
        const value = this.attr.get(name);
        if (value === null) continue;
        parts.body.attr.add({ [name]: value });
        this.attr.remove(name);
      }
    });
    this.motif.setDisposable(() => {
      parts.stopGroups();
      parts.stopPointer();
      parts.stopSize?.();
      if (parts.session) this.endSession(parts.session);
      for (const emitter of [parts.armedChanged, parts.expandedEvent, parts.collapsedEvent, parts.dragStart, parts.dragMove, parts.drop, parts.dragCancel]) {
        (emitter as Emitter<unknown>).dispose();
      }
    });
  }

  // Properties (see ToolboxProps).

  get groups(): readonly ToolboxGroup[] {
    return this.getProperty<readonly ToolboxGroup[] | undefined>('groups') ?? [];
  }
  set groups(value: Bind<readonly ToolboxGroup[]>) {
    this.assignProperty('groups', value);
  }
  /** The id of the armed tool, `null` for none. Reactive. */
  get armed(): ToolboxKey | null {
    return this.getProperty<ToolboxKey | null | undefined>('armed') ?? null;
  }
  set armed(value: Bind<ToolboxKey | null>) {
    const before = this.parts.armed;
    this.assignProperty('armed', value, (v) => v ?? null);
    // Armed from code, it shows in `x-model` too, so the model and the toolbox never differ.
    if (typeof value !== 'function' && this.parts.armed !== before) this.bindings.writeModel(this.parts.armed);
  }
  /** `armed` under the name `x-model` binds. */
  get value(): ToolboxKey | null {
    return this.armed;
  }
  set value(value: Bind<ToolboxKey | null>) {
    this.armed = value;
  }
  /** The armed tool, when the toolbox shows it. Reactive. */
  get armedItem(): ToolboxItem | null {
    void this.getProperty('armed');
    void this.parts.version.value;
    return this.findTool(this.parts.armed)?.tool.item ?? null;
  }
  /** The ids of the open groups, in their order. Reactive. */
  get expandedKeys(): ToolboxKey[] {
    void this.getProperty('expandedKeys');
    return this.expandedNow();
  }
  set expandedKeys(value: Bind<readonly ToolboxKey[]>) {
    this.assignProperty('expandedKeys', value);
  }
  get searchEnabled(): boolean {
    return this.getProperty<boolean | undefined>('searchEnabled') !== false;
  }
  set searchEnabled(value: Bind<boolean>) {
    this.assignProperty('searchEnabled', value, Boolean);
  }
  get searchValue(): string {
    return this.getProperty<string | undefined>('searchValue') ?? '';
  }
  set searchValue(value: Bind<string>) {
    this.assignProperty('searchValue', value, (v) => v ?? '');
  }
  get pointer(): ToolboxPointer | null {
    return this.getProperty<ToolboxPointer | null | undefined>('pointer') ?? null;
  }
  set pointer(value: Bind<ToolboxPointer | null>) {
    this.assignProperty('pointer', value);
  }
  get compact(): ToolboxCompact {
    return this.getProperty<ToolboxCompact | undefined>('compact') ?? false;
  }
  set compact(value: Bind<ToolboxCompact>) {
    this.assignProperty('compact', value);
  }
  /** Whether the tools show as glyphs in a grid now: `compact`, or `'auto'` while the texts do not fit. Not reactive. */
  get isCompact(): boolean {
    return this.parts.compact;
  }
  get label(): string {
    return this.getProperty<string | undefined>('label') ?? '';
  }
  set label(value: Bind<string>) {
    this.assignProperty('label', value);
  }
  /** Whether a tool is being dragged out now. Not reactive. */
  get isDragging(): boolean {
    return this.parts.session?.phase === 'dragging';
  }

  /** The part with `role="tree"` that holds the groups. */
  get treePart(): Component<HTMLDivElement> {
    return this.parts.body;
  }
  /** The search box, while it shows. */
  get searchPart(): TextBox | null {
    return this.parts.search;
  }

  // Events.

  /** Occurs when another tool is armed, or the armed one is put down (`armed` is then `null`). */
  get onArmedChanged(): MotifEvent<ToolboxArmedChangedEventArgs> {
    return this.parts.armedChanged.event;
  }
  /** Occurs when a group opens. */
  get onExpanded(): MotifEvent<ToolboxExpandedEventArgs> {
    return this.parts.expandedEvent.event;
  }
  /** Occurs when a group closes. */
  get onCollapsed(): MotifEvent<ToolboxExpandedEventArgs> {
    return this.parts.collapsedEvent.event;
  }
  /** Occurs when a pressed tool moves past the drag distance. Set `e.cancel = true` to keep it in place. */
  get onDragStart(): MotifEvent<ToolboxDragStartEventArgs> {
    return this.parts.dragStart.event;
  }
  /** Occurs as a dragged tool moves. Set `e.allowed = false` where a drop would do nothing. */
  get onDragMove(): MotifEvent<ToolboxDragMoveEventArgs> {
    return this.parts.dragMove.event;
  }
  /** Occurs when a dragged tool is let go: where, and on which element, is the app's to read. */
  get onDrop(): MotifEvent<ToolboxDropEventArgs> {
    return this.parts.drop.event;
  }
  /** Occurs when a drag ends without a drop: Escape, the browser took the pointer, or `cancelDrag`. */
  get onDragCancel(): MotifEvent<ToolboxDragCancelEventArgs> {
    return this.parts.dragCancel.event;
  }

  // Methods.

  /** The tool with this id, if the toolbox shows it. */
  itemOf(id: ToolboxKey): ToolboxItem | undefined {
    return this.findTool(id)?.tool.item;
  }

  /** Opens a group. Returns `false` when there is no such group. */
  expand(id: ToolboxKey): boolean {
    const g = this.parts.drawn.get(id);
    return !!g && untracked(() => this.setOpen(g, true, false));
  }

  /** Closes a group. Returns `false` when there is no such group. */
  collapse(id: ToolboxKey): boolean {
    const g = this.parts.drawn.get(id);
    return !!g && untracked(() => this.setOpen(g, false, false));
  }

  expandAll(): void {
    untracked(() => {
      for (const g of this.groupsInOrder()) this.setOpen(g, true, false);
    });
  }

  collapseAll(): void {
    untracked(() => {
      for (const g of this.groupsInOrder()) this.setOpen(g, false, false);
    });
  }

  /** Sets focus on the search box. Returns `false` when there is none, or it cannot take focus now. */
  focusSearch(): boolean {
    return this.parts.search?.focus() ?? false;
  }

  /** Ends a drag that is under way, as Escape does. */
  cancelDrag(): void {
    const session = this.parts.session;
    if (session?.phase === 'dragging') untracked(() => this.cancel(session, 'code'));
  }

  /**
   * Reads the groups and their tools again after they changed in place, plain or reactive alike: what changed is drawn
   * again, by id, and the rest stays as it is.
   */
  refresh(): void {
    const parts = this.parts;
    parts.version.value = parts.version.peek() + 1;
  }

  /** Focuses the row Tab reaches. */
  override get focusPart(): ComponentBase {
    const parts = this.parts;
    return this.stopPart() ?? parts.body;
  }

  protected override applyProperty(name: string, value: unknown): void {
    if (name === 'tabStop') {
      this.renderRoving();
      return;
    }
    super.applyProperty(name, value);
    const parts = this.parts;
    if (!parts.ready || parts.syncing) return;
    // Read again now, not on the next update: `toolbox.groups = …; toolbox.expand(…)` finds the new groups.
    if (name === 'groups') this.watchGroups();
    else if (name === 'pointer') this.watchPointer();
    untracked(() => {
      if (name === 'armed') this.takeArmed((value as ToolboxKey | null | undefined) ?? null, false);
      else if (name === 'expandedKeys') {
        this.takeExpanded(value);
        this.draw();
      }
    });
  }

  protected override isEnabledChanged(enabled: boolean): void {
    const parts = (this as unknown as { [PARTS]?: Parts })[PARTS];
    if (!enabled && parts?.session) {
      const session = parts.session;
      if (session.phase === 'dragging') this.cancel(session, 'code');
      this.endSession(session);
    }
  }

  // State.

  private get parts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    if (!self[PARTS]) {
      const body = loose<HTMLDivElement>('div', 'mx-toolbox__body');
      body.attr.add({ role: 'tree' });
      scrollContain(body);
      const status = loose<HTMLDivElement>('div', 'mx-toolbox__empty');
      status.attr.add({ role: 'status' });
      this.controls.add(body, status);
      self[PARTS] = {
        body,
        status,
        search: null,
        model: [],
        pointer: null,
        drawn: new Map(),
        expanded: new Set(),
        keysGiven: false,
        fieldOpen: new Map(),
        query: '',
        armed: null,
        armedKnown: false,
        focus: null,
        compact: false,
        width: 0,
        need: Infinity,
        stopSize: null,
        ghost: new DragGhost(() => windowOf(this)?.document ?? document, () => true, 'mx-toolbox__ghost'),
        session: null,
        version: createSignal(0),
        stopGroups: () => {},
        stopPointer: () => {},
        ready: false,
        syncing: false,
        armedChanged: new Emitter(),
        expandedEvent: new Emitter(),
        collapsedEvent: new Emitter(),
        dragStart: new Emitter(),
        dragMove: new Emitter(),
        drop: new Emitter(),
        dragCancel: new Emitter(),
      };
    }
    return self[PARTS]!;
  }

  /** Changes are reported once the toolbox is built; what it is given before is its start. */
  private get live(): boolean {
    return this.parts.ready && this.isBuilt;
  }

  /** The toolbox follows the groups, every field it reads of them and of their tools. */
  private watchGroups(): void {
    const parts = this.parts;
    parts.stopGroups();
    parts.stopGroups = follow(
      this,
      'groups',
      () => {
        void parts.version.value;
        return this.readGroups();
      },
      (model) => this.groupsChanged(model),
    );
  }

  private watchPointer(): void {
    const parts = this.parts;
    parts.stopPointer();
    parts.stopPointer = follow(this, 'pointer', () => this.readPointer(), (pointer) => {
      parts.pointer = pointer;
      if (parts.ready) this.draw();
    });
  }

  /** The groups and their tools, every field read once (a function there tracked); an icon is read as given. */
  private readGroups(): GroupEntry[] {
    const model: GroupEntry[] = [];
    for (const group of givenList(this.groups)) {
      if (!group || typeof group !== 'object') continue;
      const tools: ToolEntry[] = [];
      for (const item of givenList(givenField<readonly ToolboxItem[] | undefined>(group, 'items'))) {
        if (!item || typeof item !== 'object') continue;
        tools.push({
          key: givenValue<ToolboxKey>(item, 'id'),
          item,
          text: text(givenField(item, 'text')),
          icon: givenValue(item, 'icon'),
          hint: text(givenField(item, 'hint')),
          disabled: givenField(item, 'disabled') === true,
        });
      }
      const expanded = givenField<unknown>(group, 'expanded');
      model.push({
        key: givenValue<ToolboxKey>(group, 'id'),
        group,
        text: text(givenField(group, 'text')),
        emptyText: text(givenField(group, 'emptyText')),
        expanded: typeof expanded === 'boolean' ? expanded : undefined,
        tools,
      });
    }
    return model;
  }

  private readPointer(): PointerEntry | null {
    const pointer = this.pointer;
    if (!pointer || typeof pointer !== 'object') return null;
    return { text: text(givenField(pointer, 'text')), icon: givenValue(pointer, 'icon'), hint: text(givenField(pointer, 'hint')) };
  }

  private groupsChanged(model: GroupEntry[]): void {
    const parts = this.parts;
    parts.model = model;
    for (const entry of model) {
      const field = entry.expanded;
      if (!parts.fieldOpen.has(entry.key)) {
        parts.fieldOpen.set(entry.key, field);
        if (!parts.keysGiven && field !== false) parts.expanded.add(entry.key);
      } else if (field !== undefined && parts.fieldOpen.get(entry.key) !== field) {
        parts.fieldOpen.set(entry.key, field);
        if (field) parts.expanded.add(entry.key);
        else parts.expanded.delete(entry.key);
      }
    }
    if (!parts.ready) return;
    untracked(() => {
      const known = parts.armedKnown;
      this.draw();
      // A tool armed that went away, or can no longer be used, is put down.
      const found = this.findTool(parts.armed);
      if (parts.armed !== null && ((!found && known) || found?.tool.disabled)) this.armByUser(null, null, undefined, false);
      this.sync('expandedKeys', this.expandedNow());
      this.checkFit();
    });
  }

  /** The tool with this id, and the first group that holds it. */
  private findTool(key: ToolboxKey | null): { tool: ToolEntry; group: GroupEntry } | null {
    if (key === null || key === undefined) return null;
    for (const group of this.parts.model) {
      for (const tool of group.tools) if (tool.key === key) return { tool, group };
    }
    return null;
  }

  private expandedNow(): ToolboxKey[] {
    const parts = this.parts;
    const seen = new Set<ToolboxKey>();
    const keys: ToolboxKey[] = [];
    for (const entry of parts.model) {
      if (seen.has(entry.key)) continue;
      seen.add(entry.key);
      if (parts.expanded.has(entry.key)) keys.push(entry.key);
    }
    return keys;
  }

  private takeExpanded(value: unknown): void {
    if (!Array.isArray(value)) return;
    const parts = this.parts;
    parts.expanded = new Set(value as ToolboxKey[]);
    parts.keysGiven = true;
  }

  /** Brings a property's storage in step with what the toolbox did, without dropping a bound getter. */
  private sync(name: string, value: unknown): void {
    const parts = this.parts;
    parts.syncing = true;
    try {
      this.changeProperty(name, value);
    } finally {
      parts.syncing = false;
    }
  }

  // Changes.

  /** The armed id changed from outside (a prop, code): drawn, and reported. */
  private takeArmed(key: ToolboxKey | null, byUser: boolean, group: GroupEntry | null = null, event?: Event): void {
    const parts = this.parts;
    const previous = parts.armed;
    if (previous === key) return;
    parts.armed = key;
    this.renderArmed();
    this.renderRoving();
    const found = this.findTool(key);
    if (this.live) {
      parts.armedChanged.fire({ armed: key, item: found?.tool.item ?? null, group: (group ?? found?.group)?.group ?? null, previous, byUser, source: this, event });
    }
  }

  /** The user (or the toolbox itself, `byUser` false) armed a tool or put it down: stored, written to `x-model`, reported. */
  private armByUser(key: ToolboxKey | null, group: GroupEntry | null, event?: Event, byUser = true): void {
    const parts = this.parts;
    if (parts.armed === key) return;
    this.sync('armed', key);
    this.takeArmed(key, byUser, group, event);
    this.bindings.writeModel(key);
  }

  /** A row chosen: the pointer puts the armed tool down, a tool is armed, or put down when it is armed already. */
  private choose(t: ToolParts, event: Event): void {
    const tool = t.tool;
    if (!tool) {
      this.armByUser(null, t.group.entry, event);
      return;
    }
    if (tool.disabled) return;
    this.armByUser(this.parts.armed === tool.key ? null : tool.key, t.group.entry, event);
  }

  private isOpen(key: ToolboxKey): boolean {
    return this.parts.expanded.has(key);
  }

  /** Opens or closes a group; while searching, the groups with matches stay open on screen and the state is kept for after. */
  private setOpen(g: GroupParts, open: boolean, byUser: boolean, event?: Event): boolean {
    const parts = this.parts;
    if (this.isOpen(g.key) === open) return true;
    const focusInside = !open && holdsFocus(g.tools);
    if (open) parts.expanded.add(g.key);
    else parts.expanded.delete(g.key);
    this.drawGroup(g, this.firstPointerGroup() === g);
    this.renderRoving();
    if (focusInside) this.focusRow(g.section);
    const expandedKeys = this.expandedNow();
    this.sync('expandedKeys', expandedKeys);
    (open ? parts.expandedEvent : parts.collapsedEvent).fire({ group: g.entry.group, id: g.key, expanded: open, expandedKeys, byUser, source: this, event });
    this.checkFit();
    return true;
  }

  // Drawing.

  /** The groups drawn, in the order of the groups given (one per id). */
  private groupsInOrder(): GroupParts[] {
    const parts = this.parts;
    const out: GroupParts[] = [];
    for (const entry of parts.model) {
      const g = parts.drawn.get(entry.key);
      if (g && g.entry === entry) out.push(g);
    }
    return out;
  }

  private firstPointerGroup(): GroupParts | null {
    return this.groupsInOrder()[0] ?? null;
  }

  /** Draws the groups as last read: a group or a tool whose id stays keeps its parts, its texts and states written in place. */
  private draw(): void {
    const parts = this.parts;
    const hadFocus = holdsFocus(parts.body);
    const keep = new Set<ToolboxKey>();
    const sections: ComponentBase[] = [];
    parts.armedKnown = !!this.findTool(parts.armed);
    let first = true;
    for (const entry of parts.model) {
      if (keep.has(entry.key)) continue;
      keep.add(entry.key);
      let g = parts.drawn.get(entry.key);
      if (!g) {
        g = this.groupParts(entry);
        parts.drawn.set(entry.key, g);
      }
      g.entry = entry;
      this.drawGroup(g, first);
      first = false;
      sections.push(g.section);
    }
    for (const [key, g] of [...parts.drawn]) {
      if (keep.has(key)) continue;
      parts.drawn.delete(key);
      removePart(g.section);
    }
    // Groups that stay are never moved: moving the focused one would drop focus.
    orderControls(parts.body, sections);
    const visible = this.groupsInOrder().filter((g) => g.visible);
    visible.forEach((g, at) => {
      put(g.section, 'aria-setsize', String(visible.length));
      put(g.section, 'aria-posinset', String(at + 1));
    });
    // A tree with no item is no tree: it hides while nothing shows, and the status says why.
    kept(parts.body, visible.length > 0);
    const searching = !!parts.query;
    mark(this, 'data-searching', searching);
    this.renderStatus(searching, visible.length > 0);
    this.renderRoving();
    if (hadFocus && !holdsFocus(parts.body)) {
      const stop = this.stopPart();
      if (stop) focusOn(stop, { preventScroll: true });
      else parts.search?.focus();
    }
  }

  private renderStatus(searching: boolean, shows: boolean): void {
    const parts = this.parts;
    const says = shows ? '' : searching ? toolboxText('toolboxNoMatches') : uiLocale.strings.noItems;
    writeText(parts.status, says);
    mark(parts.status, 'data-shown', !!says);
  }

  private groupParts(entry: GroupEntry): GroupParts {
    const section = loose<HTMLDivElement>('div', 'mx-toolbox__section');
    section.attr.add({ role: 'treeitem', 'aria-level': '1' });
    put(section, 'tabindex', '-1');
    const header = part<HTMLDivElement>(section, 'div', 'mx-toolbox__header');
    const caret = part<HTMLSpanElement>(header, 'span', 'mx-toolbox__caret');
    glyphPart(caret, 'chevron-end');
    const label = part<HTMLSpanElement>(header, 'span', 'mx-toolbox__header-text');
    // Named by its header only: the tools under it are its children, not its name.
    const id = nextId('toolbox-group');
    label.attr.add({ id });
    section.attr.add({ 'aria-labelledby': id });
    const tools = part<HTMLDivElement>(section, 'div', 'mx-toolbox__tools');
    tools.attr.add({ role: 'group' });
    return { key: entry.key, entry, section, header, label, tools, pointer: null, empty: null, rows: new Map(), shown: [], visible: true, open: false };
  }

  /** A group's header, its rows (only the matches while searching), its empty text and whether it is open. */
  private drawGroup(g: GroupParts, firstGroup: boolean): void {
    const parts = this.parts;
    const entry = g.entry;
    const searching = !!parts.query;
    writeText(g.label, entry.text);
    const placed: ComponentBase[] = [];
    const shown: ToolParts[] = [];
    const pointer = parts.pointer;
    if (pointer) {
      if (!g.pointer) g.pointer = this.rowParts(g, null);
      const p = g.pointer;
      this.drawIcon(p, pointer.icon, !firstGroup);
      this.drawRow(p);
      kept(p.row, !searching);
      placed.push(p.row);
      if (!searching) shown.push(p);
    } else if (g.pointer) {
      this.forget(g.pointer);
      removePart(g.pointer.row);
      g.pointer = null;
    }
    const keep = new Set<ToolboxKey>();
    for (const tool of entry.tools) {
      if (keep.has(tool.key)) continue;
      keep.add(tool.key);
      let t = g.rows.get(tool.key);
      if (!t) {
        t = this.rowParts(g, tool);
        g.rows.set(tool.key, t);
      }
      t.tool = tool;
      this.drawIcon(t, tool.icon, false);
      this.drawRow(t);
      const match = !searching || foldText(tool.text).includes(parts.query);
      kept(t.row, match);
      placed.push(t.row);
      if (match) shown.push(t);
    }
    for (const [key, t] of [...g.rows]) {
      if (keep.has(key)) continue;
      g.rows.delete(key);
      this.forget(t);
      removePart(t.row);
    }
    if (entry.emptyText) {
      if (!g.empty) g.empty = part<HTMLDivElement>(g.tools, 'div', 'mx-toolbox__group-empty');
      writeText(g.empty, entry.emptyText);
      kept(g.empty, !searching && !entry.tools.length);
      placed.push(g.empty);
    } else if (g.empty) {
      removePart(g.empty);
      g.empty = null;
    }
    orderControls(g.tools, placed);
    g.shown = shown;
    const tools = shown.filter((t) => t.tool);
    g.visible = searching ? tools.length > 0 : true;
    g.open = searching ? g.visible : this.isOpen(g.key);
    kept(g.section, g.visible);
    put(g.section, 'aria-expanded', String(g.open));
    mark(g.section, 'data-expanded', g.open);
    kept(g.tools, g.open);
    shown.forEach((t, at) => {
      put(t.row, 'aria-setsize', String(shown.length));
      put(t.row, 'aria-posinset', String(at + 1));
    });
  }

  /** The parts of a tool's row (the pointer's with no tool), not drawn yet. */
  private rowParts(g: GroupParts, tool: ToolEntry | null): ToolParts {
    const row = loose<HTMLDivElement>('div', 'mx-toolbox__tool');
    row.attr.add({ role: 'treeitem', 'aria-level': '2' });
    put(row, 'tabindex', '-1');
    if (!tool) mark(row, 'data-pointer', true);
    const label = part<HTMLSpanElement>(row, 'span', 'mx-toolbox__text');
    return { row, iconHost: null, icon: undefined, iconDrawn: false, text: label, tip: null, tipText: '', tool, group: g };
  }

  /**
   * A row's icon, drawn again only when another one is given: an address as an image, a function called for a new
   * one, a component as it is (or, with `copy`, a copy of it: the pointer shows in every group).
   */
  private drawIcon(t: ToolParts, given: unknown, copy: boolean): void {
    if (t.iconDrawn && t.icon === given) return;
    t.icon = given;
    t.iconDrawn = true;
    let icon: IconSource | null = null;
    if (typeof given === 'function') icon = untracked(() => (given as () => IconSource | null | undefined)()) ?? null;
    else if (typeof given === 'string') icon = given || null;
    else if (given && typeof given === 'object') icon = copy ? this.parts.ghost.copyPart(given as ComponentBase, false) : (given as ComponentBase);
    if (!icon) {
      removePart(t.iconHost);
      t.iconHost = null;
      return;
    }
    if (t.iconHost) clearParts(t.iconHost);
    else {
      t.iconHost = partBefore<HTMLSpanElement>(t.row, t.text, 'span', 'mx-toolbox__icon');
      t.iconHost.attr.add({ 'aria-hidden': 'true' });
    }
    showIcon(icon, t.iconHost);
  }

  /** A row's text, whether it is armed (the pointer: while no tool is), whether it can be used, and its tooltip. */
  private drawRow(t: ToolParts): void {
    const parts = this.parts;
    const tool = t.tool;
    const label = tool ? tool.text : (parts.pointer?.text ?? '');
    writeText(t.text, label);
    const armed = tool ? tool.key === parts.armed : !parts.armedKnown;
    mark(t.row, 'data-armed', armed);
    put(t.row, 'aria-selected', String(armed));
    const disabled = !!tool?.disabled;
    mark(t.row, 'data-disabled', disabled);
    if (disabled) put(t.row, 'aria-disabled', 'true');
    else if (this.peekProperty('enabled') !== false) put(t.row, 'aria-disabled', null);
    const hint = tool ? tool.hint : (parts.pointer?.hint ?? '');
    // In the grid the text shows only as the tooltip.
    this.drawTip(t, parts.compact ? (hint ? `${label} — ${hint}` : label) : hint);
  }

  private drawTip(t: ToolParts, tip: string): void {
    if (t.tipText === tip) return;
    t.tip?.();
    t.tip = tip ? addTooltip(t.row, tip) : null;
    t.tipText = tip;
  }

  private renderArmed(): void {
    const parts = this.parts;
    parts.armedKnown = !!this.findTool(parts.armed);
    for (const g of parts.drawn.values()) {
      if (g.pointer) this.drawRow(g.pointer);
      for (const t of g.rows.values()) this.drawRow(t);
    }
  }

  /** The toolbox keeps the row no longer: focus it held goes to the row Tab reaches. */
  private forget(t: ToolParts): void {
    if (this.parts.focus === t.row) this.parts.focus = null;
  }

  private renderLabel(): void {
    put(this.parts.body, 'aria-label', this.peekProperty<string>('label') || toolboxText('toolbox'));
  }

  private renderSearch(): void {
    const parts = this.parts;
    if (this.peekProperty('searchEnabled') === false) {
      if (parts.search) {
        this.controls.remove(parts.search);
        parts.search = null;
      }
      return;
    }
    if (parts.search) return;
    // Its variant and label mode come from its place (toolbox.search).
    const search = new TextBox({ type: 'search', stretch: true, autocomplete: 'off', clearButton: true, icon: glyph('search') });
    search.class.add('mx-toolbox__search');
    search.value = this.peekProperty<string>('searchValue') ?? '';
    search.onValueChanged((e) => this.changeProperty('searchValue', e.value ?? ''));
    search.motif.on('keydown', (_, e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' || e.altKey) return;
      const stop = this.stopPart();
      if (!stop) return;
      e.preventDefault();
      untracked(() => this.focusRow(stop));
    });
    parts.search = search;
    this.renderSearchTexts();
    // Above the groups: before them among the toolbox's controls.
    this.controls.insert(this.controls.items.indexOf(parts.body), search);
  }

  private renderSearchTexts(): void {
    const search = this.parts.search;
    if (!search) return;
    search.label = toolboxText('toolboxSearch');
    search.placeholder = toolboxText('toolboxSearch');
  }

  // Compact mode.

  private renderCompact(): void {
    const parts = this.parts;
    const mode = this.peekProperty<ToolboxCompact>('compact');
    parts.stopSize?.();
    parts.stopSize = null;
    if (mode !== 'auto') {
      this.setCompact(mode === true);
      return;
    }
    parts.need = Infinity;
    this.setCompact(false);
    parts.stopSize = onLayout(this, 'size', (size) => {
      parts.width = size.width;
      this.checkFit();
    });
  }

  private setCompact(on: boolean): void {
    const parts = this.parts;
    if (parts.compact === on) return;
    parts.compact = on;
    mark(this, 'data-compact', on);
    if (parts.ready) this.renderArmed();
  }

  /**
   * With `compact="auto"`: rows while the texts fit, the grid once one is cut short. The width the rows need is
   * measured before the grid takes over, and the rows come back once the panel is that wide again.
   */
  private checkFit(): void {
    const parts = this.parts;
    if (this.peekProperty('compact') !== 'auto' || !parts.ready) return;
    if (parts.compact) {
      if (parts.width < parts.need) return;
      this.setCompact(false);
    }
    measure(this, this.readOverflow, (over) => {
      if (this.peekProperty('compact') !== 'auto' || parts.compact || over <= 0) return;
      parts.need = parts.width + over;
      this.setCompact(true);
    });
  }

  /** How much the longest text on screen is cut short, in pixels. */
  private readOverflow = (): number => {
    let most = 0;
    for (const g of this.parts.drawn.values()) {
      if (!g.visible || !g.open) continue;
      for (const t of g.shown) {
        const box = boxOf(t.text);
        most = Math.max(most, box.scrollWidth - box.clientWidth);
      }
    }
    return most;
  };

  // Focus.

  /** The rows on screen the keys move over, in order. */
  private rows(): Row[] {
    const out: Row[] = [];
    for (const g of this.groupsInOrder()) {
      if (!g.visible) continue;
      out.push({ part: g.section, group: g, tool: null });
      if (g.open) for (const t of g.shown) out.push({ part: t.row, group: g, tool: t });
    }
    return out;
  }

  /** The row Tab reaches: the one focused last, else the armed tool, else the first. */
  private stopPart(): ComponentBase | null {
    const parts = this.parts;
    const rows = this.rows();
    if (!rows.length) return null;
    if (parts.focus && rows.some((r) => r.part === parts.focus)) return parts.focus;
    const armed = parts.armed === null ? undefined : rows.find((r) => r.tool?.tool?.key === parts.armed);
    return (armed ?? rows[0]).part;
  }

  private renderRoving(): void {
    const parts = this.parts;
    const stop = this.peekProperty('tabStop') === false ? null : this.stopPart();
    for (const g of parts.drawn.values()) {
      put(g.section, 'tabindex', g.section === stop ? '0' : '-1');
      if (g.pointer) put(g.pointer.row, 'tabindex', g.pointer.row === stop ? '0' : '-1');
      for (const t of g.rows.values()) put(t.row, 'tabindex', t.row === stop ? '0' : '-1');
    }
  }

  private focusRow(row: ComponentBase): void {
    const parts = this.parts;
    parts.focus = row;
    this.renderRoving();
    focusOn(row, { preventScroll: true });
    const g = [...parts.drawn.values()].find((each) => each.section === row);
    scrollIntoView(g ? g.header : row);
  }

  // Input.

  private listen(): void {
    const parts = this.parts;
    const body = parts.body;
    body.motif.on('click', (_, e: MouseEvent) => untracked(() => this.clicked(e)));
    body.motif.on('keydown', (_, e: KeyboardEvent) => untracked(() => this.keyDown(e)));
    body.motif.on('pointerdown', (_, e: PointerEvent) => untracked(() => this.pressed(e)));
    body.motif.on('focusin', (_, e: FocusEvent) => {
      const hit = this.hit(e);
      const row = hit ? (hit.tool?.row ?? hit.group.section) : null;
      if (!row || parts.focus === row) return;
      parts.focus = row;
      this.renderRoving();
    });
  }

  /** The group an event came from, and the row in it: a tool (the pointer too), else its header when it came from there. */
  private hit(e: Event): { group: GroupParts; tool: ToolParts | null; onHeader: boolean } | null {
    for (const g of this.parts.drawn.values()) {
      if (!g.section.motif.isEventFrom(e)) continue;
      if (g.pointer?.row.motif.isEventFrom(e)) return { group: g, tool: g.pointer, onHeader: false };
      for (const t of g.rows.values()) if (t.row.motif.isEventFrom(e)) return { group: g, tool: t, onHeader: false };
      return { group: g, tool: null, onHeader: g.header.motif.isEventFrom(e) };
    }
    return null;
  }

  private clicked(e: MouseEvent): void {
    const hit = this.hit(e);
    if (!hit) return;
    if (hit.tool) {
      this.choose(hit.tool, e);
      return;
    }
    if (hit.onHeader && !this.parts.query) this.setOpen(hit.group, !this.isOpen(hit.group.key), true, e);
  }

  private keyDown(e: KeyboardEvent): void {
    const parts = this.parts;
    const hit = this.hit(e);
    if (!hit) return;
    // Keys pressed on the row itself only.
    const row = hit.tool ? hit.tool.row : hit.group.section;
    if (!hit.tool && !hit.group.section.motif.isEventFrom(e)) return;
    const rows = this.rows();
    const at = rows.findIndex((r) => r.part === row);
    if (at < 0) return;
    const ctrl = e.ctrlKey || e.metaKey;
    let key = e.key;
    if (isRtl(this)) {
      if (key === 'ArrowLeft') key = 'ArrowRight';
      else if (key === 'ArrowRight') key = 'ArrowLeft';
    }
    if (e.altKey) return;
    const g = hit.group;
    const searching = !!parts.query;
    const grid = parts.compact && !!hit.tool;
    switch (key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const down = key === 'ArrowDown';
        if (grid) this.moveInGrid(g, hit.tool!, down, rows);
        else this.focusRow(rows[Math.max(0, Math.min(rows.length - 1, at + (down ? 1 : -1)))].part);
        break;
      }
      case 'Home':
      case 'End':
        this.focusRow(rows[key === 'Home' ? 0 : rows.length - 1].part);
        break;
      case 'ArrowRight':
        if (hit.tool) {
          if (grid) {
            const next = g.shown[g.shown.indexOf(hit.tool) + 1];
            if (next) this.focusRow(next.row);
          }
        } else if (!g.open && !searching) this.setOpen(g, true, true, e);
        else if (g.open && g.shown.length) this.focusRow(g.shown[0].row);
        break;
      case 'ArrowLeft':
        if (hit.tool) {
          const before = grid ? g.shown[g.shown.indexOf(hit.tool) - 1] : undefined;
          this.focusRow(before ? before.row : g.section);
        } else if (g.open && !searching) this.setOpen(g, false, true, e);
        break;
      case 'Enter':
      case ' ':
        if (hit.tool) this.choose(hit.tool, e);
        else if (!searching) this.setOpen(g, !g.open, true, e);
        break;
      case 'Escape':
        // The armed tool is put down; with none armed, Escape is the page's.
        if (!parts.armedKnown) return;
        this.armByUser(null, null, e);
        e.stopPropagation();
        break;
      default:
        // A letter goes to the search box, after what it holds.
        if (key.length === 1 && !ctrl && parts.search && parts.search.isEnabled) {
          const search = parts.search;
          search.focus();
          search.typeText(search.value + key);
          break;
        }
        return;
    }
    e.preventDefault();
  }

  /** In the grid: up and down a row of glyphs, out of the group above its first row and below its last. */
  private moveInGrid(g: GroupParts, tool: ToolParts, down: boolean, rows: Row[]): void {
    const cells = g.shown;
    const at = cells.indexOf(tool);
    const columns = this.columns(cells);
    if (down) {
      const lastRowStart = Math.floor((cells.length - 1) / columns) * columns;
      if (at < lastRowStart) {
        this.focusRow(cells[Math.min(at + columns, cells.length - 1)].row);
        return;
      }
      const after = rows.findIndex((r) => r.part === cells[cells.length - 1].row) + 1;
      if (rows[after]) this.focusRow(rows[after].part);
      return;
    }
    this.focusRow(at - columns >= 0 ? cells[at - columns].row : g.section);
  }

  /** How many glyphs a row of the grid holds: those on the first one's line. */
  private columns(cells: ToolParts[]): number {
    if (cells.length < 2) return 1;
    const top = rectOf(cells[0].row).top;
    let count = 1;
    while (count < cells.length && Math.abs(rectOf(cells[count].row).top - top) < 1) count++;
    return count;
  }

  // Dragging a tool out.

  private pressed(e: PointerEvent): void {
    const parts = this.parts;
    if (e.button !== 0 || parts.session || !this.isEnabled) return;
    const t = this.hit(e)?.tool;
    if (!t?.tool || t.tool.disabled) return;
    const session: Session = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, tool: t, phase: 'pressed', allowed: true, stops: [] };
    parts.session = session;
    // A finger's press is held by the row it started on: let go, so the events name what is under the pointer.
    if (e.pointerType === 'touch') {
      try {
        callNow(t.row, 'releasePointerCapture', e.pointerId);
      } catch {
        // Not held.
      }
    }
    session.stops.push(
      onWindow(this, 'pointermove', (ev) => untracked(() => this.dragMoved(session, ev))),
      onWindow(this, 'pointerup', (ev) => untracked(() => this.released(session, ev))),
      onWindow(this, 'pointercancel', (ev) => untracked(() => this.released(session, ev))),
      onWindow(this, 'keydown', (ev) => untracked(() => this.dragKey(session, ev)), true),
    );
  }

  private args(session: Session, event?: Event): ToolboxDragEventArgs {
    const t = session.tool;
    return { item: t.tool!.item, group: t.group.entry.group, x: session.x, y: session.y, source: this, event };
  }

  private dragMoved(session: Session, e: PointerEvent): void {
    const parts = this.parts;
    if (parts.session !== session || e.pointerId !== session.pointerId || session.phase === 'cancelled') return;
    session.x = e.clientX;
    session.y = e.clientY;
    if (session.phase === 'pressed') {
      if (Math.max(Math.abs(e.clientX - session.startX), Math.abs(e.clientY - session.startY)) < THRESHOLD) return;
      if (!this.startDrag(session, e)) return;
    }
    const args: ToolboxDragMoveEventArgs = { ...this.args(session, e), target: targetOf(e), allowed: true };
    parts.dragMove.fire(args);
    session.allowed = args.allowed !== false;
    parts.ghost.move(e.clientX, e.clientY, session.allowed ? 'copy' : 'none');
  }

  private startDrag(session: Session, e: PointerEvent): boolean {
    const parts = this.parts;
    const args: ToolboxDragStartEventArgs = { ...this.args(session, e), cancel: false };
    parts.dragStart.fire(args);
    if (args.cancel) {
      this.endSession(session);
      return false;
    }
    session.phase = 'dragging';
    mark(session.tool.row, 'data-dragging', true);
    mark(this, 'data-dragging', true);
    holdText(this, true);
    parts.ghost.showAt(this.dragImage(session.tool), 'tool', e.clientX, e.clientY, { offset: { x: -IMAGE_OFFSET, y: -IMAGE_OFFSET } });
    return true;
  }

  /** The image that follows the pointer: the tool's icon and its text, whatever the layout of the rows. */
  private dragImage(t: ToolParts): Component<HTMLDivElement> {
    const image = loose<HTMLDivElement>('div', 'mx-toolbox__drag');
    if (t.iconHost) image.controls.add(this.parts.ghost.copyPart(t.iconHost, false));
    const label = part<HTMLSpanElement>(image, 'span', 'mx-toolbox__drag-text');
    writeText(label, t.tool?.text ?? '');
    return image;
  }

  private released(session: Session, e: PointerEvent): void {
    const parts = this.parts;
    if (parts.session !== session || e.pointerId !== session.pointerId) return;
    const phase = session.phase;
    if (phase === 'dragging') {
      session.x = e.clientX;
      session.y = e.clientY;
    }
    this.endSession(session);
    if (phase === 'pressed') return;
    // The click that follows the release is not a click on what is under the pointer, nor on the tool.
    const swallow = (ev: MouseEvent) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    setTimeout(onWindow(this, 'click', swallow, true), 0);
    if (phase === 'cancelled') return;
    if (e.type === 'pointercancel') {
      parts.dragCancel.fire({ ...this.args(session, e), reason: 'pointer' });
      return;
    }
    parts.drop.fire({ ...this.args(session, e), target: targetOf(e), allowed: session.allowed });
  }

  private dragKey(session: Session, e: KeyboardEvent): void {
    if (e.key !== 'Escape' || this.parts.session !== session || session.phase !== 'dragging') return;
    e.preventDefault();
    e.stopPropagation();
    this.cancel(session, 'escape', e);
  }

  /** The drag ends where it is, with no drop: the image goes, and the release that follows does nothing. */
  private cancel(session: Session, reason: ToolboxDragCancelReason, event?: Event): void {
    session.phase = 'cancelled';
    this.dragDrawn(session, false);
    this.parts.dragCancel.fire({ ...this.args(session, event), reason });
  }

  private endSession(session: Session): void {
    const parts = this.parts;
    for (const stop of session.stops.splice(0)) stop();
    if (parts.session === session) parts.session = null;
    this.dragDrawn(session, false);
  }

  private dragDrawn(session: Session, on: boolean): void {
    mark(session.tool.row, 'data-dragging', on);
    mark(this, 'data-dragging', on);
    holdText(this, on);
    if (!on) this.parts.ghost.hide();
  }
}

/** The element an event names: under the pointer, as nothing holds the pointer during the drag. */
function targetOf(e: Event): Element | null {
  const target = e.target as Node | null;
  return target && target.nodeType === 1 ? (target as Element) : null;
}
