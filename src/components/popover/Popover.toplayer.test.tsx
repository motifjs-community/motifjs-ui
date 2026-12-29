import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { Popover } from './Popover';

// jsdom has no popover API: a stand-in that keeps what is shown. The control looks for it as it loads.
const shown = vi.hoisted(() => {
    const list = new Set<Element>();
    Object.assign(HTMLElement.prototype, {
        showPopover(this: HTMLElement) {
            list.add(this);
        },
        hidePopover(this: HTMLElement) {
            list.delete(this);
        },
    });
    return list;
});

const hosts: Component[] = [];

afterEach(async () => {
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
    document.body.innerHTML = '';
});

describe('Popover in the browser’s top layer', () => {
    it('is shown when onOpened comes and gone when onClosed comes, once each, opened by a call or by its value', async () => {
        const s = reactive({ open: false });
        const anchor = new Component<HTMLButtonElement>('button');
        hosts.push(mountHost(anchor));
        const told: string[] = [];
        const pop: Popover = new Popover({
            target: anchor,
            value: () => s.open,
            onOpened: () => void told.push(`opened ${shown.has(pop.element)}`),
            onClosed: reason => void told.push(`${reason} ${shown.has(pop.element)}`),
        });
        hosts.push(pop);
        expect(pop.open()).toBe(true);
        expect(pop.open()).toBe(false);
        pop.close();
        expect(told).toEqual(['opened true', 'code false']);
        told.length = 0;
        s.open = true;
        await tick();
        await tick();
        s.open = false;
        await tick();
        expect(told).toEqual(['opened true', 'code false']);
    });
});
