import { effect, reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost } from '../../../tests/helpers';
import { glyph } from '../../core/glyphs';
import { measureNow } from '../../core/measure';
import { uiLocale } from '../../core/ui-locale';
import { Diagram } from './Diagram';
import { cardKind } from './diagram-card-kind';
import type { DiagramCardNode } from './diagram-card-node';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';
import type { DiagramProps } from './diagram-props';

const hosts: ComponentBase[] = [];
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function make<N extends DiagramNode = DiagramNode>(props: DiagramProps<N> = {}): Diagram<N> {
  const diagram = new Diagram<N>(props);
  hosts.push(mountHost(diagram));
  return diagram;
}

async function settle(diagram: Diagram<DiagramNode>) {
  await tick();
  measureNow(diagram);
}

const nodeEl = (diagram: Diagram<DiagramNode>, id: string) => diagram.element.querySelector<HTMLElement>(`.mx-diagram__node[data-id="${id}"]`)!;

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  await uiLocale.use('en');
});

describe('Diagram, a run through the nodes', () => {
  it('shows a status on a node, in its tip and to a screen reader, from the node or set and said', async () => {
    const nodes: DiagramNode[] = [
      { id: 'a', x: 0, y: 0, text: 'Read orders', status: 'done', statusText: '3 rows' },
      { id: 'b', x: 300, y: 0, text: 'Send mail' },
    ];
    const diagram = make({ nodes, edges: [{ id: 'e', source: 'a', target: 'b' }] });
    await settle(diagram as Diagram<DiagramNode>);

    const a = nodeEl(diagram as Diagram<DiagramNode>, 'a');
    expect(a.dataset.status).toBe('done');
    expect(a.getAttribute('aria-description')).toBe('Done: 3 rows');
    const mark = a.querySelector<HTMLElement>('.mx-diagram__status')!;
    expect(mark.classList.contains('mx-glyph')).toBe(true);
    expect(mark.getAttribute('aria-hidden')).toBe('true');
    expect(mark.title).toBe('Done: 3 rows');

    expect(diagram.setNodeStatus('b', 'running')).toBe(true);
    expect(diagram.setNodeStatus('b', 'running')).toBe(false);
    const b = nodeEl(diagram as Diagram<DiagramNode>, 'b');
    expect(b.dataset.status).toBe('running');
    expect(nodes[1].status).toBe('running');
    const live = diagram.element.querySelector('[aria-live]')!;
    expect(live.textContent).toBe('Send mail: Running.');

    diagram.setNodeStatus('b', 'error', 'The server did not answer');
    expect(live.textContent).toBe('Send mail: Failed: The server did not answer.');
    expect(nodes[1].statusText).toBe('The server did not answer');

    diagram.setNodeStatus('b', null);
    expect(b.hasAttribute('data-status')).toBe(false);
    expect(b.querySelector('.mx-diagram__status')).toBeNull();
    expect('status' in nodes[1] || 'statusText' in nodes[1]).toBe(false);
    expect(diagram.setNodeStatus('nobody', 'done')).toBe(false);

    await uiLocale.use('tr');
    diagram.setNodeStatus('a', 'skipped');
    expect(a.getAttribute('aria-description')).toBe('Atlandı');
  });

  it('finds the connections of a node and the nodes at their other ends, followed in a getter', async () => {
    const nodes: DiagramNode[] = [
      { id: 'start', x: 0, y: 0 },
      { id: 'check', x: 200, y: 0 },
      { id: 'yes', x: 400, y: 0 },
      { id: 'no', x: 400, y: 200 },
    ];
    const edges: DiagramEdge[] = [
      { id: '1', source: 'start', target: 'check' },
      { id: '2', source: 'check', sourcePort: 'yes', target: 'yes' },
      { id: '3', source: 'check', sourcePort: 'no', target: 'no' },
      { id: '4', source: 'no', target: 'check' },
    ];
    const diagram = make({ nodes, edges });
    await settle(diagram as Diagram<DiagramNode>);

    const ids = (list: { id: string }[]) => list.map((item) => item.id);
    expect(ids(diagram.edgesOf('check'))).toEqual(['1', '2', '3', '4']);
    expect(ids(diagram.edgesOf('check', { direction: 'out' }))).toEqual(['2', '3']);
    expect(ids(diagram.edgesOf('check', { direction: 'in' }))).toEqual(['1', '4']);
    expect(ids(diagram.edgesOf('check', { direction: 'out', port: 'no' }))).toEqual(['3']);
    expect(ids(diagram.nodesOf('check', { direction: 'out' }))).toEqual(['yes', 'no']);
    expect(ids(diagram.nodesOf('check', { direction: 'in' }))).toEqual(['start', 'no']);
    expect(ids(diagram.nodesOf('check'))).toEqual(['start', 'yes', 'no']);

    const seen: string[][] = [];
    const stop = effect(() => {
      seen.push(ids(diagram.nodesOf('check', { direction: 'out' })));
    });
    // Changed in place and read again, or connected by the diagram: what reads them follows.
    edges.push({ id: '5', source: 'check', target: 'start' });
    diagram.refresh();
    diagram.connect({ source: 'check', target: 'yes', sourcePort: 'yes' });
    await tick();
    stop();
    expect(seen.at(-1)).toEqual(['yes', 'no', 'start']);
    expect(seen.length).toBeGreaterThan(1);
  });

  it('draws a card: its icon, title, subtitle, body, and a row for each labeled port beside it', async () => {
    type Step = DiagramCardNode & { condition?: string };
    const node = reactive({
      id: 'decide',
      x: 0,
      y: 0,
      text: 'Late?',
      kind: 'decision',
      subtitle: 'Checks the due day',
      condition: 'item.dueOn < today()',
    } as Step) as Step;
    const kinds = {
      decision: cardKind<Step>({
        icon: () => glyph('split'),
        ports: [
          { id: 'in', side: 'left', direction: 'target', label: 'Order' },
          { id: 'yes', side: 'right', direction: 'source', label: 'Yes' },
          { id: 'no', side: 'right', direction: 'source', label: 'No' },
          { id: 'top', side: 'top', label: 'Not a row' },
        ],
        body: (context) => {
          const code = glyph('dash');
          code.class.add('test-body');
          code.attr.add({ 'data-condition': context.node.condition ?? '' });
          return code;
        },
        update: (context) => context.host.controls.items[0].attr.add({ 'data-condition': context.node.condition ?? '' }),
      }),
    };
    const diagram = make<Step>({ nodes: [node, { id: 'plain', x: 300, y: 0, kind: 'card', text: 'Plain' }], kinds });
    await settle(diagram as unknown as Diagram<DiagramNode>);

    const el = nodeEl(diagram as unknown as Diagram<DiagramNode>, 'decide');
    expect(el.classList.contains('mx-diagram__card')).toBe(true);
    expect(el.querySelector('.mx-diagram__card-title')!.textContent).toBe('Late?');
    expect(el.querySelector('.mx-diagram__card-subtitle')!.textContent).toBe('Checks the due day');
    expect(el.querySelector('.mx-diagram__card-icon .mx-glyph')!.getAttribute('data-icon')).toBe('split');
    expect(el.querySelector('.mx-diagram__card-body .test-body')!.getAttribute('data-condition')).toBe('item.dueOn < today()');
    const rows = (side: string) => [...el.querySelectorAll(`.mx-diagram__card-${side} > .mx-diagram__card-port`)].map((r) => r.textContent);
    expect(rows('ins')).toEqual(['Order']);
    expect(rows('outs')).toEqual(['Yes', 'No']);
    expect(el.querySelector<HTMLElement>('.mx-diagram__port[data-port="top"]')!.title).toBe('Not a row');

    node.condition = 'false';
    node.subtitle = '';
    diagram.refresh();
    expect(el.querySelector('.mx-diagram__card-body .test-body')!.getAttribute('data-condition')).toBe('false');
    expect(el.querySelector('.mx-diagram__card-subtitle')).toBeNull();

    // The card every diagram knows: no icon, no body, no rows.
    const plain = nodeEl(diagram as unknown as Diagram<DiagramNode>, 'plain');
    expect(plain.querySelector('.mx-diagram__card-title')!.textContent).toBe('Plain');
    expect(plain.querySelector('.mx-diagram__card-body')).toBeNull();
    expect(plain.querySelector('.mx-diagram__card-ports')).toBeNull();
  });

  it('keeps the rows of a card in the order of its ports when they change, each port keeping its row', async () => {
    const node: DiagramNode = {
      id: 'n',
      x: 40,
      y: 40,
      kind: 'step',
      text: 'Step',
      ports: [
        { id: 'in', side: 'left', direction: 'target' },
        { id: 'a', side: 'right', direction: 'source', label: 'A' },
        { id: 'c', side: 'right', direction: 'source', label: 'C' },
      ],
    };
    const diagram = make({ nodes: [node], kinds: { step: cardKind({}) } });
    await settle(diagram);
    const el = nodeEl(diagram, 'n');
    const rows = (side: string) => [...el.querySelectorAll(`.mx-diagram__card-${side} > .mx-diagram__card-port`)];
    const texts = (side: string) => rows(side).map((r) => r.textContent);
    expect(texts('outs')).toEqual(['A', 'C']);
    const [a, c] = rows('outs');

    // B goes between A and C, then away again.
    const ports = node.ports!;
    node.ports = [ports[0], ports[1], { id: 'b', side: 'right', direction: 'source', label: 'B' }, ports[2]];
    diagram.refresh();
    expect(texts('outs')).toEqual(['A', 'B', 'C']);
    expect(rows('outs')[0]).toBe(a);
    expect(rows('outs')[2]).toBe(c);
    node.ports = ports;
    diagram.refresh();
    expect(texts('outs')).toEqual(['A', 'C']);

    // C before A; then A on the left, after the way in.
    node.ports = [ports[0], ports[2], ports[1]];
    diagram.refresh();
    expect(texts('outs')).toEqual(['C', 'A']);
    expect(rows('outs')).toEqual([c, a]);
    node.ports = [{ ...ports[0], label: 'In' }, { ...ports[1], side: 'left' }, ports[2]];
    diagram.refresh();
    expect(texts('ins')).toEqual(['In', 'A']);
    expect(texts('outs')).toEqual(['C']);
  });
});
