import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; customer: string; city: string; month: number; amount: number };

/** 1,000 customers in 4 cities, over 12 months. */
const SALES: Sale[] = Array.from({ length: 6000 }, (_, i) => ({ id: i + 1, customer: `C${String(i % 1000).padStart(4, '0')}`, city: `City ${i % 4}`, month: 1 + (i % 12), amount: (i * 7) % 50 }));

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'customer', title: 'Customer', area: 'row' },
  { field: 'month', title: 'Month', type: 'number', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

/** A server that computes the parts of pivots, and never a whole one: it tells what it was asked. */
class Server extends data.ArrayAdapter<Sale, number> {
  readonly asked: string[] = [];
  /** The parts of members let go of while the server computed them. */
  readonly dropped: string[] = [];
  /** How long the server takes for the members, in ms. */
  slow = 0;
  constructor() {
    super({ data: SALES, key: 'id', locale: 'en-US' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true, pivotWindow: true };
  }
  protected override loadPivotGroups(): Promise<unknown> {
    this.asked.push('whole');
    return Promise.reject(new Error('no whole pivots here'));
  }
  protected override async loadPivotMemberSlices(o: data.PivotMembersOptions<Sale>): Promise<unknown> {
    const asked = `members ${o.slices.map((s) => `${s.skip ?? 0}+${s.take ?? 'all'}`).join(',')}${o.find?.length ? ' find' : ''}`;
    this.asked.push(asked);
    if (this.slow) await new Promise((done) => setTimeout(done, this.slow));
    if (o.signal?.aborted) this.dropped.push(asked);
    return data.pivotMembers(SALES, o, this.evaluateContext);
  }
  protected override async loadPivotChildCounts(o: data.PivotCountsOptions<Sale>): Promise<unknown> {
    this.asked.push('counts');
    const r = data.pivotCounts(SALES, o, this.evaluateContext);
    return { counts: o.paths.map((path) => ({ path, count: r.childCount(path) })) };
  }
  protected override async loadPivotCellGroups(o: data.PivotCellsOptions<Sale>): Promise<unknown> {
    this.asked.push(`cells ${o.rowPaths.length}x${o.columnPaths.length}`);
    const r = data.pivotCells(SALES, o, this.evaluateContext);
    // As a server answers: the crossings some row falls in.
    return o.rowPaths.flatMap((rows) => o.columnPaths.filter((columns) => r.count(rows, columns) > 0).map((columns) => ({ rows, columns, count: r.count(rows, columns), values: r.values(rows, columns) })));
  }
}

const settle = async () => {
  for (let i = 0; i < 8; i++) await settled();
};

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const server = new Server();
  const grid = mount(new PivotGrid<Sale>({ dataSource: new data.DataSource<Sale, number>({ adapter: server }), fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settle();
  return { grid, server };
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const scrollTo = (grid: PivotGrid<Sale>, row: number) => {
  Object.defineProperty(grid.viewport.element, 'scrollTop', { configurable: true, get: () => row * 30 });
  grid.viewport.element.dispatchEvent(new Event('scroll'));
};

const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid read in parts', () => {
  it('reads the parts in view from a source that computes them, never the whole pivot', async () => {
    const { grid, server } = await make();
    // The first view in three requests: the first part of each axis with its number, then the values of those parts:
    // 100 customers by the 12 months (their totals came with them).
    expect(server.asked).toEqual(['members 0+100', 'members 0+40', 'cells 100x12']);
    // 1,000 customers and the grand total under a header row; 12 months and the grand total across.
    expect([grid.viewport.element.getAttribute('aria-rowcount'), grid.viewport.element.getAttribute('aria-colcount')]).toEqual(['1002', '14']);
    const whole = data.queryPivot(SALES, { rows: [{ field: 'customer' }], columns: [{ field: 'month' }], measures: [{ type: 'sum', field: 'amount' }] }, { locale: 'en-US' });
    const shown = (member: data.PivotMember) => [String(member.key), ...whole.columns.children!.slice(0, 4).map((m) => String(whole.values(member, m)?.[0] ?? ''))];
    // C0001 has sales in February, June and October.
    expect(rows(grid)[1].split(' | ').slice(0, 5)).toEqual(shown(whole.rows.children![1]));
    // A part of 100 customers, and the cells of those drawn: no member past them is asked for.
    expect(server.asked.filter((a) => a.startsWith('members')).every((a) => !a.includes('+all'))).toBe(true);
    expect(grid.body.element.querySelectorAll('[data-loading]').length).toBe(0);
    await grid.dispose();
  });

  it('reads whole parts of lines, so a scroll within those read asks for nothing', async () => {
    const { grid, server } = await make();
    const asked = server.asked.length;
    for (const row of [5, 15, 30]) {
      scrollTo(grid, row);
      await settle();
    }
    expect(server.asked.slice(asked)).toEqual([]);
    // Half a part before its end, the next part is read with its values.
    scrollTo(grid, 45);
    await settle();
    expect(server.asked.slice(asked)).toEqual(['members 100+100', 'cells 100x12']);
    await grid.dispose();
  });

  it('reads the part a far scroll reaches once the scroll stops, and draws it', async () => {
    const { grid, server } = await make();
    const asked = server.asked.length;
    scrollTo(grid, 600);
    await settled();
    // The lines in view wait: they read as loading until their part comes, once the scroll stops.
    expect(grid.body.element.querySelectorAll('.mx-pivot-grid__row[data-kind="loading"]').length).toBeGreaterThan(0);
    await wait(200);
    await settle();
    expect(server.asked.slice(asked).some((a) => a.startsWith('members') && a.includes('600+100'))).toBe(true);
    expect(rows(grid).some((r) => r.startsWith('C0600'))).toBe(true);
    expect(grid.body.element.querySelectorAll('.mx-pivot-grid__row[data-kind="loading"]').length).toBe(0);
    await grid.dispose();
  });

  it('lets go of the parts on their way when the view moves far from them, and reads those it reaches', async () => {
    const { grid, server } = await make();
    server.slow = 400;
    scrollTo(grid, 600);
    // The scroll stopped: the parts around customer 600 are on their way when the view moves on.
    await wait(160);
    scrollTo(grid, 900);
    await wait(1000);
    await settle();
    expect(server.dropped).toEqual([expect.stringMatching(/^members .*600\+100/)]);
    expect(server.asked.at(-2)).toMatch(/^members .*900\+100/);
    // Let go of is no failure.
    expect(grid.status).toBe('ready');
    expect(rows(grid).some((r) => r.startsWith('C0900'))).toBe(true);
    expect(grid.body.element.querySelectorAll('.mx-pivot-grid__row[data-kind="loading"]').length).toBe(0);
    await grid.dispose();
  });

  it('opens a member of a field with a level below: its children are counted and read as they come into view', async () => {
    const fields: PivotGridField<Sale>[] = [{ field: 'city', title: 'City', area: 'row' }, { field: 'customer', title: 'Customer', area: 'row' }, ...FIELDS.slice(1)];
    const { grid, server } = await make({ fields });
    expect(grid.viewport.element.getAttribute('aria-rowcount')).toBe('6');
    const opened: string[] = [];
    grid.onExpanded((e) => opened.push(String(e.path)));
    const before = server.asked.length;
    [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes('City 1'))!.click();
    await settle();
    // City 1's 250 customers, its total line, and the members around it: its first part came with their number.
    expect([opened, grid.viewport.element.getAttribute('aria-rowcount')]).toEqual([['City 1'], String(6 + 250 + 1)]);
    expect(server.asked.slice(before)).toContain('members 0+100');
    expect(server.asked).not.toContain('counts');
    expect(rows(grid).some((r) => r.includes('C0001'))).toBe(true);
    await grid.dispose();
  });

  it('copies the ranges once their cells are read, and tells when they are too many', async () => {
    const { grid } = await make({ cellSelection: 'multiple' });
    expect(grid.selectCells({ rowPath: ['C0001'], columnPath: [1] }, { rowPath: ['C0002'], columnPath: [2] })).toBe(true);
    const text = await grid.copy();
    const whole = data.queryPivot(SALES, { rows: [{ field: 'customer' }], columns: [{ field: 'month' }], measures: [{ type: 'sum', field: 'amount' }] }, { locale: 'en-US' });
    const at = (c: string, m: number) => String(whole.values(whole.rows.children!.find((r) => r.key === c)!, whole.columns.children!.find((r) => r.key === m)!)?.[0] ?? '');
    expect(text.split('\r\n')).toEqual(['Customer\t1\t2', `C0001\t${at('C0001', 1)}\t${at('C0001', 2)}`, `C0002\t${at('C0002', 1)}\t${at('C0002', 2)}`]);
    // Every cell: past 100,000 nothing is copied. Here 1,001 lines by 13 are few enough.
    grid.selectCells({ rowPath: ['C0000'], columnPath: [1] }, { rowPath: [], columnPath: [], rowKind: 'grand', columnKind: 'grand' });
    expect((await grid.copy()).split('\r\n').length).toBe(1002);
    await grid.dispose();
  });
});
