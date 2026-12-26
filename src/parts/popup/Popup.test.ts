import { Component } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { placeBeside } from './place-popup';
import { Popup } from './Popup';

vi.mock('./place-popup', () => ({ placeBeside: vi.fn() }));

const frame = () => new Promise((resolve) => setTimeout(resolve, 40));

afterEach(() => {
  document.body.innerHTML = '';
  vi.mocked(placeBeside).mockClear();
  delete (window as { ResizeObserver?: unknown }).ResizeObserver;
});

/** The size observers made in this file: the measuring layer keeps the one it made for the window from test to test. */
const watches: { report: ResizeObserverCallback; targets: Set<Element> }[] = [];

/** jsdom has no size observer: the test gives the window one (taken away after), and the result tells it a size. */
function sizeObserver() {
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: class {
      private readonly watch: { report: ResizeObserverCallback; targets: Set<Element> };
      constructor(report: ResizeObserverCallback) {
        this.watch = { report, targets: new Set() };
        watches.push(this.watch);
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
    },
  });
  return (el: Element, width: number, height: number) => {
    const size = [{ inlineSize: width, blockSize: height }];
    const entry = { target: el, borderBoxSize: size, contentBoxSize: size, contentRect: new DOMRect(0, 0, width, height) } as unknown as ResizeObserverEntry;
    for (const watch of watches) if (watch.targets.has(el)) watch.report([entry], watch as unknown as ResizeObserver);
  };
}

async function openPopup() {
  const anchor = new Component<HTMLButtonElement>('button');
  anchor.build();
  document.body.append(anchor.element);
  const popup = new Popup();
  popup.build();
  document.body.append(popup.element);
  const list = document.createElement('div');
  popup.element.append(list);
  popup.open(anchor);
  // Placed again once the content written before it opened is drawn.
  await Promise.resolve();
  vi.mocked(placeBeside).mockClear();
  return { popup, list };
}

describe('Popup', () => {
  it('stays where it is when its own content scrolls', async () => {
    const { popup, list } = await openPopup();
    popup.element.dispatchEvent(new Event('scroll'));
    list.dispatchEvent(new Event('scroll'));
    await frame();
    expect(placeBeside).not.toHaveBeenCalled();
    popup.close();
  });

  it('opens at a point of its anchor and keeps the point there', async () => {
    const { popup } = await openPopup();
    const anchor = new Component<HTMLDivElement>('div');
    anchor.build();
    document.body.append(anchor.element);
    anchor.element.getBoundingClientRect = () => new DOMRect(100, 50, 300, 30);
    popup.open(anchor, { at: { x: 340, y: 60 } });
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toEqual({ x: 240, y: 10 });
    popup.place();
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toEqual({ x: 240, y: 10 });
    // Opened beside the anchor again, it forgets the point.
    popup.open(anchor);
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toBe(null);
    popup.close();
  });

  it('follows its anchor when the page scrolls', async () => {
    const { popup } = await openPopup();
    document.dispatchEvent(new Event('scroll'));
    await frame();
    expect(placeBeside).toHaveBeenCalled();
    popup.close();
  });

  it('is placed again once what was written into it just before it opened is drawn', async () => {
    const anchor = new Component<HTMLButtonElement>('button');
    anchor.build();
    document.body.append(anchor.element);
    const popup = new Popup();
    popup.build();
    document.body.append(popup.element);
    popup.open(anchor);
    expect(placeBeside).toHaveBeenCalledTimes(1);
    // The reactive updates of this moment flush on a microtask: placed again after them.
    await Promise.resolve();
    expect(placeBeside).toHaveBeenCalledTimes(2);
    popup.close();
  });

  it('is placed again when its content comes in after it opened, and not while it is closed', async () => {
    const resize = sizeObserver();
    const anchor = new Component<HTMLButtonElement>('button');
    const popup = new Popup();
    const host = mountHost(anchor, popup);
    await settled();
    popup.open(anchor);
    await settled();
    resize(popup.element, 200, 10);
    await settled();
    await frame();
    vi.mocked(placeBeside).mockClear();
    // Its options are drawn a moment after it opened: it is taller now.
    resize(popup.element, 200, 330);
    await settled();
    await frame();
    expect(placeBeside).toHaveBeenCalledTimes(1);
    popup.close();
    vi.mocked(placeBeside).mockClear();
    resize(popup.element, 200, 40);
    await settled();
    await frame();
    expect(placeBeside).not.toHaveBeenCalled();
    await host.dispose();
  });
});
