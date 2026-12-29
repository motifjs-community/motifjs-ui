import { Component, ComponentBase, Emitter, type Bind, type Event as MotifEvent, type IBaseProp } from "@motifx/core";
import { Control } from "../../core/control";
import { part } from "../../core/draw-parts";
import { boxOf, isRtl, measure, measureNow, onLayout, rectOf, scrollBy as scrollBoxBy, scrollIntoView as scrollPartIntoView, scrollTo as scrollBoxTo, type Box } from "../../core/measure";
import { onWindow } from "../../core/window-events";
import { onLanguage } from "../../core/on-language";
import { css, kept, mark, put, text } from "../../core/part-writes";
import { scrollContain } from "../../core/scroll-contain";
import { uiLocale } from "../../core/ui-locale";
import { Spinner } from "../progress/Spinner";
import type { PullDownEventArgs } from "./pull-down-event-args";
import type { ReachBottomEventArgs } from "./reach-bottom-event-args";
import type { ScrollEndChangedEventArgs } from "./scroll-end-changed-event-args";
import type { ScrollEventArgs } from "./scroll-event-args";
import type { ScrollViewBars } from "./scroll-view-bars";
import type { ScrollViewDirection } from "./scroll-view-direction";
import type { ScrollViewProps } from "./scroll-view-props";

const OWN = ['direction', 'showScrollbar', 'pullToRefresh', 'loadOnReachBottom', 'reachBottomOffset', 'pullDownText', 'releaseText', 'refreshingText', 'reachBottomText', 'label', 'stickToEnd', 'endOffset'] as const;

interface Pull {
    pointerId: number;
    startY: number;
    distance: number;
    /** The pull panel's height, read when the pull starts. */
    height: number;
    // The finger went down first: the pull is taken, not the page.
    taken: boolean;
}

/** Where a pull stands: pulled, far enough to let go, or refreshing. */
type PullState = 'pull' | 'release' | 'refreshing';

/**
 * Content that scrolls in its own box, with scrollbars shown as set by `showScrollbar`, a pull from the top that
 * requests new content (`pullToRefresh`, `onPullDown`), and a request for more content near the end
 * (`loadOnReachBottom`, `onReachBottom`). `scrollTo`, `scrollBy` and `scrollToElement` move it programmatically.
 *
 * @example
 * <ScrollView style="block-size: 20rem" pullToRefresh onPullDown={e => (e.promise = this.reload())} loadOnReachBottom onReachBottom={e => (e.promise = this.loadMore())}>
 *   {this.rows.map(row => <Row key={row.id} row={row} />)}
 * </ScrollView>
 */
export class ScrollView extends Control<HTMLDivElement, ScrollViewProps> {
    content: Component<HTMLDivElement>;
    pullPanel: Component<HTMLDivElement>;
    pullSpinner: Spinner;
    pullText: Component<HTMLSpanElement>;
    bottomPanel: Component<HTMLDivElement>;
    bottomSpinner: Spinner;
    bottomText: Component<HTMLSpanElement>;
    pull: Pull | null = null;
    /** Where the pull stands now, `null` while there is none. */
    pullState: PullState | null = null;
    refreshing = false;
    loading = false;
    ended = false;
    scrollTimer: ReturnType<typeof setTimeout> | null = null;
    refreshCount = 0;
    pulled = new Emitter<PullDownEventArgs>();
    reached = new Emitter<ReachBottomEventArgs>();
    scrolled = new Emitter<ScrollEventArgs>();
    endChanged = new Emitter<ScrollEndChangedEventArgs>();
    stops: (() => void)[] = [];
    /** The view stands at the end of its content (within `endOffset`). */
    atEnd = true;
    /** Where the view stood when the end was last noted: it leaves the end only by going up from there. */
    endTop = 0;
    /** The content's height as its last size notice told it: where the end is, without a read. */
    contentHeight = 0;
    /** Where the last scroll left the view: only a scroll that goes down comes nearer to the end. */
    scrolledTop = 0;
    /** The content's height, without the panel below it, when more was last asked for. */
    askedHeight = -1;
    /** A `stick` waits for the end of the task. */
    stickQueued = false;

    constructor(props?: IBaseProp<ScrollViewProps>) {
        super('div', props);
        const own = (this.props ?? {}) as ScrollViewProps;
        this.class.add('mx-scroll-view');
        scrollContain(this);
        put(this, 'tabindex', '0');
        this.content = part<HTMLDivElement>(this, 'div', 'mx-scroll-view__content');
        this.pullPanel = part<HTMLDivElement>(this.content, 'div', 'mx-scroll-view__pull');
        this.pullPanel.attr.add({ 'aria-live': 'polite' });
        this.pullSpinner = new Spinner({ size: 'sm' });
        this.pullSpinner.class.add('mx-scroll-view__pull-spinner');
        this.pullSpinner.attr.add({ 'aria-hidden': 'true' });
        this.pullPanel.controls.add(this.pullSpinner);
        this.pullText = part<HTMLSpanElement>(this.pullPanel, 'span', 'mx-scroll-view__pull-text');
        if (this.childs?.length) this.content.controls.add(...this.childs);
        this.bottomPanel = part<HTMLDivElement>(this.content, 'div', 'mx-scroll-view__bottom');
        this.bottomPanel.attr.add({ 'aria-live': 'polite' });
        this.bottomSpinner = new Spinner({ size: 'sm' });
        this.bottomSpinner.class.add('mx-scroll-view__bottom-spinner');
        this.bottomSpinner.attr.add({ 'aria-hidden': 'true' });
        this.bottomPanel.controls.add(this.bottomSpinner);
        this.bottomText = part<HTMLSpanElement>(this.bottomPanel, 'span', 'mx-scroll-view__bottom-text');
        kept(this.bottomPanel, false);

        for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
        if (own.onPullDown) this.pulled.event(own.onPullDown);
        if (own.onReachBottom) this.reached.event(own.onReachBottom);
        if (own.onScrolled) this.scrolled.event(own.onScrolled);
        if (own.onAtEndChanged) this.endChanged.event(own.onAtEndChanged);

        this.observeProperty<ScrollViewDirection>('direction', d => put(this, 'data-direction', d ?? 'vertical'));
        this.observeProperty<ScrollViewBars>('showScrollbar', bars => put(this, 'data-bars', bars ?? 'onScroll'));
        this.observeProperty<boolean>('pullToRefresh', on => {
            mark(this, 'data-pull', !!on);
            kept(this.pullPanel, !!on);
            if (!on) this.release();
        });
        this.observeProperty<boolean>('loadOnReachBottom', on => {
            this.ended = false;
            if (on) this.check();
        });
        for (const name of ['pullDownText', 'releaseText', 'refreshingText', 'reachBottomText'] as const) this.observeProperty(name, () => this.drawTexts());
        this.observeProperty<string>('label', label => put(this, 'aria-label', label || null));
        onLanguage(this, () => this.drawTexts());

        this.motif.on('scroll:passive', () => this.handleScroll());
        this.motif.on('pointerdown', (_, e) => this.pointerDown(e));
        // The browser decides at the first touch whether the page scrolls: a listener there, before the finger moves.
        this.motif.on('touchmove', (_, e: TouchEvent | undefined) => e && this.touchMove(e));
        // Content that grows or shrinks ends nearer or farther: looked at again. A view stuck to the end goes with it,
        // from the size the notice gives, without a read.
        onLayout(this.content, 'size', size => {
            this.contentHeight = size.height;
            this.stickTo(size.height);
            this.checkEnd();
            if (this.canLoad()) measure(this, this.readGrown, this.checkGrown);
        });
        // A view that gets shorter (an on-screen keyboard) keeps its end in sight too.
        onLayout(this, 'size', () => {
            this.stickTo(this.contentHeight);
            this.checkEnd();
        });
        this.observeProperty<number>('endOffset', () => measure(this, this.readBox, this.noteEnd));
        this.observeProperty<boolean>('stickToEnd', on => {
            if (on) this.stickTo(this.contentHeight);
        });
        this.motif.setDisposable(() => {
            for (const stop of this.stops.splice(0)) stop();
            if (this.scrollTimer) clearTimeout(this.scrollTimer);
            this.pulled.dispose();
            this.reached.dispose();
            this.scrolled.dispose();
            this.endChanged.dispose();
        });
        this.drawTexts();
    }

    // Properties (see ScrollViewProps).

    get direction(): ScrollViewDirection {
        return this.getProperty<ScrollViewDirection | undefined>('direction') ?? 'vertical';
    }
    set direction(value: Bind<ScrollViewDirection>) {
        this.assignProperty('direction', value);
    }
    get showScrollbar(): ScrollViewBars {
        return this.getProperty<ScrollViewBars | undefined>('showScrollbar') ?? 'onScroll';
    }
    set showScrollbar(value: Bind<ScrollViewBars>) {
        this.assignProperty('showScrollbar', value);
    }
    get pullToRefresh(): boolean {
        return !!this.getProperty<boolean>('pullToRefresh');
    }
    set pullToRefresh(value: Bind<boolean>) {
        this.assignProperty('pullToRefresh', value, Boolean);
    }
    get loadOnReachBottom(): boolean {
        return !!this.getProperty<boolean>('loadOnReachBottom');
    }
    set loadOnReachBottom(value: Bind<boolean>) {
        this.assignProperty('loadOnReachBottom', value, Boolean);
    }
    get reachBottomOffset(): number {
        return this.getProperty<number | undefined>('reachBottomOffset') ?? 100;
    }
    set reachBottomOffset(value: Bind<number>) {
        this.assignProperty('reachBottomOffset', value, Number);
    }
    get pullDownText(): string {
        return this.getProperty<string | undefined>('pullDownText') ?? '';
    }
    set pullDownText(value: Bind<string>) {
        this.assignProperty('pullDownText', value);
    }
    get releaseText(): string {
        return this.getProperty<string | undefined>('releaseText') ?? '';
    }
    set releaseText(value: Bind<string>) {
        this.assignProperty('releaseText', value);
    }
    get refreshingText(): string {
        return this.getProperty<string | undefined>('refreshingText') ?? '';
    }
    set refreshingText(value: Bind<string>) {
        this.assignProperty('refreshingText', value);
    }
    get reachBottomText(): string {
        return this.getProperty<string | undefined>('reachBottomText') ?? '';
    }
    set reachBottomText(value: Bind<string>) {
        this.assignProperty('reachBottomText', value);
    }
    get label(): string {
        return this.getProperty<string | undefined>('label') ?? '';
    }
    set label(value: Bind<string>) {
        this.assignProperty('label', value);
    }

    get onPullDown(): MotifEvent<PullDownEventArgs> {
        return this.pulled.event;
    }
    get onReachBottom(): MotifEvent<ReachBottomEventArgs> {
        return this.reached.event;
    }
    get onScrolled(): MotifEvent<ScrollEventArgs> {
        return this.scrolled.event;
    }
    get stickToEnd(): boolean {
        return this.getProperty<boolean | undefined>('stickToEnd') === true;
    }
    set stickToEnd(value: Bind<boolean>) {
        this.assignProperty('stickToEnd', value, Boolean);
    }
    get endOffset(): number {
        return this.getProperty<number | undefined>('endOffset') ?? 24;
    }
    set endOffset(value: Bind<number>) {
        this.assignProperty('endOffset', value);
    }
    /** The view stands at the end of its content, within `endOffset`. */
    get isAtEnd(): boolean {
        return this.atEnd;
    }
    /** Occurs when the view comes to the end of its content or leaves it, by the user or by code. */
    get onAtEndChanged(): MotifEvent<ScrollEndChangedEventArgs> {
        return this.endChanged.event;
    }
    /** Scrolls to the end of the content; a view stuck to the end stays there from now on. */
    scrollToEnd(smooth = false): void {
        this.setAtEnd(true);
        scrollBoxTo(this, { top: Math.max(this.contentHeight, boxOf(this).scrollHeight) }, smooth ? 'smooth' : 'instant');
    }
    /**
     * Makes `change` (parts added or taken away above `part`) and keeps `part` where it was on screen, before the frame
     * is painted: the view scrolls by as much as the part moved.
     */
    holdPosition(part: ComponentBase, change: () => void): void {
        const before = this.offsetOf(part);
        change();
        measure(this, () => this.offsetOf(part), after => {
            if (Math.abs(after - before) >= 0.5) scrollBoxBy(this, { top: after - before });
        });
        measureNow(this);
    }
    /** Where `part` is, from the top of the view. */
    offsetOf(part: ComponentBase): number {
        return rectOf(part).top - rectOf(this).top;
    }

    /** The current scroll position. */
    get scrollTop(): number {
        return boxOf(this).scrollTop;
    }
    get scrollLeft(): number {
        const box = boxOf(this);
        return box.rtl ? -box.scrollStart : box.scrollStart;
    }
    /** Indicates that a refresh (a pull) is in progress. */
    get isRefreshing(): boolean {
        return this.refreshing;
    }
    /** Indicates that more data is being loaded near the end. */
    get isLoading(): boolean {
        return this.loading;
    }

    /** Scrolls to a position: `{ top, left }`, or a top position. */
    scrollTo(where: number | { top?: number; left?: number }, smooth = false): void {
        const place = typeof where === 'number' ? { top: where } : { top: where.top, start: this.startOf(where.left) };
        scrollBoxTo(this, place, smooth ? 'smooth' : 'auto');
    }

    scrollBy(by: { top?: number; left?: number }, smooth = false): void {
        scrollBoxBy(this, { top: by.top, start: this.startOf(by.left) }, smooth ? 'smooth' : 'auto');
    }

    /** Scrolls a part of the content into view. */
    scrollToElement(target: ComponentBase, smooth = false): void {
        scrollPartIntoView(target, { motion: smooth ? 'smooth' : 'auto' });
    }

    /** A left position as the page counts it (below zero right to left) as a distance from the inline start. */
    startOf(left: number | undefined): number | undefined {
        return left === undefined || !isRtl(this) ? left : -left;
    }

    /** Starts a refresh as a pull would: the panel appears and `onPullDown` is raised. */
    refresh(): void {
        if (this.canRefresh()) this.startRefresh(this.pullHeight());
    }

    canRefresh(): boolean {
        return !this.refreshing && !!this.peekProperty('pullToRefresh');
    }

    /** Opens the panel `height` pixels tall and raises `onPullDown`. */
    startRefresh(height: number): void {
        this.refreshing = true;
        this.setPullState('refreshing');
        css(this.content, 'translate', `0 ${height}px`);
        this.drawTexts();
        const count = ++this.refreshCount;
        const args: PullDownEventArgs = { release: () => this.release(), source: this };
        this.pulled.fire(args);
        // The promise ends this refresh only; one started after it is its own.
        const end = () => {
            if (this.refreshCount === count) this.release();
        };
        if (args.promise) void args.promise.then(end, end);
    }

    /** Ends a refresh and closes the panel. */
    release(): void {
        this.refreshing = false;
        this.pull = null;
        this.setPullState(null);
        css(this.content, 'translate', '');
        this.drawTexts();
    }

    /** Requests more data now, as reaching the end would. */
    loadMore(): boolean {
        if (!this.canLoad()) {
            return false;
        }
        this.startLoad(this.roomBelow(boxOf(this)) <= 1);
        return true;
    }

    canLoad(): boolean {
        return !this.loading && !this.ended && !!this.peekProperty('loadOnReachBottom');
    }

    /** How much of the content is still below the view. */
    roomBelow(box: Box): number {
        return box.scrollHeight - box.scrollTop - box.clientHeight;
    }

    /** Shows the panel at the end and raises `onReachBottom`; `atEnd` when the view stood at the very end. */
    startLoad(atEnd: boolean): void {
        this.askedHeight = boxOf(this.content).offsetHeight;
        this.loading = true;
        mark(this, 'data-loading', true);
        kept(this.bottomPanel, true);
        // At the very end the panel would open below the view: the view stays at the end, so it shows.
        if (atEnd) measure(this, this.readHeight, this.writeEnd);
        let open = true;
        // Released once: a promise set beside a `release(true)` must not open the view again.
        const release = (done = false) => {
            if (!open) return;
            open = false;
            this.loading = false;
            this.ended = done;
            mark(this, 'data-loading', false);
            kept(this.bottomPanel, false);
        };
        const args: ReachBottomEventArgs = { release, source: this };
        this.reached.fire(args);
        if (args.promise) void args.promise.then(() => release(), () => release());
    }

    readonly readHeight = (): number => boxOf(this).scrollHeight;

    readonly writeEnd = (height: number): void => {
        // Loaded by now, the end is below what came: the view stays where it is.
        if (this.loading) scrollBoxTo(this, { top: height });
    };
    /**
     * Content was added: a view stuck to the end goes to the new end at the end of this task, before the frame is
     * drawn. Many calls in a task (the pieces of a streamed reply) read the height once. Call it where the content
     * changes; growth nobody tells of follows a frame later, from the size notice.
     */
    stick(): void {
        if (this.stickQueued || !this.atEnd || !this.peekProperty('stickToEnd')) return;
        this.stickQueued = true;
        queueMicrotask(() => {
            this.stickQueued = false;
            if (!this.isDisposed) this.stickNow();
        });
    }
    /** As `stick`, now, with a read: for a change made where the frame is about to be drawn (a scroll handler). */
    stickNow(): void {
        if (this.atEnd && this.peekProperty('stickToEnd')) scrollBoxTo(this, { top: boxOf(this).scrollHeight });
    }
    /**
     * The size notice told how far the end is: a view stuck to it goes there, without a read. A notice comes a frame or
     * two after the size it tells: an end above where the view already stands is an old one, and the view stays.
     */
    stickTo(height: number): void {
        if (this.atEnd && this.peekProperty('stickToEnd') && height > this.endTop) scrollBoxTo(this, { top: height });
    }
    /**
     * Notes whether the view stands at the end, from a box read for the scroll. A view stuck to the end that went down
     * stays there: it went to the end it knew, and content that grew before the notice of that scroll came does not take
     * it away.
     */
    readonly noteEnd = (box: Box): void => {
        if (box.clientHeight === 0) return;
        const near = this.roomBelow(box) <= (this.peekProperty<number | undefined>('endOffset') ?? 24);
        const down = box.scrollTop > this.endTop;
        this.endTop = box.scrollTop;
        this.setAtEnd(near || (this.atEnd && down && !!this.peekProperty('stickToEnd')));
    };
    /** The content or the view got another size: a view not stuck to the end may stand at it now, or no more. */
    checkEnd(): void {
        if (!this.peekProperty('stickToEnd')) measure(this, this.readBox, this.noteEnd);
    }
    setAtEnd(atEnd: boolean): void {
        if (this.atEnd === atEnd) return;
        this.atEnd = atEnd;
        mark(this, 'data-at-end', atEnd);
        this.endChanged.fire({ atEnd, source: this });
    }

    /** Checks the position again after the content changes, and requests more data near the end. */
    update(): void {
        this.ended = false;
        this.check();
    }

    pullHeight(): number {
        return boxOf(this.pullPanel).offsetHeight || 48;
    }

    /** Keeps where the pull stands and writes it on the root for the styles. */
    setPullState(state: PullState | null): void {
        this.pullState = state;
        put(this, 'data-pull-state', state);
    }

    drawTexts(): void {
        const strings = uiLocale.strings;
        const state = this.pullState;
        const pullText = state === 'refreshing' ? this.peekProperty<string>('refreshingText') || strings.scrollRefreshing : state === 'release' ? this.peekProperty<string>('releaseText') || strings.scrollRelease : this.peekProperty<string>('pullDownText') || strings.scrollPullDown;
        text(this.pullText, pullText);
        kept(this.pullSpinner, state === 'refreshing');
        text(this.bottomText, this.peekProperty<string>('reachBottomText') || strings.loading);
    }

    handleScroll(): void {
        const box = boxOf(this);
        const down = box.scrollTop > this.scrolledTop;
        this.scrolledTop = box.scrollTop;
        mark(this, 'data-scrolling', true);
        if (this.scrollTimer) clearTimeout(this.scrollTimer);
        this.scrollTimer = setTimeout(() => mark(this, 'data-scrolling', false), 800);
        // Whether it is at the end is known before anyone hears of the scroll: a listener may act on it.
        this.noteEnd(box);
        this.scrolled.fire({ top: box.scrollTop, left: box.rtl ? -box.scrollStart : box.scrollStart, source: this });
        if (down) this.checkRoom(box);
    }

    /** Looks at the position with the next frame, and requests more data near the end. */
    check(): void {
        if (this.canLoad()) measure(this, this.readBox, this.checkRoom);
    }

    readonly readBox = (): Box => boxOf(this);

    readonly readGrown = (): { box: Box; height: number } => ({ box: boxOf(this), height: boxOf(this.content).offsetHeight });

    /** The content's size changed: the same height as when more was asked for is a load that brought nothing, and its panel gone. */
    readonly checkGrown = ({ box, height }: { box: Box; height: number }): void => {
        if (height !== this.askedHeight) this.checkRoom(box);
    };

    readonly checkRoom = (box: Box): void => {
        // Not laid out yet (or hidden): nothing is near anything.
        if (!this.canLoad() || box.clientHeight === 0) {
            return;
        }
        const offset = this.peekProperty<number | undefined>('reachBottomOffset') ?? 100;
        const below = this.roomBelow(box);
        if (below <= offset) this.startLoad(below <= 1);
    };

    // A pull starts at the top, with any pointer; it is taken only once the finger goes down.
    pointerDown(e: PointerEvent): void {
        if (e.button !== 0 || this.pull || this.refreshing || !this.peekProperty('pullToRefresh') || boxOf(this).scrollTop > 0) {
            return;
        }
        const pull: Pull = { pointerId: e.pointerId, startY: e.clientY, distance: 0, height: this.pullHeight(), taken: false };
        this.pull = pull;
        const move = (ev: PointerEvent) => this.pointerMove(ev);
        const up = (ev: PointerEvent) => this.pointerUp(ev);
        // The pull goes on past the view: its window is listened to while it runs.
        this.stops.push(onWindow(this, 'pointermove', move), onWindow(this, 'pointerup', up), onWindow(this, 'pointercancel', up));
    }

    pointerMove(e: PointerEvent): void {
        const pull = this.pull;
        if (!pull || e.pointerId !== pull.pointerId) return;
        const dy = e.clientY - pull.startY;
        if (!pull.taken) {
            if (dy < 6 || boxOf(this).scrollTop > 0) {
                if (dy < -6) this.stopPull();
                return;
            }
            pull.taken = true;
            mark(this, 'data-pulling', true);
            if (e.pointerType !== 'touch') this.attr.add({ setPointerCapture: e.pointerId });
        }
        // Harder to pull the farther it goes, up to half again the panel's height.
        pull.distance = Math.min(pull.height * 1.5, dy * 0.5);
        css(this.content, 'translate', `0 ${Math.max(0, pull.distance)}px`);
        this.setPullState(pull.distance >= pull.height ? 'release' : 'pull');
        this.drawTexts();
    }

    pointerUp(e: PointerEvent): void {
        const pull = this.pull;
        if (!pull || e.pointerId !== pull.pointerId) return;
        const taken = pull.taken;
        const far = pull.distance >= pull.height;
        this.stopPull();
        if (taken && far && e.type === 'pointerup' && this.canRefresh()) {
            this.startRefresh(pull.height);
        }
    }

    stopPull(): void {
        for (const stop of this.stops.splice(0)) stop();
        const pull = this.pull;
        this.pull = null;
        mark(this, 'data-pulling', false);
        if (pull?.taken && !this.refreshing) {
            this.setPullState(null);
            css(this.content, 'translate', '');
            this.drawTexts();
        }
    }

    touchMove(e: TouchEvent): void {
        // While the content is pulled, the page must not scroll with the finger.
        if (this.pull?.taken && e.cancelable) e.preventDefault();
    }
}
