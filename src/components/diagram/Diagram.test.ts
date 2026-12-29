import { errorHandler, reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { commands } from '../../core/command-registry';
import { part } from '../../core/draw-parts';
import { measureNow } from '../../core/measure';
import { enStrings } from '../../core/ui-locale';
import { Button } from '../button/Button';
import { Diagram } from './Diagram';
import type { DiagramClassNode } from './diagram-class-node';
import type { DiagramConnectingEventArgs } from './diagram-connecting-event-args';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeContext } from './diagram-node-context';
import type { DiagramPastingEventArgs } from './diagram-pasting-event-args';
import type { DiagramProps } from './diagram-props';
import type { DiagramTableNode } from './diagram-table-node';

const hosts: ComponentBase[] = [];
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function make(props: DiagramProps = {}): Diagram {
  const diagram = new Diagram(props);
  hosts.push(mountHost(diagram));
  return diagram;
}

/** jsdom lays out nothing: the surface and its nodes are given sizes, which the window's next run reads. */
function sized(diagram: Diagram, width = 800, height = 400, node = { width: 100, height: 40 }) {
  define(diagram.element, width, height);
  for (const el of nodesOf(diagram)) define(el, node.width, node.height);
}

function define(el: Element, width: number, height: number) {
  Object.defineProperty(el, 'offsetWidth', { value: width, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { value: height, configurable: true });
  el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height, x: 0, y: 0, toJSON: () => ({}) });
}

async function settle(diagram: Diagram) {
  await settled();
  measureNow(diagram);
}

const nodesOf = (diagram: Diagram) => [...diagram.element.querySelectorAll<HTMLElement>('.mx-diagram__node')];
const key = (diagram: Diagram, name: string, more: KeyboardEventInit = {}) =>
  diagram.element.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));

function pointer(target: Element, type: string, x: number, y: number, button = 0) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button });
  Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
  target.dispatchEvent(event);
}

function drag(target: Element, from: { x: number; y: number }, to: { x: number; y: number }, button = 0) {
  pointer(target, 'pointerdown', from.x, from.y, button);
  pointer(target, 'pointermove', to.x, to.y, button);
  pointer(target, 'pointerup', to.x, to.y, button);
}

const TWO: DiagramNode[] = [
  { id: 'a', x: 0, y: 0, text: 'A' },
  { id: 'b', x: 400, y: 200, text: 'B' },
];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  vi.restoreAllMocks();
});

describe('Diagram, nodes', () => {
  it('draws each node at its place, later ones over earlier ones', () => {
    const diagram = make({ nodes: [{ id: 'a', x: 10, y: 20, text: 'A' }, { id: 'b', x: 200, y: 0, width: 150, text: 'B' }] });
    const [a, b] = nodesOf(diagram);
    expect(a.dataset.id).toBe('a');
    expect(a.style.transform).toBe('translate(10px, 20px)');
    expect(a.textContent).toBe('A');
    expect(b.style.width).toBe('150px');
    expect(b.style.height).toBe('');
  });

  it('matches nodes given again by id: a node that stays keeps its element, a new one comes, a gone one goes', () => {
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }, { id: 'c', x: 0, y: 0 }] });
    const [a, b, c] = nodesOf(diagram);
    diagram.nodes = [{ id: 'c', x: 5, y: 6 }, { id: 'a', x: 0, y: 0 }, { id: 'd', x: 0, y: 0, text: 'D' }];
    const after = nodesOf(diagram);
    expect(after.slice(0, 2)).toEqual([c, a]);
    expect(after[2].textContent).toBe('D');
    expect(c.style.transform).toBe('translate(5px, 6px)');
    expect(b.isConnected).toBe(false);
  });

  it('leaves out a node without an id of its own, and says so', () => {
    const told = vi.spyOn(errorHandler, 'reportSuppressed').mockImplementation(() => {});
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'a', x: 1, y: 1 }] });
    expect(nodesOf(diagram)).toHaveLength(1);
    expect(told).toHaveBeenCalledTimes(1);
  });

  it('reads changes made in place on refresh() and on reState()', () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, text: 'A' }];
    const diagram = make({ nodes });
    nodes[0].x = 50;
    nodes.push({ id: 'b', x: 0, y: 100, text: 'B' });
    diagram.refresh();
    expect(nodesOf(diagram)).toHaveLength(2);
    expect(nodesOf(diagram)[0].style.transform).toBe('translate(50px, 0px)');
    nodes[1].text = 'Changed';
    diagram.reState();
    expect(nodesOf(diagram)[1].textContent).toBe('Changed');
  });

  it('gives a node’s place and size, as given and then as laid out', async () => {
    const diagram = make({ nodes: [{ id: 'a', x: 10, y: 20, width: 80 }] });
    expect(diagram.nodeRect('a')).toEqual({ x: 10, y: 20, width: 80, height: 0 });
    expect(diagram.nodeRect('missing')).toBeNull();
    sized(diagram, 800, 400, { width: 80, height: 30 });
    await settle(diagram);
    expect(diagram.nodeRect('a')).toEqual({ x: 10, y: 20, width: 80, height: 30 });
  });
});

describe('Diagram, view', () => {
  it('moves the view a viewport says, held to the zoom limits, and tells each move', async () => {
    const changed = vi.fn();
    const diagram = make({ maxZoom: 2, onViewportChanged: changed });
    diagram.viewport = { x: 30, y: -10, zoom: 5 };
    expect(diagram.viewport).toEqual({ x: 30, y: -10, zoom: 2 });
    await settle(diagram);
    expect(diagram.viewLayer.element.style.transform).toBe('translate(30px, -10px) scale(2)');
    expect(changed).toHaveBeenCalledWith({ viewport: { x: 30, y: -10, zoom: 2 }, previous: { x: 0, y: 0, zoom: 1 }, byUser: false });
  });

  it('pans with the arrow keys and zooms around the middle with plus and minus, as the user', async () => {
    const changed = vi.fn();
    const diagram = make({ onViewportChanged: changed });
    sized(diagram);
    await settle(diagram);
    key(diagram, 'ArrowRight');
    expect(diagram.viewport).toEqual({ x: -40, y: 0, zoom: 1 });
    key(diagram, 'ArrowDown', { shiftKey: true });
    expect(diagram.viewport).toEqual({ x: -40, y: -160, zoom: 1 });
    key(diagram, '+');
    expect(diagram.viewport.zoom).toBeCloseTo(1.2);
    expect(diagram.viewport.x).toBeCloseTo(400 - 440 * 1.2);
    expect(diagram.viewport.y).toBeCloseTo(200 - 360 * 1.2);
    expect(changed.mock.calls.at(-1)?.[0].byUser).toBe(true);
    key(diagram, '-');
    expect(diagram.viewport.zoom).toBeCloseTo(1);
  });

  it('takes no keys and no touch when it may neither pan nor zoom', () => {
    const diagram = make({ pannable: false, zoomable: false });
    key(diagram, 'ArrowRight');
    key(diagram, '+');
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(diagram.element.hasAttribute('data-fixed')).toBe(true);
  });

  it('pans with a drag of the surface, not from a node; the middle button and Space pan from a node too', () => {
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0, text: 'A' }] });
    drag(diagram.element, { x: 100, y: 100 }, { x: 130, y: 90 });
    expect(diagram.viewport).toEqual({ x: 30, y: -10, zoom: 1 });
    const node = nodesOf(diagram)[0];
    drag(node, { x: 0, y: 0 }, { x: 50, y: 50 });
    expect(diagram.viewport).toEqual({ x: 30, y: -10, zoom: 1 });
    drag(node, { x: 0, y: 0 }, { x: 10, y: 0 }, 1);
    expect(diagram.viewport).toEqual({ x: 40, y: -10, zoom: 1 });
    key(diagram, ' ');
    expect(diagram.element.hasAttribute('data-space')).toBe(true);
    drag(node, { x: 0, y: 0 }, { x: 0, y: 10 });
    expect(diagram.viewport).toEqual({ x: 40, y: 0, zoom: 1 });
    diagram.element.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    expect(diagram.element.hasAttribute('data-space')).toBe(false);
  });

  it('keeps a press that does not move a click', async () => {
    // The click a pan of the test before swallows is let go a turn later.
    await tick();
    const diagram = make();
    const clicked = vi.fn();
    diagram.element.addEventListener('click', clicked);
    pointer(diagram.element, 'pointerdown', 10, 10);
    pointer(diagram.element, 'pointermove', 11, 11);
    pointer(diagram.element, 'pointerup', 11, 11);
    diagram.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it('pans with the wheel and zooms around the pointer with Ctrl and the wheel', async () => {
    const diagram = make();
    sized(diagram);
    await settle(diagram);
    diagram.element.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }));
    measureNow(diagram);
    expect(diagram.viewport).toEqual({ x: 0, y: -100, zoom: 1 });
    diagram.element.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, clientX: 200, clientY: 100, bubbles: true, cancelable: true }));
    measureNow(diagram);
    const zoom = Math.exp(0.2);
    expect(diagram.viewport.zoom).toBeCloseTo(zoom);
    expect(diagram.viewport.x).toBeCloseTo(200 - 200 * zoom);
    expect(diagram.viewport.y).toBeCloseTo(100 - 200 * zoom);
  });

  it('holds the view over the bounds, and centers an area smaller than the view', async () => {
    const diagram = make({ bounds: { x: 0, y: 0, width: 1000, height: 300 } });
    sized(diagram);
    await settle(diagram);
    diagram.setViewport({ x: 100, y: 0, zoom: 1 });
    expect(diagram.viewport).toEqual({ x: 0, y: 50, zoom: 1 });
    diagram.setViewport({ x: -500, y: 0, zoom: 1 });
    expect(diagram.viewport).toEqual({ x: -200, y: 50, zoom: 1 });
  });

  it('fits the nodes into view once they are laid out, not past actual size by default', async () => {
    const diagram = make({ autoFit: true, nodes: TWO });
    sized(diagram);
    await settle(diagram);
    expect(diagram.viewport).toEqual({ x: 150, y: 80, zoom: 1 });
  });

  it('fits nodes far apart by zooming out, and fits the nodes asked for', async () => {
    const diagram = make({ nodes: [...TWO, { id: 'far', x: 2000, y: 0 }] });
    diagram.fit();
    sized(diagram);
    await settle(diagram);
    const zoom = 736 / 2100;
    expect(diagram.viewport.zoom).toBeCloseTo(zoom);
    expect(diagram.viewport.x).toBeCloseTo(32);
    expect(diagram.viewport.y).toBeCloseTo((400 - 240 * zoom) / 2);
    diagram.fit({ nodes: ['b'], maxZoom: 2, padding: 0 });
    expect(diagram.viewport).toEqual({ x: 400 - 450 * 2, y: 200 - 220 * 2, zoom: 2 });
  });

  it('brings a node or a point to the middle, at the zoom asked', async () => {
    const diagram = make({ nodes: TWO });
    sized(diagram);
    await settle(diagram);
    diagram.centerOn('b', { zoom: 2 });
    expect(diagram.viewport).toEqual({ x: 400 - 450 * 2, y: 200 - 220 * 2, zoom: 2 });
    diagram.centerOn({ x: 0, y: 0 });
    expect(diagram.viewport).toEqual({ x: 400, y: 200, zoom: 2 });
  });

  it('jumps at once where it cannot measure, even when asked to glide', () => {
    const diagram = make();
    diagram.zoomIn({ animate: true });
    expect(diagram.viewport.zoom).toBeCloseTo(1.2);
    diagram.zoomTo(0.5);
    expect(diagram.viewport.zoom).toBe(0.5);
  });

  it('turns points of the page into points of the diagram and back', async () => {
    const diagram = make();
    sized(diagram);
    await settle(diagram);
    diagram.setViewport({ x: 100, y: 50, zoom: 2 });
    expect(diagram.toDiagram({ x: 300, y: 250 })).toEqual({ x: 100, y: 100 });
    expect(diagram.toClient({ x: 100, y: 100 })).toEqual({ x: 300, y: 250 });
  });
});

const lineOf = (diagram: Diagram, id: string) => diagram.element.querySelector(`.mx-diagram__edge[data-id="${id}"] .mx-diagram__edge-line`)?.getAttribute('d') ?? null;
const marksOf = (diagram: Diagram, id: string) => [...diagram.element.querySelectorAll(`.mx-diagram__edge[data-id="${id}"] .mx-diagram__edge-marker`)].map((m) => m.getAttribute('data-shape'));
const portOf = (diagram: Diagram, node: string, port: string) => diagram.element.querySelector(`.mx-diagram__node[data-id="${node}"] .mx-diagram__port[data-port="${port}"]`)!;

/** Three nodes of 100 by 40 laid out side by side: `a` at the left, `b` lower right, `c` below `a`. */
async function laidOut(props: DiagramProps = {}) {
  const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }, { id: 'c', x: 0, y: 300 }], ...props });
  sized(diagram);
  await settle(diagram);
  return diagram;
}

describe('Diagram, connections', () => {
  it('draws a line between the sides that face each other, an arrow at the target', async () => {
    const diagram = await laidOut({ edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight' }] });
    // From the middle of a's right side to the middle of b's left side, taken back by the arrow (10 × 0.8).
    const d = lineOf(diagram, 'ab')!;
    expect(d.startsWith('M100 20L')).toBe(true);
    expect(marksOf(diagram, 'ab')).toEqual([null, 'arrow']);
  });

  it('draws each shape: straight, curve, step, rounded step, and a line of the app’s own', async () => {
    const diagram = await laidOut({
      edges: [
        { id: 's', source: 'a', target: 'b', path: 'straight' },
        { id: 'c', source: 'a', target: 'b', path: 'curve', sourcePort: 'bottom' },
        { id: 'st', source: 'a', target: 'b', path: 'step', sourcePort: 'top' },
        { id: 'r', source: 'c', target: 'b', path: 'rounded-step' },
        { id: 'own', source: 'c', target: 'a', path: (ends) => ({ d: `M${ends.source.x} ${ends.source.y}Z`, label: ends.source }) },
      ],
    });
    expect(lineOf(diagram, 's')).toMatch(/^M[\d.]+ [\d.]+L[\d.]+ [\d.]+$/);
    expect(lineOf(diagram, 'c')).toContain('C');
    expect(lineOf(diagram, 'st')).not.toMatch(/[CQ]/);
    expect(lineOf(diagram, 'r')).toContain('Q');
    // c leaves by its output that faces a best, its right side: an input never starts a line.
    expect(lineOf(diagram, 'own')).toBe('M100 320Z');
  });

  it('puts the ends on the ports named, and draws the marks and the label asked for', async () => {
    const diagram = await laidOut({
      edges: [{ id: 'ac', source: 'a', sourcePort: 'left', target: 'c', targetPort: 'left', sourceMarker: 'circle', targetMarker: 'arrow-open', label: 'Next', path: 'straight' }],
    });
    expect(lineOf(diagram, 'ac')!.startsWith('M0 30L0 ')).toBe(true);
    expect(marksOf(diagram, 'ac')).toEqual(['circle', 'arrow-open']);
    expect(diagram.labelLayer.element.textContent).toBe('Next');
  });

  it('draws a node’s lines again when it moves, and hides the line of a node that is gone', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }];
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight', targetMarker: 'none' }] });
    sized(diagram);
    await settle(diagram);
    expect(lineOf(diagram, 'ab')).toBe('M100 20L400 20');
    nodes[1].y = 100;
    diagram.refresh();
    measureNow(diagram);
    expect(lineOf(diagram, 'ab')).toBe('M100 20L400 120');
    diagram.nodes = [nodes[0]];
    measureNow(diagram);
    expect(diagram.element.querySelector('.mx-diagram__edge[data-id="ab"]')).toBeNull();
  });

  it('connects from code under the rules, adds the edge to the array it was given, and tells', async () => {
    const edges: DiagramEdge[] = [];
    const connecting = vi.fn((e: DiagramConnectingEventArgs) => (e.edge.label = 'New'));
    const connected = vi.fn();
    const diagram = await laidOut({ edges, onConnecting: connecting, onConnected: connected });
    const edge = diagram.connect({ source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' });
    expect(edge).toMatchObject({ source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left', label: 'New' });
    expect(edges).toEqual([edge]);
    expect(connected).toHaveBeenCalledWith({ edge, byUser: false });
    // The same ends twice, and a port to itself.
    expect(diagram.connect({ source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' })).toBeNull();
    expect(diagram.connect({ source: 'a', sourcePort: 'top', target: 'a', targetPort: 'top' })).toBeNull();
    measureNow(diagram);
    expect(diagram.element.querySelectorAll('.mx-diagram__edge')).toHaveLength(1);
  });

  it('refuses what a port’s direction, type and limit refuse, and what canConnect refuses', async () => {
    const ports = (type: string) => [
      { id: 'out', side: 'right' as const, direction: 'source' as const, type },
      { id: 'in', side: 'left' as const, direction: 'target' as const, type, maxConnections: 1 },
    ];
    const diagram = make({
      nodes: [{ id: 'a', x: 0, y: 0, ports: ports('data') }, { id: 'b', x: 400, y: 0, ports: ports('data') }, { id: 'e', x: 0, y: 200, ports: ports('event') }, { id: 'c', x: 0, y: 400, ports: ports('data') }],
      canConnect: (c) => c.target !== 'e',
    });
    expect(diagram.connect({ source: 'b', sourcePort: 'in', target: 'a', targetPort: 'out' })).toBeNull();
    expect(diagram.connect({ source: 'e', sourcePort: 'out', target: 'b', targetPort: 'in' })).toBeNull();
    expect(diagram.connect({ source: 'a', sourcePort: 'out', target: 'e', targetPort: 'in' })).toBeNull();
    expect(diagram.connect({ source: 'a', sourcePort: 'out', target: 'b', targetPort: 'in' })).not.toBeNull();
    expect(diagram.connect({ source: 'c', sourcePort: 'out', target: 'b', targetPort: 'in' })).toBeNull();
    expect(diagram.connect({ source: 'a', sourcePort: 'missing', target: 'b', targetPort: 'in' })).toBeNull();
  });

  it('cancels a connection onConnecting refuses', async () => {
    const edges: DiagramEdge[] = [];
    const diagram = await laidOut({ edges, onConnecting: (e) => (e.cancel = true) });
    expect(diagram.connect({ source: 'a', target: 'b' })).toBeNull();
    expect(edges).toHaveLength(0);
  });

  it('draws a connection with a drag from a port to another, marking the port it would take', async () => {
    const edges: DiagramEdge[] = [];
    const connected = vi.fn();
    const diagram = await laidOut({ edges, onConnected: connected });
    pointer(portOf(diagram, 'a', 'right'), 'pointerdown', 100, 20);
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
    pointer(diagram.element, 'pointermove', 300, 210);
    pointer(diagram.element, 'pointermove', 398, 219);
    expect(diagram.element.hasAttribute('data-connecting')).toBe(true);
    expect(portOf(diagram, 'b', 'left').hasAttribute('data-target')).toBe(true);
    pointer(diagram.element, 'pointerup', 398, 219);
    expect(edges).toEqual([{ id: 'edge-1', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' }]);
    expect(connected.mock.calls[0][0].byUser).toBe(true);
    expect(portOf(diagram, 'b', 'left').hasAttribute('data-target')).toBe(false);
    expect(diagram.element.hasAttribute('data-connecting')).toBe(false);
  });

  it('snaps to the nearest port of the node it is dropped on, and draws nothing on Escape or over nothing', async () => {
    const edges: DiagramEdge[] = [];
    const diagram = await laidOut({ edges });
    pointer(portOf(diagram, 'a', 'bottom'), 'pointerdown', 50, 40);
    pointer(diagram.element, 'pointermove', 250, 150);
    pointer(diagram.element, 'pointerup', 250, 150);
    expect(edges).toHaveLength(0);
    pointer(portOf(diagram, 'a', 'bottom'), 'pointerdown', 50, 40);
    pointer(diagram.element, 'pointermove', 50, 305);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    pointer(diagram.element, 'pointerup', 50, 305);
    expect(edges).toHaveLength(0);
    pointer(portOf(diagram, 'a', 'bottom'), 'pointerdown', 50, 40);
    pointer(diagram.element, 'pointermove', 50, 305);
    pointer(diagram.element, 'pointerup', 50, 305);
    expect(edges).toEqual([expect.objectContaining({ source: 'a', sourcePort: 'bottom', target: 'c', targetPort: 'top' })]);
  });

  it('moves an end of a line dragged to another node, writing the edge, and tells', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' };
    const reconnected = vi.fn();
    const diagram = await laidOut({ edges: [edge], onReconnected: reconnected });
    const hit = diagram.element.querySelector('.mx-diagram__edge-hit')!;
    pointer(hit, 'pointerdown', 398, 220);
    pointer(diagram.element, 'pointermove', 300, 300);
    pointer(diagram.element, 'pointermove', 52, 302);
    pointer(diagram.element, 'pointerup', 52, 302);
    expect(edge).toMatchObject({ source: 'a', sourcePort: 'right', target: 'c', targetPort: 'top' });
    expect(reconnected).toHaveBeenCalledWith({ edge, end: 'target', previous: { source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' } });
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it('asks before an end moves, with the ends to be, and keeps it when it is refused', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' };
    const reconnected = vi.fn();
    let cancel = true;
    // The edge as it is while asked: not written yet.
    const asked: unknown[] = [];
    const diagram = await laidOut({
      edges: [edge],
      onReconnecting: (e) => {
        asked.push({ end: e.end, connection: { ...e.connection }, now: e.edge.target });
        e.cancel = cancel;
      },
      onReconnected: reconnected,
    });
    const hit = diagram.element.querySelector('.mx-diagram__edge-hit')!;
    const toC = { end: 'target', connection: { source: 'a', sourcePort: 'right', target: 'c', targetPort: 'top' }, now: 'b' };
    drag(hit, { x: 398, y: 220 }, { x: 52, y: 302 });
    expect(asked).toEqual([toC]);
    expect(edge).toMatchObject({ target: 'b', targetPort: 'left' });
    expect(reconnected).not.toHaveBeenCalled();
    expect(diagram.canUndo).toBe(false);
    // Dropped where it was, or beside every node: nothing moves, nothing is asked.
    drag(hit, { x: 398, y: 220 }, { x: 402, y: 224 });
    drag(hit, { x: 398, y: 220 }, { x: 250, y: 380 });
    expect(asked).toHaveLength(1);
    // With the keys too: a takes them, then its connection, then the end at b, which goes to c.
    diagram.focus();
    diagram.select({ nodes: ['a'] });
    key(diagram, ']');
    key(diagram, 'Enter');
    key(diagram, 'ArrowLeft');
    key(diagram, 'Enter');
    expect(asked).toHaveLength(2);
    expect(edge.target).toBe('b');
    cancel = false;
    drag(hit, { x: 398, y: 220 }, { x: 52, y: 302 });
    expect(asked).toEqual([toC, expect.objectContaining({ end: 'target', now: 'b' }), toC]);
    expect(edge).toMatchObject({ target: 'c', targetPort: 'top' });
    expect(reconnected).toHaveBeenCalledTimes(1);
  });

  it('never connects an input to an input or an output to an output, and draws from an input backwards', async () => {
    const edges: DiagramEdge[] = [];
    const diagram = await laidOut({ edges });
    // b's left side is an input, c's top side too.
    expect(diagram.connect({ source: 'b', sourcePort: 'left', target: 'c', targetPort: 'top' })).toBeNull();
    // a's right side is an output, b's bottom side too.
    expect(diagram.connect({ source: 'a', sourcePort: 'right', target: 'b', targetPort: 'bottom' })).toBeNull();
    pointer(portOf(diagram, 'b', 'left'), 'pointerdown', 400, 220);
    pointer(diagram.element, 'pointermove', 300, 200);
    pointer(diagram.element, 'pointermove', 52, 302);
    expect(portOf(diagram, 'c', 'top').hasAttribute('data-refused')).toBe(true);
    // Every port the drag may end at shows, the outputs of the other nodes: none of the inputs.
    expect(portOf(diagram, 'a', 'right').hasAttribute('data-available')).toBe(true);
    expect(portOf(diagram, 'c', 'top').hasAttribute('data-available')).toBe(false);
    pointer(diagram.element, 'pointermove', 100, 22);
    pointer(diagram.element, 'pointerup', 100, 22);
    expect(edges).toEqual([expect.objectContaining({ source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left' })]);
    expect(portOf(diagram, 'a', 'right').hasAttribute('data-available')).toBe(false);
  });

  it('turns a connection from a port that does both round, for the port it ends at', async () => {
    const edges: DiagramEdge[] = [];
    const diagram = make({
      nodes: [{ id: 'a', x: 0, y: 0, ports: [{ id: 'any', side: 'right' }] }, { id: 'b', x: 400, y: 0 }],
      edges,
    });
    sized(diagram);
    await settle(diagram);
    pointer(portOf(diagram, 'a', 'any'), 'pointerdown', 100, 20);
    pointer(diagram.element, 'pointermove', 300, 30);
    pointer(diagram.element, 'pointermove', 450, 40);
    pointer(diagram.element, 'pointerup', 450, 40);
    // b's bottom side is an output: the connection comes from it into the port that does both.
    expect(edges).toEqual([expect.objectContaining({ source: 'b', sourcePort: 'bottom', target: 'a', targetPort: 'any' })]);
  });

  it('shows handles over the ends of a selected connection; a handle moves its end while the other end stays where it is', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', target: 'b' };
    const diagram = await laidOut({ edges: [edge] });
    diagram.select({ edges: ['ab'] });
    measureNow(diagram);
    const handle = diagram.element.querySelector('.mx-diagram__handle[data-end="target"]')!;
    expect(diagram.element.querySelectorAll('.mx-diagram__handle')).toHaveLength(2);
    pointer(handle, 'pointerdown', 400, 220);
    const starts = new Set<string>();
    for (const [x, y] of [[300, 300], [-200, 100], [50, -200], [600, 400]]) {
      pointer(diagram.element, 'pointermove', x, y);
      measureNow(diagram);
      starts.add(diagram.element.querySelector('.mx-diagram__connection')!.getAttribute('d')!.split(/[LCQ]/)[0]);
    }
    expect([...starts]).toEqual(['M100 20']);
    pointer(diagram.element, 'pointermove', 52, 302);
    pointer(diagram.element, 'pointerup', 52, 302);
    expect(edge).toMatchObject({ source: 'a', target: 'c', targetPort: 'top' });
  });

  it('keeps the ends of a line that may not move, and of a diagram that is not connectable', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', target: 'b', targetPort: 'left', reconnectable: false };
    const diagram = await laidOut({ edges: [edge] });
    drag(diagram.element.querySelector('.mx-diagram__edge-hit')!, { x: 398, y: 220 }, { x: 102, y: 320 });
    expect(edge.target).toBe('b');
    diagram.connectable = false;
    expect(diagram.element.hasAttribute('data-connectable')).toBe(false);
    pointer(portOf(diagram, 'a', 'right'), 'pointerdown', 100, 20);
    pointer(diagram.element, 'pointermove', 398, 219);
    pointer(diagram.element, 'pointerup', 398, 219);
    expect(diagram.edges).toHaveLength(1);
  });
});

const nodeOf = (diagram: Diagram, id: string) => diagram.element.querySelector<HTMLElement>(`.mx-diagram__node[data-id="${id}"]`)!;

describe('Diagram, moving and selecting', () => {
  it('drags a node: its object is written, its lines follow, and it is told before and after', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }];
    const moving = vi.fn();
    const moved = vi.fn();
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight', targetMarker: 'none' }], onNodesMoving: moving, onNodesMoved: moved });
    sized(diagram);
    await settle(diagram);
    expect(nodeOf(diagram, 'a').hasAttribute('data-movable')).toBe(true);
    drag(nodeOf(diagram, 'a'), { x: 50, y: 20 }, { x: 80, y: 120 });
    measureNow(diagram);
    expect(nodes[0]).toMatchObject({ x: 30, y: 100 });
    expect(nodeOf(diagram, 'a').style.transform).toBe('translate(30px, 100px)');
    expect(lineOf(diagram, 'ab')).toBe('M130 120L400 20');
    expect(moving.mock.calls[0][0].nodes).toEqual([nodes[0]]);
    expect(moved).toHaveBeenCalledWith({ moves: [{ node: nodes[0], from: { x: 0, y: 0 }, to: { x: 30, y: 100 } }] });
    expect(diagram.selectedNodes).toEqual([nodes[0]]);
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it('moves the selected nodes together, snapped to the grid, and puts them back on Escape', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }, { id: 'c', x: 0, y: 300 }];
    const diagram = make({ nodes, snapToGrid: true, gridSize: 20 });
    sized(diagram);
    await settle(diagram);
    diagram.select({ nodes: ['a', 'b'] });
    drag(nodeOf(diagram, 'a'), { x: 50, y: 20 }, { x: 77, y: 31 });
    expect(nodes.map((n) => [n.x, n.y])).toEqual([[20, 20], [420, 220], [0, 300]]);
    pointer(nodeOf(diagram, 'a'), 'pointerdown', 70, 40);
    pointer(diagram.element, 'pointermove', 170, 140);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    pointer(diagram.element, 'pointerup', 170, 140);
    expect(nodes.map((n) => [n.x, n.y])).toEqual([[20, 20], [420, 220], [0, 300]]);
  });

  it('keeps a node that may not move, and every node of a diagram that is not draggable, and cancels on onNodesMoving', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, draggable: false }, { id: 'b', x: 400, y: 0 }];
    const diagram = make({ nodes, onNodesMoving: (e) => (e.cancel = e.nodes.some((n) => n.id === 'b' && n.x > 400)) });
    sized(diagram);
    await settle(diagram);
    expect(nodeOf(diagram, 'a').hasAttribute('data-movable')).toBe(false);
    drag(nodeOf(diagram, 'a'), { x: 50, y: 20 }, { x: 150, y: 20 });
    expect(nodes[0].x).toBe(0);
    drag(nodeOf(diagram, 'b'), { x: 450, y: 20 }, { x: 470, y: 20 });
    expect(nodes[1].x).toBe(420);
    drag(nodeOf(diagram, 'b'), { x: 470, y: 20 }, { x: 490, y: 20 });
    expect(nodes[1].x).toBe(420);
    diagram.draggable = false;
    drag(nodeOf(diagram, 'b'), { x: 470, y: 20 }, { x: 570, y: 20 });
    expect(nodes[1].x).toBe(420);
  });

  it('selects with a click, adds and takes away with Shift or Ctrl, clears with a click of the surface, and tells', async () => {
    const changed = vi.fn();
    const diagram = await laidOut({ edges: [{ id: 'ab', source: 'a', target: 'b' }], onSelectionChanged: changed });
    const click = (el: Element, more: MouseEventInit = {}) => {
      pointer(el, 'pointerdown', 10, 10);
      pointer(el, 'pointerup', 10, 10);
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, ...more }));
    };
    click(nodeOf(diagram, 'a'));
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a']);
    expect(nodeOf(diagram, 'a').hasAttribute('data-selected')).toBe(true);
    const shift = new MouseEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10, shiftKey: true });
    Object.assign(shift, { pointerId: 1, pointerType: 'mouse' });
    nodeOf(diagram, 'c').dispatchEvent(shift);
    pointer(nodeOf(diagram, 'c'), 'pointerup', 10, 10);
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a', 'c']);
    diagram.element.querySelector('.mx-diagram__edge')!.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
    expect(diagram.selectedEdges.map((e) => e.id)).toEqual(['ab']);
    expect(changed.mock.calls.at(-1)?.[0]).toMatchObject({ byUser: true });
    diagram.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(diagram.selectedNodes).toEqual([]);
    expect(diagram.selectedEdges).toEqual([]);
  });

  it('selects the nodes inside a rectangle dragged with Shift, over what was selected', async () => {
    const diagram = await laidOut();
    diagram.select({ nodes: ['c'] });
    const down = new MouseEvent('pointerdown', { bubbles: true, clientX: 350, clientY: 150, shiftKey: true, button: 0 });
    Object.assign(down, { pointerId: 1, pointerType: 'mouse' });
    diagram.element.dispatchEvent(down);
    pointer(diagram.element, 'pointermove', 520, 260);
    expect(diagram.element.querySelector('.mx-diagram__marquee')).not.toBeNull();
    pointer(diagram.element, 'pointerup', 520, 260);
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['b', 'c']);
    expect(diagram.viewport).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it('selects all with Ctrl+A, moves the selection with Ctrl and the arrows, and clears it with Escape', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0, selectable: false }];
    const diagram = make({ nodes, gridSize: 10 });
    diagram.focus();
    key(diagram, 'a', { ctrlKey: true });
    expect(diagram.selectedNodes).toEqual([nodes[0]]);
    key(diagram, 'ArrowRight', { ctrlKey: true });
    key(diagram, 'ArrowDown', { ctrlKey: true, shiftKey: true });
    expect(nodes[0]).toMatchObject({ x: 10, y: 1 });
    key(diagram, 'Escape');
    expect(diagram.selectedNodes).toEqual([]);
  });

  it('deletes the selection with Delete: the nodes, their connections and the connections selected, after onDeleting', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }, { id: 'c', x: 0, y: 300, deletable: false }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b' }, { id: 'bc', source: 'b', target: 'c' }, { id: 'ca', source: 'c', target: 'a' }];
    const deleted = vi.fn();
    const diagram = make({ nodes, edges, onDeleted: deleted });
    diagram.select({ nodes: ['a', 'c'], edges: ['bc'] });
    diagram.focus();
    key(diagram, 'Delete');
    expect(nodes.map((n) => n.id)).toEqual(['b', 'c']);
    expect(edges).toEqual([]);
    expect(deleted.mock.calls[0][0]).toMatchObject({ byUser: true });
    expect(nodesOf(diagram).map((n) => n.dataset.id)).toEqual(['b', 'c']);
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['c']);
    diagram.onDeleting((e) => (e.cancel = true));
    diagram.select({ nodes: ['b'] });
    expect(diagram.deleteSelection()).toBe(false);
    expect(nodes).toHaveLength(2);
  });

  it('writes the app’s classes and styles on nodes and connections, and takes off what it takes away', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, cssClass: 'urgent big', style: { background: 'red', '--accent': 'blue' } }, { id: 'b', x: 400, y: 0 }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b', color: 'green', width: 3, cssClass: 'main' }];
    const diagram = make({ nodes, edges });
    sized(diagram);
    await settle(diagram);
    const a = nodeOf(diagram, 'a');
    const line = diagram.element.querySelector<SVGGElement>('.mx-diagram__edge')!;
    expect(a.classList.contains('urgent') && a.classList.contains('big')).toBe(true);
    expect(a.style.background).toBe('red');
    expect(a.style.getPropertyValue('--accent')).toBe('blue');
    expect(line.style.color).toBe('green');
    expect(line.style.getPropertyValue('--_diagram-edge-width')).toBe('3px');
    expect(line.classList.contains('main')).toBe(true);
    nodes[0].cssClass = 'big';
    nodes[0].style = { color: 'white' };
    edges[0].color = undefined;
    diagram.refresh();
    measureNow(diagram);
    expect(a.classList.contains('urgent')).toBe(false);
    expect(a.classList.contains('big')).toBe(true);
    expect(a.style.background).toBe('');
    expect(a.style.color).toBe('white');
    expect(line.style.color).toBe('');
  });
});

describe('Diagram, history, clipboard and alignment', () => {
  it('takes a change of the app as a step of the history, and draws the diagram again after its undo and redo', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, text: 'Before' }];
    const told: unknown[] = [];
    const diagram = make({ nodes, onHistoryChanged: (e) => told.push({ reason: e.reason, kind: e.change?.kind, nodes: e.change?.nodes.map((n) => n.id) }) });
    sized(diagram);
    await settle(diagram);
    nodes[0].text = 'After';
    diagram.refresh();
    expect(diagram.record({ undo: () => (nodes[0].text = 'Before'), redo: () => (nodes[0].text = 'After'), nodes: [nodes[0]] })).toBe(true);
    expect(told.at(-1)).toEqual({ reason: 'add', kind: 'edit', nodes: ['a'] });
    diagram.undo();
    expect(nodeOf(diagram, 'a').textContent).toContain('Before');
    diagram.redo();
    expect(nodeOf(diagram, 'a').textContent).toContain('After');
    // A node the app adds goes with the step it records.
    const added: DiagramNode = { id: 'b', x: 200, y: 0, text: 'Added' };
    nodes.push(added);
    diagram.refresh();
    diagram.record({ undo: () => nodes.splice(nodes.indexOf(added), 1), redo: () => nodes.push(added), nodes: [added] });
    diagram.undo();
    expect(nodesOf(diagram)).toHaveLength(1);
    diagram.redo();
    expect(nodesOf(diagram)).toHaveLength(2);
    diagram.history = false;
    expect(diagram.record({ undo: () => {}, redo: () => {} })).toBe(false);
  });

  it('undoes and redoes a drag, a connection and a deletion, and tells each change of the history', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }, { id: 'c', x: 0, y: 300 }];
    const edges: DiagramEdge[] = [];
    const told = vi.fn();
    const diagram = make({ nodes, edges, onHistoryChanged: told });
    sized(diagram);
    await settle(diagram);
    drag(nodeOf(diagram, 'a'), { x: 50, y: 20 }, { x: 150, y: 20 });
    expect(nodes[0].x).toBe(100);
    diagram.connect({ source: 'a', target: 'b' });
    diagram.select({ nodes: ['c'] });
    diagram.deleteSelection();
    expect(nodes.map((n) => n.id)).toEqual(['a', 'b']);
    expect(told.mock.calls.map((c) => [c[0].reason, c[0].change.kind])).toEqual([['add', 'move'], ['add', 'connect'], ['add', 'delete']]);
    expect(diagram.undo()).toBe(true);
    expect(nodes.map((n) => n.id)).toEqual(['a', 'b', 'c']);
    expect(diagram.undo()).toBe(true);
    expect(edges).toEqual([]);
    expect(diagram.undo()).toBe(true);
    expect(nodes[0].x).toBe(0);
    measureNow(diagram);
    expect(nodeOf(diagram, 'a').style.transform).toBe('translate(0px, 0px)');
    expect(diagram.canUndo).toBe(false);
    expect(diagram.redo()).toBe(true);
    expect(diagram.redo()).toBe(true);
    expect(edges).toHaveLength(1);
    expect(told.mock.calls.at(-1)?.[0]).toMatchObject({ reason: 'redo', canUndo: true, canRedo: true });
    diagram.history = false;
    expect(diagram.canUndo).toBe(false);
    expect(diagram.canRedo).toBe(false);
  });

  it('duplicates the selected nodes and the connections between them, a step of the grid away, as the new selection', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, text: 'A' }, { id: 'b', x: 400, y: 0 }, { id: 'c', x: 0, y: 300 }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b' }, { id: 'bc', source: 'b', target: 'c' }];
    const pasting = vi.fn((e: DiagramPastingEventArgs) => (e.nodes[0].text = 'A again'));
    const diagram = make({ nodes, edges, gridSize: 20, onPasting: pasting });
    diagram.select({ nodes: ['a', 'b'] });
    expect(diagram.duplicate()).toBe(true);
    expect(nodes.map((n) => n.id)).toEqual(['a', 'b', 'c', 'a-copy', 'b-copy']);
    expect(nodes[3]).toMatchObject({ x: 40, y: 40, text: 'A again' });
    expect(edges.map((e) => [e.id, e.source, e.target])).toEqual([['ab', 'a', 'b'], ['bc', 'b', 'c'], ['ab-copy', 'a-copy', 'b-copy']]);
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a-copy', 'b-copy']);
    diagram.undo();
    expect(nodes).toHaveLength(3);
    expect(edges).toHaveLength(2);
  });

  it('keeps copies together under the ids the app gives them in onPasting', () => {
    const nodes: DiagramNode[] = [{ id: 'g', x: 0, y: 0, kind: 'group', width: 300, height: 200 }, { id: 'a', x: 10, y: 40, parent: 'g' }, { id: 'b', x: 150, y: 40, parent: 'g' }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b' }];
    let next = 0;
    const diagram = make({ nodes, edges, onPasting: (e) => e.nodes.forEach((n) => (n.id = `own-${++next}`)) });
    diagram.select({ nodes: ['g'] });
    diagram.duplicate();
    expect(nodes.slice(3).map((n) => [n.id, n.parent])).toEqual([['own-1', undefined], ['own-2', 'own-1'], ['own-3', 'own-1']]);
    expect(edges[1]).toMatchObject({ source: 'own-2', target: 'own-3' });
    expect(diagram.selectedNodes.map((n) => n.id)).toContain('own-1');
  });

  it('pastes what was copied, each paste a step farther, and cuts what it copies', () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }];
    const diagram = make({ nodes, gridSize: 10 });
    diagram.select({ nodes: ['a'] });
    expect(diagram.copy()).toBe(true);
    diagram.paste();
    diagram.paste();
    expect(nodes.map((n) => [n.id, n.x])).toEqual([['a', 0], ['a-copy', 20], ['a-copy-2', 40]]);
    diagram.select({ nodes: ['a'] });
    expect(diagram.cut()).toBe(true);
    expect(nodes.map((n) => n.id)).toEqual(['a-copy', 'a-copy-2']);
  });

  it('pastes the same copies a step farther each time from the browser clipboard too, and tells the copies', () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 200, y: 0 }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b' }];
    const pasted = vi.fn();
    let cancel = false;
    const diagram = make({ nodes, edges, gridSize: 10, onPasting: (e) => (e.cancel = cancel), onPasted: pasted });
    let held = '';
    const clipboard = (type: 'copy' | 'paste') => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      document.dispatchEvent(Object.assign(e, { clipboardData: { getData: () => held, setData: (_: string, text: string) => (held = text) } }));
      return e.defaultPrevented;
    };
    diagram.focus();
    diagram.select({ nodes: ['a', 'b'] });
    expect(clipboard('copy')).toBe(true);
    expect(pasted).not.toHaveBeenCalled();
    clipboard('paste');
    expect(nodes.map((n) => [n.id, n.x])).toEqual([['a', 0], ['b', 200], ['a-copy', 20], ['b-copy', 220]]);
    expect(pasted.mock.calls).toEqual([[{ nodes: [nodes[2], nodes[3]], edges: [edges[1]] }]]);
    expect(diagram.selectedNodes).toEqual([nodes[2], nodes[3]]);
    clipboard('paste');
    expect(nodes.slice(4).map((n) => n.x)).toEqual([40, 240]);
    // The same copies from a menu go on from there.
    diagram.paste();
    expect(nodes.slice(6).map((n) => n.x)).toEqual([60, 260]);
    cancel = true;
    clipboard('paste');
    expect(nodes).toHaveLength(8);
    expect(pasted).toHaveBeenCalledTimes(3);
    // Text of anything else stays the browser's.
    held = 'just a text';
    expect(clipboard('paste')).toBe(false);
  });

  it('changes nothing the user does while read-only, selects and copies, and takes what the app changes', async () => {
    const orders: DiagramTableNode = { id: 't', x: 0, y: 300, kind: 'table', text: 'orders', columns: [{ name: 'id', type: 'int', primaryKey: true }] };
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }, orders];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b' }];
    const diagram = make({ nodes, edges, gridSize: 10 });
    sized(diagram);
    await settle(diagram);
    diagram.select({ nodes: ['a', 'b'] });
    diagram.focus();
    key(diagram, 'ArrowRight', { ctrlKey: true });
    expect(nodes.map((n) => n.x)).toEqual([10, 410, 0]);
    diagram.readOnly = true;
    expect(nodeOf(diagram, 'b').hasAttribute('data-movable')).toBe(false);
    expect(diagram.element.hasAttribute('data-connectable')).toBe(false);
    // Moved with the pointer or the keys, undone, duplicated, deleted, laid out or aligned: it stays as it is. The
    // release of a press that moved off the node is no click of the surface: the selection stays.
    drag(nodeOf(diagram, 'b'), { x: 450, y: 20 }, { x: 550, y: 20 });
    diagram.element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a', 'b']);
    diagram.focus();
    key(diagram, 'a', { ctrlKey: true });
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a', 'b', 't']);
    key(diagram, 'ArrowRight', { ctrlKey: true });
    key(diagram, 'z', { ctrlKey: true });
    key(diagram, 'd', { ctrlKey: true });
    key(diagram, 'Delete');
    for (const command of ['undo', 'cut', 'duplicate', 'delete', 'layout', 'alignLeft']) expect(commands.run(command, diagram), command).toBe(false);
    expect(nodes.map((n) => [n.id, n.x])).toEqual([['a', 10], ['b', 410], ['t', 0]]);
    expect(edges).toHaveLength(1);
    expect(commands.run('copy', diagram)).toBe(true);
    expect(commands.run('paste', diagram)).toBe(false);
    // A table shows whether it is open and keeps it so; the app still folds it.
    const button = nodeOf(diagram, 't').querySelector<HTMLButtonElement>('.mx-diagram__toggle')!;
    button.click();
    expect(orders.collapsed).toBeFalsy();
    expect(diagram.setCollapsed('t', true)).toBe(true);
    // Open again, the user's step before comes back to undo.
    diagram.readOnly = false;
    expect(diagram.element.hasAttribute('data-connectable')).toBe(true);
    expect(commands.run('undo', diagram)).toBe(true);
    expect(orders.collapsed).toBe(false);
    expect(commands.run('undo', diagram)).toBe(true);
    expect(nodes.map((n) => n.x)).toEqual([0, 400, 0]);
  });

  it('aligns the selected nodes by an edge or a middle of all of them, as a move of the history', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 200, y: 50 }, { id: 'c', x: 100, y: 300 }];
    const diagram = make({ nodes });
    sized(diagram);
    await settle(diagram);
    diagram.select({ nodes: ['a', 'b', 'c'] });
    expect(diagram.align('left')).toBe(true);
    expect(nodes.map((n) => n.x)).toEqual([0, 0, 0]);
    diagram.undo();
    expect(nodes.map((n) => n.x)).toEqual([0, 200, 100]);
    diagram.align('middle');
    // From the top of a (0) to the bottom of c (340): each middle at 170.
    expect(nodes.map((n) => n.y)).toEqual([150, 150, 150]);
    diagram.select({ nodes: ['a'] });
    expect(diagram.align('right')).toBe(false);
  });

  it('lines a dragged node up with the edges of another, showing a guide, unless guides are off', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }];
    const diagram = make({ nodes });
    sized(diagram);
    await settle(diagram);
    const guide = () => diagram.element.querySelector('.mx-diagram__guide');
    pointer(nodeOf(diagram, 'b'), 'pointerdown', 450, 220);
    pointer(diagram.element, 'pointermove', 300, 300);
    pointer(diagram.element, 'pointermove', 53, 337);
    expect(nodes[1].x).toBe(0);
    expect(guide()?.getAttribute('d')).toMatch(/^M0 /);
    pointer(diagram.element, 'pointerup', 53, 337);
    expect(guide()).toBeNull();
    diagram.guides = false;
    drag(nodeOf(diagram, 'b'), { x: 50, y: 330 }, { x: 53, y: 330 });
    expect(nodes[1].x).toBe(3);
  });

  it('adds its commands, held to it, and takes them away with it', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }];
    const diagram = make({ nodes });
    diagram.select({ nodes: ['a'] });
    expect(commands.get('duplicate', diagram)?.scope).toBe(diagram);
    expect(commands.run('duplicate', diagram)).toBe(true);
    expect(nodes).toHaveLength(2);
    expect(commands.run('undo', diagram)).toBe(true);
    expect(nodes).toHaveLength(1);
    await hosts.splice(0)[0].dispose();
    expect(commands.get('duplicate', diagram)).toBeNull();
  });
});

describe('Diagram, kinds, resizing and groups', () => {
  const resizer = (diagram: Diagram, id: string, side: string) => nodeOf(diagram, id).querySelector(`.mx-diagram__resizer[data-side="${side}"]`)!;

  it('makes a kind’s content once per node, kit controls among it, and writes it again on refresh', async () => {
    const content = vi.fn((context: DiagramNodeContext) => new Button({ text: context.node.text }));
    const update = vi.fn();
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, kind: 'card', text: 'Run' }];
    const diagram = make({ nodes, kinds: { card: { content, update, cssClass: 'card' } } });
    sized(diagram);
    await settle(diagram);
    const node = nodeOf(diagram, 'a');
    expect(node.dataset.kind).toBe('card');
    expect(node.classList.contains('card')).toBe(true);
    expect(node.querySelector('button')?.textContent).toContain('Run');
    expect(content).toHaveBeenCalledTimes(1);
    expect(content.mock.calls[0][0]).toMatchObject({ node: nodes[0], diagram });
    nodes[0].text = 'Stop';
    diagram.refresh();
    expect(content).toHaveBeenCalledTimes(1);
    expect(update.mock.calls.at(-1)?.[0].node.text).toBe('Stop');
    // A press on a control inside the node is the control's: the node stays.
    drag(node.querySelector('button')!, { x: 20, y: 20 }, { x: 120, y: 120 });
    expect(nodes[0]).toMatchObject({ x: 0, y: 0 });
  });

  it('names a node with the name its content gives, as the data changes, and says it', async () => {
    const data = reactive({ name: 'First' });
    let given: DiagramNodeContext | null = null;
    const kinds = {
      named: {
        content: (context: DiagramNodeContext) => {
          given = context;
          context.label(() => data.name);
        },
      },
    };
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0, kind: 'named', text: 'Old' }], kinds });
    sized(diagram);
    await settle(diagram);
    const node = nodeOf(diagram, 'a');
    expect(node.getAttribute('aria-label')).toBe('First');
    data.name = 'Second';
    await settle(diagram);
    expect(node.getAttribute('aria-label')).toBe('Second');
    // A refresh does not give the node its text back.
    diagram.refresh();
    expect(node.getAttribute('aria-label')).toBe('Second');
    diagram.focus();
    key(diagram, 'Enter');
    expect(diagram.element.querySelector('[aria-live]')!.textContent!.trim()).toBe('Second, 0 connections');
    // The content sees the diagram itself, to call its methods.
    expect(given!.diagram).toBe(diagram);
  });

  it('drags a node only from the part its kind names as the handle', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, kind: 'panel' }];
    const kinds = {
      panel: {
        content: (context: DiagramNodeContext) => {
          const head = part<HTMLDivElement>(context.host, 'div', 'head');
          part<HTMLDivElement>(context.host, 'div', 'rest');
          context.dragHandle(head);
        },
      },
    };
    const diagram = make({ nodes, kinds });
    sized(diagram);
    await settle(diagram);
    const rest = nodeOf(diagram, 'a').querySelector('.rest')!;
    drag(rest, { x: 20, y: 30 }, { x: 120, y: 130 });
    expect(nodes[0]).toMatchObject({ x: 0, y: 0 });
    // A press there that does not move still selects the node.
    pointer(rest, 'pointerdown', 20, 30);
    pointer(rest, 'pointerup', 20, 30);
    expect(diagram.selectedNodes).toEqual([nodes[0]]);
    drag(nodeOf(diagram, 'a').querySelector('.head')!, { x: 20, y: 10 }, { x: 120, y: 110 });
    expect(nodes[0]).toMatchObject({ x: 100, y: 100 });
  });

  it('resizes a selected node by its handles, no smaller than its kind allows, and an undo gives back the size it gave', async () => {
    const nodes: DiagramNode[] = [{ id: 'n', x: 0, y: 0, kind: 'note', text: 'Hi' }];
    const resized = vi.fn();
    const diagram = make({ nodes, onNodeResized: resized });
    sized(diagram);
    await settle(diagram);
    expect(nodeOf(diagram, 'n').dataset.resizable).toBe('');
    expect(nodeOf(diagram, 'n').style.minWidth).toBe('80px');
    diagram.select({ nodes: ['n'] });
    drag(resizer(diagram, 'n', 'se'), { x: 100, y: 40 }, { x: 150, y: 100 });
    expect(nodes[0]).toMatchObject({ x: 0, y: 0, width: 150, height: 100 });
    expect(nodeOf(diagram, 'n').style.width).toBe('150px');
    expect(resized).toHaveBeenCalledWith({ node: nodes[0], from: { x: 0, y: 0, width: 100, height: 40 }, to: { x: 0, y: 0, width: 150, height: 100 } });
    define(nodeOf(diagram, 'n'), 150, 100);
    measureNow(diagram);
    // Past the other side: held to the note's smallest, 80 by 40, the right and bottom where they were.
    drag(resizer(diagram, 'n', 'nw'), { x: 0, y: 0 }, { x: 500, y: 500 });
    expect(nodes[0]).toMatchObject({ x: 70, y: 60, width: 80, height: 40 });
    diagram.undo();
    expect(nodes[0]).toMatchObject({ x: 0, y: 0, width: 150, height: 100 });
    diagram.undo();
    expect(nodes[0]).toEqual({ id: 'n', x: 0, y: 0, kind: 'note', text: 'Hi' });
    expect(nodeOf(diagram, 'n').style.width).toBe('');
  });

  it('resizes the node under the keys with Alt and the arrows, and says its size', async () => {
    const nodes: DiagramNode[] = [{ id: 'n', x: 0, y: 0, kind: 'note', text: 'Hi' }];
    const diagram = make({ nodes });
    sized(diagram);
    await settle(diagram);
    diagram.focus();
    key(diagram, 'Enter');
    key(diagram, 'ArrowRight', { altKey: true });
    key(diagram, 'ArrowDown', { altKey: true, shiftKey: true });
    expect(nodes[0]).toMatchObject({ width: 120, height: 41 });
    expect(diagram.element.querySelector('[aria-live]')!.textContent!.trim()).toBe('Hi: 120 by 41.');
  });

  it('cancels a resize onNodeResizing refuses, and gives no handles to a node that is not resized', async () => {
    const nodes: DiagramNode[] = [{ id: 'n', x: 0, y: 0, kind: 'note' }, { id: 'a', x: 300, y: 0 }];
    const diagram = make({ nodes, onNodeResizing: (e) => (e.cancel = true) });
    sized(diagram);
    await settle(diagram);
    diagram.select({ nodes: ['n'] });
    drag(resizer(diagram, 'n', 'e'), { x: 100, y: 20 }, { x: 200, y: 20 });
    expect(nodes[0].width).toBeUndefined();
    expect(nodeOf(diagram, 'a').querySelector('.mx-diagram__resizer')).toBeNull();
  });

  it('moves a group with the nodes inside it, and takes a node dropped into it in and one dragged out of it out', async () => {
    const nodes: DiagramNode[] = [
      { id: 'a', x: 20, y: 60, parent: 'g' },
      { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group', text: 'G' },
      { id: 'b', x: 500, y: 0 },
    ];
    const moved = vi.fn();
    const diagram = make({ nodes, onNodesMoved: moved, guides: false });
    sized(diagram);
    define(nodeOf(diagram, 'g'), 300, 200);
    await settle(diagram);
    // The group lies under the nodes of the surface, and what it holds over them, whatever the order of `nodes`.
    expect(nodesOf(diagram).map((n) => n.dataset.id)).toEqual(['g', 'b', 'a']);
    drag(nodeOf(diagram, 'g').querySelector('.mx-diagram__group-header')!, { x: 10, y: 10 }, { x: 60, y: 30 });
    expect(nodes.map((n) => [n.x, n.y])).toEqual([[70, 80], [50, 20], [500, 0]]);
    drag(nodeOf(diagram, 'b'), { x: 520, y: 20 }, { x: 120, y: 120 });
    expect(nodes[2]).toMatchObject({ x: 100, y: 100, parent: 'g' });
    expect(moved.mock.calls.at(-1)?.[0].moves).toEqual([{ node: nodes[2], from: { x: 500, y: 0 }, to: { x: 100, y: 100 }, fromParent: undefined, toParent: 'g' }]);
    diagram.undo();
    expect(nodes[2]).toMatchObject({ x: 500, y: 0, parent: undefined });
    diagram.redo();
    expect(nodes[2].parent).toBe('g');
    drag(nodeOf(diagram, 'b'), { x: 120, y: 120 }, { x: 620, y: 120 });
    expect(nodes[2].parent).toBeUndefined();
  });

  it('collapses a group: its nodes leave the surface and the selection, their connections end at the group, and it opens again', async () => {
    const nodes: DiagramNode[] = [
      { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group', text: 'G' },
      { id: 'a', x: 20, y: 60, parent: 'g' },
      { id: 'b', x: 500, y: 300 },
    ];
    const toggled = vi.fn();
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight', targetMarker: 'none' }], onNodeToggled: toggled });
    sized(diagram);
    define(nodeOf(diagram, 'g'), 300, 200);
    await settle(diagram);
    diagram.select({ nodes: ['a'] });
    expect(diagram.setCollapsed('g', true)).toBe(true);
    measureNow(diagram);
    expect(nodeOf(diagram, 'g').dataset.collapsed).toBe('');
    expect(nodeOf(diagram, 'g').style.height).toBe('');
    // A node in a collapsed group leaves the surface: its part is kept for when the group opens.
    expect(nodeOf(diagram, 'a')).toBeNull();
    expect(diagram.selectedNodes).toEqual([]);
    expect(toggled).toHaveBeenCalledWith({ node: nodes[0], collapsed: true, byUser: false });
    // From the group's right side, which faces b, to b's left: a is hidden in it.
    expect(lineOf(diagram, 'ab')).toBe('M300 100L500 320');
    const button = nodeOf(diagram, 'g').querySelector<HTMLElement>('.mx-diagram__toggle')!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    expect(nodes[0].collapsed).toBe(false);
    expect(nodeOf(diagram, 'a')).not.toBeNull();
    expect(toggled.mock.calls.at(-1)?.[0]).toMatchObject({ collapsed: false, byUser: true });
    diagram.undo();
    expect(nodes[0].collapsed).toBe(true);
  });

  it('draws the lines a collapsed group holds again when it is laid out as tall as its header', async () => {
    // The window's size observer, told by hand: the group is laid out again after it collapses.
    const observers: { callback: ResizeObserverCallback; targets: Set<Element> }[] = [];
    class Observer {
      targets = new Set<Element>();
      constructor(public callback: ResizeObserverCallback) {
        observers.push(this);
      }
      observe(el: Element) {
        this.targets.add(el);
      }
      unobserve(el: Element) {
        this.targets.delete(el);
      }
      disconnect() {
        this.targets.clear();
      }
    }
    const report = (el: Element, width: number, height: number) => {
      const size = [{ inlineSize: width, blockSize: height }];
      const entry = { target: el, borderBoxSize: size, contentBoxSize: size, devicePixelContentBoxSize: size, contentRect: { width, height } };
      for (const o of observers) if (o.targets.has(el)) o.callback([entry as unknown as ResizeObserverEntry], o as unknown as ResizeObserver);
    };
    Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: Observer });
    try {
      const nodes: DiagramNode[] = [
        { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group' },
        { id: 'a', x: 20, y: 60, parent: 'g' },
        { id: 'b', x: 500, y: 300 },
      ];
      const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight', targetMarker: 'none' }] });
      sized(diagram);
      await settle(diagram);
      report(diagram.element, 800, 400);
      report(nodeOf(diagram, 'g'), 300, 200);
      for (const id of ['a', 'b']) report(nodeOf(diagram, id), 100, 40);
      await settle(diagram);
      diagram.setCollapsed('g', true);
      await settle(diagram);
      expect(lineOf(diagram, 'ab')).toBe('M300 100L500 320');
      report(nodeOf(diagram, 'g'), 300, 30);
      await settle(diagram);
      // From the middle of its right side, now 15 down, to the side of b that faces it best.
      expect(lineOf(diagram, 'ab')).toBe('M300 15L550 300');
    } finally {
      delete (window as { ResizeObserver?: unknown }).ResizeObserver;
    }
  });

  it('deletes a group with the nodes inside it, and copies a group with its nodes into a copy of it', () => {
    const nodes: DiagramNode[] = [
      { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group' },
      { id: 'a', x: 20, y: 60, parent: 'g' },
      { id: 'b', x: 500, y: 0 },
    ];
    const diagram = make({ nodes, gridSize: 10 });
    diagram.select({ nodes: ['g'] });
    expect(diagram.duplicate()).toBe(true);
    expect(nodes.slice(3)).toEqual([
      { id: 'g-copy', x: 20, y: 20, width: 300, height: 200, kind: 'group' },
      { id: 'a-copy', x: 40, y: 80, parent: 'g-copy' },
    ]);
    diagram.select({ nodes: ['g'] });
    diagram.deleteSelection();
    expect(nodes.map((n) => n.id)).toEqual(['b', 'g-copy', 'a-copy']);
    diagram.undo();
    expect(nodes.map((n) => n.id)).toEqual(['g', 'a', 'b', 'g-copy', 'a-copy']);
  });

  it('takes the app’s kind in place of a built-in one of the same name, and makes the content again when the kinds change', () => {
    const nodes: DiagramNode[] = [{ id: 'n', x: 0, y: 0, kind: 'note', text: 'Hi' }];
    const diagram = make({ nodes });
    expect(nodeOf(diagram, 'n').querySelector('.mx-diagram__node-text')?.textContent).toBe('Hi');
    diagram.kinds = { note: { content: (context) => `Note: ${context.node.text}` } };
    expect(nodeOf(diagram, 'n').querySelector('.mx-diagram__node-content')?.textContent).toBe('Note: Hi');
    expect(nodeOf(diagram, 'n').dataset.resizable).toBeUndefined();
  });
});

describe('Diagram, tables and classes', () => {
  /** A box on the page for an element, at `top` below the top of the page. */
  const placeAt = (el: Element, top: number, width: number, height: number) =>
    (el.getBoundingClientRect = () => ({ left: 0, top, right: width, bottom: top + height, width, height, x: 0, y: top, toJSON: () => ({}) }));
  const markerOf = (diagram: Diagram, id: string) => diagram.element.querySelectorAll(`.mx-diagram__edge[data-id="${id}"] .mx-diagram__edge-marker`)[1];

  it('draws the marks of a class diagram and of a table diagram, the line taken back only behind a shape', async () => {
    const edges: DiagramEdge[] = [
      { id: 'd', source: 'a', target: 'b', path: 'straight', targetMarker: 'diamond' },
      { id: 'o', source: 'a', target: 'b', path: 'straight', targetMarker: 'one' },
      { id: 'm', source: 'a', target: 'b', path: 'straight', targetMarker: 'zero-or-many' },
    ];
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }], edges });
    sized(diagram);
    await settle(diagram);
    // A diamond is 1.6 times its width long: the line stops at its back, 16 before b.
    expect(lineOf(diagram, 'd')).toBe('M100 20L384 20');
    expect(markerOf(diagram, 'd').getAttribute('d')).toBe('M400 20L392 15L384 20L392 25Z');
    // Two bars across a line that reaches the node.
    expect(lineOf(diagram, 'o')).toBe('M100 20L400 20');
    expect(markerOf(diagram, 'o').getAttribute('d')).toBe('M395.5 15L395.5 25M392 15L392 25');
    expect(markerOf(diagram, 'm').getAttribute('data-shape')).toBe('zero-or-many');
    expect(markerOf(diagram, 'm').getAttribute('d')).toMatch(/^M400 15L390 20M400 20L390 20M400 25L390 20M/);
  });

  it('writes the texts at the ends of a connection beside the line by each node', async () => {
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }], edges: [{ id: 'ab', source: 'a', target: 'b', path: 'straight', sourceLabel: '1', targetLabel: '0..*' }] });
    sized(diagram);
    await settle(diagram);
    const [source, target] = [...diagram.element.querySelectorAll<HTMLElement>('.mx-diagram__edge-end-label')];
    expect(source.textContent).toBe('1');
    expect(source.dataset.end).toBe('source');
    expect(source.style.transform).toBe('translate(104px, 13px) translate(0, -100%)');
    expect(target.textContent).toBe('0..*');
    expect(target.style.transform).toBe('translate(396px, 13px) translate(-100%, -100%)');
    diagram.select({ edges: ['ab'] });
    expect(source.hasAttribute('data-selected')).toBe(true);
  });

  it('takes the side of a port on several sides that faces the other end', async () => {
    const port = { id: 'p', side: ['left', 'right'] as const };
    const nodes: DiagramNode[] = [{ id: 'a', x: 400, y: 0, ports: [port] }, { id: 'left', x: 0, y: 0 }, { id: 'right', x: 800, y: 0 }];
    const edges: DiagramEdge[] = [
      { id: 'l', source: 'a', sourcePort: 'p', target: 'left', path: 'straight', targetMarker: 'none' },
      { id: 'r', source: 'a', sourcePort: 'p', target: 'right', path: 'straight', targetMarker: 'none' },
    ];
    const diagram = make({ nodes, edges });
    sized(diagram);
    await settle(diagram);
    // From a's left toward the node on the left (which takes it by an input of its own), from a's right toward the other.
    expect(lineOf(diagram, 'l')).toMatch(/^M400 20L/);
    expect(lineOf(diagram, 'r')).toBe('M500 20L800 20');
    expect(nodeOf(diagram, 'a').querySelectorAll('.mx-diagram__port[data-port="p"]')).toHaveLength(2);
  });

  it('draws a table: a row for each column with its key, and a port beside the row on both sides', async () => {
    const orders: DiagramTableNode = {
      id: 'orders',
      x: 0,
      y: 0,
      kind: 'table',
      text: 'orders',
      columns: [
        { name: 'id', type: 'int', primaryKey: true },
        { name: 'customer_id', type: 'int', foreignKey: true },
      ],
    };
    const customers: DiagramTableNode = { id: 'customers', x: 400, y: 0, kind: 'table', text: 'customers', columns: [{ name: 'id', type: 'int', primaryKey: true }] };
    const edges: DiagramEdge[] = [{ id: 'fk', source: 'orders', sourcePort: 'customer_id', target: 'customers', targetPort: 'id', path: 'straight', sourceMarker: 'many', targetMarker: 'one' }];
    const diagram = make({ nodes: [orders, customers], edges });
    sized(diagram);
    const node = nodeOf(diagram, 'orders');
    define(node, 160, 80);
    placeAt(node, 0, 160, 80);
    const rows = [...node.querySelectorAll('.mx-diagram__table-row')];
    expect(node.querySelector('.mx-diagram__table-title')?.textContent).toBe('orders');
    expect(rows.map((r) => r.textContent)).toEqual(['PKidint', 'FKcustomer_idint']);
    expect(rows.map((r) => r.getAttribute('data-key'))).toEqual(['primary', 'foreign']);
    expect(node.querySelectorAll('.mx-diagram__port[data-port="customer_id"]')).toHaveLength(2);
    // The header is 40 high; the rows 20 each under it: the ports stand at their middles.
    placeAt(rows[0], 40, 160, 20);
    placeAt(rows[1], 60, 160, 20);
    const other = nodeOf(diagram, 'customers');
    define(other, 160, 60);
    placeAt(other, 0, 160, 60);
    placeAt(other.querySelector('.mx-diagram__table-row')!, 40, 160, 20);
    await settle(diagram);
    await settle(diagram);
    expect(node.querySelector<HTMLElement>('.mx-diagram__port[data-port="customer_id"]')!.style.getPropertyValue('--_at')).toBe('87.5%');
    // From the right of orders.customer_id to the left of customers.id.
    expect(lineOf(diagram, 'fk')).toBe('M160 70L400 50');
    orders.columns.push({ name: 'total', type: 'decimal' });
    orders.columns.splice(0, 1);
    diagram.refresh();
    expect([...node.querySelectorAll('.mx-diagram__table-row')].map((r) => r.getAttribute('data-column'))).toEqual(['customer_id', 'total']);
    expect(node.querySelector('.mx-diagram__port[data-port="id"]')).toBeNull();
    expect(diagram.setCollapsed('orders', true)).toBe(true);
    expect(node.dataset.collapsed).toBe('');
    expect(node.querySelector('.mx-diagram__toggle')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows a box before each column of a checkable table, which the user ticks as a step of the history', () => {
    const orders: DiagramTableNode = { id: 'orders', x: 0, y: 0, kind: 'table', text: 'orders', checkable: true, columns: [{ name: 'id', type: 'int', checked: true }, { name: 'total', type: 'decimal' }] };
    const told: unknown[] = [];
    const diagram = make({ nodes: [orders], onColumnChecked: (e) => told.push({ column: e.column.name, checked: e.checked, byUser: e.byUser }) });
    const node = nodeOf(diagram, 'orders');
    const boxes = () => [...node.querySelectorAll<HTMLInputElement>('.mx-diagram__table-check .mx-toggle-field__input')];
    expect(node.querySelector('.mx-diagram__table-rows')?.hasAttribute('data-checkable')).toBe(true);
    expect(boxes().map((box) => box.checked)).toEqual([true, false]);
    expect(node.querySelector('.mx-diagram__table-row[data-column="total"] .mx-diagram__table-check')?.textContent).toContain('Choose total');
    boxes()[1].click();
    expect(orders.columns[1].checked).toBe(true);
    expect(told).toEqual([{ column: 'total', checked: true, byUser: true }]);
    diagram.undo();
    expect(orders.columns[1].checked).toBeUndefined();
    expect(boxes()[1].checked).toBe(false);
    // Read-only, a box keeps its column as it is; the app still ticks it.
    diagram.readOnly = true;
    boxes()[0].click();
    expect(orders.columns[0].checked).toBe(true);
    expect(diagram.setColumnChecked('orders', 'id', false)).toBe(true);
    expect(boxes()[0].checked).toBe(false);
    expect(told.at(-1)).toEqual({ column: 'id', checked: false, byUser: false });
    expect(diagram.setColumnChecked('orders', 'gone', true)).toBe(false);
    orders.checkable = false;
    diagram.refresh();
    expect(boxes()).toHaveLength(0);
    expect(node.querySelector('.mx-diagram__table-rows')?.hasAttribute('data-checkable')).toBe(false);
  });

  it('draws a class: its stereotype over its name, its fields and methods with who sees them', () => {
    const shape: DiagramClassNode = {
      id: 'shape',
      x: 0,
      y: 0,
      kind: 'class',
      text: 'Shape',
      abstract: true,
      stereotype: 'entity',
      attributes: [{ name: 'count', type: 'number', visibility: 'private', static: true }],
      methods: [{ name: 'area()', type: 'number', visibility: 'public', abstract: true }, { name: 'draw()' }],
    };
    const diagram = make({ nodes: [shape] });
    const node = nodeOf(diagram, 'shape');
    expect(node.querySelector('.mx-diagram__class-stereotype')?.textContent).toBe('«entity»');
    expect(node.querySelector('.mx-diagram__class-name')?.hasAttribute('data-abstract')).toBe(true);
    const members = (compartment: string) => [...node.querySelectorAll(`[data-compartment="${compartment}"] .mx-diagram__class-member`)];
    expect(members('attributes').map((m) => m.textContent)).toEqual(['- count: number']);
    expect(members('attributes')[0].hasAttribute('data-static')).toBe(true);
    expect(members('methods').map((m) => m.textContent)).toEqual(['+ area(): number', 'draw()']);
    expect(members('methods')[0].hasAttribute('data-abstract')).toBe(true);
    shape.methods!.pop();
    delete shape.stereotype;
    diagram.refresh();
    expect(members('methods')).toHaveLength(1);
    expect(node.querySelector('.mx-diagram__class-stereotype')).toBeNull();
    node.querySelector<HTMLElement>('.mx-diagram__toggle')!.click();
    expect(shape.collapsed).toBe(true);
    expect(node.dataset.collapsed).toBe('');
  });
});

describe('Diagram, points and routes', () => {
  /** The corners of a line drawn with straight runs only. */
  const cornersOf = (d: string) => [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
  /** Whether a right-angled line runs through the inside of a rectangle. */
  const crosses = (d: string, r: { x: number; y: number; width: number; height: number }) => {
    const points = cornersOf(d);
    return points.slice(1).some((b, k) => {
      const a = points[k];
      if (a.y === b.y) return a.y > r.y && a.y < r.y + r.height && Math.max(a.x, b.x) > r.x && Math.min(a.x, b.x) < r.x + r.width;
      return a.x > r.x && a.x < r.x + r.width && Math.max(a.y, b.y) > r.y && Math.min(a.y, b.y) < r.y + r.height;
    });
  };
  const bendsOf = (diagram: Diagram, kind?: string) => [...diagram.element.querySelectorAll<HTMLElement>(`.mx-diagram__bend${kind ? `[data-kind="${kind}"]` : ''}`)];

  it('draws a line through the points of its own, straight or curved', async () => {
    const edges: DiagramEdge[] = [
      { id: 's', source: 'a', target: 'b', path: 'straight', targetMarker: 'none', points: [{ x: 250, y: 200 }] },
      { id: 'c', source: 'a', target: 'b', path: 'curve', targetMarker: 'none', points: [{ x: 250, y: 200 }, { x: 300, y: 100 }] },
    ];
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }], edges });
    sized(diagram);
    await settle(diagram);
    // From the side of a that faces the point: its middle, then on through the point to b.
    expect(lineOf(diagram, 's')).toMatch(/^M\d+(\.\d+)? \d+(\.\d+)?L250 200L\d+/);
    expect(lineOf(diagram, 'c')!.match(/C/g)).toHaveLength(3);
  });

  it('takes an orthogonal line around a node in its way, and straight again once the node moves away', async () => {
    const nodes: DiagramNode[] = [
      { id: 'a', x: 0, y: 0 },
      { id: 'b', x: 400, y: 0 },
      { id: 'wall', x: 200, y: -60, width: 60, height: 160 },
    ];
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left', path: 'orthogonal', targetMarker: 'none' }] });
    sized(diagram);
    define(nodeOf(diagram, 'wall'), 60, 160);
    await settle(diagram);
    const around = lineOf(diagram, 'ab')!;
    expect(cornersOf(around).length).toBeGreaterThan(2);
    expect(crosses(around, { x: 200, y: -60, width: 60, height: 160 })).toBe(false);
    drag(nodeOf(diagram, 'wall'), { x: 230, y: 20 }, { x: 230, y: 420 });
    await settle(diagram);
    expect(lineOf(diagram, 'ab')).toBe('M100 20L400 20');
  });

  it('adds a point where a run of a selected line is dragged, moves it, takes it away on a double click, all undone', async () => {
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b', path: 'straight', targetMarker: 'none' }];
    const reshaped = vi.fn();
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }], edges, onEdgeReshaped: reshaped });
    sized(diagram);
    await settle(diagram);
    diagram.select({ edges: ['ab'] });
    await settle(diagram);
    expect(bendsOf(diagram, 'add')).toHaveLength(1);
    drag(bendsOf(diagram, 'add')[0], { x: 250, y: 20 }, { x: 250, y: 140 });
    expect(edges[0].points).toEqual([{ x: 250, y: 140 }]);
    expect(reshaped).toHaveBeenCalledWith({ edge: edges[0], previous: undefined });
    await settle(diagram);
    expect(lineOf(diagram, 'ab')).toMatch(/L250 140L/);
    expect(bendsOf(diagram, 'point')).toHaveLength(1);
    expect(bendsOf(diagram, 'add')).toHaveLength(2);
    bendsOf(diagram, 'point')[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    expect(edges[0].points).toBeUndefined();
    diagram.undo();
    expect(edges[0].points).toEqual([{ x: 250, y: 140 }]);
    diagram.undo();
    expect(edges[0].points).toBeUndefined();
  });

  it('moves a run of a right-angled line sideways, the line keeping its turns, and gives it back to its own way on a double click', async () => {
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left', path: 'step', targetMarker: 'none' }];
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }], edges, gridSize: 10, snapToGrid: true });
    sized(diagram);
    await settle(diagram);
    // A step from a's right to b's left turns twice: its middle run stands up and down at x 250.
    expect(lineOf(diagram, 'ab')).toBe('M100 20L250 20L250 220L400 220');
    diagram.select({ edges: ['ab'] });
    await settle(diagram);
    const [run] = bendsOf(diagram, 'segment');
    expect(run.dataset.axis).toBe('vertical');
    drag(run, { x: 250, y: 120 }, { x: 183, y: 120 });
    expect(edges[0].points).toEqual([{ x: 180, y: 20 }, { x: 180, y: 220 }]);
    await settle(diagram);
    expect(lineOf(diagram, 'ab')).toBe('M100 20L180 20L180 220L400 220');
    bendsOf(diagram, 'segment')[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    expect(edges[0].points).toBeUndefined();
  });

  it('cancels a change onEdgeReshaping refuses, and moves the points with the two nodes of the line', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 0 }];
    const edges: DiagramEdge[] = [{ id: 'ab', source: 'a', target: 'b', path: 'straight', points: [{ x: 200, y: 100 }] }];
    const diagram = make({ nodes, edges, gridSize: 10, onEdgeReshaping: (e) => (e.cancel = true) });
    sized(diagram);
    await settle(diagram);
    diagram.select({ edges: ['ab'] });
    await settle(diagram);
    drag(bendsOf(diagram, 'point')[0], { x: 200, y: 100 }, { x: 300, y: 300 });
    expect(edges[0].points).toEqual([{ x: 200, y: 100 }]);
    diagram.select({ nodes: ['a', 'b'] });
    diagram.focus();
    key(diagram, 'ArrowRight', { ctrlKey: true });
    expect(edges[0].points).toEqual([{ x: 210, y: 100 }]);
    diagram.undo();
    expect(edges[0].points).toEqual([{ x: 200, y: 100 }]);
    // Only one of its nodes moves: the points stay.
    diagram.select({ nodes: ['a'] });
    key(diagram, 'ArrowRight', { ctrlKey: true });
    expect(edges[0].points).toEqual([{ x: 200, y: 100 }]);
  });
});

describe('Diagram, layout', () => {
  const placesOf = (nodes: DiagramNode[]) => nodes.map((n) => [n.x, n.y]);

  it('places the nodes once they are laid out, keeping their top left corner, as a step of the history', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 50, y: 30 }, { id: 'b', x: 400, y: 400 }, { id: 'c', x: 0, y: 300 }];
    const moved = vi.fn();
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b' }, { id: 'bc', source: 'b', target: 'c' }], onNodesMoved: moved });
    diagram.layout();
    // Not laid out yet: the layout waits for the nodes' sizes.
    expect(placesOf(nodes)).toEqual([[50, 30], [400, 400], [0, 300]]);
    sized(diagram);
    await settle(diagram);
    expect(placesOf(nodes)).toEqual([[0, 30], [0, 150], [0, 270]]);
    expect(nodeOf(diagram, 'b').style.transform).toBe('translate(0px, 150px)');
    expect(moved).toHaveBeenCalledTimes(1);
    expect(moved.mock.calls[0][0].moves).toHaveLength(3);
    expect(diagram.element.querySelector('[aria-live]')!.textContent).toBe('Laid out 3 nodes.');
    expect(diagram.undo()).toBe(true);
    expect(placesOf(nodes)).toEqual([[50, 30], [400, 400], [0, 300]]);
    expect(diagram.redo()).toBe(true);
    expect(placesOf(nodes)).toEqual([[0, 30], [0, 150], [0, 270]]);
  });

  it('is cancelled by onNodesMoving', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 400 }];
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b' }], onNodesMoving: (e) => (e.cancel = true) });
    sized(diagram);
    await settle(diagram);
    diagram.layout();
    expect(placesOf(nodes)).toEqual([[0, 0], [400, 400]]);
    expect(diagram.canUndo).toBe(false);
  });

  it('takes the nodes of a group along and leaves a node that may not be dragged where it is', async () => {
    const nodes: DiagramNode[] = [
      { id: 'g', x: 100, y: 50, width: 300, height: 200, kind: 'group' },
      { id: 'c', x: 120, y: 90, parent: 'g' },
      { id: 'd', x: 0, y: 0 },
      { id: 'e', x: 900, y: 900, draggable: false },
    ];
    const diagram = make({ nodes, edges: [{ id: 'cd', source: 'c', target: 'd' }] });
    sized(diagram);
    await settle(diagram);
    diagram.layout({ direction: 'right' });
    // The group and d in two layers from the left, d level with the group's middle; c moves with its group.
    expect(placesOf(nodes)).toEqual([[0, 0], [20, 40], [380, 80], [900, 900]]);
  });

  it('runs a long curved line past the layers at a point beside the nodes, and takes the points of a right-angled one', async () => {
    const edges: DiagramEdge[] = [
      { id: 'ab', source: 'a', target: 'b' },
      { id: 'bc', source: 'b', target: 'c' },
      { id: 'ac', source: 'a', target: 'c', path: 'curve' },
      { id: 'ac2', source: 'a', target: 'c', path: 'orthogonal', points: [{ x: 5, y: 5 }] },
    ];
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 100 }, { id: 'c', x: 0, y: 200 }];
    const diagram = make({ nodes, edges });
    sized(diagram);
    await settle(diagram);
    diagram.layout();
    const b = nodes[1];
    expect(edges[2].points).toHaveLength(1);
    const point = edges[2].points![0];
    expect(point.y).toBe(b.y + 20);
    expect(point.x < b.x || point.x > b.x + 100).toBe(true);
    expect(edges[3].points).toBeUndefined();
    expect(diagram.undo()).toBe(true);
    expect(edges[2].points).toBeUndefined();
    expect(edges[3].points).toEqual([{ x: 5, y: 5 }]);
  });

  it('places the nodes as a tree, in a grid, and by its layout command with layoutOptions', async () => {
    const nodes: DiagramNode[] = [{ id: 'r', x: 0, y: 0 }, { id: 'x', x: 0, y: 0 }, { id: 'y', x: 0, y: 0 }];
    const diagram = make({ nodes, edges: [{ id: 'rx', source: 'r', target: 'x' }, { id: 'ry', source: 'r', target: 'y' }], layoutOptions: { type: 'grid', columns: 3, nodeGap: 10 } });
    sized(diagram);
    await settle(diagram);
    diagram.layout({ type: 'tree' });
    expect(placesOf(nodes)).toEqual([[70, 0], [0, 120], [140, 120]]);
    expect(commands.run('layout', diagram)).toBe(true);
    expect(placesOf(nodes)).toEqual([[0, 0], [110, 0], [220, 0]]);
  });

  it('lays out nodes given without places once they are laid out, as a part of showing them, then fits them with autoFit', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }];
    const moved = vi.fn();
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b' }], autoLayout: true, autoFit: true, layoutOptions: { direction: 'right' }, onNodesMoved: moved });
    sized(diagram);
    await settle(diagram);
    expect(placesOf(nodes)).toEqual([[0, 0], [180, 0]]);
    expect(moved).not.toHaveBeenCalled();
    expect(diagram.canUndo).toBe(false);
    // Fitted after the layout: the two nodes, 280 wide, in the middle of the 800 of the surface at actual size.
    expect(diagram.viewport).toEqual({ x: 260, y: 180, zoom: 1 });
    // Only the first time: nodes given later keep their places.
    nodes.push({ id: 'c', x: 500, y: 300 });
    diagram.refresh();
    sized(diagram);
    await settle(diagram);
    expect(nodes[2]).toMatchObject({ x: 500, y: 300 });
  });

  it('snaps the places to the grid when the nodes snap to it', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }, { id: 'c', x: 0, y: 0 }];
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b' }, { id: 'ac', source: 'a', target: 'c' }], snapToGrid: true, gridSize: 25 });
    sized(diagram);
    await settle(diagram);
    diagram.layout({ nodeGap: 30 });
    for (const n of nodes) {
      expect(n.x % 25).toBe(0);
      expect(n.y % 25).toBe(0);
    }
  });
});

describe('Diagram, saving, loading and images', () => {
  it('saves copies of its nodes, connections and view as plain data', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, text: 'A' }, { id: 'b', x: 300, y: 0 }];
    const diagram = make({ nodes, edges: [{ id: 'ab', source: 'a', target: 'b', points: [{ x: 150, y: 80 }] }], viewport: { x: 10, y: 20, zoom: 2 } });
    const data = diagram.save();
    expect(data).toEqual({
      version: 1,
      nodes: [{ id: 'a', x: 0, y: 0, text: 'A' }, { id: 'b', x: 300, y: 0 }],
      edges: [{ id: 'ab', source: 'a', target: 'b', points: [{ x: 150, y: 80 }] }],
      viewport: { x: 10, y: 20, zoom: 2 },
    });
    data.nodes[0].x = 999;
    expect(nodes[0].x).toBe(0);
  });

  it('loads data or its JSON text into the same arrays, moves the view, and clears the selection and the history', async () => {
    const nodes: DiagramNode[] = [{ id: 'old', x: 0, y: 0 }];
    const edges: DiagramEdge[] = [];
    const diagram = make({ nodes, edges });
    sized(diagram);
    await settle(diagram);
    diagram.select({ nodes: ['old'] });
    diagram.layout({ type: 'grid' });
    const saved = { nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 200, y: 0 }], edges: [{ id: 'ab', source: 'a', target: 'b' }], viewport: { x: 5, y: 6, zoom: 1.5 } };
    expect(diagram.load(JSON.stringify(saved))).toBe(true);
    expect(diagram.nodes).toBe(nodes);
    expect(nodes.map((n) => n.id)).toEqual(['a', 'b']);
    expect(edges.map((e) => e.id)).toEqual(['ab']);
    expect(nodesOf(diagram).map((el) => el.dataset.id)).toEqual(['a', 'b']);
    expect(diagram.viewport).toEqual({ x: 5, y: 6, zoom: 1.5 });
    expect(diagram.selectedNodes).toEqual([]);
    expect(diagram.canUndo).toBe(false);
    // Data loaded is copied: a change to it later does not reach the diagram.
    saved.nodes[0].x = 50;
    diagram.load(saved);
    saved.nodes[0].x = 70;
    expect(nodes[0].x).toBe(50);
  });

  it('reports data it cannot read, and changes nothing', () => {
    const told = vi.spyOn(errorHandler, 'reportSuppressed').mockImplementation(() => {});
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }];
    const diagram = make({ nodes });
    expect(diagram.load('{ not json')).toBe(false);
    expect(diagram.load({ nodes: 'no' } as unknown as { nodes: DiagramNode[] })).toBe(false);
    expect(told).toHaveBeenCalledTimes(2);
    expect(nodes.map((n) => n.id)).toEqual(['a']);
  });

  it('gives the nodes on the surface in the order they lie, and the part of the diagram in view', async () => {
    const diagram = make({ nodes: [{ id: 'n', x: 10, y: 10, parent: 'g' }, { id: 'g', x: 0, y: 0, width: 300, height: 200, kind: 'group' }], viewport: { x: -100, y: -50, zoom: 2 } });
    sized(diagram);
    await settle(diagram);
    expect(diagram.drawnNodes().map((d) => [d.node.id, d.group])).toEqual([
      ['g', true],
      ['n', false],
    ]);
    expect(diagram.drawnNodes()[0].rect).toEqual({ x: 0, y: 0, width: 300, height: 200 });
    expect(diagram.visibleArea).toEqual({ x: 50, y: 25, width: 400, height: 200 });
    diagram.setCollapsed('g', true);
    expect(diagram.drawnNodes().map((d) => d.node.id)).toEqual(['g']);
  });

  it('tells once a frame that what it shows changed', async () => {
    const changed = vi.fn();
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 200, y: 0 }];
    const diagram = make({ nodes });
    diagram.onContentChanged(changed);
    sized(diagram);
    await settle(diagram);
    changed.mockClear();
    diagram.select({ nodes: ['a', 'b'] });
    key(diagram, 'ArrowRight', { ctrlKey: true });
    key(diagram, 'ArrowRight', { ctrlKey: true });
    measureNow(diagram);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('makes an SVG document of itself, and leaves the selection as it was', () => {
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0, text: 'A' }] });
    diagram.select({ nodes: ['a'] });
    const svg = diagram.toSVG({ background: 'transparent' });
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(nodeOf(diagram, 'a').hasAttribute('data-selected')).toBe(true);
  });
});

describe('Diagram, large diagrams', () => {
  /** `count` nodes in a row, `gap` apart. */
  const row = (count: number, gap = 200): DiagramNode[] => Array.from({ length: count }, (_, k) => ({ id: `n${k}`, x: k * gap, y: 0, text: `N${k}` }));
  const ids = (diagram: Diagram) => nodesOf(diagram).map((el) => el.dataset.id);

  it('puts on the page only the nodes in view and near it, and the others as they come into view', async () => {
    const diagram = make({ nodes: row(20), detailLimit: 10 });
    define(diagram.element, 800, 400);
    await settle(diagram);
    // In view and a quarter of the view beyond: up to 1000 across.
    expect(ids(diagram)).toEqual(['n0', 'n1', 'n2', 'n3', 'n4']);
    diagram.setViewport({ x: -2000, y: 0, zoom: 1 });
    await settle(diagram);
    expect(ids(diagram)).toEqual(['n9', 'n10', 'n11', 'n12', 'n13', 'n14']);
  });

  it('keeps a node it took off the page, its content and all, for when it comes back', async () => {
    const diagram = make({ nodes: row(20), detailLimit: 10 });
    define(diagram.element, 800, 400);
    await settle(diagram);
    const first = nodeOf(diagram, 'n0');
    diagram.setViewport({ x: -3000, y: 0, zoom: 1 });
    await settle(diagram);
    expect(first.isConnected).toBe(false);
    diagram.setViewport({ x: 0, y: 0, zoom: 1 });
    await settle(diagram);
    expect(nodeOf(diagram, 'n0')).toBe(first);
    expect(first.isConnected).toBe(true);
  });

  it('draws a line to a node not made yet, as large as the nodes of its kind are likely to be', async () => {
    const diagram = make({ nodes: row(20), edges: [{ id: 'far', source: 'n0', target: 'n19', path: 'straight', targetMarker: 'none' }], detailLimit: 10 });
    sized(diagram);
    await settle(diagram);
    // n19 stands at 3800, as high as the nodes laid out (40): the line ends at the middle of its left side.
    expect(lineOf(diagram, 'far')).toMatch(/L3800 20$/);
  });

  it('draws a sketch of the nodes and lines while more nodes than detailLimit are in view', async () => {
    const diagram = make({ nodes: row(30, 30), edges: [{ id: 'ab', source: 'n0', target: 'n1' }], detailLimit: 10 });
    define(diagram.element, 800, 400);
    await settle(diagram);
    expect(diagram.element.hasAttribute('data-far')).toBe(true);
    const boxes = diagram.element.querySelector('.mx-diagram__overview-node:not([data-group]):not([data-selected])')!.getAttribute('d')!;
    expect(boxes.match(/M/g)).toHaveLength(30);
    expect(diagram.element.querySelector('.mx-diagram__overview-line')!.getAttribute('d')).toMatch(/^M/);
    // Zoomed in, few are in view: the nodes are drawn in full again.
    diagram.setViewport({ x: 0, y: 0, zoom: 4 });
    await settle(diagram);
    expect(diagram.element.hasAttribute('data-far')).toBe(false);
  });

  it('lays a large diagram out once every node it places is laid out', async () => {
    // Every node made reports 100 by 40, those made later too.
    const node = (el: HTMLElement, size: number) => (el.classList.contains('mx-diagram__node') ? size : 0);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return node(this, 100);
    });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return node(this, 40);
    });
    const nodes = row(20);
    const diagram = make({ nodes, detailLimit: 10 });
    define(diagram.element, 800, 400);
    await settle(diagram);
    expect(nodesOf(diagram)).toHaveLength(5);
    diagram.layout({ type: 'grid', columns: 20, nodeGap: 20 });
    // The nodes not laid out yet come onto the page to be laid out; the layout waits for them.
    await settle(diagram);
    await settle(diagram);
    expect(nodes.slice(0, 4).map((n) => [n.x, n.y])).toEqual([[0, 0], [120, 0], [240, 0], [360, 0]]);
    // Laid out, the nodes far out of view leave the page again.
    await settle(diagram);
    expect(nodesOf(diagram).length).toBeLessThan(20);
  });
});

describe('Diagram, keys and the screen reader', () => {
  it('goes from node to node with the arrows and says each, and connects two with Enter', async () => {
    const edges: DiagramEdge[] = [];
    const diagram = await laidOut({ edges });
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    diagram.focus();
    // Nothing under the keys yet: Enter takes the node nearest the middle of the view.
    key(diagram, 'Enter');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['b']);
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'b').id);
    expect(said()).toBe('b, 0 connections');
    key(diagram, 'ArrowLeft');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['c']);
    expect(nodeOf(diagram, 'c').hasAttribute('data-active')).toBe(true);
    key(diagram, 'Enter');
    expect(said()).toContain('Connecting from c');
    key(diagram, 'ArrowUp');
    expect(said()).toBe('a. Enter connects.');
    key(diagram, 'Enter');
    expect(edges).toEqual([expect.objectContaining({ source: 'c', target: 'a' })]);
    expect(said()).toBe('Connected c to a.');
    key(diagram, 'Escape');
    expect(diagram.selectedNodes).toEqual([]);
    expect(diagram.element.hasAttribute('aria-activedescendant')).toBe(false);
  });

  /** Puts the keys on `a`: Enter takes b, the node nearest the middle; c is left of it and a above c. */
  function keysOnA(diagram: Diagram) {
    diagram.focus();
    key(diagram, 'Enter');
    key(diagram, 'ArrowLeft');
    key(diagram, 'ArrowUp');
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'a').id);
  }

  it('goes on from a node the app selects alone, as from one the user picks', async () => {
    const diagram = await laidOut();
    diagram.focus();
    diagram.select({ nodes: ['a'] });
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'a').id);
    const view = { ...diagram.viewport };
    key(diagram, 'ArrowDown');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['c']);
    expect(diagram.viewport).toEqual(view);
    // More than one selected, or none: the keys stay where they are.
    diagram.select({ nodes: ['a', 'b'] });
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'c').id);
    diagram.clearSelection();
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'c').id);
  });

  it('goes through the connections of a node with ] and [, clockwise from the top, and says each', async () => {
    const edges: DiagramEdge[] = [
      { id: 'ca', source: 'c', target: 'a', label: 'returns' },
      { id: 'ab', source: 'a', target: 'b' },
    ];
    const diagram = await laidOut({ edges });
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    keysOnA(diagram);
    // b lies to the right and below, c straight below: b comes first.
    key(diagram, ']');
    expect(diagram.selectedEdges.map((e) => e.id)).toEqual(['ab']);
    expect(diagram.selectedNodes).toEqual([]);
    expect(said()).toBe('Connection from a to b, 1 of 2.');
    key(diagram, ']');
    expect(said()).toBe('returns, connection from c to a, 2 of 2.');
    key(diagram, ']');
    expect(diagram.selectedEdges.map((e) => e.id)).toEqual(['ab']);
    key(diagram, '[');
    expect(diagram.selectedEdges.map((e) => e.id)).toEqual(['ca']);
    // The keys stay on the node, so a screen reader keeps it as the active descendant.
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'a').id);
    key(diagram, 'Delete');
    expect(edges.map((e) => e.id)).toEqual(['ab']);
    expect(said()).toBe('Deleted 1 item.');
    // AltGr types the brackets on many keyboards, with Ctrl and Alt down.
    key(diagram, ']', { ctrlKey: true, altKey: true, modifierAltGraph: true } as KeyboardEventInit);
    expect(said()).toBe('Connection from a to b, 1 of 1.');
    // From a connection the arrows go on to a node.
    key(diagram, 'ArrowDown');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['c']);
  });

  it('moves the other end of a connection with Enter and the arrows, as a step of the history', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', target: 'b' };
    const reconnected = vi.fn();
    const diagram = await laidOut({ edges: [edge], onReconnected: reconnected });
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    keysOnA(diagram);
    key(diagram, ']');
    key(diagram, 'Enter');
    expect(said()).toContain('Moving the end at b');
    expect(diagram.element.hasAttribute('data-connecting')).toBe(true);
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'b').id);
    // Escape keeps the connection as it was and gives the keys back to a.
    key(diagram, 'ArrowLeft');
    expect(said()).toBe('c. Enter connects.');
    key(diagram, 'Escape');
    expect(edge.target).toBe('b');
    expect(diagram.element.hasAttribute('data-connecting')).toBe(false);
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'a').id);
    expect(said()).toBe('Connection from a to b, 1 of 1.');
    key(diagram, 'Enter');
    key(diagram, 'ArrowLeft');
    key(diagram, 'Enter');
    expect(edge).toMatchObject({ source: 'a', target: 'c' });
    expect(reconnected).toHaveBeenCalledWith({ edge, end: 'target', previous: expect.objectContaining({ source: 'a', target: 'b' }) });
    expect(said()).toBe('The connection now runs from a to c.');
    expect(diagram.selectedEdges).toEqual([edge]);
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'a').id);
    diagram.undo();
    expect(edge.target).toBe('b');
  });

  it('moves the end away from the node under the keys, onto a port that takes it, and not where it is refused', async () => {
    const ports = [
      { id: 'out', side: 'right' as const, direction: 'source' as const },
      { id: 'in', side: 'left' as const, direction: 'target' as const },
    ];
    const edge: DiagramEdge = { id: 'ab', source: 'a', target: 'b' };
    const diagram = make({
      nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }, { id: 'c', x: 0, y: 300, ports }, { id: 'd', x: 400, y: 0 }],
      edges: [edge],
      canConnect: (c) => c.source !== 'd',
    });
    sized(diagram);
    await settle(diagram);
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    // On b, the end at a moves; d may start no connection.
    diagram.focus();
    key(diagram, 'Enter');
    expect(diagram.element.getAttribute('aria-activedescendant')).toBe(nodeOf(diagram, 'b').id);
    key(diagram, ']');
    key(diagram, 'Enter');
    expect(said()).toContain('Moving the end at a');
    key(diagram, 'ArrowRight');
    expect(said()).toBe('d. This connection is not allowed.');
    key(diagram, 'Enter');
    expect(said()).toBe('d. This connection is not allowed.');
    expect(diagram.element.hasAttribute('data-connecting')).toBe(true);
    key(diagram, 'Escape');
    // On a, the end at b moves to c, onto the first of c's ports that takes a target.
    key(diagram, 'ArrowLeft');
    key(diagram, 'ArrowUp');
    key(diagram, ']');
    key(diagram, 'Enter');
    key(diagram, 'ArrowLeft');
    key(diagram, 'Enter');
    expect(edge).toMatchObject({ source: 'a', target: 'c', targetPort: 'in' });
    // A connection whose ends stay is said so.
    edge.reconnectable = false;
    key(diagram, 'Enter');
    expect(said()).toBe('The ends of this connection cannot be moved.');
    expect(diagram.element.hasAttribute('data-connecting')).toBe(false);
  });

  it('goes with an arrow to the nearest node within 45 degrees of its way, not to a nearer one off to the side', async () => {
    const diagram = make({ nodes: [{ id: 'a', x: 350, y: 180 }, { id: 'up', x: 550, y: -120 }, { id: 'right', x: 1050, y: 280 }] });
    sized(diagram);
    await settle(diagram);
    const chosen = () => diagram.selectedNodes.map((n) => n.id);
    diagram.focus();
    key(diagram, 'Enter');
    expect(chosen()).toEqual(['a']);
    // up is nearer, but more above a than to its right.
    key(diagram, 'ArrowRight');
    expect(chosen()).toEqual(['right']);
    key(diagram, 'ArrowLeft');
    expect(chosen()).toEqual(['a']);
    key(diagram, 'ArrowUp');
    expect(chosen()).toEqual(['up']);
    // Nothing lies left of up within 45 degrees: the keys stay.
    key(diagram, 'ArrowLeft');
    expect(chosen()).toEqual(['up']);
  });

  it('connects with the keys on the ports that allow it, aims on past a node not allowed, and brings the aim into view', async () => {
    const ports = [
      { id: 'out', side: 'right' as const, direction: 'source' as const },
      { id: 'in', side: 'left' as const, direction: 'target' as const },
    ];
    const edges: DiagramEdge[] = [];
    const diagram = make({
      nodes: [
        { id: 'a', x: 350, y: 180, ports },
        { id: 'd', x: 700, y: 180 },
        { id: 'b', x: 1400, y: 180, ports },
        { id: 'sink', x: 350, y: 500, ports: [{ id: 'in', side: 'left', direction: 'target' }] },
      ],
      edges,
      canConnect: (c) => c.target !== 'd',
    });
    sized(diagram);
    await settle(diagram);
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    diagram.focus();
    key(diagram, 'Enter');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a']);
    key(diagram, 'Enter');
    key(diagram, 'ArrowRight');
    expect(said()).toBe('d. This connection is not allowed.');
    // Enter on a node not allowed says so, and the aim goes on.
    key(diagram, 'Enter');
    expect(said()).toBe('d. This connection is not allowed.');
    expect(diagram.element.hasAttribute('data-connecting')).toBe(true);
    expect(edges).toEqual([]);
    const before = diagram.viewport.x;
    key(diagram, 'ArrowRight');
    expect(said()).toBe('b. Enter connects.');
    await settle(diagram);
    // b lay out of view, to the right.
    expect(diagram.viewport.x).toBeLessThan(before);
    key(diagram, 'Enter');
    expect(edges).toEqual([expect.objectContaining({ source: 'a', sourcePort: 'out', target: 'b', targetPort: 'in' })]);
    expect(said()).toBe('Connected a to b.');
    // From a node whose ports only end connections, the connection comes to it.
    key(diagram, 'ArrowLeft');
    key(diagram, 'ArrowLeft');
    key(diagram, 'ArrowDown');
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['sink']);
    key(diagram, 'Enter');
    key(diagram, 'ArrowUp');
    expect(said()).toBe('a. Enter connects.');
    key(diagram, 'Enter');
    expect(edges[1]).toMatchObject({ source: 'a', sourcePort: 'out', target: 'sink', targetPort: 'in' });
  });

  it('goes through the points of the selected line with . and , and moves, adds and takes them away with the keys', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', target: 'b', path: 'straight', points: [{ x: 200, y: 100 }, { x: 300, y: 150 }] };
    const reshaped = vi.fn();
    const diagram = await laidOut({ edges: [edge], gridSize: 10, onEdgeReshaped: reshaped });
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    const marked = () => [...diagram.element.querySelectorAll<HTMLElement>('.mx-diagram__bend[data-active]')];
    keysOnA(diagram);
    key(diagram, ']');
    key(diagram, '.');
    expect(said()).toBe('Point 1 of 2.');
    await settle(diagram);
    expect(marked()).toHaveLength(1);
    expect(marked()[0].dataset.kind).toBe('point');
    key(diagram, ',');
    expect(said()).toBe('Point 2 of 2.');
    key(diagram, '.');
    expect(said()).toBe('Point 1 of 2.');
    // Ctrl and an arrow moves the point a step of the grid, with Shift a unit, as a step of the history.
    key(diagram, 'ArrowDown', { ctrlKey: true });
    expect(edge.points).toEqual([{ x: 200, y: 110 }, { x: 300, y: 150 }]);
    expect(reshaped).toHaveBeenCalledWith({ edge, previous: [{ x: 200, y: 100 }, { x: 300, y: 150 }] });
    expect(said()).toBe('Changed the line from a to b.');
    key(diagram, 'ArrowRight', { ctrlKey: true, shiftKey: true });
    expect(edge.points![0]).toEqual({ x: 201, y: 110 });
    diagram.undo();
    expect(edge.points![0]).toEqual({ x: 200, y: 110 });
    expect(diagram.selectedEdges).toEqual([edge]);
    // Insert adds a point halfway to the next one and puts the keys on it.
    key(diagram, 'Insert');
    expect(edge.points).toEqual([{ x: 200, y: 110 }, { x: 250, y: 130 }, { x: 300, y: 150 }]);
    expect(said()).toBe('Added point 2 of 3.');
    // Delete takes the point away, the line stays, and the keys go to the point before it.
    key(diagram, 'Delete');
    expect(edge.points).toEqual([{ x: 200, y: 110 }, { x: 300, y: 150 }]);
    expect(said()).toBe('Removed the point, 2 points left.');
    expect(diagram.edges).toEqual([edge]);
    key(diagram, 'Delete');
    expect(edge.points).toEqual([{ x: 300, y: 150 }]);
    key(diagram, 'Delete');
    expect(edge.points).toBeUndefined();
    expect(said()).toBe('Removed the point, 0 points left.');
    key(diagram, '.');
    expect(said()).toBe('This connection has no points to move.');
    key(diagram, 'Insert');
    expect(edge.points).toHaveLength(1);
    expect(said()).toBe('Added point 1 of 1.');
    // Escape goes back to the line, and Delete then deletes it.
    key(diagram, 'Escape');
    expect(said()).toBe('Connection from a to b, 1 of 1.');
    expect(diagram.selectedEdges).toEqual([edge]);
    key(diagram, 'Delete');
    expect(diagram.edges).toEqual([]);
  });

  it('moves a run of a right-angled line sideways with the keys, and gives the line back to its own way with Delete', async () => {
    const edge: DiagramEdge = { id: 'ab', source: 'a', sourcePort: 'right', target: 'b', targetPort: 'left', path: 'step', targetMarker: 'none' };
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 400, y: 200 }], edges: [edge], gridSize: 10 });
    sized(diagram);
    await settle(diagram);
    const said = () => diagram.element.querySelector('[aria-live]')!.textContent!.trim();
    // One run between the turns, standing up and down at x 250.
    diagram.select({ edges: ['ab'] });
    await settle(diagram);
    diagram.focus();
    key(diagram, '.');
    expect(said()).toBe('Segment 1 of 1.');
    await settle(diagram);
    expect(diagram.element.querySelector<HTMLElement>('.mx-diagram__bend[data-active]')!.dataset.kind).toBe('segment');
    // Along the run it does not move; across it, it does, twice before the line is drawn again.
    key(diagram, 'ArrowUp', { ctrlKey: true });
    expect(edge.points).toBeUndefined();
    key(diagram, 'ArrowLeft', { ctrlKey: true });
    key(diagram, 'ArrowLeft', { ctrlKey: true });
    expect(edge.points).toEqual([{ x: 230, y: 20 }, { x: 230, y: 220 }]);
    await settle(diagram);
    expect(lineOf(diagram, 'ab')).toBe('M100 20L230 20L230 220L400 220');
    // A right-angled line takes no point of its own.
    key(diagram, 'Insert');
    expect(edge.points).toHaveLength(2);
    key(diagram, 'Delete');
    expect(edge.points).toBeUndefined();
    expect(said()).toBe('Changed the line from a to b.');
    expect(diagram.edges).toEqual([edge]);
  });

  it('leaves the keys typed in a text field of a node to the field', async () => {
    const nodes: DiagramNode[] = [{ id: 'a', x: 0, y: 0, kind: 'field' }, { id: 'b', x: 400, y: 0 }];
    const kinds = {
      field: {
        content: (context: DiagramNodeContext) => {
          part<HTMLInputElement>(context.host, 'input', 'name');
        },
      },
    };
    const diagram = make({ nodes, kinds, gridSize: 10 });
    sized(diagram);
    await settle(diagram);
    const field = nodeOf(diagram, 'a').querySelector('input')!;
    const typed = (name: string, more: KeyboardEventInit = {}) => field.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
    diagram.select({ nodes: ['b'] });
    diagram.focus();
    key(diagram, 'ArrowRight', { ctrlKey: true });
    expect(nodes[1].x).toBe(410);
    // Undo, select all, duplicate and delete are the field's: each key goes on to it.
    field.focus();
    expect(typed('z', { ctrlKey: true })).toBe(true);
    expect(nodes[1].x).toBe(410);
    expect(typed('a', { ctrlKey: true })).toBe(true);
    expect(diagram.selectedNodes).toEqual([nodes[1]]);
    expect(typed('d', { ctrlKey: true })).toBe(true);
    expect(typed('Delete')).toBe(true);
    expect(diagram.nodes).toHaveLength(2);
    // Back on the diagram, the keys are its own again.
    diagram.focus();
    key(diagram, 'z', { ctrlKey: true });
    expect(nodes[1].x).toBe(400);
  });

  it('names its nodes as nodes to a screen reader', () => {
    const diagram = make({ nodes: [{ id: 'a', x: 0, y: 0, text: 'Start' }] });
    const node = nodeOf(diagram, 'a');
    expect(node.getAttribute('role')).toBe('group');
    expect(node.getAttribute('aria-label')).toBe('Start');
    expect(node.getAttribute('aria-roledescription')).toBe(enStrings.diagramNode);
  });
});

describe('Diagram, surface', () => {
  it('draws the marks of its background on the grid, doubling a step too close to see', async () => {
    const diagram = make({ background: 'lines' });
    await settle(diagram);
    const mark = diagram.element.querySelector('.mx-diagram__grid-mark')!;
    expect(diagram.element.dataset.background).toBe('lines');
    expect(mark.getAttribute('d')).toBe('M0 10H20M10 0V20');
    diagram.background = 'dots';
    diagram.viewport = { x: 0, y: 0, zoom: 0.2 };
    await settle(diagram);
    expect(mark.getAttribute('d')).toBe('M4 4h0');
    diagram.background = 'none';
    await settle(diagram);
    expect(diagram.element.querySelector('.mx-diagram__grid')).toBeNull();
  });

  it('is a focusable group named in the language of the kit, or by its label', () => {
    const diagram = make();
    expect(diagram.element.getAttribute('tabindex')).toBe('0');
    expect(diagram.element.getAttribute('aria-label')).toBe(enStrings.diagramName);
    expect(diagram.element.getAttribute('aria-roledescription')).toBe(enStrings.diagramRole);
    expect(diagram.element.getAttribute('aria-description')).toBe(enStrings.diagramHelp);
    diagram.label = 'Order flow';
    expect(diagram.element.getAttribute('aria-label')).toBe('Order flow');
  });
});
