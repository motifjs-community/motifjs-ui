import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import { CellFormatter } from '../../../parts/table/CellFormatter';
import { fillText } from '../../../core/fill-text';
import { uiLocale } from '../../../core/ui-locale';
import type { UiStrings } from '../../../core/ui-strings';
import type { PivotGridField } from '../pivot-grid-field';
import { PivotExpansion } from './PivotExpansion';
import { PivotFields } from './PivotFields';
import { PivotLayout, type PivotLayoutOptions } from './PivotLayout';
import { PivotTexts } from './PivotTexts';
import type { PivotLine } from './pivot-line';

type Sale = { region: string; city: string; date: string; amount: number; note?: string | null; score?: number | null };

const SALES: Sale[] = [
  { region: 'East', city: 'Bursa', date: '2024-02-20', amount: 5 },
  { region: 'East', city: 'Ankara', date: '2024-01-15', amount: 10 },
  { region: 'East', city: 'Ankara', date: '2024-04-02', amount: 20 },
  { region: 'West', city: 'İzmir', date: '2024-05-05', amount: 7 },
  { region: 'West', city: 'İzmir', date: '2024-01-30', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'city', area: 'row', areaIndex: 1 },
  { field: 'region', area: 'row', areaIndex: 0 },
  { field: 'date', type: 'date', area: 'column', groupInterval: 'quarter' },
  { field: 'amount', type: 'number', area: 'data', summaryType: 'sum', title: 'Amount' },
];

const LAYOUT: PivotLayoutOptions = {
  rowHeaderLayout: 'tabular',
  dataFieldArea: 'column',
  showRowTotals: true,
  showColumnTotals: true,
  showRowGrandTotals: true,
  showColumnGrandTotals: true,
  showTotalsPrior: 'none',
};

const formatter = new CellFormatter('en-US', () => ['Yes', 'No']);
const text = (key: keyof UiStrings, values?: Record<string, unknown>) => fillText(uiLocale.strings[key], 'en-US', values);

/** The pivot of `fields` over the sales, every member computed, laid out with `options`. */
function layout(fields: PivotGridField<Sale>[], options: Partial<PivotLayoutOptions> = {}, open: (e: PivotExpansion) => void = () => {}, rows: Sale[] = SALES) {
  const model = new PivotFields(fields);
  const result = data.queryPivot(rows, model.options(true, true), { locale: 'en-US', fields: { date: 'date' } });
  const expansion = new PivotExpansion();
  open(expansion);
  const texts = new PivotTexts(model, formatter, text);
  const out = new PivotLayout(result, model, expansion, { ...LAYOUT, ...options }, (axis, m) => texts.member(axis, m), new Intl.Collator('tr', { sensitivity: 'base' }));
  return { model, out, texts };
}

const lineText = (texts: PivotTexts<Sale>, axis: 'row' | 'column', l: PivotLine) => `${l.kind === 'total' ? texts.total(axis, l.member) : texts.member(axis, l.member)}${l.kind === 'header' ? ' >' : ''}${l.measure >= 0 ? ` #${l.measure}` : ''}`;
const linesOf = (r: ReturnType<typeof layout>, axis: 'row' | 'column') => (axis === 'row' ? r.out.rows : r.out.columns).map((l) => lineText(r.texts, axis, l));

describe('PivotFields', () => {
  it('orders each area by areaIndex, makes a level per interval and asks the data layer for levels, measures and the filter', () => {
    const fields: PivotGridField<Sale>[] = [
      ...FIELDS,
      { field: 'date', area: 'column', areaIndex: 5, groupInterval: ['year', 'month'], sortOrder: 'desc' },
      { value: (r) => r.amount > 8, title: 'Big', area: 'row', areaIndex: 2 },
      { field: 'amount', area: 'data' },
      { field: 'note', area: 'filter', filterValues: ['x', null], filterType: 'exclude' },
      { field: 'city', area: 'row', visible: false },
    ];
    const model = new PivotFields(fields);
    expect(model.rows.map((l) => model.title(l.field))).toEqual(['region', 'city', 'Big']);
    // A field without areaIndex follows those with one.
    expect(model.columns.map((l) => [l.interval, l.part])).toEqual([
      ['year', 0],
      ['month', 1],
      ['quarter', 0],
    ]);
    const options = model.options([['East']], true);
    expect(options.rows).toEqual([{ field: 'region' }, { field: 'city' }, { field: '#5', value: fields[5].value }]);
    expect(options.columns).toEqual([
      { field: 'date', interval: 'year', dir: 'desc' },
      { field: 'date', interval: 'month', dir: 'desc' },
      { field: 'date', interval: 'quarter' },
    ]);
    expect(options.measures).toEqual([{ type: 'sum', field: 'amount' }, { type: 'count' }]);
    expect(options.filter).toEqual(data.not(data.or(data.where('note', 'in', ['x']), data.where('note', 'isblank'))!));
    expect([options.expandedRows, options.expandedColumns]).toEqual([[['East']], true]);
    expect([model.dataIndex('Amount'), model.dataIndex('amount'), model.dataIndex(1), model.dataIndex('none'), model.dataIndex(9)]).toEqual([0, 0, 1, -1, -1]);
    // The second data field shares the first one's `field`: it is named by its place, or by a `name`.
    expect([model.dataRef(0), model.dataRef(1)]).toEqual(['Amount', 1]);
    const named = new PivotFields<Sale>([...FIELDS, { field: 'amount', name: 'count', area: 'data' }]);
    expect([named.dataIndex('count'), named.dataRef(1)]).toEqual([1, 'count']);
  });

  it('runs a custom summary through start, calculate and finalize for every crossing and total', () => {
    const model = new PivotFields<Sale>([
      { field: 'region', area: 'row' },
      {
        field: 'amount',
        area: 'data',
        summaryType: 'custom',
        // The largest amount less the smallest.
        calculateCustomSummary: (e) => {
          if (e.summaryProcess === 'start') e.totalValue = { lo: Infinity, hi: -Infinity };
          else if (e.summaryProcess === 'calculate') {
            const t = e.totalValue as { lo: number; hi: number };
            t.lo = Math.min(t.lo, e.value as number);
            t.hi = Math.max(t.hi, e.value as number);
          } else {
            const t = e.totalValue as { lo: number; hi: number };
            e.totalValue = t.hi - t.lo;
          }
        },
      },
    ]);
    const result = data.queryPivot(SALES, model.options(true, true));
    expect([result.values(result.rows, result.columns), ...result.rows.children!.map((m) => result.values(m, result.columns))]).toEqual([[17], [15], [4]]);
  });

  it('keeps or leaves out the values of filterValues, empty values by null', () => {
    const rows = [...SALES, { region: 'North', city: 'Sinop', date: '2024-03-01', amount: 1, note: null }];
    const keep = (values: unknown[], filterType?: 'include' | 'exclude') => {
      const model = new PivotFields<Sale>([{ field: 'region', area: 'row', filterValues: values, filterType }]);
      return data.queryPivot(rows, model.options(true, true)).rows.children!.map((m) => m.key);
    };
    expect(keep(['East'])).toEqual(['East']);
    expect(keep(['East'], 'exclude')).toEqual(['North', 'West']);
    expect(keep([])).toEqual(['East', 'North', 'West']);
    const notes = new PivotFields<Sale>([{ field: 'note', area: 'filter', filterValues: [null] }, { field: 'region', area: 'row' }]);
    expect(data.queryPivot(rows, notes.options(true, true)).rows.children!.map((m) => m.key)).toEqual(['East', 'North', 'West']);
  });
});

describe('PivotFields keeping members', () => {
  it('keeps the members filterValues name in a field grouped by intervals or read with value, in any area', () => {
    const cities = (fields: PivotGridField<Sale>[]) => {
      const model = new PivotFields<Sale>([{ field: 'city', area: 'row' }, ...fields]);
      return data.queryPivot(SALES, model.options(true, true), { locale: 'en-US', fields: { date: 'date' } }).rows.children!.map((m) => [m.key, m.count]);
    };
    // The first quarter of 2024, named from the year down: one sale in each city.
    expect(cities([{ field: 'date', type: 'date', area: 'filter', groupInterval: ['year', 'quarter'], filterValues: [[2024, 1]] }])).toEqual([
      ['Ankara', 1],
      ['Bursa', 1],
      ['İzmir', 1],
    ]);
    expect(cities([{ field: 'date', type: 'date', area: 'column', groupInterval: 'quarter', filterValues: [2], filterType: 'exclude' }])).toEqual([
      ['Ankara', 1],
      ['Bursa', 1],
      ['İzmir', 1],
    ]);
    expect(cities([{ value: (s) => s.amount >= 10, area: 'filter', filterValues: [true] }])).toEqual([
      ['Ankara', 2],
    ]);
    const model = new PivotFields<Sale>([{ field: 'date', groupInterval: ['year', 'month'], filterValues: [2024, [2023, 12]] }]);
    expect(model.keep()).toEqual([{ field: 'date', intervals: ['year', 'month'], paths: [[2024], [2023, 12]], type: 'include' }]);
    expect(model.filter()).toBeNull();
  });
});

describe('PivotExpansion', () => {
  it('opens a member as the user says, else as its axis or its field says, and tells a server what to compute', () => {
    const e = new PivotExpansion();
    const levels = [{ field: {} }, { field: {} }];
    const member = { key: 'East', path: ['East'], count: 3 };
    expect([e.isOpen('row', member, levels), e.request('row', levels)]).toEqual([false, []]);
    e.set('row', ['East'], true);
    expect([e.isOpen('row', member, levels), e.request('row', levels)]).toEqual([true, [['East']]]);
    expect(e.request('row', [{ field: { expanded: true } }])).toBe(true);
    e.setAll('row', false);
    expect([e.isOpen('row', member, [{ field: { expanded: true } }]), e.request('row', [{ field: { expanded: true } }])]).toEqual([false, []]);
    e.setAll('column', true);
    expect(e.request('column', levels)).toBe(true);
  });

  it('opens or closes a level whole over what was opened in it one by one, and forgets it with the levels it keeps', () => {
    const e = new PivotExpansion();
    const levels = [{ field: {} }, { field: {} }];
    const east = { key: 'East', path: ['East'], count: 3 };
    const ankara = { key: 'Ankara', path: ['East', 'Ankara'], count: 2 };
    e.set('row', ['East'], false);
    e.set('row', ['East', 'Ankara'], true);
    e.setAll('row', true, 0);
    // The first level opens whole, the member closed in it too; the second keeps what was opened in it.
    expect([e.isOpen('row', east, levels), e.isOpen('row', ankara, levels), e.request('row', levels)]).toEqual([true, true, true]);
    e.setAll('row', false, 1);
    expect([e.isOpen('row', east, levels), e.isOpen('row', ankara, levels)]).toEqual([true, false]);
    e.keep('row', 1);
    expect([e.isOpen('row', east, levels), e.isOpen('row', ankara, levels)]).toEqual([true, false]);
    e.keep('row', 0);
    expect([e.isOpen('row', east, levels), e.request('row', levels)]).toEqual([false, []]);
    e.setAll('row', true, 1);
    e.setAll('row', false);
    expect([e.isOpen('row', ankara, levels), e.request('row', levels)]).toEqual([false, []]);
  });
});

describe('PivotLayout', () => {
  it('lays out open members with their totals after them, and header cells over what they cover', () => {
    const r = layout(FIELDS, {}, (e) => e.set('row', ['East'], true));
    expect(linesOf(r, 'row')).toEqual(['Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
    expect(linesOf(r, 'column')).toEqual(['Q1', 'Q2', 'Grand total']);
    expect([r.out.rowDepth, r.out.columnDepth]).toEqual([2, 1]);
    const cells = r.out.rowHeaders.map((c) => [c.depth, c.line, c.span, c.depthSpan, c.kind, c.member.key ?? '', c.open]);
    expect(cells).toEqual([
      [0, 0, 2, 1, 'member', 'East', true],
      [0, 2, 1, 2, 'total', 'East', null],
      [0, 3, 1, 2, 'member', 'West', false],
      [0, 4, 1, 2, 'grand', '', null],
      [1, 0, 1, 1, 'member', 'Ankara', null],
      [1, 1, 1, 1, 'member', 'Bursa', null],
    ]);
    const value = (row: number, column: number) => r.out.value(r.out.rows[row], r.out.columns[column]);
    expect([value(0, 0), value(0, 1), value(1, 0), value(2, 2), value(3, 0), value(3, 1), value(4, 2)]).toEqual([10, 20, 5, 35, 3, 7, 45]);
  });

  it('puts totals first with showTotalsPrior, the grand total too, and leaves out totals the settings or a field turn off', () => {
    const open = (e: PivotExpansion) => e.set('row', ['East'], true);
    expect(linesOf(layout(FIELDS, { showTotalsPrior: 'both' }, open), 'row')).toEqual(['Grand total', 'East total', 'Ankara', 'Bursa', 'West']);
    expect(linesOf(layout(FIELDS, { showTotalsPrior: 'columns' }, open), 'row')).toEqual(['Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
    expect(linesOf(layout(FIELDS, { showTotalsPrior: 'columns' }, open), 'column')).toEqual(['Grand total', 'Q1', 'Q2']);
    expect(linesOf(layout(FIELDS, { showRowTotals: false, showRowGrandTotals: false }, open), 'row')).toEqual(['Ankara', 'Bursa', 'West']);
    const quiet = FIELDS.map((f) => (f.field === 'region' ? { ...f, showTotals: false } : f));
    expect(linesOf(layout(quiet, {}, open), 'row')).toEqual(['Ankara', 'Bursa', 'West', 'Grand total']);
    // An axis without fields is its grand total alone, whatever the settings.
    expect(linesOf(layout(FIELDS.filter((f) => f.area !== 'column'), { showColumnGrandTotals: false }), 'column')).toEqual(['Grand total']);
  });

  it('heads the children of an open member with its own line in the tree layout', () => {
    const open = (e: PivotExpansion) => e.set('row', ['East'], true);
    const tree = layout(FIELDS, { rowHeaderLayout: 'tree' }, open);
    expect(linesOf(tree, 'row')).toEqual(['East >', 'Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
    expect(tree.out.rowHeaders.map((c) => [c.line, c.kind, c.member.key ?? '', c.open])).toEqual([
      [0, 'member', 'East', true],
      [1, 'member', 'Ankara', null],
      [2, 'member', 'Bursa', null],
      [3, 'total', 'East', null],
      [4, 'member', 'West', false],
      [5, 'grand', '', null],
    ]);
    // The heading line has no values.
    expect(tree.out.value(tree.out.rows[0], tree.out.columns[2])).toBeUndefined();
    const prior = layout(FIELDS, { rowHeaderLayout: 'tree', showTotalsPrior: 'rows' }, open);
    expect(linesOf(prior, 'row')).toEqual(['Grand total', 'East total', 'Ankara', 'Bursa', 'West']);
    expect(prior.out.rowHeaders[1].kind).toBe('member');
    expect(prior.out.value(prior.out.rows[1], prior.out.columns[2])).toBe(35);
  });

  it('runs several data fields along the columns or the rows, with a level of their titles', () => {
    const two: PivotGridField<Sale>[] = [...FIELDS, { field: 'amount', area: 'data', summaryType: 'max' }];
    const across = layout(two);
    expect(linesOf(across, 'column')).toEqual(['Q1 #0', 'Q1 #1', 'Q2 #0', 'Q2 #1', 'Grand total #0', 'Grand total #1']);
    expect(across.out.columnDepth).toBe(2);
    expect(across.out.columnHeaders.filter((c) => c.depth === 0).map((c) => [c.line, c.span])).toEqual([
      [0, 2],
      [2, 2],
      [4, 2],
    ]);
    expect(across.out.columnHeaders.filter((c) => c.kind === 'measure').map((c) => c.measure)).toEqual([0, 1, 0, 1, 0, 1]);
    expect(across.out.value(across.out.rows[0], across.out.columns[5])).toBe(20);
    const down = layout(two, { dataFieldArea: 'row' });
    expect(linesOf(down, 'row')).toEqual(['East #0', 'East #1', 'West #0', 'West #1', 'Grand total #0', 'Grand total #1']);
    expect([down.out.rowDepth, down.out.value(down.out.rows[1], down.out.columns[0])]).toEqual([3, 10]);
  });

  it('orders members by their text, or by a data field’s grand total, empty ones last', () => {
    const byText = layout(FIELDS.map((f) => (f.field === 'city' ? { ...f, area: 'row' as const, areaIndex: 0, sortBy: 'text' as const, sortOrder: 'desc' as const } : f.field === 'region' ? { ...f, area: undefined } : f)));
    expect(linesOf(byText, 'row')).toEqual(['İzmir', 'Bursa', 'Ankara', 'Grand total']);
    const byTotal = (sortOrder: 'asc' | 'desc') => linesOf(layout(FIELDS.map((f) => (f.field === 'region' ? { ...f, sortBySummaryField: 'Amount', sortOrder } : f))), 'row');
    expect(byTotal('asc')).toEqual(['West', 'East', 'Grand total']);
    expect(byTotal('desc')).toEqual(['East', 'West', 'Grand total']);
  });

  it('orders members by their values in a member of the other axis with sortBySummaryPath', () => {
    const byQuarter = (path?: unknown[]) =>
      linesOf(layout(FIELDS.map((f) => (f.field === 'region' ? { ...f, area: undefined } : f.field === 'city' ? { ...f, sortBySummaryField: 'Amount', sortBySummaryPath: path } : f))), 'row');
    // Ankara 10 and 20, Bursa 5 in Q1 alone, İzmir 3 and 7.
    expect(byQuarter()).toEqual(['Bursa', 'İzmir', 'Ankara', 'Grand total']);
    expect(byQuarter([1])).toEqual(['İzmir', 'Bursa', 'Ankara', 'Grand total']);
    expect(byQuarter([2])).toEqual(['İzmir', 'Ankara', 'Bursa', 'Grand total']);
    // A member the result has not: the members keep their order.
    expect(byQuarter([4])).toEqual(['Ankara', 'Bursa', 'İzmir', 'Grand total']);
    const columns = linesOf(layout(FIELDS.map((f) => (f.field === 'date' ? { ...f, sortBySummaryField: 0, sortBySummaryPath: ['West'], sortOrder: 'desc' as const } : f))), 'column');
    expect(columns).toEqual(['Q2', 'Q1', 'Grand total']);
  });

  it('opens every member of a field with expanded, and closes them again with the axis setting', () => {
    const fields = FIELDS.map((f) => (f.field === 'region' ? { ...f, expanded: true } : f));
    expect(linesOf(layout(fields), 'row')).toEqual(['Ankara', 'Bursa', 'East total', 'İzmir', 'West total', 'Grand total']);
    expect(linesOf(layout(fields, {}, (e) => e.setAll('row', false)), 'row')).toEqual(['East', 'West', 'Grand total']);
  });

  it('leaves out the members whose data fields are all empty at the other axis’s grand total with showEmpty…: false', () => {
    // Ankara has a score in Q1 alone; Bursa and İzmir none.
    const scored = SALES.map((s) => ({ ...s, score: s.city === 'Ankara' && s.date < '2024-04-01' ? 4 : null }));
    const fields = FIELDS.map((f) => (f.field === 'amount' ? { field: 'score' as const, type: 'number' as const, area: 'data' as const, summaryType: 'avg' as const } : f));
    const open = (e: PivotExpansion) => e.set('row', ['East'], true);
    const all = layout(fields, {}, open, scored);
    expect(linesOf(all, 'row')).toEqual(['Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
    expect(linesOf(all, 'column')).toEqual(['Q1', 'Q2', 'Grand total']);
    const shown = layout(fields, { showEmptyRows: false, showEmptyColumns: false }, open, scored);
    expect(linesOf(shown, 'row')).toEqual(['Ankara', 'East total', 'Grand total']);
    expect(linesOf(shown, 'column')).toEqual(['Q1', 'Grand total']);
    // What a chart walks leaves them out too.
    expect(shown.out.ordered('row', shown.out.result.rows.children ?? []).map((m) => m.key)).toEqual(['East']);
    // A member with one data field that has a value stays: a sum is never empty.
    const summed = layout([...fields, { field: 'amount', area: 'data', summaryType: 'sum' }], { showEmptyRows: false }, open, scored);
    expect(linesOf(summed, 'row')).toEqual(['Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
  });

  it('shows a member whose children are all left out as one that does not open', () => {
    // A custom summary with a value over three rows or more: East (3 rows) has one, its cities and West none.
    const many: PivotGridField<Sale> = {
      area: 'data',
      summaryType: 'custom',
      calculateCustomSummary: (info) => {
        if (info.summaryProcess === 'start') info.totalValue = 0;
        else if (info.summaryProcess === 'calculate') info.totalValue = (info.totalValue as number) + 1;
        else if ((info.totalValue as number) < 3) info.totalValue = null;
      },
    };
    const fields = [...FIELDS.filter((f) => f.area !== 'data'), many];
    const r = layout(fields, { showEmptyRows: false }, (e) => e.set('row', ['East'], true));
    expect(linesOf(r, 'row')).toEqual(['East', 'Grand total']);
    expect(r.out.rowHeaders.map((c) => [c.kind, c.member.key ?? '', c.open])).toEqual([
      ['member', 'East', null],
      ['grand', '', null],
    ]);
  });
});

describe('PivotTexts', () => {
  it('names members by their interval and type, totals by their member, and formats values by their data field', () => {
    const model = new PivotFields<Sale>([
      { field: 'date', area: 'row', groupInterval: ['quarter', 'month', 'dayOfWeek', 'date'] },
      { field: 'amount', area: 'column', groupInterval: 100, format: { maximumFractionDigits: 0 } },
      { field: 'amount', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'EUR' } },
      { field: 'amount', area: 'data' },
      { field: 'date', type: 'date', area: 'data', summaryType: 'max' },
    ]);
    const texts = new PivotTexts(model, formatter, text);
    const [quarter, month, weekday, day] = model.rows;
    expect([texts.key(quarter, 2), texts.key(month, 3), texts.key(weekday, 0), texts.key(weekday, 6), texts.key(day, new Date(2024, 4, 6)), texts.key(month, null)]).toEqual([
      'Q2',
      'March',
      'Sunday',
      'Saturday',
      '5/6/24',
      '(empty)',
    ]);
    expect(texts.key(model.columns[0], 1200)).toBe('1,200 – 1,300');
    const east = { key: 2, path: [2], count: 1 };
    expect([texts.member('row', east), texts.total('row', east), texts.total('row', { key: undefined, path: [], count: 9 })]).toEqual(['Q2', 'Q2 total', 'Grand total']);
    expect([texts.value(0, 1234.5), texts.value(1, 12345), texts.value(2, '2024-05-06'), texts.value(0, null), texts.value(9, 1)]).toEqual(['€1,234.50', '12,345', '5/6/24', '', '']);
  });
});
