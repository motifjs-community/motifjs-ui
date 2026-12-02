import type { ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import { uiLocale } from '../../core/ui-locale';
import { Diagram } from './Diagram';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgeClickEventArgs } from './diagram-edge-click-event-args';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeClickEventArgs } from './diagram-node-click-event-args';
import type { DiagramProps } from './diagram-props';

const hosts: ComponentBase[] = [];
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function make(props: DiagramProps = {}): Diagram {
  const diagram = new Diagram(props);
  hosts.push(mountHost(diagram));
  return diagram;
}

/** jsdom lays out nothing: the surface and its nodes are given sizes, which the window's next run reads. */
function sized(diagram: Diagram, width = 800, height = 400) {
  define(diagram.element, width, height);
  for (const el of diagram.element.querySelectorAll<HTMLElement>('.mx-diagram__node')) define(el, 100, 40);
}

function define(el: Element, width: number, height: number) {
  Object.defineProperty(el, 'offsetWidth', { value: width, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { value: height, configurable: true });
  el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height, x: 0, y: 0, toJSON: () => ({}) });
}

async function shown(props: DiagramProps): Promise<Diagram> {
  const diagram = make(props);
  sized(diagram);
  await settled();
  measureNow(diagram);
  await tick();
  return diagram;
}

const nodeEl = (diagram: Diagram, id: string) => diagram.element.querySelector<HTMLElement>(`.mx-diagram__node[data-id="${id}"]`)!;
const edgeEl = (diagram: Diagram, id: string) => diagram.element.querySelector<SVGGElement>(`.mx-diagram__edge[data-id="${id}"]`)!;
const editorOf = (diagram: Diagram) => diagram.element.querySelector<HTMLElement>('.mx-diagram__text-editor');
const editorInput = (diagram: Diagram) => editorOf(diagram)!.querySelector<HTMLInputElement>('input')!;
const said = (diagram: Diagram) => diagram.element.querySelector('[aria-live]')!.textContent;

function mouse(target: Element, type: string, init: MouseEventInit = {}): MouseEvent {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 30, clientY: 50, ...init });
  target.dispatchEvent(e);
  return e;
}

function key(target: Element, name: string, more: KeyboardEventInit = {}): KeyboardEvent {
  const e = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
  target.dispatchEvent(e);
  return e;
}

/** Puts the keys on the node nearest the middle of the view, as Enter does with none under them. */
const keysOnNode = (diagram: Diagram) => key(diagram.element, 'Enter');

const nodes = (): DiagramNode[] => [
  { id: 'a', x: 300, y: 160, text: 'Alpha' },
  { id: 'b', x: 600, y: 300, text: 'Beta' },
];
const edges = (): DiagramEdge[] => [{ id: 'ab', source: 'a', target: 'b' }];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  await uiLocale.use('en');
  vi.restoreAllMocks();
});

describe('Diagram, what the pointer and the keys do on a node', () => {
  it('tells a click, a double click and the pointer coming and going, but not from a port', async () => {
    const onNodeClick = vi.fn();
    const onNodeDblClick = vi.fn();
    const onNodePointerEnter = vi.fn();
    const onNodePointerLeave = vi.fn();
    const diagram = await shown({ nodes: nodes(), onNodeClick, onNodeDblClick, onNodePointerEnter, onNodePointerLeave });
    const a = nodeEl(diagram, 'a');

    mouse(a, 'click');
    expect(onNodeClick).toHaveBeenCalledTimes(1);
    const args = onNodeClick.mock.calls[0][0] as DiagramNodeClickEventArgs;
    expect(args.node.id).toBe('a');
    expect(args.at).toEqual({ x: 30, y: 50 });
    expect(args.byKeyboard).toBe(false);

    mouse(a, 'dblclick');
    expect(onNodeDblClick).toHaveBeenCalledTimes(1);
    mouse(a, 'pointerenter', { bubbles: false });
    mouse(a, 'pointerleave', { bubbles: false });
    expect(onNodePointerEnter.mock.calls[0][0].node.id).toBe('a');
    expect(onNodePointerLeave.mock.calls[0][0].node.id).toBe('a');

    // A port draws connections: a click on it is not the node's.
    mouse(a.querySelector('.mx-diagram__port')!, 'click');
    expect(onNodeClick).toHaveBeenCalledTimes(1);
  });

  it('gives a right click to the app, and keeps the browser’s menu closed only while the app listens', async () => {
    const diagram = await shown({ nodes: nodes() });
    const a = nodeEl(diagram, 'a');
    expect(mouse(a, 'contextmenu').defaultPrevented).toBe(false);

    const asked: DiagramNodeClickEventArgs[] = [];
    const listening = diagram.onNodeContextMenu((e) => asked.push(e));
    expect(mouse(a, 'contextmenu').defaultPrevented).toBe(true);
    expect(asked[0].node.id).toBe('a');
    expect(asked[0].at).toEqual({ x: 30, y: 50 });

    // `cancel` leaves the browser its own menu.
    const leaving = diagram.onNodeContextMenu((e) => (e.cancel = true));
    expect(mouse(a, 'contextmenu').defaultPrevented).toBe(false);
    leaving.dispose();
    listening.dispose();
    expect(mouse(a, 'contextmenu').defaultPrevented).toBe(false);
    expect(asked).toHaveLength(2);
  });

  it('opens the menu with the Menu key or Shift+F10 on the node under the keys, at its middle', async () => {
    const asked: DiagramNodeClickEventArgs[] = [];
    const diagram = await shown({ nodes: nodes(), onNodeContextMenu: (e) => asked.push(e) });
    keysOnNode(diagram);
    expect(key(diagram.element, 'F10', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(asked).toHaveLength(1);
    expect(asked[0].byKeyboard).toBe(true);
    const id = asked[0].node.id;
    const node = diagram.nodes.find((n) => n.id === id)!;
    expect(asked[0].at).toEqual(diagram.toClient({ x: node.x + 50, y: node.y + 20 }));
    // The `contextmenu` event the browser sends after the key stays closed.
    expect(mouse(diagram.element, 'contextmenu').defaultPrevented).toBe(true);
    expect(mouse(diagram.element, 'contextmenu').defaultPrevented).toBe(false);

    key(diagram.element, 'ContextMenu');
    expect(asked).toHaveLength(2);
  });

  it('takes Alt+Enter on the node under the keys for a double click', async () => {
    const onNodeDblClick = vi.fn();
    const diagram = await shown({ nodes: nodes(), onNodeDblClick });
    expect(key(diagram.element, 'Enter', { altKey: true }).defaultPrevented).toBe(false);
    keysOnNode(diagram);
    expect(key(diagram.element, 'Enter', { altKey: true }).defaultPrevented).toBe(true);
    expect(onNodeDblClick).toHaveBeenCalledTimes(1);
    expect(onNodeDblClick.mock.calls[0][0].byKeyboard).toBe(true);
  });
});

describe('Diagram, what the pointer and the keys do on a connection', () => {
  it('tells a click before the connection is selected; cancel leaves the selection as it is', async () => {
    let cancel = true;
    const told: DiagramEdgeClickEventArgs[] = [];
    const diagram = await shown({
      nodes: nodes(),
      edges: edges(),
      onEdgeClick: (e) => {
        told.push(e);
        e.cancel = cancel;
      },
    });
    mouse(edgeEl(diagram, 'ab'), 'click');
    expect(told[0].edge.id).toBe('ab');
    expect(diagram.selectedEdges).toEqual([]);
    cancel = false;
    mouse(edgeEl(diagram, 'ab'), 'click');
    expect(diagram.selectedEdges.map((e) => e.id)).toEqual(['ab']);
  });

  it('tells a double click, a right click and the pointer coming and going', async () => {
    const onEdgeDblClick = vi.fn();
    const onEdgeContextMenu = vi.fn();
    const onEdgePointerEnter = vi.fn();
    const onEdgePointerLeave = vi.fn();
    const diagram = await shown({ nodes: nodes(), edges: edges(), onEdgeDblClick, onEdgeContextMenu, onEdgePointerEnter, onEdgePointerLeave });
    const line = edgeEl(diagram, 'ab');
    mouse(line, 'dblclick');
    expect(mouse(line, 'contextmenu').defaultPrevented).toBe(true);
    mouse(line, 'pointerenter', { bubbles: false });
    mouse(line, 'pointerleave', { bubbles: false });
    for (const told of [onEdgeDblClick, onEdgeContextMenu, onEdgePointerEnter, onEdgePointerLeave]) expect(told.mock.calls[0][0].edge.id).toBe('ab');
  });

  it('shows its status on its line and in its tip, says it, and keeps it on the edge', async () => {
    const all = edges();
    const diagram = await shown({ nodes: nodes(), edges: all });
    const line = edgeEl(diagram, 'ab');
    expect(diagram.setEdgeStatus('ab', 'running')).toBe(true);
    expect(diagram.setEdgeStatus('ab', 'running')).toBe(false);
    expect(line.dataset.status).toBe('running');
    expect(all[0].status).toBe('running');
    expect(line.querySelector('title')!.textContent).toBe('Running');
    expect(said(diagram)).toBe('Connection from Alpha to Beta: Running.');

    diagram.setEdgeStatus('ab', 'error', 'No answer');
    expect(all[0].statusText).toBe('No answer');
    expect(said(diagram)).toBe('Connection from Alpha to Beta: Failed: No answer.');

    // Not a step of the history.
    expect(diagram.canUndo).toBe(false);
    diagram.setEdgeStatus('ab', null);
    expect(line.hasAttribute('data-status')).toBe(false);
    expect(line.querySelector('title')).toBeNull();
    expect('status' in all[0] || 'statusText' in all[0]).toBe(false);
    expect(diagram.setEdgeStatus('nobody', 'done')).toBe(false);

    await uiLocale.use('tr');
    diagram.setEdgeStatus('ab', 'done');
    expect(said(diagram)).toBe('Alpha düğümünden Beta düğümüne bağlantı: Bitti.');
  });
});

describe('Diagram, a node’s text edited in place', () => {
  it('opens on a double click on the text; Enter writes it as a step of the history, which undo takes back', async () => {
    const all = nodes();
    const onTextChanged = vi.fn();
    const diagram = await shown({ nodes: all, textEditable: true, onTextChanged });
    mouse(nodeEl(diagram, 'a').querySelector('.mx-diagram__node-text')!, 'dblclick');
    expect(editorOf(diagram)).not.toBeNull();
    expect(nodeEl(diagram, 'a').hasAttribute('data-editing')).toBe(true);
    expect(diagram.selectedNodes.map((n) => n.id)).toEqual(['a']);
    const input = editorInput(diagram);
    expect(input.value).toBe('Alpha');
    expect(document.activeElement).toBe(input);

    input.value = 'Gamma';
    key(input, 'Enter');
    expect(editorOf(diagram)).toBeNull();
    expect(all[0].text).toBe('Gamma');
    expect(nodeEl(diagram, 'a').textContent).toBe('Gamma');
    expect(onTextChanged.mock.calls[0][0]).toMatchObject({ text: 'Gamma', previous: 'Alpha' });
    expect(document.activeElement).toBe(diagram.element);

    diagram.undo();
    expect(all[0].text).toBe('Alpha');
    expect(nodeEl(diagram, 'a').textContent).toBe('Alpha');
    diagram.redo();
    expect(all[0].text).toBe('Gamma');
  });

  it('keeps the old text on Escape and when onTextChanging cancels; the text the app gives is the one written', async () => {
    const all = nodes();
    let reply: 'cancel' | 'upper' = 'cancel';
    const diagram = await shown({
      nodes: all,
      textEditable: true,
      onTextChanging: (e) => {
        if (reply === 'cancel') e.cancel = true;
        else e.text = e.text.toUpperCase();
      },
    });
    expect(diagram.editText('a')).toBe(true);
    editorInput(diagram).value = 'Gamma';
    key(editorInput(diagram), 'Escape');
    expect(editorOf(diagram)).toBeNull();
    expect(all[0].text).toBe('Alpha');

    diagram.editText('a');
    editorInput(diagram).value = 'Gamma';
    key(editorInput(diagram), 'Enter');
    expect(all[0].text).toBe('Alpha');
    expect(diagram.canUndo).toBe(false);

    reply = 'upper';
    diagram.editText('a');
    editorInput(diagram).value = 'Gamma';
    key(editorInput(diagram), 'Enter');
    expect(all[0].text).toBe('GAMMA');
  });

  it('opens with F2 on the node under the keys and with Alt+Enter, and not without textEditable or in a read-only diagram', async () => {
    const onTextEditing = vi.fn();
    const diagram = await shown({ nodes: nodes(), onTextEditing });
    // The diagram's commands work while focus is inside it.
    diagram.focus();
    keysOnNode(diagram);
    key(diagram.element, 'F2');
    expect(editorOf(diagram)).toBeNull();

    diagram.textEditable = true;
    key(diagram.element, 'F2');
    expect(editorOf(diagram)).not.toBeNull();
    expect(onTextEditing.mock.calls[0][0].byKeyboard).toBe(true);
    key(editorInput(diagram), 'Escape');

    key(diagram.element, 'Enter', { altKey: true });
    expect(editorOf(diagram)).not.toBeNull();
    diagram.readOnly = true;
    expect(editorOf(diagram)).toBeNull();
    expect(diagram.editText('a')).toBe(false);
  });

  it('lets onTextEditing change the text the editor starts with, or keep it closed', async () => {
    let cancel = false;
    const diagram = await shown({
      nodes: nodes(),
      textEditable: true,
      onTextEditing: (e) => {
        e.text = `${e.text}!`;
        e.cancel = cancel;
      },
    });
    diagram.editText('b');
    expect(editorInput(diagram).value).toBe('Beta!');
    key(editorInput(diagram), 'Escape');
    cancel = true;
    expect(diagram.editText('b')).toBe(false);
    expect(editorOf(diagram)).toBeNull();
  });

  it('names its editor for a screen reader, and edits the title of a built-in kind over the title', async () => {
    const diagram = await shown({ nodes: [{ id: 'g', kind: 'group', x: 300, y: 160, width: 200, height: 120, text: 'Team' }], textEditable: true });
    const title = nodeEl(diagram, 'g').querySelector('.mx-diagram__group-title')!;
    mouse(title, 'dblclick');
    expect(editorInput(diagram).value).toBe('Team');
    expect(editorOf(diagram)!.textContent).toContain('Text of Team');
    key(editorInput(diagram), 'Escape');
    // Off the title, a double click on a group does not edit it.
    mouse(nodeEl(diagram, 'g').querySelector('.mx-diagram__group-body')!, 'dblclick');
    expect(editorOf(diagram)).toBeNull();
  });
});
