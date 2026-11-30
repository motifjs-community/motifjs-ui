import { Component, reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, tick } from '../../tests/helpers';
import { FormLayout } from '../components/formlayout/FormLayout';
import { Button } from '../components/button/Button';
import { DockPanel } from '../components/layout/DockPanel';
import { Grid } from '../components/layout/Grid';
import { Panel } from '../components/layout/Panel';
import { SplitContainer } from '../components/layout/SplitContainer';
import { Stack } from '../components/layout/Stack';
import { whenMeasured } from './measure';
import { breakpointOf, isPerBreakpoint, valueAt } from './responsive';

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  delete (window as { ResizeObserver?: unknown }).ResizeObserver;
});

async function settle() {
  for (let i = 0; i < 6; i++) await tick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await tick();
}

/** The size observers made in this file: the measuring layer keeps the one it made for the window from test to test. */
const watches: { report: ResizeObserverCallback; targets: Set<Element> }[] = [];

/** jsdom has no size observer: the test gives the window one, and `resize` tells it a new width. */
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
  return (el: Element, width: number) => {
    const size = [{ inlineSize: width, blockSize: 100 }];
    const entry = { target: el, borderBoxSize: size, contentBoxSize: size, contentRect: new DOMRect(0, 0, width, 100) } as unknown as ResizeObserverEntry;
    for (const watch of watches) if (watch.targets.has(el)) watch.report([entry], watch as unknown as ResizeObserver);
  };
}

/** Places `component` in a page, in a room `width` pixels wide: its first measure reads that width. Returns the room. */
async function placed(component: ComponentBase, width: number): Promise<HTMLElement> {
  const host = mountHost(component);
  hosts.push(host);
  Object.defineProperty(host.element, 'clientWidth', { configurable: true, get: () => width });
  await settle();
  await whenMeasured(component);
  // The room's size watch starts in that round: its observer is told of the room from the next one.
  await settle();
  await whenMeasured(component);
  return host.element;
}

const style = (component: ComponentBase) => (component.element as HTMLElement).style;

describe('values per breakpoint', () => {
  it('tells values per breakpoint from plain values: a plain object whose keys are all breakpoints, reactive ones too', () => {
    expect(isPerBreakpoint({ xs: 1, md: 2 })).toBe(true);
    expect(isPerBreakpoint(reactive({ sm: 'a' }))).toBe(true);
    expect(isPerBreakpoint({})).toBe(false);
    expect(isPerBreakpoint({ xs: 1, wide: 2 } as object)).toBe(false);
    expect(isPerBreakpoint([1, 2])).toBe(false);
    expect(isPerBreakpoint('1fr 2fr')).toBe(false);
    expect(isPerBreakpoint(new Date())).toBe(false);
  });

  it('holds a value from its breakpoint up to the next one given, and none below the narrowest one given', () => {
    const value = { sm: 1, lg: 3 };
    expect(valueAt(value, 'xs')).toBeUndefined();
    expect(valueAt(value, 'sm')).toBe(1);
    expect(valueAt(value, 'md')).toBe(1);
    expect(valueAt(value, 'lg')).toBe(3);
    expect(valueAt(value, 'xl')).toBe(3);
    expect(valueAt(7, 'md')).toBe(7);
  });

  it("finds a width's breakpoint on the design system's scale, or on one given", () => {
    expect([0, 559, 560, 767, 768, 1023, 1024, 1439, 1440, 3000].map((w) => breakpointOf(w))).toEqual(['xs', 'xs', 'sm', 'sm', 'md', 'md', 'lg', 'lg', 'xl', 'xl']);
    expect(breakpointOf(900, [400, 600, 1000, 1200])).toBe('md');
  });
});

describe('layout containers per breakpoint', () => {
  it("lays a grid out by the room it is in: its tracks, its gap and its children's cells, again when the room changes", async () => {
    const resize = sizeObserver();
    const wide = new Button({ text: 'Wide', columnSpan: { xs: 1, md: 2 } });
    const grid = new Grid({ columns: { xs: 1, md: 2, xl: '200 1fr 1fr' }, gap: { xs: 'xs', lg: 'xl' } });
    grid.controls.add(wide);
    const room = await placed(grid, 900);
    expect(grid.breakpoint).toBe('md');
    expect(style(grid).gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
    expect(style(grid).getPropertyValue('--_gap')).toBe('var(--mx-layout-space-xs)');
    expect(style(wide).gridColumnEnd).toBe('span 2');
    resize(room, 400);
    await settle();
    await whenMeasured(grid);
    expect(grid.breakpoint).toBe('xs');
    expect(style(grid).gridTemplateColumns).toBe('repeat(1, minmax(0, 1fr))');
    expect(style(wide).gridColumnEnd).toBe('');
    resize(room, 1500);
    await settle();
    await whenMeasured(grid);
    expect(style(grid).gridTemplateColumns).toBe('200px 1fr 1fr');
    expect(style(grid).getPropertyValue('--_gap')).toBe('var(--mx-layout-space-xl)');
  });

  it('turns a stack and grows a child by its room; plain values stay as they are', async () => {
    const box = new Button({ text: 'Search', grow: { xs: false, md: true } });
    const stack = new Stack({ orientation: { xs: 'vertical', md: 'horizontal' }, wrap: { xs: true, lg: false }, gap: 'sm' });
    stack.controls.add(box);
    await placed(stack, 800);
    expect(stack.element.dataset.orientation).toBe('horizontal');
    expect(stack.element.hasAttribute('data-wrap')).toBe(true);
    expect(style(box).flexGrow).toBe('1');
    expect(style(stack).getPropertyValue('--_gap')).toBe('var(--mx-layout-space-sm)');
    const narrow = new Stack({ orientation: { xs: 'vertical', md: 'horizontal' } });
    await placed(narrow, 500);
    expect(narrow.element.dataset.orientation).toBe('vertical');
  });

  it("docks a child by the panel's room", async () => {
    const side = new Panel({ text: 'Side', dock: { xs: 'top', md: 'start' } });
    const shell = new DockPanel({});
    shell.controls.add(side);
    await placed(shell, 1000);
    expect(shell.dockOf(side)).toBe('start');
    expect(side.element.dataset.mxDock).toBe('start');
  });

  it('turns a split and gives its panes their minimum sizes by its room', async () => {
    const props = () => ({ orientation: { xs: 'vertical', md: 'horizontal' }, position: 200, firstMinSize: { xs: 80, md: 320 }, secondMinSize: { md: 360 } }) as const;
    const wide = new SplitContainer(props());
    await placed(wide, 1000);
    expect(wide.element.dataset.orientation).toBe('horizontal');
    expect(wide.element.style.gridTemplateColumns).toContain('clamp(min(320px, calc((100% - var(--_layout-splitter-size)) * 0.4706)), 200px');
    expect(wide.firstMinSize).toEqual({ xs: 80, md: 320 });
    // Below the narrowest breakpoint given, the default: no minimum for the second pane.
    const narrow = new SplitContainer(props());
    await placed(narrow, 400);
    expect(narrow.element.dataset.orientation).toBe('vertical');
    expect(narrow.element.style.gridTemplateRows).toBe(
      'clamp(80px, 200px, calc(100% - 0px - var(--_layout-splitter-size))) var(--_layout-splitter-size) minmax(0, 1fr)',
    );
  });

  it("gives a form its columns, its items' spans and its labels by its room", async () => {
    const resize = sizeObserver();
    const data = reactive({ name: '', city: '', note: '' });
    const form = new FormLayout({
      data,
      columns: { xs: 1, md: 2 },
      labelMode: { xs: 'top', md: 'side' },
      items: [{ field: 'name' }, { field: 'city' }, { field: 'note', colSpan: { xs: 1, md: 'all' } }],
    });
    const room = await placed(form, 900);
    const grid = form.element.querySelector<HTMLElement>('.mx-form-layout__grid')!;
    const cells = Array.from(grid.children) as HTMLElement[];
    expect(form.element.style.getPropertyValue('--_form-columns')).toBe('2');
    expect(cells[2].dataset.span).toBe('all');
    expect(grid.querySelector('.mx-field')!.getAttribute('data-label-mode')).toBe('side');
    resize(room, 500);
    await settle();
    await whenMeasured(form);
    await settle();
    expect(form.element.style.getPropertyValue('--_form-columns')).toBe('1');
    expect(cells[2].hasAttribute('data-span')).toBe(false);
    expect(grid.querySelector('.mx-field')!.getAttribute('data-label-mode')).toBe('top');
  });
});
