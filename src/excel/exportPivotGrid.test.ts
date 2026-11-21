import ExcelJS from 'exceljs';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../tests/helpers';
import { PivotGrid } from '../components/pivotgrid/PivotGrid';
import type { PivotGridExportCell } from '../components/pivotgrid/pivot-grid-export-cell';
import type { PivotGridField } from '../components/pivotgrid/pivot-grid-field';
import type { PivotGridProps } from '../components/pivotgrid/pivot-grid-props';
import { exportPivotGrid, writePivotSheets } from './export-pivot-grid';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5.5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'EUR' } },
];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', rowHeaderLayout: 'tabular', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes('East'))!.click();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

const sheet = (name = 'Sales') => new ExcelJS.Workbook().addWorksheet(name);
const values = (ws: ExcelJS.Worksheet, rows: number, columns: number) => Array.from({ length: rows }, (_, r) => Array.from({ length: columns }, (_, c) => ws.getCell(r + 1, c + 1).value ?? null));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('exportPivotGrid (excel)', () => {
  it('writes the headers merged over what they cover, numbers with their format, totals bold, the headers kept in view', async () => {
    const grid = await make();
    const ws = sheet();
    const seen: PivotGridExportCell[] = [];
    const range = await exportPivotGrid({ component: grid, worksheet: ws, customizeCell: (e) => seen.push(e.pivotCell) });
    expect(values(ws, 6, 5)).toEqual([
      ['Region', 'City', 'Figs', 'Tea', 'Grand total'],
      ['East', 'Ankara', 20, 10, 30],
      ['East', 'Bursa', null, 5.5, 5.5],
      ['East total', 'East total', 20, 15.5, 35.5],
      ['West', 'West', 7, 3, 10],
      ['Grand total', 'Grand total', 27, 18.5, 45.5],
    ]);
    // East down its two cities, a total over both columns of row headers.
    expect([ws.getCell('A3').master.address, ws.getCell('B4').master.address]).toEqual(['A2', 'A4']);
    expect([ws.getCell('C2').numFmt, ws.getCell('D3').numFmt]).toEqual(['"€"#,##0.00', '"€"#,##0.00']);
    expect([ws.getCell('C2').font?.bold, ws.getCell('E2').font?.bold, ws.getCell('C4').font?.bold, ws.getCell('A4').font?.bold]).toEqual([undefined, true, true, true]);
    expect(ws.views[0]).toMatchObject({ state: 'frozen', xSplit: 2, ySplit: 1 });
    expect([range.from, range.to, range.worksheets]).toEqual([{ row: 1, column: 1 }, { row: 6, column: 5 }, [ws]]);
    expect(seen).toHaveLength(30);
    expect(seen.find((c) => c.area === 'data' && c.value === 5.5)).toMatchObject({ rowPath: ['East', 'Bursa'], columnPath: ['Tea'] });
    await grid.dispose();
  });

  it('indents a member by its level in the tree layout, its rows folding under it', async () => {
    const grid = await make({ rowHeaderLayout: 'tree' });
    const ws = sheet();
    await exportPivotGrid({ component: grid, worksheet: ws, topLeftCell: 'B2' });
    expect([ws.getCell('B3').value, ws.getCell('B4').value, ws.getCell('B4').alignment?.indent, ws.getRow(4).outlineLevel, ws.getRow(3).outlineLevel]).toEqual(['East', 'Ankara', 1, 1, 0]);
    expect(ws.views[0]).toMatchObject({ state: 'frozen', xSplit: 2, ySplit: 2 });
    await grid.dispose();
  });

  it('goes on in worksheets after the first where it does not fit, the headers in each', async () => {
    const grid = await make();
    const ws = sheet('Sales');
    // One line and two data columns a worksheet: three parts down, two across.
    const result = await grid.exportSheet({ loadPanel: false }, (s) => writePivotSheets(s, ws, { row: 1, column: 1 }, {}, () => {}, { rows: 3, columns: 4 }));
    expect(result.worksheets.map((w) => w.name)).toEqual(['Sales', 'Sales (2)', 'Sales (3)', 'Sales (4)', 'Sales (5)', 'Sales (6)']);
    const [first, across, second] = result.worksheets;
    expect(values(first, 3, 4)).toEqual([
      ['Region', 'City', 'Figs', 'Tea'],
      ['East', 'Ankara', 20, 10],
      ['East', 'Bursa', null, 5.5],
    ]);
    expect(values(across, 3, 3)).toEqual([
      ['Region', 'City', 'Grand total'],
      ['East', 'Ankara', 30],
      ['East', 'Bursa', 5.5],
    ]);
    expect(values(second, 3, 4)).toEqual([
      ['Region', 'City', 'Figs', 'Tea'],
      ['East total', 'East total', 20, 15.5],
      ['West', 'West', 7, 3],
    ]);
    expect(first.getCell('A3').master.address).toBe('A2');
    expect(across.views[0]).toMatchObject({ state: 'frozen', xSplit: 2, ySplit: 1 });
    // East's header, cut by a part, starts the next one again.
    const cut = await grid.exportSheet({ loadPanel: false }, (s) => writePivotSheets(s, sheet('Cut'), { row: 1, column: 1 }, {}, () => {}, { rows: 2, columns: 16384 }));
    expect(cut.worksheets.map((w) => [w.getCell('A2').value, w.getCell('B2').value])).toEqual([
      ['East', 'Ankara'],
      ['East', 'Bursa'],
      ['East total', 'East total'],
      ['West', 'West'],
      ['Grand total', 'Grand total'],
    ]);
    expect(() => writePivotSheets({ rows: [], columns: [], headerRows: 3, headerColumns: 0, merges: [], groupLevels: 0, locale: 'en-US', rtl: false, rowHeaderLayout: 'tabular' }, sheet(), { row: 1, column: 1 }, {}, () => {}, { rows: 3, columns: 4 })).toThrow(RangeError);
    await grid.dispose();
  });

  it('refuses what is not a pivot or a worksheet', async () => {
    await expect(exportPivotGrid(null as never)).rejects.toThrow(TypeError);
    await expect(exportPivotGrid({ component: {} as never, worksheet: sheet() })).rejects.toThrow('must be a PivotGrid');
  });
});
