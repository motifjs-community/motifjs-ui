import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import type { PivotGridField } from '../pivot-grid-field';
import { PivotAxisWindow, type PivotAxisSource, type PivotWindowHeader, type PivotWindowLine } from './PivotAxisWindow';
import { PivotCellWindow } from './PivotCellWindow';
import { PivotExpansion } from './PivotExpansion';
import { PivotFields } from './PivotFields';
import { PivotLayout, type PivotLayoutOptions } from './PivotLayout';

type Sale = { region: string | null; city: string; product: string; amount: number; score: number | null };

const REGIONS = ['East', 'West', 'North', 'South', null];
const CITIES = ['Ankara', 'Bursa', 'İzmir', 'Konya', 'Van'];
const PRODUCTS = ['Tea', 'Coffee', 'Figs'];
// Every city in every region, a different number of sales in each; no score in the West, nor for figs.
const SALES: Sale[] = Array.from({ length: 90 }, (_, i) => ({
  region: REGIONS[i % 5],
  city: CITIES[(i * 3 + Math.floor(i / 5)) % 5],
  product: PRODUCTS[(i * 7) % 3],
  amount: (i * 37) % 101,
  score: i % 5 === 1 || (i * 7) % 3 === 2 ? null : (i * 13) % 17,
}));
const ctx: data.EvaluateContext = { locale: 'en-US' };
const LAYOUT: PivotLayoutOptions = { rowHeaderLayout: 'tabular', dataFieldArea: 'column', showRowTotals: true, showColumnTotals: true, showRowGrandTotals: true, showColumnGrandTotals: true, showTotalsPrior: 'none' };

/** A source over the sales in memory, counting what it is asked. */
function sourceOf(measures: readonly data.PivotMeasure<any>[], nonEmpty = false) {
  const asked = { members: 0, counts: 0, find: 0, blocks: 0, whole: 0 };
  const source: PivotAxisSource<Sale> = {
    members: async (levels, slices, more) => {
      asked.members++;
      if (more.find) asked.find++;
      if (slices.some((s) => s.take === undefined)) asked.whole++;
      return data.pivotMembers(SALES, { levels, slices, measures, ...more, ...(nonEmpty ? { nonEmpty } : {}) }, ctx);
    },
    counts: async (levels, paths) => {
      asked.counts++;
      return data.pivotCounts(SALES, { levels, paths }, ctx);
    },
    blocks: async (levels, parents, size, depth, more) => {
      asked.blocks++;
      return data.pivotBlocks(SALES, { levels, parents, size, depth, measures, ...more, ...(nonEmpty ? { nonEmpty } : {}) }, ctx);
    },
  };
  return { source, asked };
}

interface Case {
  fields: PivotGridField<Sale>[];
  layout?: Partial<PivotLayoutOptions>;
  open?: { path: unknown[]; open: boolean }[];
  /** The levels opened whole, from the top. */
  whole?: number[];
  block?: number;
  /** The source counts the parts of members open by default (the default); `false` as a backend that does not. */
  counts?: boolean;
}

/** The whole layout `PivotLayout` gives, and the window over the same fields, read to its end. */
async function both(c: Case) {
  const fields = new PivotFields<Sale>(c.fields);
  const expansion = new PivotExpansion();
  for (const level of c.whole ?? []) expansion.setAll('row', true, level);
  for (const e of c.open ?? []) expansion.set('row', e.path, e.open);
  const options = { ...LAYOUT, ...c.layout };
  const result = data.queryPivot(SALES, fields.options(true, true), ctx);
  const collator = new Intl.Collator('en-US');
  const text = (_: unknown, m: data.PivotMember) => String(m.key ?? '');
  const layout = new PivotLayout(result, fields, expansion, options, text, collator);
  const measures = fields.options(true, true).measures ?? [];
  const { source, asked } = sourceOf(measures, options.showEmptyRows === false);
  const here = layout.measuresOn('row');
  const window = new PivotAxisWindow<Sale>(
    {
      levels: fields.rows.map((l, i) => ({
        level: fields.level(l),
        totals: options.showRowTotals && l.field.showTotals !== false,
        open: (c.whole ?? []).includes(i),
        summary: fields.dataIndex(l.field.sortBySummaryField) >= 0 ? { measure: fields.dataIndex(l.field.sortBySummaryField) } : undefined,
        order: l.field.compare
          ? (a, b) => {
              if (a.key === null || b.key === null) return a.key === null ? (b.key === null ? 0 : 1) : -1;
              const n = l.field.compare!(a.key, b.key);
              return l.field.sortOrder === 'desc' ? -n : n;
            }
          : undefined,
      })),
      unit: here ? fields.data.length : 1,
      prior: options.showTotalsPrior === 'both' || options.showTotalsPrior === 'rows',
      tree: options.rowHeaderLayout === 'tree',
      grand: options.showRowGrandTotals || !fields.rows.length,
      block: c.block ?? 2,
      cacheBlocks: 1000,
      explicit: c.open ?? [],
      emptyParents: options.showEmptyRows === false && c.fields.some((f) => f.summaryType === 'custom'),
      counts: c.counts ?? true,
    },
    source,
  );
  await window.prepare();
  return { layout, window, asked };
}

const lineText = (l: PivotWindowLine) => `${l.kind}|${JSON.stringify(l.member.path)}|${l.measure}|${l.position}`;
const headText = (h: PivotWindowHeader) => `${h.line}+${h.span}|${h.depth}+${h.depthSpan}|${h.kind}|${JSON.stringify(h.member.path)}|${h.measure}|${h.open}`;

async function expectSame(c: Case) {
  const { layout, window } = await both(c);
  await window.want(0, window.length);
  expect(window.lines(0, window.length).map(lineText)).toEqual(layout.rows.map(lineText));
  expect(window.headers(0, window.length).map(headText).sort()).toEqual(layout.rowHeaders.map(headText).sort());
  expect(window.depth).toBe(layout.rowDepth);
}

const region: PivotGridField<Sale> = { field: 'region', area: 'row' };
const city: PivotGridField<Sale> = { field: 'city', area: 'row' };
const product: PivotGridField<Sale> = { field: 'product', area: 'row' };
const amount: PivotGridField<Sale> = { field: 'amount', area: 'data', summaryType: 'sum' };
const count: PivotGridField<Sale> = { name: 'n', field: 'amount', area: 'data', summaryType: 'count' };
const score: PivotGridField<Sale> = { field: 'score', area: 'data', summaryType: 'avg' };
// A value over ten rows or more: a region (18 rows) has one, its cities and products (fewer rows) none.
const many: PivotGridField<Sale> = {
  name: 'many',
  area: 'data',
  summaryType: 'custom',
  calculateCustomSummary: (info) => {
    if (info.summaryProcess === 'start') info.totalValue = 0;
    else if (info.summaryProcess === 'calculate') info.totalValue = (info.totalValue as number) + 1;
    else if ((info.totalValue as number) < 10) info.totalValue = null;
  },
};

describe('PivotAxisWindow', () => {
  it('lays out the lines and headers PivotLayout lays out, read to the end', async () => {
    await expectSame({ fields: [region, city, amount], open: [{ path: ['South'], open: true }] });
    await expectSame({ fields: [region, city, amount], open: [{ path: ['South'], open: true }, { path: [null], open: true }], layout: { showTotalsPrior: 'rows' } });
    await expectSame({ fields: [region, city, amount], open: [{ path: ['East'], open: true }], layout: { showRowTotals: false, showRowGrandTotals: false } });
    await expectSame({ fields: [amount] });
  });

  it('in the tree layout, with totals before or after, and with the data fields along the rows', async () => {
    await expectSame({ fields: [region, city, amount], open: [{ path: ['West'], open: true }], layout: { rowHeaderLayout: 'tree' } });
    await expectSame({ fields: [region, city, amount], open: [{ path: ['West'], open: true }], layout: { rowHeaderLayout: 'tree', showTotalsPrior: 'rows' } });
    await expectSame({ fields: [region, city, amount, count], open: [{ path: ['North'], open: true }], layout: { dataFieldArea: 'row' } });
    await expectSame({ fields: [region, city, amount, count], open: [{ path: ['North'], open: true }], layout: { dataFieldArea: 'row', rowHeaderLayout: 'tree', showTotalsPrior: 'rows' } });
  });

  it('with a level opened whole and a member closed one by one, three levels deep', async () => {
    await expectSame({ fields: [region, city, product, amount], whole: [0], open: [{ path: ['East'], open: false }, { path: ['South', 'Bursa'], open: true }] });
    await expectSame({ fields: [region, city, product, amount], whole: [0, 1], open: [{ path: ['West', 'Konya'], open: false }], layout: { rowHeaderLayout: 'tree' } });
  });

  it('leaves out the members whose data fields are all empty with showEmptyRows: false, as PivotLayout does', async () => {
    const hide = { showEmptyRows: false };
    const deep = [{ path: ['South'], open: true }, { path: ['South', 'Van'], open: true }];
    await expectSame({ fields: [region, city, product, score], open: deep, layout: hide });
    await expectSame({ fields: [region, city, product, score], whole: [0, 1], layout: hide });
    await expectSame({ fields: [region, city, product, score], whole: [0], open: [{ path: ['East', 'Ankara'], open: true }], layout: { ...hide, rowHeaderLayout: 'tree' } });
    // A member whose children are all left out stands as one that does not open, and stays so.
    await expectSame({ fields: [region, city, product, many], open: deep, layout: hide });
    await expectSame({ fields: [region, city, product, many], whole: [0, 1], layout: hide });
    const { window } = await both({ fields: [region, city, product, many], open: deep, layout: hide });
    const length = window.length;
    await window.setOpen(['South', 'Van'], true);
    expect(window.length).toBe(length);
  });

  it('ordered by a data field on the data layer and by the field own order here', async () => {
    await expectSame({ fields: [{ ...region, sortBySummaryField: 'amount', sortOrder: 'desc' }, city, amount], open: [{ path: ['South'], open: true }] });
    const backwards = (a: unknown, b: unknown) => String(b).localeCompare(String(a));
    await expectSame({ fields: [region, { ...city, compare: backwards }, amount], open: [{ path: ['South'], open: true }, { path: ['East'], open: true }] });
  });

  it('finds a member opened one by one deep under a member read in parts, and reads only the parts in view', async () => {
    const c: Case = { fields: [region, city, product, amount], open: [{ path: ['South'], open: true }, { path: ['South', 'Konya'], open: true }], block: 2 };
    const { layout, window, asked } = await both(c);
    // South among the top members, Konya among South's children: one request a level.
    expect([asked.find, window.length]).toEqual([2, layout.rows.length]);
    // Laid out: the first part of each member counted came with its number; the others wait.
    expect([asked.counts, window.lines(0, 2).map((l) => l.member.path)]).toEqual([0, [['East'], ['North']]]);
    expect(window.lines(0, window.length).filter((l) => l.kind === 'loading').length).toBeGreaterThan(0);
    const members = asked.members;
    await window.want(0, 2);
    expect(asked.members - members).toBe(0);
    await window.want(0, window.length);
    expect(window.lines(0, window.length).map(lineText)).toEqual(layout.rows.map(lineText));
  });

  it('opens and closes a member after it was laid out, as a new layout would', async () => {
    const c: Case = { fields: [region, city, product, amount], open: [{ path: ['South'], open: true }] };
    const { window } = await both(c);
    await window.want(0, window.length);
    await window.setOpen(['South', 'Ankara'], true);
    await window.want(0, window.length);
    const opened = await both({ ...c, open: [...c.open!, { path: ['South', 'Ankara'], open: true }] });
    await opened.window.want(0, opened.window.length);
    expect(window.lines(0, window.length).map(lineText)).toEqual(opened.layout.rows.map(lineText));
    await window.setOpen(['South'], false);
    const closed = await both({ ...c, open: [] });
    expect(window.length).toBe(closed.layout.rows.length);
  });

  it('finds the place of a line by its key, a member not read yet by its place, a pinned member through the cache', async () => {
    const keyOf = (l: PivotWindowLine) => `${l.kind === 'total' || l.kind === 'grand' ? l.kind : 'member'}|${JSON.stringify(l.member.path)}|${l.measure}`;
    for (const layout of [{}, { rowHeaderLayout: 'tree' as const, showTotalsPrior: 'rows' as const }, { dataFieldArea: 'row' as const }]) {
      const { window } = await both({ fields: [region, city, product, amount, count], open: [{ path: ['South'], open: true }, { path: ['South', 'Konya'], open: true }], layout, block: 2 });
      const waiting = window.lines(0, window.length).map((l, i) => [i, keyOf(l)] as const);
      expect(waiting.filter(([i, key]) => window.indexOf(key) !== i)).toEqual([]);
      await window.want(0, window.length);
      const read = window.lines(0, window.length).map((l, i) => [i, keyOf(l)] as const);
      expect(read.filter(([i, key]) => window.indexOf(key) !== i)).toEqual([]);
      // The keys of members not read stay good once they are read.
      expect(waiting.filter(([i, key]) => window.indexOf(key) !== i)).toEqual([]);
    }
    const { window } = await both({ fields: [region, city, amount], open: [{ path: ['South'], open: true }], block: 1 });
    (window as unknown as { options: { cacheBlocks: number } }).options.cacheBlocks = 1;
    await window.want(0, 1);
    const east = keyOf(window.line(0));
    window.pin([east]);
    await window.want(window.length - 2, window.length);
    expect([window.indexOf(east), window.line(0).kind]).toEqual([0, 'member']);
  });

  it('lets go of the parts used longest ago past its cache, and reads them again when wanted', async () => {
    const { window, asked } = await both({ fields: [region, city, amount], open: [{ path: ['South'], open: true }], block: 1 });
    (window as unknown as { options: { cacheBlocks: number } }).options.cacheBlocks = 2;
    // What one call asks for stays, however much it is: the next one lets go of the rest.
    await window.want(0, window.length);
    expect(window.lines(0, window.length).some((l) => l.kind === 'loading')).toBe(false);
    await window.want(window.length - 2, window.length);
    const all = asked.members;
    await window.want(0, 1);
    expect(asked.members).toBeGreaterThan(all);
  });
});

describe('PivotAxisWindow, members open by default', () => {
  const lines = (w: PivotAxisWindow<Sale>) => w.lines(0, w.length).map(lineText);

  it('places them by the counts of their parts, never reading every member, its length right from the start', async () => {
    for (const c of [
      { fields: [region, city, product, amount], whole: [0] },
      { fields: [region, city, product, amount], whole: [0, 1] },
      { fields: [region, city, amount], whole: [0], block: 1 },
      { fields: [region, city, product, amount, count], whole: [0, 1], layout: { dataFieldArea: 'row' as const } },
      { fields: [region, city, product, amount], whole: [0, 1], layout: { rowHeaderLayout: 'tree' as const } },
      { fields: [region, city, product, amount], whole: [0, 1], layout: { rowHeaderLayout: 'tree' as const, showTotalsPrior: 'rows' as const } },
      { fields: [region, city, product, amount], whole: [0, 1], layout: { showRowTotals: false, showRowGrandTotals: false } },
    ] satisfies Case[]) {
      const { layout, window, asked } = await both(c);
      // Laid out before any member under the counts is read: every line where the whole layout has it.
      expect(window.length).toBe(layout.rows.length);
      await window.want(0, window.length);
      expect(lines(window)).toEqual(layout.rows.map(lineText));
      expect(window.headers(0, window.length).map(headText).sort()).toEqual(layout.rowHeaders.map(headText).sort());
      expect(asked.whole).toBe(0);
    }
  });

  it('with members closed and opened one by one, on every level, as the whole layout', async () => {
    await expectSame({ fields: [region, city, product, amount], whole: [0, 1], open: [{ path: ['East'], open: false }, { path: ['South', 'Van'], open: false }], block: 2 });
    await expectSame({ fields: [region, city, product, amount], whole: [0], open: [{ path: ['South', 'Van'], open: true }, { path: ['West'], open: false }], block: 2 });
    await expectSame({ fields: [region, city, product, amount], whole: [1], open: [{ path: ['North'], open: true }], block: 2 });
    await expectSame({ fields: [region, city, product, amount], whole: [0, 1], open: [{ path: ['North', 'Konya'], open: false }], layout: { rowHeaderLayout: 'tree', showTotalsPrior: 'rows' }, block: 1 });
  });

  it('ordered by a data field, and without empty members, as the whole layout', async () => {
    await expectSame({ fields: [{ ...region, sortBySummaryField: 'amount', sortOrder: 'desc' }, { ...city, sortBySummaryField: 'amount' }, product, amount], whole: [0, 1], block: 2 });
    await expectSame({ fields: [region, city, product, score], whole: [0, 1], layout: { showEmptyRows: false }, block: 2 });
    await expectSame({ fields: [region, city, product, score], whole: [0], open: [{ path: ['North', 'Bursa'], open: true }], layout: { showEmptyRows: false }, block: 1 });
  });

  it('reads only the parts in view, lets go of them past its cache and places them by their counts again', async () => {
    const c: Case = { fields: [region, city, product, amount], whole: [0, 1], block: 1 };
    const { layout, window, asked } = await both(c);
    // Few parts: the three lines in view need five (a region's, a city's, a part a product), scrolling lets go of more.
    (window as unknown as { options: { cacheBlocks: number } }).options.cacheBlocks = 6;
    const members = asked.members;
    await window.want(0, 3);
    expect(asked.members - members).toBeGreaterThan(0);
    expect(window.lines(0, 3).map(lineText)).toEqual(layout.rows.slice(0, 3).map(lineText));
    // The lines further down still wait, their places known.
    expect(window.lines(window.length - 5, window.length).some((l) => l.kind === 'loading')).toBe(true);
    // Scrolled down three lines at a time: each view right, the parts passed let go of, the length never changing.
    for (let i = 0; i < window.length; i += 3) {
      await window.want(i, i + 3);
      expect(window.lines(i, i + 3).map(lineText)).toEqual(layout.rows.slice(i, i + 3).map(lineText));
      expect(window.length).toBe(layout.rows.length);
    }
    expect(window.lines(0, 3).some((l) => l.kind === 'loading')).toBe(true);
    // Back at the top, the parts let go of are read again.
    const again = asked.members;
    await window.want(0, 3);
    expect(asked.members).toBeGreaterThan(again);
    expect(window.lines(0, 3).map(lineText)).toEqual(layout.rows.slice(0, 3).map(lineText));
    expect(asked.whole).toBe(0);
  });

  it('asks for each part once where many small ones are in view, more than its cache holds', async () => {
    // 25 cities of three products each, in a cache of one part of ten members.
    const { layout, window, asked } = await both({ fields: [region, city, product, amount], whole: [0, 1], block: 10 });
    (window as unknown as { options: { cacheBlocks: number } }).options.cacheBlocks = 1;
    await window.want(0, window.length);
    expect(lines(window)).toEqual(layout.rows.map(lineText));
    const members = asked.members;
    for (let i = 0; i < 5; i++) expect(await window.want(0, window.length)).toBe(false);
    expect(asked.members).toBe(members);
  });

  it('closes and opens a member open by default after it was laid out, as a new layout would', async () => {
    const c: Case = { fields: [region, city, product, amount], whole: [0, 1], block: 2 };
    const { window } = await both(c);
    await window.want(0, window.length);
    await window.setOpen(['North', 'Bursa'], false);
    await window.setOpen(['South'], false);
    await window.want(0, window.length);
    const changed = await both({ ...c, open: [{ path: ['North', 'Bursa'], open: false }, { path: ['South'], open: false }] });
    await changed.window.want(0, changed.window.length);
    expect(lines(window)).toEqual(changed.layout.rows.map(lineText));
    await window.setOpen(['South'], true);
    await window.want(0, window.length);
    const back = await both({ ...c, open: [{ path: ['North', 'Bursa'], open: false }] });
    expect(lines(window)).toEqual(back.layout.rows.map(lineText));
  });

  it('finds the place of a line by its key, waiting or read', async () => {
    const keyOf = (l: PivotWindowLine) => `${l.kind === 'total' || l.kind === 'grand' ? l.kind : 'member'}|${JSON.stringify(l.member.path)}|${l.measure}`;
    for (const layout of [{}, { rowHeaderLayout: 'tree' as const }, { dataFieldArea: 'row' as const }]) {
      const { window } = await both({ fields: [region, city, product, amount, count], whole: [0, 1], layout, block: 2 });
      const waiting = window.lines(0, window.length).map((l, i) => [i, keyOf(l)] as const);
      expect(waiting.filter(([i, key]) => window.indexOf(key) !== i)).toEqual([]);
      await window.want(0, window.length);
      const read = window.lines(0, window.length).map((l, i) => [i, keyOf(l)] as const);
      expect(read.filter(([i, key]) => window.indexOf(key) !== i)).toEqual([]);
    }
  });
});

describe('PivotCellWindow', () => {
  it('reads the crossings missing, keeps those read, and takes the members own values', async () => {
    const asked: [number, number][] = [];
    const rows = [{ field: 'region' }];
    const columns = [{ field: 'product' }];
    const measures = [{ type: 'sum', field: 'amount' }] as const;
    const cells = new PivotCellWindow(async (rowPaths, columnPaths) => {
      asked.push([rowPaths.length, columnPaths.length]);
      return data.pivotCells(SALES, { rows, columns, measures: [...measures], rowPaths, columnPaths }, ctx);
    });
    const whole = data.queryPivot(SALES, { rows, columns, measures: [...measures] }, ctx);
    cells.seed(['East'], [], whole.values(whole.rows.children![0], whole.columns)!);
    expect(await cells.want([['East'], ['West']], [[]])).toBe(true);
    expect(asked).toEqual([[1, 1]]);
    expect(await cells.want([['East'], ['West']], [[], ['Tea']])).toBe(true);
    expect(asked[1]).toEqual([2, 1]);
    expect(await cells.want([['East']], [['Tea']])).toBe(false);
    expect([cells.values(['West'], ['Tea']), cells.values(['East'], ['Nothing'])]).toEqual([whole.values(whole.rows.children!.find((m) => m.key === 'West')!, whole.columns.children!.find((m) => m.key === 'Tea')!), undefined]);
    cells.clear();
    expect(cells.values(['West'], ['Tea'])).toBeUndefined();
  });

  it('reads the rows that miss other columns apart: the members in view not with the grand totals crossing', async () => {
    const asked: string[] = [];
    const cells = new PivotCellWindow(async (rowPaths, columnPaths) => {
      asked.push(`${JSON.stringify(rowPaths)}×${JSON.stringify(columnPaths)}`);
      return { values: () => [1] } as unknown as data.PivotCellsResult;
    });
    // The members' own values at the other axis's total came with them.
    for (const year of [2024, 2025]) cells.seed([year], [], [1]);
    for (const customer of ['a', 'b']) cells.seed([], [customer], [1]);
    expect(await cells.want([[2024], [2025], []], [['a'], ['b'], []])).toBe(true);
    expect(asked).toEqual(['[[2024],[2025]]×[["a"],["b"]]', '[[]]×[[]]']);
    // Rows that each miss other columns, more than a few sets: one rectangle.
    asked.length = 0;
    for (let k = 0; k < 4; k++) cells.seed([k], [`c${k}`], [1]);
    expect(await cells.want([[0], [1], [2], [3]], [['c0'], ['c1'], ['c2'], ['c3']])).toBe(true);
    expect(asked).toEqual(['[[0],[1],[2],[3]]×[["c0"],["c1"],["c2"],["c3"]]']);
  });

  it('lets go of the first crossings read past its limit, many at once and quickly', async () => {
    const limit = 1000;
    const cells = new PivotCellWindow(async (rowPaths, columnPaths) => ({ values: (r: readonly unknown[], c: readonly unknown[]) => [`${r[0]}×${c[0]}`] }) as unknown as data.PivotCellsResult, limit);
    const started = performance.now();
    for (let i = 0; i < 50; i++) await cells.want(Array.from({ length: 100 }, (_, k) => [i * 100 + k]), [['a']]);
    // 5,000 crossings read: those of the last 900 to 1,000 are kept, the first are gone.
    expect(cells.values([4999], ['a'])).toEqual(['4999×a']);
    expect(cells.values([4100], ['a'])).toEqual(['4100×a']);
    expect(cells.values([0], ['a'])).toBeUndefined();
    expect(cells.values([3800], ['a'])).toBeUndefined();
    expect(performance.now() - started).toBeLessThan(2000);
  });
});
