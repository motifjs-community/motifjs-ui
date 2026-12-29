import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, settled, tick } from '../../../tests/helpers';
import { enStrings, uiLocale } from '../../core/ui-locale';
import type { ReachBottomEventArgs } from './reach-bottom-event-args';
import { ScrollView } from './ScrollView';

const hosts: Component[] = [];

afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
    document.body.innerHTML = '';
    await uiLocale.use('en');
    uiLocale.strings = enStrings;
});

function page(...children: Parameters<typeof mountHost>) {
    const host = mountHost(...children);
    hosts.push(host);
    return host;
}

async function settle() {
    for (let i = 0; i < 4; i++) await tick();
}

/** Gives the box a size and its content a height: jsdom lays nothing out. */
function sized(view: ScrollView, content: number, client = 100) {
    Object.defineProperty(view.element, 'scrollHeight', { configurable: true, get: () => content });
    Object.defineProperty(view.element, 'clientHeight', { configurable: true, get: () => client });
    vi.spyOn(view.pullPanel.element, 'offsetHeight', 'get').mockReturnValue(48);
}

const pointer = (el: EventTarget, type: string, y: number, extra: PointerEventInit = {}) =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: 10, clientY: y, button: 0, pointerType: 'mouse', ...extra }));

/** jsdom has no size observer: the test gives the window one, and the result tells it the height of an element. */
function sizeNotices() {
    const watches: { report: ResizeObserverCallback; targets: Set<Element> }[] = [];
    vi.stubGlobal(
        'ResizeObserver',
        class {
            watch: (typeof watches)[number];
            constructor(report: ResizeObserverCallback) {
                watches.push((this.watch = { report, targets: new Set() }));
            }
            observe(el: Element) {
                this.watch.targets.add(el);
            }
            unobserve(el: Element) {
                this.watch.targets.delete(el);
            }
            disconnect() {
                this.watch.targets.clear();
            }
        }
    );
    return (el: Element, height: number) => {
        const size = [{ inlineSize: 100, blockSize: height }];
        const entry = { target: el, borderBoxSize: size, contentBoxSize: size, contentRect: new DOMRect(0, 0, 100, height) } as unknown as ResizeObserverEntry;
        for (const watch of watches) if (watch.targets.has(el)) watch.report([entry], watch as unknown as ResizeObserver);
    };
}

describe('ScrollView', () => {
    it('is a focusable region with its content inside, the bars as told, and scrolls programmatically', async () => {
        let view!: ScrollView;
        page(
            <ScrollView ref={(v: ScrollView) => (view = v)} label="Orders" showScrollbar="always" direction="both">
                <p>one</p>
                <p>two</p>
            </ScrollView>
        );
        await settle();
        expect(view.element.tabIndex).toBe(0);
        expect(view.element.getAttribute('aria-label')).toBe('Orders');
        expect(view.element.dataset.bars).toBe('always');
        expect(view.element.dataset.direction).toBe('both');
        expect(view.content.element.querySelectorAll('p').length).toBe(2);
        expect(view.pullPanel.element?.isConnected ?? false).toBe(false);
        const to = vi.fn();
        view.element.scrollTo = to;
        // A scroll written through the layer lands a moment later.
        view.scrollTo(120);
        await settle();
        expect(to).toHaveBeenCalledWith({ top: 120, left: undefined, behavior: 'auto' });
        view.scrollTo({ left: 5 }, true);
        await settle();
        expect(to).toHaveBeenLastCalledWith({ top: undefined, left: 5, behavior: 'smooth' });
    });

    it('asks for more near the end, once at a time, and stops when told there is no more', async () => {
        const asked: number[] = [];
        let last: ReachBottomEventArgs | null = null;
        const view = new ScrollView({
            loadOnReachBottom: true,
            reachBottomOffset: 50,
            onReachBottom: e => {
                asked.push(asked.length);
                last = e;
            }
        });
        page(view);
        await settle();
        sized(view, 400);
        view.element.scrollTop = 100;
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([]);
        view.element.scrollTop = 260;
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0]);
        expect(view.isLoading).toBe(true);
        expect(view.bottomPanel.element?.isConnected).toBe(true);
        expect(view.bottomText.element.textContent).toBe(enStrings.loading);
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0]);
        last!.release();
        expect(view.isLoading).toBe(false);
        // The panel that closed took the view up: that is no approach of the end.
        view.element.scrollTop = 255;
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0]);
        view.element.scrollTop = 262;
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0, 1]);
        last!.release(true);
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0, 1]);
        expect(view.loadMore()).toBe(false);
        sized(view, 800);
        view.update();
        expect(asked).toEqual([0, 1]);
        view.element.scrollTop = 700;
        view.element.dispatchEvent(new Event('scroll'));
        expect(asked).toEqual([0, 1, 2]);
        expect(view.isLoading).toBe(true);
    });

    it('is pulled down from the top: the panel says pull, then release, then refreshes until released', async () => {
        let release: (() => void) | null = null;
        const view = new ScrollView({ pullToRefresh: true, onPullDown: e => (release = e.release) });
        page(view);
        await settle();
        sized(view, 400);
        expect(view.pullPanel.element?.isConnected).toBe(true);
        expect(view.pullText.element.textContent).toBe(enStrings.scrollPullDown);
        pointer(view.element, 'pointerdown', 10);
        pointer(window, 'pointermove', 40);
        expect(view.element.dataset.pullState).toBe('pull');
        expect(view.content.element.style.translate).toBe('0 15px');
        pointer(window, 'pointermove', 130);
        expect(view.element.dataset.pullState).toBe('release');
        expect(view.pullText.element.textContent).toBe(enStrings.scrollRelease);
        pointer(window, 'pointerup', 130);
        expect(view.isRefreshing).toBe(true);
        expect(view.pullText.element.textContent).toBe(enStrings.scrollRefreshing);
        expect(view.pullSpinner.element?.isConnected).toBe(true);
        release!();
        expect(view.isRefreshing).toBe(false);
        expect(view.content.element.style.translate).toBe('');
        expect(view.element.dataset.pullState).toBe(undefined);
        // A short pull goes back; a promise ends a refresh started programmatically.
        pointer(view.element, 'pointerdown', 10);
        pointer(window, 'pointermove', 30);
        pointer(window, 'pointerup', 30);
        expect(view.isRefreshing).toBe(false);
        let done!: () => void;
        view.onPullDown(e => (e.promise = new Promise<void>(r => (done = r))));
        view.refresh();
        expect(view.isRefreshing).toBe(true);
        done();
        await settle();
        expect(view.isRefreshing).toBe(false);
        await uiLocale.use('tr');
        expect(view.pullText.element.textContent).not.toBe(enStrings.scrollPullDown);
    });

    it('says when it comes to the end and leaves it, and scrollToEnd takes it back', async () => {
        const view = new ScrollView({ stickToEnd: true });
        page(view);
        await settle();
        const changes: boolean[] = [];
        view.onAtEndChanged(e => changes.push(e.atEnd));
        let top = 0;
        sized(view, 1000, 300);
        Object.defineProperty(view.element, 'scrollTop', { configurable: true, get: () => top, set: v => (top = v) });
        view.element.dispatchEvent(new Event('scroll'));
        expect([view.isAtEnd, view.element.hasAttribute('data-at-end')]).toEqual([false, false]);
        top = 690;
        view.element.dispatchEvent(new Event('scroll'));
        expect(view.isAtEnd).toBe(true);
        top = 0;
        view.element.dispatchEvent(new Event('scroll'));
        view.scrollToEnd();
        expect(changes).toEqual([false, true, false, true]);
    });

    it('stays at the end when the content grew before the notice of its own scroll came, and leaves it going up', async () => {
        const view = new ScrollView({ stickToEnd: true });
        page(view);
        await settle();
        let top = 700;
        let height = 1000;
        Object.defineProperty(view.element, 'scrollHeight', { configurable: true, get: () => height });
        Object.defineProperty(view.element, 'clientHeight', { configurable: true, get: () => 300 });
        Object.defineProperty(view.element, 'scrollTop', { configurable: true, get: () => top, set: v => (top = v) });
        view.element.dispatchEvent(new Event('scroll'));
        expect(view.isAtEnd).toBe(true);
        // The view went down to the end it knew; by the time its scroll is heard, much more came below.
        height = 9000;
        top = 760;
        view.element.dispatchEvent(new Event('scroll'));
        expect(view.isAtEnd).toBe(true);
        top = 700;
        view.element.dispatchEvent(new Event('scroll'));
        expect(view.isAtEnd).toBe(false);
    });

    it('keeps a part where it was on screen while parts are added above it', async () => {
        const first = new Component<HTMLDivElement>('div');
        const view = new ScrollView();
        view.content.controls.insert(1, first);
        page(view);
        await settle();
        const by = vi.fn();
        Object.defineProperty(view.element, 'scrollBy', { configurable: true, value: by });
        let partTop = 40;
        vi.spyOn(first.element, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, partTop, 100, 20));
        vi.spyOn(view.element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 300));
        const added = new Component<HTMLDivElement>('div');
        view.holdPosition(first, () => {
            view.content.controls.insert(1, added);
            partTop = 160;
        });
        await settle();
        expect(view.content.controls.items.indexOf(added)).toBeLessThan(view.content.controls.items.indexOf(first));
        expect(by).toHaveBeenCalledWith(expect.objectContaining({ top: 120 }));
    });

    it('shows its own texts in the panels, as they are while a pull stands or a load runs', async () => {
        const s = reactive({ pull: 'Pull it', release: 'Let go', refreshing: 'Wait', bottom: 'More is coming' });
        const view = new ScrollView({ pullToRefresh: true, loadOnReachBottom: true, pullDownText: () => s.pull, releaseText: () => s.release, refreshingText: () => s.refreshing, reachBottomText: () => s.bottom });
        page(view);
        await settle();
        sized(view, 400);
        const text = () => view.pullText.element.textContent;
        expect(text()).toBe('Pull it');
        pointer(view.element, 'pointerdown', 10);
        pointer(window, 'pointermove', 130);
        expect(text()).toBe('Let go');
        s.release = 'Now let go';
        await settle();
        expect(text()).toBe('Now let go');
        pointer(window, 'pointerup', 130);
        expect(text()).toBe('Wait');
        view.refreshingText = '';
        expect(text()).toBe(enStrings.scrollRefreshing);
        view.release();
        expect(text()).toBe('Pull it');
        expect(view.loadMore()).toBe(true);
        expect(view.bottomText.element.textContent).toBe('More is coming');
        s.bottom = 'Nearly there';
        await settle();
        expect(view.bottomText.element.textContent).toBe('Nearly there');
    });

    it('counts as at the end what is within endOffset, and looks again when it changes', async () => {
        const s = reactive({ near: undefined as number | undefined });
        const view = new ScrollView({ endOffset: () => s.near as number });
        const told: boolean[] = [];
        view.onAtEndChanged(e => told.push(e.atEnd));
        sized(view, 1000, 300);
        page(view);
        await settled();
        // Long content seen from its top.
        expect([view.isAtEnd, told]).toEqual([false, [false]]);
        const scrollTo = async (top: number) => {
            view.element.scrollTop = top;
            view.element.dispatchEvent(new Event('scroll'));
            await settled();
        };
        await scrollTo(675);
        expect(view.isAtEnd).toBe(false);
        await scrollTo(676);
        expect(view.isAtEnd).toBe(true);
        s.near = 10;
        await settled();
        expect(view.isAtEnd).toBe(false);
        view.endOffset = 100;
        await settled();
        expect(view.isAtEnd).toBe(true);
        expect(told).toEqual([false, true, false, true]);
    });

    it('stays where it is when a load at the very end is over at once, and goes to the end to show the panel of a slower one', async () => {
        let release: (() => void) | null = null;
        let atOnce = true;
        const view = new ScrollView({ loadOnReachBottom: true, onReachBottom: e => (atOnce ? e.release() : (release = e.release)) });
        sized(view, 400, 100);
        const to = vi.fn();
        view.element.scrollTo = to;
        page(view);
        const end = async (top: number) => {
            view.element.scrollTop = top;
            view.element.dispatchEvent(new Event('scroll'));
            await settled();
        };
        await end(300);
        expect(to).not.toHaveBeenCalled();
        atOnce = false;
        await end(200);
        await end(300);
        expect(view.isLoading).toBe(true);
        expect(to).toHaveBeenCalledWith(expect.objectContaining({ top: 400 }));
        release!();
    });

    it('does not ask again by itself after a load which brought nothing; content that grew asks again', async () => {
        let asked = 0;
        const view = new ScrollView({ loadOnReachBottom: true, onReachBottom: e => (asked++, (e.promise = Promise.reject(new Error('offline')))) });
        // The size notices of the content, which come from the browser.
        const told = sizeNotices();
        sized(view, 100, 100);
        let rows = 60;
        Object.defineProperty(view.content.element, 'offsetHeight', { configurable: true, get: () => rows + (view.isLoading ? 48 : 0) });
        page(view);
        await settled();
        told(view.content.element, 60);
        await settled();
        expect([asked, view.isLoading]).toEqual([1, false]);
        // The panel under the content came and went: the notices of both come late.
        told(view.content.element, 108);
        await settled();
        told(view.content.element, 60);
        await settled();
        expect(asked).toBe(1);
        rows = 90;
        told(view.content.element, 90);
        await settled();
        expect(asked).toBe(2);
    });
});
