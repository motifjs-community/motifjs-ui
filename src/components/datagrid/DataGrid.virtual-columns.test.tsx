import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumnItem } from './grid-column-item';

type Row = Record<string, number | string>;

const COLUMNS = 40;
const fields = Array.from({ length: COLUMNS }, (_, i) => `c${i}`);
const makeColumns = (): GridColumnItem<Row>[] => [{ field: 'id', title: 'Id', type: 'number', width: 80 }, ...fields.map((field, i) => ({ field, title: `Column ${i}`, width: 100 }))];
const makeRows = (n: number): Row[] => Array.from({ length: n }, (_, r) => Object.fromEntries([['id', r + 1], ...fields.map((f, i) => [f, `${r + 1}.${i}`])]));

async function settle() {
  await settled(6);
}

function make(props: Partial<DataGridProps<Row>> = {}) {
  const grid = mount(
    new DataGrid<Row>({
      rowKey: 'id',
      columns: makeColumns(),
      rows: makeRows(50),
      rowHeight: 36,
      settings: { columnRenderingMode: 'virtual', rowStatus: false },
      ...props,
    } as DataGridProps<Row>),
  );
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  let left = 0;
  Object.defineProperty(vp, 'scrollLeft', { configurable: true, get: () => left, set: (v: number) => (left = Math.max(0, v)) });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 360 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  // How far the rows can scroll sideways: a scroll into view stops there.
  Object.defineProperty(vp, 'scrollWidth', { configurable: true, get: () => 80 + COLUMNS * 100 });
  (grid as any).measure();
  return {
    grid,
    vp,
    async scrollTo(px: number) {
      vp.scrollLeft = px;
      vp.dispatchEvent(new Event('scroll'));
      await settle();
    },
    /** Scrolls and reads the scroll at once, for a test that holds the timers. */
    scrollNow(px: number) {
      vp.scrollLeft = px;
      vp.dispatchEvent(new Event('scroll'));
      measureNow(grid);
    },
  };
}

const headerFields = (grid: DataGrid<any>) => [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__row--header:not(.mx-data-grid__row--band) > .mx-data-grid__header-cell')].map((c) => c.dataset.field);
const firstRow = (grid: DataGrid<any>) => grid.element.querySelector<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')!;
const rowFields = (grid: DataGrid<any>) => [...firstRow(grid).children].map((c) => (c as HTMLElement).dataset.field);
const bodyCells = (grid: DataGrid<any>) => grid.element.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden]) > .mx-data-grid__cell').length;
/** Each column with a header has its own cell in every row and in the filter row, in the order of the headers. */
function expectEveryCell(grid: DataGrid<any>) {
  const shown = headerFields(grid) as string[];
  const index = (field: string) => String(field === 'id' ? 1 : Number(field.slice(1)) + 2);
  const cellsOf = (row: Element) => [...row.children] as HTMLElement[];
  const filters = cellsOf(grid.element.querySelector('.mx-data-grid__row--filter')!);
  expect(filters.map((c) => [c.dataset.field, c.getAttribute('aria-colindex')])).toEqual(shown.map((field) => [field, index(field)]));
  for (const cell of filters) {
    const name = cell.dataset.field === 'id' ? 'Id' : `Column ${cell.dataset.field!.slice(1)}`;
    expect(cell.querySelector('.mx-data-grid__condition')!.getAttribute('aria-label')).toContain(`${name} `);
  }
  const rows = [...grid.element.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')];
  expect(rows.length).toBeGreaterThan(5);
  rows.forEach((row, r) => {
    const own = shown.map((field) => [field, index(field), field === 'id' ? String(r + 1) : `${r + 1}.${field.slice(1)}`]);
    expect(cellsOf(row).map((c) => [c.dataset.field, c.getAttribute('aria-colindex'), c.textContent])).toEqual(own);
  });
}
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('DataGrid virtual columns', () => {
  it('gives cells only to the columns in view and the extra ones, and follows a sideways scroll', async () => {
    const { grid, scrollTo } = make();
    await settle();
    // 800 px: id (80) and c0…c7 show, c8 and c9 are the extra ones.
    const first = ['id', ...fields.slice(0, 10)];
    expect(headerFields(grid)).toEqual(first);
    expect(rowFields(grid)).toEqual(first);
    const rows = grid.element.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').length;
    expect(bodyCells(grid)).toBe(rows * first.length);
    // 2000 px in: c19…c27 show (id ends at 80), two more on each side; id is the active column.
    await scrollTo(2000);
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(17, 30)]);
    expect(rowFields(grid)).toEqual(['id', ...fields.slice(17, 30)]);
    expect(firstRow(grid).querySelector<HTMLElement>('[data-field="c20"]')!.textContent).toBe('1.20');
    // The cells keep their tracks and their place for assistive technology.
    const cell = firstRow(grid).querySelector<HTMLElement>('[data-field="c20"]')!;
    expect(cell.getAttribute('aria-colindex')).toBe('22');
    expect(grid.element.querySelector('.mx-data-grid__viewport')!.getAttribute('aria-colcount')).toBe(String(COLUMNS + 1));
    const sheet = (grid as any).styles.css as string;
    expect(sheet).toContain('[data-field="c20"]{grid-column:22 / span 1;grid-row:1}');
    // More extra columns, live.
    grid.settings.extraColumns = 4;
    await settle();
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(15, 32)]);
  });

  it('always draws pinned columns, the active column and columns that keep their cells', async () => {
    const columns = makeColumns();
    (columns[0] as any).sticky = 'start';
    (columns[30] as any).columnRenderingMode = 'standard';
    const { grid, scrollTo } = make({ columns, settings: { columnRenderingMode: 'virtual', rowStatus: false, editable: true } });
    await settle();
    expect(headerFields(grid)).toContain('c29');
    grid.focusCell(0, 'c1');
    await scrollTo(2500);
    const shown = headerFields(grid);
    expect(shown[0]).toBe('id');
    expect(shown).toContain('c1');
    expect(shown).toContain('c29');
    expect(rowFields(grid)).toContain('c1');
    // Standard for the grid: only the columns that ask for it are virtual.
    grid.settings.columnRenderingMode = 'standard';
    await settle();
    expect(headerFields(grid)).toHaveLength(COLUMNS + 1);
    expect((grid as any).styles.css).not.toContain('grid-column');
  });

  it('places a column pinned to the end on its line counted from the end, after the room before it', async () => {
    const columns = makeColumns();
    (columns[COLUMNS] as any).sticky = 'end';
    const { grid } = make({ columns });
    await settle();
    const sheet = (grid as any).styles.css as string;
    expect(sheet).toContain('[data-field="c38"]{grid-column:40 / span 1;grid-row:1}');
    expect(sheet).toContain('[data-field="c39"]{grid-column:-2 / span 1;grid-row:1}');
    expect(headerFields(grid)).toContain('c39');
    expect((grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement).style.getPropertyValue('--_columns').endsWith('100px minmax(0px, 1fr) 100px')).toBe(true);
  });

  it('spans a band header over its columns drawn only', async () => {
    const columns: GridColumnItem<Row>[] = [{ field: 'id', title: 'Id', type: 'number', width: 80 }, { title: 'Wide', columns: fields.slice(0, 30).map((field) => ({ field, title: field, width: 100 })) }, ...fields.slice(30).map((field) => ({ field, title: field, width: 100 }))];
    const { grid, scrollTo } = make({ columns });
    await settle();
    const band = () => grid.element.querySelector<HTMLElement>('.mx-data-grid__band')!;
    expect([band().style.gridColumn, band().getAttribute('aria-colindex'), band().getAttribute('aria-colspan')]).toEqual(['2 / span 10', '2', '30']);
    await scrollTo(2000);
    expect(band().style.gridColumn).toBe('19 / span 13');
    await scrollTo(3800);
    expect(band()?.isConnected ?? false).toBe(false);
  });

  it('builds a column the keyboard moves to and scrolls it into view', async () => {
    const { grid, vp } = make();
    await settle();
    grid.focusCell(0, 'c2');
    key(grid.getCellPart(0, 'c2')!.element, 'End');
    await settle();
    const last = fields.at(-1)!;
    expect(grid.activeField).toBe(last);
    const cell = grid.getCellPart(0, last)!.element;
    expect(cell).toBeDefined();
    expect(document.activeElement).toBe(cell);
    expect(vp.scrollLeft).toBe(80 + COLUMNS * 100 - 800);
    expect(headerFields(grid)).toContain(last);
    // Arrow keys build the column before.
    key(cell, 'ArrowLeft');
    await settle();
    expect(document.activeElement).toBe(grid.getCellPart(0, fields.at(-2)!)?.element);
    // Back with Home: the first data column.
    key(document.activeElement!, 'Home');
    await settle();
    expect([grid.activeField, vp.scrollLeft, document.activeElement === grid.getCellPart(0, 'id')?.element]).toEqual(['id', 0, true]);
  });

  it('lets the filter row, the totals and the group rows follow, and exports every column', async () => {
    const { grid, scrollTo } = make({
      settings: { columnRenderingMode: 'virtual', rowStatus: false, filterRow: true },
      summary: { totalItems: fields.map((field) => ({ column: field, summaryType: 'count' as const })) },
    });
    await settle();
    const filterFields = () => [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__row--filter > .mx-data-grid__filter-cell')].map((c) => c.dataset.field);
    const totalFields = () => [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__total-row > .mx-data-grid__cell')].map((c) => c.dataset.field);
    expect(filterFields()).toEqual(['id', ...fields.slice(0, 10)]);
    expect(totalFields()).toEqual(['id', ...fields.slice(0, 10)]);
    await scrollTo(2000);
    expect(filterFields()).toEqual(['id', ...fields.slice(17, 30)]);
    expect(totalFields()).toEqual(['id', ...fields.slice(17, 30)]);
    expect(grid.element.querySelector<HTMLElement>('.mx-data-grid__total-row > [data-field="c20"]')!.textContent).toBe('Count: 50');
    const csv = await grid.exportCsv({ download: false, separator: ',' });
    expect(csv.split('\n')[0].split(',')).toHaveLength(COLUMNS + 1);
    const sheet = await grid.exportSheet({}, (s) => s);
    expect(sheet.columns).toHaveLength(COLUMNS + 1);
  });

  it('hands the cells of the columns out of view to the ones that come in: a row makes no more than it shows', async () => {
    const { grid, scrollTo } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, filterRow: true, searchPanel: true, cellSelection: 'multiple' } });
    await settle();
    const filterRow = (grid as any).filterRow;
    const row = (grid as any).body.rowAt(0);
    grid.filters = { c2: { value: '1.2' }, c19: { op: 'startswith', value: '1' } } as any;
    grid.searchText = '1.2';
    await settle();
    const filterCell = (field: string) => grid.element.querySelector<HTMLElement>(`.mx-data-grid__row--filter > [data-field="${field}"]`)!;
    const was = [...filterRow.filterCells.values()];
    for (const at of [1000, 2000, 3200, 1500, 0, 2000]) {
      await scrollTo(at);
      const shown = rowFields(grid) as string[];
      // Every cell shows its own column: the text, the search marks, the filter and the names.
      for (const field of shown) {
        const cell = firstRow(grid).querySelector<HTMLElement>(`[data-field="${field}"]`)!;
        const text = field === 'id' ? firstRow(grid).querySelector('[data-field="id"]')!.textContent! : `1.${field.slice(1)}`;
        expect(cell.textContent).toBe(text);
        expect(cell.querySelectorAll('mark').length).toBe(text.includes('1.2') ? 1 : 0);
        if (field === 'id') continue;
        const input = filterCell(field).querySelector('input')!;
        expect(input.value).toBe(field === 'c2' ? '1.2' : field === 'c19' ? '1' : '');
        expect(filterCell(field).querySelector('.mx-data-grid__condition')!.getAttribute('aria-label')).toContain(`Column ${field.slice(1)} `);
      }
      expect(new Set(shown).size).toBe(shown.length);
      expect(filterCell(shown[3]).parentElement!.children.length).toBe(shown.length);
      // At most 13 columns and the id are in view at once.
      expect([...row.cellParts.keys()].filter((field) => fields.includes(field)).length).toBeLessThanOrEqual(13);
      expect(filterRow.filterCells.size).toBeLessThanOrEqual(14);
    }
    expect([...filterRow.filterCells.values()].filter((cell) => was.includes(cell)).length).toBe(was.length);
  });

  it.each([
    [200, 0, 400],
    [400, 0, 700],
    [700, 0, 1300],
    [1000, 0, 2000],
    [2980, 3280, 2700],
  ])('gives every column in view its cell after scrolling to %i, %i and %i', async (...stops) => {
    const { grid, scrollNow } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: false, filterRow: true } });
    await settle();
    for (const at of stops) {
      scrollNow(at);
      expectEveryCell(grid);
    }
  });

  it('gives every column in view its cell on a long way of jumps and small steps, and makes no more cells than it shows', async () => {
    const { grid, scrollNow } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: false, filterRow: true } });
    await settle();
    const made = (cells: Map<string, unknown>) => [...cells.keys()].filter((field) => fields.includes(field)).length;
    let seed = 7;
    const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const end = 80 + COLUMNS * 100 - 800;
    let at = 0;
    for (let i = 0; i < 120; i++) {
      // More columns to show now and then: cells are made on the way too.
      const extra = 2 + Math.floor(i / 20);
      if (grid.settings.extraColumns !== extra) {
        grid.settings.extraColumns = extra;
        await settle();
      }
      at = pick(3) ? Math.min(end, Math.max(0, at + pick(600) - 300)) : pick(end + 1);
      scrollNow(at);
      expectEveryCell(grid);
      // At most 9 columns are in view at once, and the extra ones on each side.
      expect(made((grid as any).body.rowAt(0).cellParts)).toBeLessThanOrEqual(9 + 2 * extra);
      expect(made((grid as any).filterRow.cellParts)).toBeLessThanOrEqual(9 + 2 * extra);
    }
  });

  it('keeps the cells an app draws in or is told of for their own columns', async () => {
    const own = makeColumns().map((c) => ('field' in c && c.field === 'c1' ? { ...c, cell: () => 'mine', filterEditor: () => null } : c)) as GridColumnItem<Row>[];
    const { grid, scrollTo } = make({ columns: own, settings: { columnRenderingMode: 'virtual', rowStatus: false, filterRow: true } });
    await settle();
    const mine = firstRow(grid).querySelector('[data-field="c1"]');
    await scrollTo(2000);
    expect(firstRow(grid).textContent).not.toContain('mine');
    await scrollTo(0);
    expect(firstRow(grid).querySelector('[data-field="c1"]')).toBe(mine);
    expect(mine!.textContent).toBe('mine');
  });

  it('Tab in the filter row goes to the next column’s editor, though it is out of view', async () => {
    const { grid, scrollTo } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, filterRow: true } });
    await settle();
    const fieldOfFocus = () => (document.activeElement?.closest('[data-field]') as HTMLElement | null)?.dataset.field;
    const inputOf = (field: string) => grid.element.querySelector<HTMLInputElement>(`.mx-data-grid__row--filter > [data-field="${field}"] input`)!;
    inputOf('c3').focus();
    await settle();
    await scrollTo(2000);
    expect(fieldOfFocus()).toBe('c3');
    key(document.activeElement!, 'Tab');
    await settle();
    expect([fieldOfFocus(), document.activeElement!.tagName]).toEqual(['c4', 'INPUT']);
    key(document.activeElement!, 'Tab', { shiftKey: true });
    await settle();
    expect(fieldOfFocus()).toBe('c3');
    // On and on, past the columns that had cells.
    for (let i = 0; i < 20; i++) {
      key(document.activeElement!, 'Tab');
      await settle();
    }
    expect([fieldOfFocus(), document.activeElement!.tagName]).toEqual(['c23', 'INPUT']);
  });

  it('draws only the cells that come into view, and a cell out of view as things are when it comes back', async () => {
    const prepared: string[] = [];
    const { grid, scrollTo } = make({
      settings: { columnRenderingMode: 'virtual', rowStatus: false, editable: true, editMode: 'batch', cellSelection: 'multiple' },
      onCellPrepared: (e) => e.rowIndex === 0 && prepared.push(e.field),
    });
    await settle();
    const cellOf = (field: string) => firstRow(grid).querySelector<HTMLElement>(`[data-field="${field}"]`);
    const away = cellOf('c3')!;
    prepared.length = 0;
    await scrollTo(2000);
    // Told for the cells that came in; the id column stayed as it was drawn.
    expect(prepared.sort()).toEqual(fields.slice(17, 30).sort());
    // Out of view: the cell is left as it is.
    grid.cellValue(0, 'c3', 'changed');
    grid.cellRanges = [{ from: { rowIndex: 0, field: 'c2' }, to: { rowIndex: 1, field: 'c4' } }];
    await settle();
    expect([away.isConnected, away.textContent, away.hasAttribute('data-range')]).toEqual([false, '1.3', false]);
    prepared.length = 0;
    await scrollTo(0);
    expect(cellOf('c3')).toBe(away);
    expect([away.textContent, away.hasAttribute('data-range')]).toEqual(['changed', true]);
    expect(prepared).not.toContain('id');
    expect(prepared).toContain('c3');
  });

  it('writes a total cell only when what it shows changed, and tells the row of totals drawn then', async () => {
    const told: string[] = [];
    const { grid, scrollTo } = make({
      settings: { columnRenderingMode: 'virtual', rowStatus: false, filterRow: true },
      summary: { totalItems: fields.map((field) => ({ column: field, summaryType: 'count' as const })) },
      onRowPrepared: (e) => e.rowType === 'totalFooter' && told.push(e.rowType),
    });
    await settle();
    const total = (field: string) => grid.element.querySelector<HTMLElement>(`.mx-data-grid__total-row > [data-field="${field}"]`);
    told.length = 0;
    await scrollTo(2000);
    // The cells that came in were written; coming back, the others show what they showed.
    await scrollTo(0);
    expect(told).toEqual(['totalFooter']);
    expect(total('c3')!.textContent).toBe('Count: 50');
    await scrollTo(2000);
    grid.filters = { id: { op: '=', value: 5 } };
    await settle();
    expect(total('c20')!.textContent).toBe('Count: 1');
    await scrollTo(0);
    expect(total('c3')!.textContent).toBe('Count: 1');
  });

  it('draws the items of the group rows and the group footers under the columns drawn only', async () => {
    const columns = makeColumns();
    columns.push({ field: 'kind', title: 'Kind', width: 100, groupIndex: 0, value: (r: Row) => (Number(r.id) % 2 ? 'odd' : 'even') } as GridColumnItem<Row>);
    const footersDrawn: number[] = [];
    const { grid, scrollTo } = make({
      columns,
      rows: makeRows(6),
      summary: { groupItems: ['c3', 'c25'].flatMap((column) => [{ column, summaryType: 'count' as const, alignByColumn: true }, { column, summaryType: 'count' as const, showInGroupFooter: true }]) },
      onRowPrepared: (e) => e.rowType === 'groupFooter' && footersDrawn.push(e.rowIndex),
    });
    await settle();
    const group = () => grid.element.querySelector<HTMLElement>('.mx-data-grid__body > .mx-data-grid__group-row:not([hidden])')!;
    const footer = () => grid.element.querySelector<HTMLElement>('.mx-data-grid__body > .mx-data-grid__group-footer:not([hidden])')!;
    const aligned = () => [...group().querySelectorAll<HTMLElement>('.mx-data-grid__summary-cell:not([hidden])')].map((c) => c.dataset.field);
    const footerFields = () => [...footer().children].map((c) => (c as HTMLElement).dataset.field);
    expect(aligned()).toEqual(['c3']);
    expect(footerFields()).toContain('c3');
    expect(footerFields()).not.toContain('c25');
    footersDrawn.length = 0;
    await scrollTo(2000);
    // A footer is drawn once for the cells that came in, not once a cell.
    expect(footersDrawn.length).toBeGreaterThan(0);
    expect(footersDrawn.length).toBe(new Set(footersDrawn).size);
    expect(aligned()).toEqual(['c25']);
    expect(footerFields()).toContain('c25');
    expect(footer().querySelector('[data-field="c25"]')!.textContent).toBe('Count: 3');
  });

  it('draws the columns that came into view once the sideways scrolling stops, with renderAsync', async () => {
    const { grid, scrollTo } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: true, columnRenderingDelay: 400 } });
    await settle();
    await scrollTo(2000);
    expect(headerFields(grid)).not.toContain('c20');
    await new Promise((r) => setTimeout(r, 450));
    expect(headerFields(grid)).toContain('c20');
    // 'auto': at once while drawing them is quick.
    grid.settings.renderAsync = 'auto';
    await scrollTo(3000);
    expect(headerFields(grid)).toContain('c30');
  });

  it('waits for the sideways scrolling to stop when drawing the columns took longer than the threshold, and each scroll starts the wait again', async () => {
    // Any time is longer than -1: no machine draws quickly enough for 'auto' to draw at once.
    const { grid, scrollNow } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: 'auto', columnRenderingThreshold: -1, columnRenderingDelay: 400 } });
    await settle();
    const first = ['id', ...fields.slice(0, 10)];
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    scrollNow(2000);
    expect(headerFields(grid)).toEqual(first);
    vi.advanceTimersByTime(399);
    expect(headerFields(grid)).toEqual(first);
    scrollNow(3000);
    vi.advanceTimersByTime(399);
    expect(headerFields(grid)).toEqual(first);
    expect(rowFields(grid)).toEqual(first);
    vi.advanceTimersByTime(1);
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(27, 40)]);
    expect(rowFields(grid)).toEqual(['id', ...fields.slice(27, 40)]);
  });

  it('gives cells to exactly the columns in view and the extra ones once the scrolling stops, with renderAsync', async () => {
    const { grid, scrollNow } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: true, columnRenderingDelay: 400 } });
    await settle();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    for (const at of [500, 1200, 2000]) scrollNow(at);
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(0, 10)]);
    vi.advanceTimersByTime(400);
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(17, 30)]);
    expect(rowFields(grid)).toEqual(['id', ...fields.slice(17, 30)]);
    // 80 px on c17 leaves and none comes in: it does not stay behind.
    scrollNow(2080);
    vi.advanceTimersByTime(400);
    expect(headerFields(grid)).toEqual(['id', ...fields.slice(18, 30)]);
    expect(rowFields(grid)).toEqual(['id', ...fields.slice(18, 30)]);
  });

  it('leaves a column that goes out of view its cells until one comes in, as the rows scroll in small steps', async () => {
    const prepared: string[] = [];
    // Drawn at once whatever the machine takes.
    const settings = { columnRenderingMode: 'virtual' as const, rowStatus: false, renderAsync: false };
    const { grid, scrollNow } = make({ settings, onCellPrepared: (e) => e.rowIndex === 0 && prepared.push(e.field) });
    await settle();
    scrollNow(2000);
    const at2000 = ['id', ...fields.slice(17, 30)];
    expect(rowFields(grid)).toEqual(at2000);
    const cell = firstRow(grid).querySelector('[data-field="c17"]');
    // 80 px on c17 is out of view and none comes in; back again, it was never gone.
    prepared.length = 0;
    for (const at of [2020, 2080, 2000, 2080]) {
      scrollNow(at);
      expect([headerFields(grid), rowFields(grid)]).toEqual([at2000, at2000]);
    }
    expect(firstRow(grid).querySelector('[data-field="c17"]')).toBe(cell);
    expect(prepared).toEqual([]);
    // c30 comes in: c17 goes.
    scrollNow(2100);
    expect([headerFields(grid), rowFields(grid)]).toEqual([['id', ...fields.slice(18, 31)], ['id', ...fields.slice(18, 31)]]);
    expect(prepared).toEqual(['c30']);
    // A row never holds more than the 13 columns a place between two edges needs, and the id.
    for (let at = 2100; at <= 3000; at += 20) {
      scrollNow(at);
      expect(rowFields(grid).length).toBeLessThanOrEqual(14);
    }
    // A jump is exact.
    scrollNow(1180);
    expect(rowFields(grid)).toEqual(['id', ...fields.slice(9, 21)]);
  });

  it('gives cells to exactly the columns in view again once the active cell moves or a width changes', async () => {
    const { grid, scrollNow } = make({ settings: { columnRenderingMode: 'virtual', rowStatus: false, renderAsync: false } });
    await settle();
    const late = async () => {
      scrollNow(2000);
      scrollNow(2080);
      await settle();
      expect(rowFields(grid)).toContain('c17');
    };
    await late();
    grid.columnOption('c22', 'width', 150);
    await settle();
    expect([headerFields(grid), rowFields(grid)]).toEqual([['id', ...fields.slice(18, 30)], ['id', ...fields.slice(18, 30)]]);
    grid.columnOption('c22', 'width', 100);
    await settle();
    await late();
    grid.focusCell(0, 'c24');
    await settle();
    // The id was drawn as the active column.
    expect([headerFields(grid), rowFields(grid)]).toEqual([fields.slice(18, 30), fields.slice(18, 30)]);
  });

  it('still resizes, moves and fits columns, also those without cells', async () => {
    const { grid } = make();
    await settle();
    grid.columnOption('c35', 'width', 140);
    await settle();
    expect(grid.layout.columns.find((c) => c.field === 'c35')!.width).toBe(140);
    grid.columnOption('c35', 'visibleIndex', 2);
    await settle();
    expect(headerFields(grid)).toContain('c35');
    // Fitting every column measures those without cells too (jsdom measures nothing: the smallest width).
    grid.autoSizeColumns();
    await settle();
    expect(grid.layout.columns.find((c) => c.field === 'c39')!.width).toBe(48);
    expect(headerFields(grid).length).toBeLessThan(COLUMNS + 1);
  });
});
