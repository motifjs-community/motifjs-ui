import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, settled, tick } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { Draggable } from './Draggable';
import { DropTarget } from './DropTarget';

const hosts: Component[] = [];

afterEach(async () => {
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

const key = (el: HTMLElement, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const pointer = (el: EventTarget, type: string, x: number, y: number) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y, isPrimary: true }));
const rect = (el: HTMLElement, x: number, y: number, w: number, h: number) => (el.getBoundingClientRect = () => ({ x, y, width: w, height: h, left: x, top: y, right: x + w, bottom: y + h, toJSON: () => ({}) }));

describe('Draggable', () => {
    it('is a group named Move that takes the keys; with a handle, the handle does', async () => {
        let d!: Draggable;
        page(
            <Draggable ref={(x: Draggable) => (d = x)}>
                <span class="grip">⋮</span>
                <button type="button" class="inside">In</button>
            </Draggable>
        );
        await settle();
        const el = d.element;
        expect(el.getAttribute('role')).toBe('group');
        expect(el.getAttribute('aria-roledescription')).toBe('draggable');
        expect(el.tabIndex).toBe(0);
        expect(el.getAttribute('aria-label')).toBe(enStrings.move);
        d.handle = '.grip';
        await settle();
        const grip = el.querySelector<HTMLElement>('.grip')!;
        expect(d.handlePart?.element).toBe(grip);
        expect(grip.classList.contains('mx-draggable__handle')).toBe(true);
        expect(grip.getAttribute('role')).toBe('button');
        expect(grip.tabIndex).toBe(0);
        expect(grip.getAttribute('aria-label')).toBe(enStrings.move);
        expect(el.hasAttribute('tabindex')).toBe(false);
        expect(el.hasAttribute('data-handle')).toBe(true);
        await uiLocale.use('tr');
        expect(grip.getAttribute('aria-label')).not.toBe(enStrings.move);
        d.handle = null;
        await settle();
        expect(grip.classList.contains('mx-draggable__handle')).toBe(false);
        expect(grip.hasAttribute('role')).toBe(false);
        expect(el.tabIndex).toBe(0);
    });

    it('the arrow keys move it by a step along the axis, inside the boundary; x-model and the events follow', async () => {
        const m = reactive({ at: null as { x: number; y: number } | null });
        let d!: Draggable;
        const told: string[] = [];
        page(
            <div class="room">
                <Draggable ref={(x: Draggable) => (d = x)} step={20} axis="x" boundary="parent" x-model={() => m.at} onDragEnded={e => told.push(`${e.x},${e.y}`)} />
            </div>
        );
        await settle();
        const room = d.element.parentElement!;
        rect(room, 0, 0, 300, 100);
        // The box lies where its position says.
        d.element.getBoundingClientRect = () => ({ x: d.currentPosition.x, y: d.currentPosition.y, width: 100, height: 50, left: d.currentPosition.x, top: d.currentPosition.y, right: d.currentPosition.x + 100, bottom: d.currentPosition.y + 50, toJSON: () => ({}) });
        key(d.element, 'ArrowRight');
        expect(d.currentPosition).toEqual({ x: 20, y: 0 });
        expect(m.at).toEqual({ x: 20, y: 0 });
        key(d.element, 'ArrowDown');
        expect(d.currentPosition).toEqual({ x: 20, y: 0 });
        key(d.element, 'ArrowLeft');
        key(d.element, 'ArrowLeft');
        expect(d.currentPosition).toEqual({ x: 0, y: 0 });
        expect(told).toEqual(['20,0', '0,0']);
        expect(d.element.querySelector('[aria-live]')!.textContent).toBe('Moved 0 across and 0 down');
        m.at = { x: 40, y: 10 };
        await settle();
        expect(d.currentPosition).toEqual({ x: 40, y: 10 });
    });

    it('is drawn where a drag lets it go, the last move landing with the release, without gliding; a move by the keys glides', async () => {
        let d!: Draggable;
        const told: string[] = [];
        page(<Draggable ref={(x: Draggable) => (d = x)} onDragEnded={e => told.push(`${e.x},${e.y}`)} />);
        await settle();
        rect(d.element, 0, 0, 50, 50);
        pointer(d.element, 'pointerdown', 10, 10);
        pointer(window, 'pointermove', 30, 30);
        measureNow(d);
        // The drawing is behind the pointer: the last move is not drawn yet when the pointer lets go.
        pointer(window, 'pointermove', 50, 40);
        pointer(window, 'pointerup', 50, 40);
        expect([d.element.style.translate, told]).toEqual(['40px 30px', ['40,30']]);
        expect(d.element.hasAttribute('data-landing')).toBe(true);
        await vi.waitFor(() => expect(d.element.hasAttribute('data-landing')).toBe(false));
        key(d.element, 'ArrowRight');
        expect(d.element.style.translate).toBe('50px 30px');
        expect(d.element.hasAttribute('data-landing')).toBe(false);
    });

    it('onDragEnding comes as the pointer lets go, before the drop, and may send it back; Escape and the keys do not ask', async () => {
        const m = reactive({ at: null as { x: number; y: number } | null });
        let d!: Draggable;
        let t!: DropTarget;
        let refuse = true;
        const told: string[] = [];
        page(
            <div>
                <Draggable
                    ref={(x: Draggable) => (d = x)}
                    group="cards"
                    x-model={() => m.at}
                    onDragEnding={e => {
                        told.push(`ending ${e.x},${e.y} ${e.target === t} ${d.isDragging}`);
                        e.cancel = refuse;
                    }}
                    onDragEnded={e => told.push(`ended ${e.x},${e.y} ${e.dropped}`)}
                />
                <DropTarget ref={(x: DropTarget) => (t = x)} group="cards" onDropped={() => told.push('dropped')} />
            </div>
        );
        await settle();
        rect(d.element, 0, 0, 50, 50);
        rect(t.element, 40, 40, 60, 60);
        const drag = (end: () => void) => {
            pointer(d.element, 'pointerdown', 10, 10);
            pointer(window, 'pointermove', 60, 50);
            measureNow(d);
            end();
        };
        drag(() => pointer(window, 'pointerup', 60, 50));
        expect(told).toEqual(['ending 50,40 true false', 'ended 0,0 false']);
        expect(d.element.style.translate).toBe('');
        expect(m.at).toBe(null);
        refuse = false;
        told.length = 0;
        drag(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
        drag(() => pointer(window, 'pointercancel', 60, 50));
        expect(told).toEqual(['ended 0,0 false', 'ended 0,0 false']);
        told.length = 0;
        drag(() => pointer(window, 'pointerup', 60, 50));
        expect(told).toEqual(['ending 50,40 true false', 'dropped', 'ended 50,40 true']);
        expect(m.at).toEqual({ x: 50, y: 40 });
        told.length = 0;
        key(d.element, 'ArrowRight');
        expect(told).toEqual(['ended 60,40 false']);
    });

    it('stays under the pointer when the page scrolls during a drag, the pointer at rest too, and inside its room, which scrolls with it', async () => {
        // A window that lays pages out.
        Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: class { observe() {} unobserve() {} disconnect() {} } });
        try {
            let d!: Draggable;
            const told: string[] = [];
            page(
                <div class="room">
                    <Draggable ref={(x: Draggable) => (d = x)} boundary="parent" onDragging={e => told.push(`${e.x},${e.y}`)} />
                </div>
            );
            await settle();
            // The page is scrolled down by `scrolled`: the room and the draggable in it go up on the screen.
            let scrolled = 0;
            const room = d.element.parentElement!;
            room.getBoundingClientRect = () => ({ x: 0, y: 100 - scrolled, width: 400, height: 400, left: 0, top: 100 - scrolled, right: 400, bottom: 500 - scrolled, toJSON: () => ({}) });
            d.element.getBoundingClientRect = () => {
                const { x, y } = d.currentPosition;
                return { x, y: 100 - scrolled + y, width: 50, height: 50, left: x, top: 100 - scrolled + y, right: x + 50, bottom: 150 - scrolled + y, toJSON: () => ({}) };
            };
            pointer(d.element, 'pointerdown', 10, 110);
            pointer(window, 'pointermove', 40, 120);
            measureNow(d);
            expect(d.currentPosition).toEqual({ x: 30, y: 10 });
            // The scroll watch starts a timer turn later; it tells once then, and nothing moved.
            await settled();
            expect(told).toEqual(['30,10']);
            scrolled = 60;
            document.dispatchEvent(new Event('scroll'));
            measureNow(d);
            expect(d.currentPosition).toEqual({ x: 30, y: 70 });
            pointer(window, 'pointermove', 50, 120);
            measureNow(d);
            expect(d.currentPosition).toEqual({ x: 40, y: 70 });
            // Far down, it stops at the bottom of its room, which went up with the page.
            scrolled = 400;
            document.dispatchEvent(new Event('scroll'));
            measureNow(d);
            expect(d.currentPosition).toEqual({ x: 40, y: 350 });
            pointer(window, 'pointerup', 50, 120);
            expect(told).toEqual(['30,10', '30,70', '40,70', '40,350']);
        } finally {
            delete (window as { ResizeObserver?: unknown }).ResizeObserver;
        }
    });

    it('a drag over a target of its group tells the target, which may refuse; the drop hands the data over', async () => {
        let d!: Draggable;
        let t!: DropTarget;
        let other!: DropTarget;
        const told: string[] = [];
        page(
            <div>
                <Draggable ref={(x: Draggable) => (d = x)} group="cards" data={{ id: 7 }} onDragStarting={() => told.push('start')} onDragEnded={e => told.push(`end ${e.dropped ? 'dropped' : 'kept'} ${e.x},${e.y}`)} />
                <DropTarget ref={(x: DropTarget) => (t = x)} group="cards" onDragEntering={e => told.push(`enter ${(e.data as { id: number }).id}`)} onDragLeaving={() => told.push('leave')} onDropped={e => told.push(`drop ${(e.data as { id: number }).id}`)} />
                <DropTarget ref={(x: DropTarget) => (other = x)} group="other" onDragEntering={() => told.push('other')} />
            </div>
        );
        await settle();
        rect(d.element, 0, 0, 50, 50);
        // The targets are where the drag reads their boxes: the other one around (40, 40), this one from (45, 45).
        rect(other.element, 35, 35, 9, 9);
        rect(t.element, 45, 45, 55, 55);
        // Each move is aimed in the next measuring round.
        const move = (x: number, y: number) => {
            pointer(window, 'pointermove', x, y);
            measureNow(d);
        };
        pointer(d.element, 'pointerdown', 10, 10);
        move(12, 12);
        expect(d.isDragging).toBe(false);
        move(30, 30);
        expect(d.isDragging).toBe(true);
        expect(d.element.hasAttribute('data-dragging')).toBe(true);
        expect(t.element.hasAttribute('data-drop-active')).toBe(true);
        expect(other.element.hasAttribute('data-drop-active')).toBe(false);
        move(40, 40);
        move(50, 50);
        expect(t.element.hasAttribute('data-drop-over')).toBe(true);
        move(60, 20);
        expect(t.element.hasAttribute('data-drop-over')).toBe(false);
        move(70, 70);
        pointer(window, 'pointerup', 70, 70);
        expect(d.isDragging).toBe(false);
        expect(d.currentPosition).toEqual({ x: 60, y: 60 });
        expect(t.element.hasAttribute('data-drop-active')).toBe(false);
        expect(told).toEqual(['start', 'enter 7', 'leave', 'enter 7', 'drop 7', 'end dropped 60,60']);
        // Refused: the target says no, the drop lands nowhere; Escape brings it back.
        told.length = 0;
        t.onDragEntering(e => (e.cancel = true));
        pointer(d.element, 'pointerdown', 70, 70);
        move(90, 90);
        expect(t.element.hasAttribute('data-drop-refused')).toBe(true);
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(d.isDragging).toBe(false);
        expect(d.currentPosition).toEqual({ x: 60, y: 60 });
        expect(told).toEqual(['start', 'enter 7', 'end kept 60,60']);
    });
});
