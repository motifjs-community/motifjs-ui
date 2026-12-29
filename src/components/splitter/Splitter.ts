import { Component, Emitter, type Bind, type Event as MotifEvent, type IBaseProp } from "@motifx/core";
import { Control } from "../../core/control";
import { glyphPart, part, removePart } from "../../core/draw-parts";
import { focusOn, holdsFocus } from "../../core/focus";
import { isInPage, isRtl, measure, rectOf } from "../../core/measure";
import { onLanguage } from "../../core/on-language";
import { css, kept, mark, put } from "../../core/part-writes";
import { uiLocale } from "../../core/ui-locale";
import { followPointer } from "../../parts/window/follow-pointer";
import type { LayoutOrientation } from "../layout/layout-orientation";
import { SplitPane } from "./SplitPane";
import type { SplitterCollapseEventArgs } from "./splitter-collapse-event-args";
import type { SplitterProps } from "./splitter-props";
import type { SplitterResizeEventArgs } from "./splitter-resize-event-args";
import { holdText } from "../../core/text-hold";

const OWN = ['orientation', 'resizable', 'collapsible', 'step', 'sizes'] as const;
const HANDLE = 'var(--_splitter-size)';

// How a pane is laid out now: fixed pixels, or a share (fr) of the room the shares divide.
interface Lay {
    px: number | null;
    fr: number;
}

// A handle: the cell in the grid, the bar in it that takes the pointer and the keys, the fold buttons at its ends.
interface Handle {
    cell: Component<HTMLDivElement>;
    bar: Component<HTMLDivElement>;
    before: Component<HTMLButtonElement>;
    after: Component<HTMLButtonElement>;
    beforeGlyph: Component<HTMLSpanElement>;
    afterGlyph: Component<HTMLSpanElement>;
}

// Whether a pane's own size is a share: a percentage, or none.
function isShare(size: number | string | null): boolean {
    return typeof size === 'string' ? size.trim().endsWith('%') : size === null;
}

interface Drag {
    handle: number;
    a: number;
    b: number;
    rtl: boolean;
    // The shown panes' pixels as the drag left them.
    measured: number[];
}

/**
 * Panes side by side or stacked, as many as needed, with a handle between each two that the pointer drags and the
 * keyboard moves (the window splitter pattern). A handle resizes the two panes next to it, and the others keep their
 * space. A pane is a `SplitPane`, sized in pixels, as a percentage or as an equal share of what remains, with minimum
 * and maximum sizes, and it can be collapsed from its handle (`collapsible`). A pane can hold another splitter.
 *
 * @example
 * <Splitter x-model={() => this.layout.sizes}>
 *   <SplitPane size={240} minSize={160} collapsible><FolderTree /></SplitPane>
 *   <SplitPane minSize={320}><Editor /></SplitPane>
 *   <SplitPane size="30%"><Preview /></SplitPane>
 * </Splitter>
 */
export class Splitter extends Control<HTMLDivElement, SplitterProps> {
    resizing = new Emitter<SplitterResizeEventArgs>();
    resized = new Emitter<SplitterResizeEventArgs>();
    collapsing = new Emitter<SplitterCollapseEventArgs>();
    collapsedEvent = new Emitter<SplitterCollapseEventArgs>();
    panes: SplitPane[] = [];
    handles: Handle[] = [];
    lay = new Map<SplitPane, Lay>();
    drag: Drag | null = null;
    ready = false;

    constructor(props?: IBaseProp<SplitterProps>) {
        super('div', props);
        const own = (this.props ?? {}) as SplitterProps;
        this.class.add('mx-splitter');
        for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
        if (own.onResizing) this.onResizing(own.onResizing);
        if (own.onResized) this.onResized(own.onResized);
        if (own.onCollapsing) this.onCollapsing(own.onCollapsing);
        if (own.onCollapsed) this.onCollapsed(own.onCollapsed);

        this.observeProperty<LayoutOrientation>('orientation', o => {
            put(this, 'data-orientation', o ?? 'horizontal');
            this.relayout();
        });
        for (const name of ['resizable', 'collapsible'] as const) this.observeProperty(name, () => this.drawHandles());
        this.observeProperty('sizes', () => this.sizeChanged());
        onLanguage(this, () => this.drawHandles());
        for (const child of this.childs ?? []) if (child instanceof SplitPane) this.place(child, this.panes.length);
        this.motif.setDisposable(() => {
            for (const emitter of [this.resizing, this.resized, this.collapsing, this.collapsedEvent]) emitter.dispose();
        });
        this.ready = true;
        this.readSizes();
        this.relayout();
    }

    // Properties (see SplitterProps).

    get orientation(): LayoutOrientation {
        return this.getProperty<LayoutOrientation | undefined>('orientation') ?? 'horizontal';
    }
    set orientation(value: Bind<LayoutOrientation>) {
        this.assignProperty('orientation', value);
    }
    get resizable(): boolean {
        return this.getProperty<boolean | undefined>('resizable') !== false;
    }
    set resizable(value: Bind<boolean>) {
        this.assignProperty('resizable', value);
    }
    get collapsible(): boolean {
        return this.getProperty<boolean | undefined>('collapsible') === true;
    }
    set collapsible(value: Bind<boolean>) {
        this.assignProperty('collapsible', value);
    }
    get step(): number {
        return Math.max(1, this.getProperty<number | undefined>('step') ?? 10);
    }
    set step(value: Bind<number>) {
        this.assignProperty('step', value);
    }
    /** The sizes as set. See `sizes` in the props. The current sizes in pixels are in `currentSizes`. */
    get sizes(): readonly (number | string | null)[] | null {
        return this.getProperty<readonly (number | string | null)[] | null | undefined>('sizes') ?? null;
    }
    set sizes(value: Bind<readonly (number | string | null)[] | null>) {
        this.assignProperty('sizes', value);
    }
    /** Maps to `sizes` for `x-model`. */
    get value(): readonly (number | string | null)[] | null {
        return this.sizes;
    }
    set value(value: readonly (number | string | null)[] | null) {
        this.sizes = value;
    }

    /** Occurs while a handle is dragged (`handle`, `sizes` in pixels). */
    get onResizing(): MotifEvent<SplitterResizeEventArgs> {
        return this.resizing.event;
    }

    /** Occurs after a drag ends or a key moves a handle. */
    get onResized(): MotifEvent<SplitterResizeEventArgs> {
        return this.resized.event;
    }

    /** Occurs before a pane is collapsed or expanded (`pane`, `collapsed`). Set `cancel = true` to keep the current state. */
    get onCollapsing(): MotifEvent<SplitterCollapseEventArgs> {
        return this.collapsing.event;
    }

    /** Occurs after a pane is collapsed or expanded. */
    get onCollapsed(): MotifEvent<SplitterCollapseEventArgs> {
        return this.collapsedEvent.event;
    }

    /** The current pane sizes in pixels, in pane order, with 0 for a collapsed pane. */
    get currentSizes(): number[] {
        const panes = this.shownPanes();
        return this.allSizes(panes, this.paneSizes(panes));
    }

    /** The number of panes, including collapsed ones. */
    get count(): number {
        return this.panes.length;
    }

    /** Adds a pane at the end. */
    add(pane: SplitPane): SplitPane {
        return this.insert(this.panes.length, pane);
    }

    /** Adds a pane at `index`. */
    insert(index: number, pane: SplitPane): SplitPane {
        if (pane.owner === this) return pane;
        pane.owner?.forget(pane);
        this.place(pane, Math.max(0, Math.min(index, this.panes.length)));
        return pane;
    }

    /** Removes a pane and disposes it. */
    remove(pane: SplitPane): boolean {
        if (!this.panes.includes(pane)) return false;
        this.forget(pane);
        this.controls.remove(pane);
        return true;
    }

    /**
   * Collapses a pane, and the adjacent panes take its space. Returns `false` if the pane is not in the splitter,
   * is already collapsed, or `onCollapsing` canceled it.
   */
    collapse(pane: SplitPane | number): boolean {
        return this.fold(pane, true, false);
    }

    /** Expands a collapsed pane. */
    expand(pane: SplitPane | number): boolean {
        return this.fold(pane, false, false);
    }

    // The panes are in the page now: the handles go between them.
    override onBuilt(): void {
        this.relayout();
    }

    // Going away: the panes and the handles are disposed one by one, nothing is drawn again.
    override onDisposing(): void {
        this.ready = false;
    }

    /** @internal A pane's limits, collapsed state, visibility or `resizable` changed. */
    paneChanged(): void {
        if (!this.ready) return;
        this.relayout();
    }

    /** @internal A pane's own `size` changed: the layout starts from the sizes again. */
    sizeChanged(): void {
        if (!this.ready) return;
        this.readSizes();
        this.relayout();
    }

    /** @internal A pane was disposed on its own. */
    paneGone(pane: SplitPane): void {
        if (this.ready && this.panes.includes(pane)) this.forget(pane);
    }

    place(pane: SplitPane, index: number): void {
        this.panes.splice(index, 0, pane);
        this.controls.add(index, pane);
        pane.owner = this;
        put(pane, 'id', pane.paneId);
        this.sizeChanged();
    }

    // Takes a pane out without disposing it.
    forget(pane: SplitPane): void {
        const at = this.panes.indexOf(pane);
        if (at < 0) return;
        this.panes.splice(at, 1);
        pane.owner = null;
        this.sizeChanged();
    }

    shownPanes(): SplitPane[] {
        return this.panes.filter(pane => pane.visible);
    }

    get horizontal(): boolean {
        return this.peekProperty<LayoutOrientation>('orientation') !== 'vertical';
    }

    // The sizes as given (the `sizes` prop, else each pane's own) become the layout: pixels stay pixels, a share
    // is a share, and the panes without one divide what the shares leave. Pixels given to every pane, as a move writes
    // them, are weights for the panes without pixels of their own: they go on filling the splitter. A pane out of sight,
    // told as 0, keeps the size it had.
    readSizes(): void {
        const given = this.peekProperty<readonly (number | string | null)[] | null | undefined>('sizes');
        const before = this.lay;
        const away = (pane: SplitPane) => pane.collapsed || !pane.visible;
        const keeps = (pane: SplitPane, i: number) => given?.[i] === 0 && away(pane);
        const raw = this.panes.map((pane, i) => (given && given[i] !== undefined && !keeps(pane, i) ? given[i] : pane.size));
        const shares = raw.map(r => (typeof r === 'string' && r.trim().endsWith('%') ? parseFloat(r) : NaN));
        const shown = raw.map((_, i) => i).filter(i => this.panes[i].visible);
        const free = shown.filter(i => raw[i] === null || raw[i] === undefined).length;
        const taken = shown.filter(i => !Number.isNaN(shares[i])).reduce((sum, i) => sum + shares[i], 0);
        const each = Math.max(1, 100 - taken) / Math.max(1, free);
        const filled = this.panes.every((pane, i) => away(pane) || typeof raw[i] === 'number');
        this.lay = new Map();
        this.panes.forEach((pane, i) => {
            const r = raw[i];
            const had = before.get(pane);
            if (had && keeps(pane, i)) this.lay.set(pane, had);
            else if (typeof r === 'number' && filled && isShare(pane.size)) this.lay.set(pane, { px: null, fr: r });
            else if (typeof r === 'number') this.lay.set(pane, { px: Math.max(0, r), fr: 0 });
            else if (typeof r === 'string' && !Number.isNaN(shares[i])) this.lay.set(pane, { px: null, fr: Math.max(0, shares[i]) });
            else if (typeof r === 'string' && !Number.isNaN(parseFloat(r))) this.lay.set(pane, { px: Math.max(0, parseFloat(r)), fr: 0 });
            else this.lay.set(pane, { px: null, fr: each });
        });
    }

    tracks(panes: SplitPane[]): string {
        const layOf = (pane: SplitPane): Lay => this.lay.get(pane) ?? { px: null, fr: 1 };
        const frOf = (pane: SplitPane): number => Math.max(0.0001, layOf(pane).fr);
        const pixels = new Map<SplitPane, string>();
        for (const pane of panes) {
            const { px } = layOf(pane);
            const min = `${pane.minSize}px`;
            const max = pane.maxSize;
            if (pane.collapsed) pixels.set(pane, '0px');
            else if (px !== null) pixels.set(pane, max === null ? `max(${min}, ${px}px)` : `clamp(${min}, ${px}px, ${Math.max(pane.minSize, max)}px)`);
        }
        // What one fr is worth when shares have a maximum: the room of the shares over their sum, then, as each limit is
        // reached (the smallest for its share first), what the limited ones leave over the sum of the others. The largest holds.
        let left = panes.filter(pane => !pixels.has(pane));
        const limited = left.filter(pane => pane.maxSize !== null).sort((a, b) => a.maxSize! / frOf(a) - b.maxSize! / frOf(b));
        const room = ['100%', `${panes.length - 1} * ${HANDLE}`, ...[...pixels.values()].filter(px => px !== '0px')].join(' - ');
        const sum = () => left.reduce((total, pane) => total + frOf(pane), 0);
        const worth = [`(${room}) / ${sum()}`];
        let held = 0;
        for (const pane of limited) {
            left = left.filter(other => other !== pane);
            held += pane.maxSize!;
            if (left.length) worth.push(`((${room}) - ${held}px) / ${sum()}`);
        }
        return panes
            .map(pane => {
                const px = pixels.get(pane);
                if (px !== undefined) return px;
                const share = limited.includes(pane) ? `min(${pane.maxSize}px, ${frOf(pane)} * max(${worth.join(', ')}))` : `${frOf(pane)}fr`;
                return `minmax(${pane.minSize}px, ${share})`;
            })
            .join(` ${HANDLE} `);
    }

    relayout(): void {
        if (!this.ready) return;
        const panes = this.shownPanes();
        const horizontal = this.horizontal;
        css(this, horizontal ? 'grid-template-columns' : 'grid-template-rows', this.tracks(panes));
        css(this, horizontal ? 'grid-template-rows' : 'grid-template-columns', '');
        panes.forEach((pane, i) => {
            css(pane, horizontal ? 'grid-column' : 'grid-row', String(2 * i + 1));
            css(pane, horizontal ? 'grid-row' : 'grid-column', '1');
            mark(pane, 'inert', pane.collapsed);
            mark(pane, 'data-collapsed', pane.collapsed);
        });
        while (this.handles.length < Math.max(0, panes.length - 1)) this.handles.push(this.makeHandle());
        while (this.handles.length > Math.max(0, panes.length - 1)) removePart(this.handles.pop()!.cell);
        this.handles.forEach((h, i) => {
            const cell = h.cell;
            css(cell, horizontal ? 'grid-column' : 'grid-row', String(2 * i + 2));
            css(cell, horizontal ? 'grid-row' : 'grid-column', '1');
            // In the Tab order between the two panes it lies between; moved only when it is not there yet, since a
            // move would drop the focus and the pointer capture it holds.
            const next = panes[i + 1];
            const items = this.controls.items;
            if (next.parent === this && h.cell.parent === this && items[items.indexOf(h.cell) + 1] !== next) this.controls.move(h.cell, next);
        });
        this.drawHandles();
    }

    makeHandle(): Handle {
        const cell = part<HTMLDivElement>(this, 'div', 'mx-splitter__handle');
        const bar = part<HTMLDivElement>(cell, 'div', 'mx-splitter__bar');
        bar.attr.add({ role: 'separator', 'aria-valuemin': '0', 'aria-valuemax': '100' });
        const grip = part<HTMLSpanElement>(bar, 'span', 'mx-splitter__grip');
        grip.attr.add({ 'aria-hidden': 'true' });
        const before = part<HTMLButtonElement>(cell, 'button', 'mx-splitter__fold');
        before.attr.add({ type: 'button' });
        put(before, 'tabindex', '-1');
        put(before, 'data-side', 'before');
        const beforeGlyph = glyphPart(before, 'chevron-start', 'mx-splitter__fold-glyph');
        const after = part<HTMLButtonElement>(cell, 'button', 'mx-splitter__fold');
        after.attr.add({ type: 'button' });
        put(after, 'tabindex', '-1');
        put(after, 'data-side', 'after');
        const afterGlyph = glyphPart(after, 'chevron-end', 'mx-splitter__fold-glyph');
        const handle: Handle = { cell, bar, before, after, beforeGlyph, afterGlyph };
        bar.motif.on('keydown', (_, e) => this.keyDown(e, handle));
        bar.motif.on('pointerdown', (_, e) => this.pointerDown(e, handle));
        bar.motif.on('dblclick', (_, e) => this.foldFromHandle(handle, 'before', e));
        before.motif.on('click', (_, e) => this.foldFromHandle(handle, 'before', e));
        after.motif.on('click', (_, e) => this.foldFromHandle(handle, 'after', e));
        return handle;
    }

    // What each handle shows and allows: the panes beside it decide.
    drawHandles(): void {
        if (!this.ready) return;
        const panes = this.shownPanes();
        const horizontal = this.horizontal;
        const strings = uiLocale.strings;
        this.handles.forEach((h, i) => {
            const a = panes[i];
            const b = panes[i + 1];
            if (!a || !b) return;
            const resizable = this.canResize(i);
            const foldA = a.isCollapsible;
            const foldB = b.isCollapsible;
            const bar = h.bar;
            put(bar, 'aria-orientation', horizontal ? 'vertical' : 'horizontal');
            put(bar, 'aria-controls', a.paneId);
            put(bar, 'aria-label', strings.resize);
            mark(bar, 'data-resizable', resizable);
            if (resizable || foldA || foldB) put(bar, 'tabindex', this.peekProperty('tabStop') === false ? '-1' : '0');
            else put(bar, 'tabindex', null);
            kept(h.before, foldA);
            kept(h.after, foldB);
            put(h.before, 'aria-label', a.collapsed ? strings.splitterExpand : strings.splitterCollapse);
            put(h.after, 'aria-label', b.collapsed ? strings.splitterExpand : strings.splitterCollapse);
            put(h.beforeGlyph, 'data-icon', horizontal ? (a.collapsed ? 'chevron-end' : 'chevron-start') : a.collapsed ? 'chevron-down' : 'chevron-up');
            put(h.afterGlyph, 'data-icon', horizontal ? (b.collapsed ? 'chevron-start' : 'chevron-end') : b.collapsed ? 'chevron-up' : 'chevron-down');
        });
        measure(this, this.readValues, this.writeValues);
    }

    // Where each handle stands between its two panes (`aria-valuenow`), once the panes are laid out.
    private readonly readValues = (): number[] => this.paneSizes(this.shownPanes());

    private readonly writeValues = (measured: number[]): void => {
        if (!this.ready) return;
        this.handles.forEach((h, i) => {
            const room = (measured[i] ?? 0) + (measured[i + 1] ?? 0);
            put(h.bar, 'aria-valuenow', String(Math.round(room > 0 ? (measured[i] / room) * 100 : 50)));
        });
    };

    canResize(handle: number): boolean {
        const panes = this.shownPanes();
        const a = panes[handle];
        const b = panes[handle + 1];
        return !!a && !!b && this.resizable && a.resizable && b.resizable && !a.collapsed && !b.collapsed;
    }

    // The panes' pixels along the split; zeros when not laid out.
    paneSizes(panes: SplitPane[]): number[] {
        if (!isInPage(this)) return panes.map(() => 0);
        const horizontal = this.horizontal;
        return panes.map(pane => {
            const box = rectOf(pane);
            return horizontal ? box.width : box.height;
        });
    }

    // The shown panes' pixels in the order of all panes, with 0 for a hidden or collapsed one.
    allSizes(panes: SplitPane[], measured: number[]): number[] {
        return this.panes.map(pane => {
            const at = panes.indexOf(pane);
            return at < 0 || pane.collapsed ? 0 : Math.round(measured[at]);
        });
    }

    // Before a handle moves, every share becomes its pixels, so the move changes only the two panes beside it. The share
    // of a pane out of sight is counted the same way, so it comes back as large.
    freeze(panes: SplitPane[], measured: number[]): void {
        const shares = new Set(panes.filter(pane => !pane.collapsed && this.lay.get(pane)?.px === null));
        let before = 0;
        let now = 0;
        panes.forEach((pane, i) => {
            if (!shares.has(pane)) return;
            const lay = this.lay.get(pane)!;
            before += lay.fr;
            now += measured[i];
            lay.fr = Math.max(0.0001, measured[i]);
        });
        if (before > 0 && now > 0) for (const [pane, lay] of this.lay) if (lay.px === null && !shares.has(pane)) lay.fr *= now / before;
    }

    // Pane `handle` gets `a` of the `total` the two panes share, within their limits; the next pane the rest.
    // Returns the size it got, or null when there is no such handle.
    apply(handle: number, a: number, total: number): number | null {
        const panes = this.shownPanes();
        const first = panes[handle];
        const second = panes[handle + 1];
        if (!first || !second) return null;
        const low = Math.max(first.minSize, total - (second.maxSize ?? total));
        const high = Math.min(first.maxSize ?? total, total - second.minSize);
        const size = Math.round(Math.min(Math.max(a, low), Math.max(low, high)));
        const layA = this.lay.get(first)!;
        const layB = this.lay.get(second)!;
        if (layA.px !== null) layA.px = size;
        else layA.fr = Math.max(0.0001, size);
        if (layB.px !== null) layB.px = total - size;
        else layB.fr = Math.max(0.0001, total - size);
        this.relayout();
        return size;
    }

    // The shown panes' pixels once handle `handle` gave `size` of `total` to the pane before it: the others keep theirs.
    sizesAfter(measured: number[], handle: number, size: number, total: number): number[] {
        const sizes = measured.slice();
        sizes[handle] = size;
        sizes[handle + 1] = total - size;
        return sizes;
    }

    tell(emitter: Emitter<SplitterResizeEventArgs>, handle: number, sizes: number[], event?: Event): void {
        emitter.fire({ handle, sizes, byUser: true, source: this, event });
    }

    fold(target: SplitPane | number, on: boolean, byUser: boolean, event?: Event): boolean {
        const pane = typeof target === 'number' ? this.panes[target] : target;
        if (!pane || !this.panes.includes(pane) || pane.collapsed === on) return false;
        if (on && byUser && !pane.isCollapsible) return false;
        const index = this.panes.indexOf(pane);
        const args: SplitterCollapseEventArgs = { pane, index, collapsed: on, byUser, cancel: false, source: this, event };
        this.collapsing.fire(args);
        if (args.cancel) return false;
        const inside = holdsFocus(pane);
        pane.setCollapsed(on);
        this.relayout();
        if (on && inside) {
            const at = this.shownPanes().indexOf(pane);
            const handle = this.handles[at] ?? this.handles[at - 1];
            if (handle) focusOn(handle.bar, { preventScroll: true });
        }
        this.collapsedEvent.fire({ pane, index, collapsed: on, byUser, cancel: false, source: this, event });
        return true;
    }

    foldFromHandle(handle: Handle, side: 'before' | 'after', event: Event): void {
        if (!this.isEnabled) return;
        const i = this.handles.indexOf(handle);
        const panes = this.shownPanes();
        let pane = side === 'before' ? panes[i] : panes[i + 1];
        // Enter and a double press fold the pane before; when that one cannot be hidden, the one after.
        if (pane && !pane.isCollapsible && !pane.collapsed && side === 'before') pane = panes[i + 1];
        if (!pane) return;
        this.fold(pane, !pane.collapsed, true, event);
    }

    keyDown(e: KeyboardEvent, handle: Handle): void {
        if (!this.isEnabled || e.altKey || e.ctrlKey || e.metaKey) return;
        const i = this.handles.indexOf(handle);
        if (i < 0) return;
        if (e.key === 'Enter') {
            e.preventDefault();
            this.foldFromHandle(handle, 'before', e);
            return;
        }
        if (!this.canResize(i)) return;
        const horizontal = this.horizontal;
        const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
        const back = horizontal ? 'ArrowLeft' : 'ArrowUp';
        const panes = this.shownPanes();
        // Read first: the move writes the tracks, and the sizes it tells come from what it decided.
        const measured = this.paneSizes(panes);
        const rtl = horizontal && isRtl(this);
        const total = measured[i] + measured[i + 1];
        let a: number | undefined;
        if (e.key === forward || e.key === back) {
            const grows = (e.key === forward) !== rtl;
            a = measured[i] + (grows ? this.step : -this.step);
        } else if (e.key === 'Home') a = 0;
        else if (e.key === 'End') a = total;
        if (a === undefined) return;
        e.preventDefault();
        this.freeze(panes, measured);
        const size = this.apply(i, a, total);
        if (size === null) return;
        const sizes = this.allSizes(panes, this.sizesAfter(measured, i, size, total));
        this.tell(this.resized, i, sizes, e);
        this.bindings.writeModel(sizes);
    }

    pointerDown(e: PointerEvent, handle: Handle): void {
        if (e.button !== 0 || !this.isEnabled) return;
        const i = this.handles.indexOf(handle);
        if (!this.canResize(i)) return;
        const panes = this.shownPanes();
        const measured = this.paneSizes(panes);
        const horizontal = this.horizontal;
        const rtl = horizontal && isRtl(this);
        e.preventDefault();
        const bar = handle.bar;
        focusOn(bar, { preventScroll: true });
        this.freeze(panes, measured);
        this.drag = { handle: i, a: measured[i], b: measured[i + 1], rtl, measured };
        mark(this, 'data-dragging', true);
        holdText(this, true);
        mark(bar, 'data-dragging', true);
        // Counted from the splitter's own box, which the panes' sizes do not move: a scroll keeps the handle under the pointer.
        followPointer(bar, e, (dx, dy, ev) => this.pointerMove(horizontal ? dx : dy, ev), ev => this.pointerUp(ev), () => {
            const box = rectOf(this);
            return { x: box.left, y: box.top };
        });
    }

    pointerMove(moved: number, e: PointerEvent): void {
        const drag = this.drag;
        if (!drag) return;
        const total = drag.a + drag.b;
        const size = this.apply(drag.handle, drag.a + (drag.rtl ? -moved : moved), total);
        if (size === null) return;
        drag.measured = this.sizesAfter(drag.measured, drag.handle, size, total);
        this.tell(this.resizing, drag.handle, this.allSizes(this.shownPanes(), drag.measured), e);
    }

    pointerUp(e: PointerEvent): void {
        const drag = this.drag;
        if (!drag) return;
        this.drag = null;
        const bar = this.handles[drag.handle]?.bar;
        mark(this, 'data-dragging', false);
        holdText(this, false);
        if (bar) {
            // The bar took the pointer when the drag began.
            bar.attr.add({ releasePointerCapture: e.pointerId });
            mark(bar, 'data-dragging', false);
        }
        // Taken away (`pointercancel`) too: the panes stay as the drag left them.
        const sizes = this.allSizes(this.shownPanes(), drag.measured);
        this.tell(this.resized, drag.handle, sizes, e);
        this.bindings.writeModel(sizes);
    }
}
