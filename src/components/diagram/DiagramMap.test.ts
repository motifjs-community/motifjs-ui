import type { ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import { enStrings } from '../../core/ui-locale';
import { Diagram } from './Diagram';
import { DiagramMap } from './DiagramMap';
import type { DiagramNode } from './diagram-node';

const hosts: ComponentBase[] = [];
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function define(el: Element, width: number, height: number) {
  Object.defineProperty(el, 'offsetWidth', { value: width, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { value: height, configurable: true });
  el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height, x: 0, y: 0, toJSON: () => ({}) });
}

/** A diagram of 800 by 400 with nodes of 100 by 40, and a map of 200 by 100 that shows it. */
async function make(nodes: DiagramNode[]) {
  const diagram = new Diagram({ nodes });
  const map = new DiagramMap({ diagram });
  hosts.push(mountHost(diagram), mountHost(map));
  define(diagram.element, 800, 400);
  for (const el of diagram.element.querySelectorAll('.mx-diagram__node')) define(el, 100, 40);
  define(map.element, 200, 100);
  define(map.surface.element, 200, 100);
  await tick();
  measureNow(diagram);
  measureNow(map);
  return { diagram, map };
}

/** The boxes of the nodes the map draws: the groups, the other nodes and the selected ones, each a path. */
const boxesOf = (map: DiagramMap) => {
  const d = (selector: string) => map.element.querySelector(`.mx-diagram-map__node${selector}`)?.getAttribute('d') ?? '';
  return { groups: d('[data-group]'), nodes: d(':not([data-group]):not([data-selected])'), selected: d('[data-selected]') };
};
const at = (el: Element, name: string) => Number(el.getAttribute(name));

function pointer(target: EventTarget, type: string, x: number, y: number) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
  target.dispatchEvent(event);
}

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
});

describe('DiagramMap', () => {
  it('draws a box for each node on the surface, the groups under the others, the selected over them', async () => {
    const { diagram, map } = await make([
      { id: 'n', x: 20, y: 20, parent: 'g' },
      { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group' },
      { id: 'm', x: 500, y: 300 },
    ]);
    expect(boxesOf(map)).toEqual({ groups: 'M0 0h300v200h-300Z', nodes: 'M500 300h100v40h-100ZM20 20h100v40h-100Z', selected: '' });
    diagram.select({ nodes: ['m'] });
    expect(boxesOf(map)).toEqual({ groups: 'M0 0h300v200h-300Z', nodes: 'M20 20h100v40h-100Z', selected: 'M500 300h100v40h-100Z' });
  });

  it('follows the nodes as they move, come and go', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 300, y: 0 }];
    const { diagram, map } = await make(nodes);
    diagram.layout({ type: 'grid', columns: 1 });
    measureNow(diagram);
    expect(boxesOf(map).nodes).toBe('M0 0h100v40h-100ZM0 80h100v40h-100Z');
    nodes.splice(1, 1);
    diagram.refresh();
    measureNow(diagram);
    expect(boxesOf(map).nodes).toBe('M0 0h100v40h-100Z');
  });

  it('shows the nodes and the view with room around them, as wide for its height as the map, the view outlined', async () => {
    const { diagram, map } = await make([{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 1000, y: 460 }]);
    expect(diagram.visibleArea).toEqual({ x: 0, y: 0, width: 800, height: 400 });
    const [x, y, width, height] = map.surface.element.getAttribute('viewBox')!.split(' ').map(Number);
    // Nodes and view reach 0..1100 by 0..500, 55 of room round them: 1210 by 610, then widened to twice its height.
    expect(width / height).toBeCloseTo(2, 5);
    expect(height).toBeCloseTo(610, 5);
    expect(x).toBeCloseTo(-60, 5);
    expect(y).toBeCloseTo(-55, 5);
    const frame = map.element.querySelector('.mx-diagram-map__view')!;
    expect([at(frame, 'x'), at(frame, 'y'), at(frame, 'width'), at(frame, 'height')]).toEqual([0, 0, 800, 400]);
    diagram.setViewport({ x: -100, y: 0, zoom: 1 });
    expect(at(frame, 'x')).toBe(100);
  });

  it('takes the view to the point clicked, and moves it with a drag', async () => {
    const { diagram, map } = await make([{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 1000, y: 460 }]);
    const [x0, y0, w] = map.surface.element.getAttribute('viewBox')!.split(' ').map(Number);
    const scale = 200 / w;
    // A click on the point 900, 250 of the diagram brings it to the middle of the view.
    const client = { x: (900 - x0) * scale, y: (250 - y0) * scale };
    pointer(map.element, 'pointerdown', client.x, client.y);
    pointer(window, 'pointerup', client.x, client.y);
    expect(diagram.viewport.x).toBeCloseTo(400 - 900, 5);
    expect(diagram.viewport.y).toBeCloseTo(200 - 250, 5);
    // A drag of the view moves it with the pointer, from where it was taken; the map holds still meanwhile.
    const before = diagram.viewport;
    const box = map.surface.element.getAttribute('viewBox')!;
    const [x1, y1, w1] = box.split(' ').map(Number);
    const k = 200 / w1;
    const start = { x: (950 - x1) * k, y: (300 - y1) * k };
    pointer(map.element, 'pointerdown', start.x, start.y);
    pointer(window, 'pointermove', start.x - 50 * k, start.y);
    expect(map.surface.element.getAttribute('viewBox')).toBe(box);
    pointer(window, 'pointerup', start.x - 50 * k, start.y);
    expect(diagram.viewport.x).toBeCloseTo(before.x + 50, 5);
    expect(diagram.viewport.y).toBeCloseTo(before.y, 5);
  });

  it('pans with the arrows and zooms with plus and minus', async () => {
    const { diagram, map } = await make([{ id: 'a', x: 0, y: 0 }]);
    const key = (name: string, more: KeyboardEventInit = {}) => map.element.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
    key('ArrowRight');
    expect(diagram.viewport).toEqual({ x: -40, y: 0, zoom: 1 });
    key('ArrowUp', { shiftKey: true });
    expect(diagram.viewport).toEqual({ x: -40, y: 160, zoom: 1 });
    key('+');
    expect(diagram.viewport.zoom).toBeCloseTo(1.2, 5);
  });

  it('stands in a corner of a diagram given miniMap, where and as large as its options say, and goes with false', async () => {
    const diagram = new Diagram({ nodes: [{ id: 'a', x: 0, y: 0 }], miniMap: true });
    hosts.push(mountHost(diagram));
    const own = () => diagram.element.querySelector<HTMLElement>(':scope > .mx-diagram-map');
    expect(own()!.dataset.position).toBe('bottom-end');
    expect(own()!.getAttribute('aria-label')).toBe(enStrings.diagramMapName);
    const first = own();
    diagram.miniMap = { position: 'top-start', width: 240, height: 160, label: 'Overview' };
    expect(own()).toBe(first);
    expect(own()!.dataset.position).toBe('top-start');
    expect(own()!.style.inlineSize).toBe('240px');
    expect(own()!.style.blockSize).toBe('160px');
    expect(own()!.getAttribute('aria-label')).toBe('Overview');
    diagram.miniMap = { visible: false };
    expect(own()).toBeNull();
    diagram.miniMap = false;
    expect(own()).toBeNull();
  });

  it('keeps the keys and the clicks of a diagram’s own map from the diagram', async () => {
    const diagram = new Diagram({ nodes: [{ id: 'a', x: 0, y: 0 }], miniMap: true });
    hosts.push(mountHost(diagram));
    const own = diagram.element.querySelector<HTMLElement>('.mx-diagram-map')!;
    diagram.select({ nodes: ['a'] });
    own.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    // Panned once, by the map: the diagram's own arrow would go on from the selected node or pan again.
    expect(diagram.viewport).toEqual({ x: -40, y: 0, zoom: 1 });
    own.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a']);
  });

  it('is a focusable group named in the language of the kit, or by its label, and lets go of a diagram taken away', async () => {
    const { diagram, map } = await make([{ id: 'a', x: 0, y: 0 }]);
    expect(map.element.getAttribute('tabindex')).toBe('0');
    expect(map.element.getAttribute('aria-label')).toBe(enStrings.diagramMapName);
    expect(map.element.getAttribute('aria-roledescription')).toBe(enStrings.diagramMapRole);
    map.label = 'Overview';
    expect(map.element.getAttribute('aria-label')).toBe('Overview');
    map.diagram = null;
    expect(boxesOf(map)).toEqual({ groups: '', nodes: '', selected: '' });
    diagram.select({ nodes: ['a'] });
    expect(boxesOf(map).selected).toBe('');
  });
});
