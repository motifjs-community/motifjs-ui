import { errorHandler } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';
import type { PivotGridSheet } from './pivot-grid-sheet';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

// East: Figs 20, Tea 15 (Ankara 20 and 10, Bursa 5); West: Figs 7, Tea 3 (İzmir).
const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const amount = (more: Partial<PivotGridField<Sale>> = {}): PivotGridField<Sale> => ({ field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', ...more });
const FIELDS: PivotGridField<Sale>[] = [{ field: 'region', title: 'Region', area: 'row' }, { field: 'city', title: 'City', area: 'row' }, { field: 'product', title: 'Product', area: 'column' }, amount()];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', rowHeaderLayout: 'tabular', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

/** A sheet's rows as their cells' texts. */
const texts = (sheet: PivotGridSheet) => sheet.rows.map((r) => r.cells.map((c) => c.text));
const sheetOf = (grid: PivotGrid<Sale>) => grid.exportSheet({ loadPanel: false }, (sheet) => sheet);

async function open(grid: PivotGrid<Sale>, member: string) {
  [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes(member))!.click();
  for (let i = 0; i < 4; i++) await settled();
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('PivotGrid export sheet', () => {
  it('lays the pivot out: the corner and the column headers, a row per line with its headers merged down, totals bold', async () => {
    const grid = await make();
    await open(grid, 'East');
    const sheet = await sheetOf(grid);
    expect(texts(sheet)).toEqual([
      ['Region', 'City', 'Figs', 'Tea', 'Grand total'],
      ['East', 'Ankara', '20', '10', '30'],
      ['', 'Bursa', '', '5', '5'],
      ['East total', '', '20', '15', '35'],
      ['West', '', '7', '3', '10'],
      ['Grand total', '', '27', '18', '45'],
    ]);
    expect([sheet.headerRows, sheet.headerColumns, sheet.rowHeaderLayout]).toEqual([1, 2, 'tabular']);
    // East over its two cities; a closed member and a total over the levels after theirs.
    expect(sheet.merges).toEqual(expect.arrayContaining([{ row: 1, column: 0, rows: 2, columns: 1 }, { row: 3, column: 0, rows: 1, columns: 2 }, { row: 4, column: 0, rows: 1, columns: 2 }]));
    const east = sheet.rows[1].cells;
    expect([east[2].value, east[3].value, east[2].numberFormat, east[2].strong, east[4].strong]).toEqual([20, 10, {}, false, true]);
    expect(sheet.rows[2].cells[2].value).toBeNull();
    expect(sheet.rows[3].cells.map((c) => c.strong)).toEqual([true, true, true, true, true]);
    expect(east[3].pivotCell).toMatchObject({ area: 'data', rowPath: ['East', 'Ankara'], columnPath: ['Tea'], rowKind: 'member', columnKind: 'member', value: 10, text: '10' });
    expect(sheet.rows[3].cells[0].pivotCell).toMatchObject({ area: 'row', kind: 'total', path: ['East'] });
    expect(sheet.columns.map((c) => [c.title, c.align])).toEqual([
      ['Region', 'start'],
      ['City', 'start'],
      ['Figs', 'end'],
      ['Tea', 'end'],
      ['Grand total', 'end'],
    ]);
    await grid.dispose();
  });

  it('keeps the formats the cells show their values with, and writes the data field titles of several', async () => {
    const grid = await make({ fields: [...FIELDS.slice(0, 3), amount({ format: { style: 'currency', currency: 'EUR' } }), amount({ name: 'share', title: 'Share', summaryDisplayMode: 'percentOfColumnTotal' })] });
    const sheet = await sheetOf(grid);
    expect(texts(sheet).slice(0, 2)).toEqual([
      ['', '', 'Figs', '', 'Tea', '', 'Grand total', ''],
      ['Region', 'City', 'Amount', 'Share', 'Amount', 'Share', 'Amount', 'Share'],
    ]);
    // The corner over two rows, each product over its two data fields.
    expect(sheet.merges).toEqual(expect.arrayContaining([{ row: 0, column: 0, rows: 1, columns: 2 }, { row: 0, column: 2, rows: 1, columns: 2 }]));
    const east = sheet.rows[2].cells;
    expect([east[2].text, east[2].numberFormat, east[3].numberFormat]).toEqual(['€20.00', { style: 'currency', currency: 'EUR' }, { style: 'percent', maximumFractionDigits: 2 }]);
    expect(east[3].value).toBeCloseTo(20 / 27);
    await grid.dispose();
  });

  it('lays the tree layout out in one column of headers, a row at its member’s level', async () => {
    const grid = await make({ rowHeaderLayout: 'tree' });
    await open(grid, 'East');
    const sheet = await sheetOf(grid);
    expect(texts(sheet).map((r) => r[0])).toEqual(['Region · City', 'East', 'Ankara', 'Bursa', 'East total', 'West', 'Grand total']);
    expect(sheet.rows.slice(1).map((r) => r.level)).toEqual([0, 1, 1, 0, 0, 0]);
    expect([sheet.headerColumns, sheet.groupLevels, sheet.rowHeaderLayout]).toEqual([1, 1, 'tree']);
    await grid.dispose();
  });
});

describe('PivotGrid CSV and the export commands', () => {
  it('writes CSV a spreadsheet opens, and tells it', async () => {
    const grid = await make();
    const told: unknown[] = [];
    grid.onExported((e) => told.push(e));
    const csv = await grid.exportCsv({ download: false, bom: false, separator: ',' });
    expect(csv).toBe('Region,City,Figs,Tea,Grand total\r\nEast,,20,15,35\r\nWest,,7,3,10\r\nGrand total,,27,18,45\r\n');
    expect(told).toEqual([{ format: 'csv', rows: 3, text: csv }]);
    const raw = await grid.exportCsv({ download: false, values: 'raw', separator: ';' });
    expect(raw.startsWith('﻿Region;City')).toBe(true);
    await grid.dispose();
  });

  it('lets onExporting change the CSV or cancel it', async () => {
    const grid = await make();
    grid.onExporting((e) => {
      e.options.headers = false;
      e.options.separator = '|';
    });
    expect(await grid.exportCsv({ download: false, bom: false })).toBe('East||20|15|35\r\nWest||7|3|10\r\nGrand total||27|18|45\r\n');
    grid.onExporting((e) => (e.cancel = true));
    expect(await grid.exportCsv({ download: false })).toBe('');
    await grid.dispose();
  });

  it('offers the export at the end of the field panel and in the menu; other formats are written in onExporting', async () => {
    const grid = await make({ fieldPanel: { visible: true }, export: { formats: ['xlsx', 'csv'], fileName: 'Sales' } });
    const button = grid.element.querySelector<HTMLElement>('.mx-pivot-grid__export-button')!;
    expect(button.getAttribute('aria-label')).toBe('Export');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    const reported = vi.spyOn(errorHandler, 'reportSuppressed').mockImplementation(() => {});
    await grid.exportTo('xlsx');
    expect(reported).toHaveBeenCalledTimes(1);
    const formats: string[] = [];
    grid.onExporting((e) => formats.push(e.format));
    await grid.exportTo('xlsx');
    expect(formats).toEqual(['xlsx']);
    // CSV is saved as a file named by `export.fileName`.
    const urls = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clicks: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push(this.download);
    });
    await grid.exportTo('csv');
    expect(urls).toHaveBeenCalledTimes(1);
    expect(clicks).toEqual(['Sales.csv']);
    expect(formats).toEqual(['xlsx', 'csv']);
    // The menu has them under "Export".
    const items = (grid as unknown as { menuItems(place: unknown, layout: unknown): { text: string; items?: { text: string }[] }[] }).menuItems({ area: 'data' }, (grid as unknown as { drawn: unknown }).drawn);
    expect(items.at(-1)).toMatchObject({ text: 'Export', items: [{ text: 'Export to Excel' }, { text: 'Export to CSV' }] });
    grid.export = { formats: ['pdf'] };
    await settled();
    expect(button.getAttribute('aria-label')).toBe('Export to PDF');
    grid.export = { enabled: false };
    await settled();
    expect(grid.element.querySelector('.mx-pivot-grid__export-button')).toBeNull();
    await grid.dispose();
  });
});

/** A server that computes the parts of pivots, a part at a time. */
class Server extends data.ArrayAdapter<Sale, number> {
  cellReads = 0;
  constructor(private readonly sales: Sale[]) {
    super({ data: sales, key: 'id' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true, pivotWindow: true };
  }
  protected override loadPivotGroups(): Promise<unknown> {
    return Promise.reject(new Error('no whole pivots here'));
  }
  protected override async loadPivotMemberSlices(o: data.PivotMembersOptions<Sale>): Promise<unknown> {
    return data.pivotMembers(this.sales, o, this.evaluateContext);
  }
  protected override async loadPivotCellGroups(o: data.PivotCellsOptions<Sale>): Promise<unknown> {
    this.cellReads++;
    return data.pivotCellGroups(this.sales, o, this.evaluateContext);
  }
}

/** The same, which also counts what stands below members open by default. */
class Counting extends Server {
  blockReads = 0;
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivotBlocks: true };
  }
  protected override async loadPivotBlockCounts(o: data.PivotBlocksOptions<Sale>): Promise<unknown> {
    this.blockReads++;
    return data.pivotBlocks(MANY, o, this.evaluateContext);
  }
}

/** Many sales: 30 regions of 4 cities each. */
const MANY: Sale[] = Array.from({ length: 240 }, (_, i) => ({ id: i + 1, region: `R${String(Math.floor(i / 8)).padStart(2, '0')}`, city: `C${i % 4}`, product: ['Figs', 'Tea', 'Nuts'][i % 3], amount: i + 1 }));

describe('PivotGrid export of a pivot read in parts', () => {
  it.each([Server, Counting])('reads it whole, a run of rows at a time, as the same pivot in memory lays it out (%o)', async (Backend) => {
    const server = new Backend(MANY);
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), partSize: { rows: 5, columns: 2 } });
    for (let i = 0; i < 6; i++) await settled();
    grid.expandAll('row');
    for (let i = 0; i < 6; i++) await settled();
    const progress: string[] = [];
    const reads = server.cellReads;
    const sheet = await grid.exportSheet({ loadPanel: false, onProgress: (loaded, total) => progress.push(`${loaded}/${total}`) }, (s) => s);
    const memory = await make({ data: MANY });
    memory.expandAll('row');
    for (let i = 0; i < 4; i++) await settled();
    const whole = await sheetOf(memory);
    expect(texts(sheet)).toEqual(texts(whole));
    expect(sheet.rows.length).toBe(1 + 30 * 5 + 1);
    expect(sheet.merges).toEqual(whole.merges);
    expect([progress[0], progress.at(-1)]).toEqual(['0/151', '151/151']);
    expect(server.cellReads).toBeGreaterThan(reads);
    await grid.dispose();
    await memory.dispose();
  });

  it.each([Server, Counting])('reads a run at a time, each run’s lines and values there when it is written, past what the parts kept hold (%o)', async (Backend) => {
    const server = new Backend(MANY);
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), partSize: { rows: 1, columns: 2 } });
    for (let i = 0; i < 6; i++) await settled();
    grid.expandAll('row');
    for (let i = 0; i < 6; i++) await settled();
    const inside = grid as unknown as { windows: { readAll(...a: unknown[]): Promise<void> }; drawn: { rows: { at(i: number): { kind: string } }; columns: { length: number; at(i: number): unknown }; ready(r: unknown, c: unknown): boolean } };
    const table = inside.drawn;
    const runs: string[] = [];
    let missing = 0;
    // Four columns and 560 cells a run: 140 rows, their cities in parts of one, more than the 60 parts the window keeps.
    await inside.windows.readAll(
      (first: number, end: number) => {
        runs.push(`${first}-${end}`);
        for (let i = first; i < end; i++) {
          const line = table.rows.at(i);
          if (line.kind === 'loading') missing++;
          for (let c = 0; c < table.columns.length; c++) if (!table.ready(line, table.columns.at(c))) missing++;
        }
      },
      () => {},
      () => {},
      new AbortController().signal,
      560,
    );
    expect(runs).toEqual(['0-140', '140-151']);
    expect(missing).toBe(0);
    // The regions open in parts of one: counted, not read whole.
    if (server instanceof Counting) expect(server.blockReads).toBeGreaterThan(0);
    await grid.dispose();
  });

  it('stops at its signal, and when the pivot changes meanwhile', async () => {
    const server = new Server(MANY);
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), partSize: { rows: 5, columns: 2 } });
    for (let i = 0; i < 6; i++) await settled();
    const controller = new AbortController();
    const run = grid.exportSheet({ loadPanel: false, signal: controller.signal, onProgress: () => controller.abort() }, (s) => s);
    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    const live = grid.element.querySelector('.mx-pivot-grid > .mx-sr-only[aria-live]')!;
    expect(live.textContent).toBe('The export was stopped.');
    // A member opened while it reads stops it too.
    const changed = grid.exportSheet({ loadPanel: false, onProgress: (loaded) => loaded === 0 && grid.expandAll('row') }, (s) => s);
    await expect(changed).rejects.toMatchObject({ name: 'AbortError' });
    await grid.dispose();
  });

  it('shows the load panel with the rows read and a button that stops it', async () => {
    const server = new Server(MANY);
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), partSize: { rows: 5, columns: 2 } });
    for (let i = 0; i < 6; i++) await settled();
    const shown: string[] = [];
    const state = (grid as unknown as { exporting: { shown: boolean; loaded: number; total: number } }).exporting;
    const run = grid.exportSheet({ onProgress: (loaded) => loaded === 31 && shown.push(`${state.shown} ${state.loaded}/${state.total} ${(grid as unknown as { exportMessage(): string }).exportMessage()}`) }, (s) => s);
    await run;
    expect(shown).toEqual(['true 31/31 Exporting… 31 of 31 rows']);
    expect(state.shown).toBe(false);
    const stopped = grid.exportSheet({ onProgress: (loaded) => loaded === 0 && grid.cancelExport() }, (s) => s);
    await expect(stopped).rejects.toMatchObject({ name: 'AbortError' });
    await grid.dispose();
  });
});
