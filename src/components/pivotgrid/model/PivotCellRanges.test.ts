import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import { fillText } from '../../../core/fill-text';
import { uiLocale } from '../../../core/ui-locale';
import type { UiStrings } from '../../../core/ui-strings';
import { CellFormatter } from '../../../parts/table/CellFormatter';
import type { PivotGridField } from '../pivot-grid-field';
import type { PivotWindowLine } from './PivotAxisWindow';
import { PivotCellRanges } from './PivotCellRanges';
import { copyCells, copyText } from './pivot-copy';
import { placeKey } from './pivot-line-key';
import { PivotExpansion } from './PivotExpansion';
import { PivotFields } from './PivotFields';
import { PivotLayout } from './PivotLayout';
import { PivotWholeTable } from './PivotTable';
import { PivotTexts } from './PivotTexts';

type Sale = { region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

const text = (key: keyof UiStrings, values?: Record<string, unknown>) => fillText(uiLocale.strings[key], 'en-US', values);

function layout(open: (e: PivotExpansion) => void = () => {}) {
  const model = new PivotFields(FIELDS);
  const result = data.queryPivot(SALES, model.options(true, true), { locale: 'en-US' });
  const expansion = new PivotExpansion();
  open(expansion);
  const texts = new PivotTexts(model, new CellFormatter('en-US', () => ['Yes', 'No']), text);
  const out = new PivotLayout(result, model, expansion, { rowHeaderLayout: 'tree', dataFieldArea: 'column', showRowTotals: true, showColumnTotals: true, showRowGrandTotals: true, showColumnGrandTotals: true, showTotalsPrior: 'none' }, (axis, m) => texts.member(axis, m), new Intl.Collator('en'));
  return { out: new PivotWholeTable(out), texts };
}

/** The cell of row line `row` and column line `column`, by its keys. */
const at = (l: PivotWholeTable<Sale>, row: number, column: number) => ({ row: placeKey(l.rows.at(row)), column: placeKey(l.columns.at(column)) });

describe('PivotCellRanges', () => {
  it('keeps ranges by their lines through a new layout, and drops one whose corner is gone', () => {
    const closed = layout().out;
    // East, West, Grand total by Figs, Tea, Grand total.
    const r = new PivotCellRanges();
    expect(r.start(at(closed, 0, 0), false)).toBe(true);
    expect(r.extend(at(closed, 1, 1))).toBe(true);
    expect(r.rects(closed)).toEqual([{ top: 0, bottom: 1, start: 0, end: 1 }]);
    expect([r.has(closed, 1, 0), r.has(closed, 2, 0)]).toEqual([true, false]);
    // East opens: its line heads Ankara and Bursa, and West moves down past them and East's total.
    const open = layout((e) => e.set('row', ['East'], true)).out;
    expect(r.rects(open)).toEqual([{ top: 0, bottom: 4, start: 0, end: 1 }]);
    r.start(at(open, 1, 2), true);
    expect(r.cells(open).slice(0, 4)).toEqual([
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
    ]);
    expect(r.cells(open).filter((c) => c.row === 1)).toEqual([
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ]);
    // Ankara's line is gone once East closes: its range leaves, the other stays.
    expect(r.rects(closed)).toEqual([{ top: 0, bottom: 1, start: 0, end: 1 }]);
    expect(r.ranges.length).toBe(1);
    expect([r.clear(), r.clear(), r.empty]).toEqual([true, false, true]);
  });
});

describe('copyCells', () => {
  it('copies the cells of the ranges under the names of their columns and beside those of their rows', () => {
    const { out, texts } = layout((e) => e.set('row', ['East'], true));
    const r = new PivotCellRanges();
    // Ankara and Bursa by Figs and Tea, and West by the grand total alone.
    r.start(at(out, 1, 0), false);
    r.extend(at(out, 2, 1));
    r.start(at(out, 4, 2), true);
    const shown = (row: PivotWindowLine, column: PivotWindowLine) => String(out.value(row, column) ?? '–');
    const copy = copyCells(out, texts, r.cells(out), shown, 'Region › City')!;
    expect(copy.text.split('\r\n')).toEqual(['Region › City\tFigs\tTea\tGrand total', 'East › Ankara\t20\t10\t', 'East › Bursa\t–\t5\t', 'West\t\t\t7']);
    expect(copy.cells).toBe(5);
    expect(copy.html).toBe(
      '<table><thead><tr><th>Region › City</th><th>Figs</th><th>Tea</th><th>Grand total</th></tr></thead><tbody><tr><td>East › Ankara</td><td>20</td><td>10</td><td></td></tr><tr><td>East › Bursa</td><td>–</td><td>5</td><td></td></tr><tr><td>West</td><td></td><td></td><td>7</td></tr></tbody></table>',
    );
    expect(copyCells(out, texts, [], shown, '')).toBeNull();
    expect(copyText('East total')).toEqual({ text: 'East total', html: '<table><tbody><tr><td>East total</td></tr></tbody></table>', cells: 0 });
  });
});
