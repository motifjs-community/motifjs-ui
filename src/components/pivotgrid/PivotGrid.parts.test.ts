import { errorHandler } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; customer: string; city: string; month: number; amount: number; bonus: number | null };

/** 1,000 customers in 4 cities, over 12 months; no bonus in City 0. */
const SALES: Sale[] = Array.from({ length: 6000 }, (_, i) => ({ id: i + 1, customer: `C${String(i % 1000).padStart(4, '0')}`, city: `City ${i % 4}`, month: 1 + (i % 12), amount: (i * 7) % 50, bonus: i % 4 ? i % 9 : null }));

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
  /** While set, the server holds the members until it settles. */
  gate: Promise<void> | null = null;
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
    const asked = `members ${o.slices.map((s) => `${s.skip ?? 0}+${s.take ?? 'all'}`).join(',')}${o.find?.length ? ' find' : ''}${o.nonEmpty ? ' nonEmpty' : ''}`;
    this.asked.push(asked);
    if (this.gate) await this.gate;
    if (o.signal?.aborted) this.dropped.push(asked);
    return data.pivotMembers(SALES, o, this.evaluateContext);
  }
  protected override async loadPivotChildCounts(o: data.PivotCountsOptions<Sale>): Promise<unknown> {
    this.asked.push('counts');
    const r = data.pivotCounts(SALES, o, this.evaluateContext);
    return { counts: o.paths.map((path) => ({ path, count: r.childCount(path) })) };
  }
  protected override async loadPivotCellGroups(o: data.PivotCellsOptions<Sale>): Promise<unknown> {
    this.asked.push(`cells ${o.rowPaths.length}x${o.columnPaths.length}${o.running ? ' running' : ''}`);
    // As a server answers: the crossings some row falls in, with the running totals asked for.
    return data.pivotCellGroups(SALES, o, this.evaluateContext);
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

/** Waits until a test holds, a little at a time; fails after five seconds. */
async function until(test: () => boolean) {
  for (let i = 0; i < 500 && !test(); i++) await wait(10);
  expect(test()).toBe(true);
}

const scrollTo = (grid: PivotGrid<Sale>, row: number) => {
  Object.defineProperty(grid.viewport.element, 'scrollTop', { configurable: true, get: () => row * 30 });
  grid.viewport.element.dispatchEvent(new Event('scroll'));
};

const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);

/** The rows and cells that wait for what they show. */
const loading = (grid: PivotGrid<Sale>) => grid.body.element.querySelectorAll('[data-loading], .mx-pivot-grid__row[data-kind="loading"]').length;

/** Whether the rows drawn are past the first thousand lines. */
const farDown = (grid: PivotGrid<Sale>) => [...grid.body.element.querySelectorAll('.mx-pivot-grid__row')].some((r) => Number(r.getAttribute('aria-rowindex')) > 1000);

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

  it('places members open by default by the counts of their parts where the server counts them, never reading every one', async () => {
    class Counting extends Server {
      protected override backendCapabilities(): data.Capabilities {
        return { ...super.backendCapabilities(), pivotBlocks: true };
      }
      protected override async loadPivotBlockCounts(o: data.PivotBlocksOptions<Sale>): Promise<unknown> {
        this.asked.push(`blocks ${o.parents.length}`);
        return data.pivotBlocks(SALES, o, this.evaluateContext);
      }
    }
    // Every city open, every customer open (250 a city), their months below.
    const fields: PivotGridField<Sale>[] = [
      { field: 'city', title: 'City', area: 'row', expanded: true },
      { field: 'customer', title: 'Customer', area: 'row', expanded: true },
      { field: 'month', title: 'Month', type: 'number', area: 'row' },
      { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
    ];
    const server = new Counting();
    const grid = mount(new PivotGrid<Sale>({ dataSource: new data.DataSource<Sale, number>({ adapter: server }), fields, rowHeight: 30, locale: 'en-US' } as PivotGridProps<Sale>));
    const memory = mount(new PivotGrid<Sale>({ data: SALES, fields, rowHeight: 30, locale: 'en-US' } as PivotGridProps<Sale>));
    for (const g of [grid, memory]) {
      Object.defineProperty(g.viewport.element, 'clientWidth', { configurable: true, get: () => 900 });
      Object.defineProperty(g.viewport.element, 'clientHeight', { configurable: true, get: () => 400 });
      (g as unknown as { askMeasure(): void }).askMeasure();
    }
    await settle();
    // The cities in one part with what stands below each, then the counts of the customers' parts of the city in view.
    expect(server.asked.filter((a) => a.startsWith('blocks'))).toEqual(['blocks 1']);
    expect(server.asked.filter((a) => a.includes('+all'))).toEqual([]);
    expect(grid.viewport.element.getAttribute('aria-rowcount')).toBe(memory.viewport.element.getAttribute('aria-rowcount'));
    await until(() => rows(grid).length > 0 && rows(grid).every((r) => !r.includes('…')) && loading(grid) === 0);
    expect(rows(grid).slice(0, 8)).toEqual(rows(memory).slice(0, 8));
    // Far down, the parts there are read and laid out as in memory.
    scrollTo(grid, 20000);
    scrollTo(memory, 20000);
    // The scroll is taken a moment later, and the parts there come later still: wait for rows far down, read.
    await until(() => [grid, memory].every((g) => farDown(g) && loading(g) === 0));
    await settle();
    expect(rows(grid).slice(2, 8)).toEqual(rows(memory).slice(2, 8));
    expect(server.asked.filter((a) => a.includes('+all'))).toEqual([]);
    await grid.dispose();
    await memory.dispose();
  });

  it('asks for the members that are not empty with showEmptyRows and showEmptyColumns off', async () => {
    const fields: PivotGridField<Sale>[] = [...FIELDS.slice(0, 2), { field: 'bonus', title: 'Bonus', type: 'number', area: 'data', summaryType: 'max' }];
    const { grid, server } = await make({ fields, showEmptyRows: false, showEmptyColumns: false });
    expect(server.asked).toEqual(['members 0+100 nonEmpty', 'members 0+40 nonEmpty', 'cells 100x9']);
    // The 250 customers of City 0 are left out, and the months only it sells in (January, May and September).
    expect([grid.viewport.element.getAttribute('aria-rowcount'), grid.viewport.element.getAttribute('aria-colcount')]).toEqual(['752', '11']);
    expect(rows(grid).slice(0, 4).map((r) => r.split(' | ')[0])).toEqual(['C0001', 'C0002', 'C0003', 'C0005']);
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
    // The server holds its answer: on a busy machine the scroll stops, and the part comes, before the test looks.
    let open!: () => void;
    server.gate = new Promise((done) => (open = done));
    scrollTo(grid, 600);
    // Asked for only once the scroll stops.
    expect(server.asked.length).toBe(asked);
    await settled();
    // The lines in view wait: they read as loading until their part comes.
    expect(grid.body.element.querySelectorAll('.mx-pivot-grid__row[data-kind="loading"]').length).toBeGreaterThan(0);
    await until(() => server.asked.slice(asked).some((a) => a.startsWith('members') && a.includes('600+100')));
    open();
    await until(() => rows(grid).some((r) => r.startsWith('C0600')));
    await settle();
    expect(rows(grid).some((r) => r.startsWith('C0600'))).toBe(true);
    expect(grid.body.element.querySelectorAll('.mx-pivot-grid__row[data-kind="loading"]').length).toBe(0);
    await grid.dispose();
  });

  it('lets go of the parts on their way when the view moves far from them, and reads those it reaches', async () => {
    const { grid, server } = await make();
    let open!: () => void;
    server.gate = new Promise((done) => (open = done));
    scrollTo(grid, 600);
    // The scroll stopped: the parts around customer 600 are on their way when the view moves on.
    await until(() => server.asked.some((a) => /^members .*600\+100/.test(a)));
    scrollTo(grid, 900);
    await until(() => server.asked.some((a) => /^members .*900\+100/.test(a)));
    open();
    await until(() => rows(grid).some((r) => r.startsWith('C0900')));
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

  it('works out display calculations in parts: what they need is read with the values in view, running totals with them', async () => {
    const whole = data.queryPivot(SALES, { rows: [{ field: 'customer' }], columns: [{ field: 'month' }], measures: [{ type: 'sum', field: 'amount' }] }, { locale: 'en-US' });
    const v = (customer: string, month?: number) => {
      const row = whole.rows.children!.find((r) => r.key === customer)!;
      const column = month === undefined ? whole.columns : whole.columns.children!.find((c) => c.key === month)!;
      return whole.values(row, column)?.[0] as number | undefined;
    };
    const both = (a: number | undefined, b: number | undefined, f: (a: number, b: number) => number) => (a === undefined || b === undefined ? undefined : f(a, b));
    const shown = async (more: Partial<PivotGridField<Sale>>, customer: Partial<PivotGridField<Sale>> = {}) => {
      const { grid, server } = await make({ cellSelection: 'multiple', fields: [{ ...FIELDS[0], ...customer }, FIELDS[1], { ...FIELDS[2], ...more }] });
      grid.selectCells({ rowPath: ['C0001'], columnPath: [1] }, { rowPath: ['C0001'], columnPath: [4] });
      const values = grid.selectedCells.map((c) => c.value);
      await grid.dispose();
      return { values, asked: server.asked };
    };
    const months = [1, 2, 3, 4];
    const share = await shown({ summaryDisplayMode: 'percentOfRowTotal' });
    expect(share.values).toEqual(months.map((m) => both(v('C0001', m), v('C0001'), (a, b) => a / b)));
    // Down the rows: C0001 after C0000.
    const change = await shown({ summaryDisplayMode: 'absoluteVariation', displayAlong: 'row' });
    expect(change.values).toEqual(months.map((m) => both(v('C0001', m), v('C0000', m), (a, b) => a - b)));
    const running = await shown({ runningTotal: 'row' });
    expect(running.values).toEqual(months.map((m) => [v('C0000', m), v('C0001', m)].reduce<number | undefined>((sum, x) => (x === undefined ? sum : (sum ?? 0) + x), undefined)));
    // The running totals come from the data layer with the values, in one request.
    expect(running.asked.filter((a) => a.startsWith('cells'))).toEqual([expect.stringMatching(/^cells \d+x\d+ running$/)]);
    // Customers to be ordered by their texts are read in parts all the same, in the server's order: development hears of it.
    const development = vi.spyOn(errorHandler, 'isDevelopment').mockReturnValue(true);
    const report = vi.spyOn(errorHandler, 'reportSuppressed').mockImplementation(() => {});
    const byText = await shown({ runningTotal: 'row' }, { sortBy: 'text' });
    expect(byText.values).toEqual(running.values);
    expect(byText.asked.filter((a) => a.includes('+all'))).toEqual([]);
    expect(report).toHaveBeenCalledWith('PivotGrid', expect.objectContaining({ message: expect.stringContaining("in the server's order") }));
    development.mockRestore();
    report.mockRestore();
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
