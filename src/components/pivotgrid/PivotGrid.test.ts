import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

/** A server (an array adapter) that computes pivots itself and records what it was asked. */
class Server extends data.ArrayAdapter<Sale, number> {
  readonly asked: data.PivotLoadOptions<Sale>[] = [];
  failures = 0;
  constructor(private readonly sales: Sale[]) {
    super({ data: sales, key: 'id' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }
  protected override loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    this.asked.push(options);
    if (this.failures > 0) {
      this.failures--;
      return Promise.reject(new Error('The service is down'));
    }
    return Promise.resolve(data.pivotGroups(this.sales, options));
  }
}

/** The viewport as the browser would lay it out, read again. */
function size(grid: PivotGrid<Sale>, width = 900, height = 400) {
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => width });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => height });
  (grid as unknown as { askMeasure(): void }).askMeasure();
}

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  size(grid);
  await settled();
  return grid;
}

/** The rows drawn, top to bottom: their headers and cells as text. */
const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);
const head = (grid: PivotGrid<Sale>) => [...grid.head.element.querySelectorAll('.mx-pivot-grid__header')].map((c) => c.textContent!.trim());
/** The header of a member that opens, by its text. */
const toggle = (grid: PivotGrid<Sale>, name: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes(name))!;

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid', () => {
  it('draws the members, the values and the totals of rows in memory, and names its parts for assistive technology', async () => {
    const ready: number[] = [];
    const grid = await make({ onContentReady: (e) => ready.push(e.result!.rows.count) });
    expect(head(grid)).toEqual(['Figs', 'Tea', 'Grand total']);
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    expect([grid.status, ready]).toEqual(['ready', [5]]);
    const vp = grid.viewport.element;
    expect([vp.getAttribute('role'), vp.getAttribute('aria-rowcount'), vp.getAttribute('aria-colcount')]).toEqual(['grid', '4', '4']);
    expect(grid.body.element.querySelector('.mx-pivot-grid__row > .mx-pivot-grid__header')!.getAttribute('role')).toBe('rowheader');
    expect(toggle(grid, 'East').getAttribute('aria-expanded')).toBe('false');
    await grid.dispose();
  });

  it('is a grid only once it has rows: busy while it loads, and no grid while no result came', async () => {
    const server = new Server(SALES);
    server.failures = 1;
    const grid = mount(new PivotGrid<Sale>({ dataSource: new data.DataSource<Sale, number>({ adapter: server }), fields: FIELDS, label: 'Sales', locale: 'en-US' } as PivotGridProps<Sale>));
    const vp = grid.viewport.element;
    expect([vp.getAttribute('role'), vp.getAttribute('aria-label'), grid.head.element.getAttribute('role')]).toEqual([null, null, null]);
    await settled();
    expect([grid.status, vp.getAttribute('role'), vp.getAttribute('aria-busy'), vp.getAttribute('aria-label')]).toEqual(['error', null, null, null]);
    grid.refresh();
    expect(vp.getAttribute('aria-busy')).toBe('true');
    await settled();
    expect([vp.getAttribute('role'), vp.getAttribute('aria-label'), vp.getAttribute('aria-busy'), grid.head.element.getAttribute('role'), grid.body.element.getAttribute('role')]).toEqual(['grid', 'Sales', null, 'rowgroup', 'rowgroup']);
    await grid.dispose();
  });

  it('opens and closes a member with its button, told before and after; a cancel keeps it as it is', async () => {
    const told: string[] = [];
    let cancel = false;
    const grid = await make({
      onExpanding: (e) => {
        told.push(`expanding ${e.area} ${e.path.join('/')} ${e.expanded}`);
        e.cancel = cancel;
      },
      onExpanded: (e) => told.push(`expanded ${e.area} ${e.path.join('/')} ${e.expanded}`),
    });
    toggle(grid, 'East').click();
    await settled();
    expect(rows(grid)).toEqual(['East |  |  | ', 'Ankara | 20 | 10 | 30', 'Bursa |  | 5 | 5', 'East total | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    expect(toggle(grid, 'East').getAttribute('aria-expanded')).toBe('true');
    cancel = true;
    toggle(grid, 'East').click();
    await settled();
    expect(rows(grid)).toHaveLength(6);
    cancel = false;
    // Anywhere on the header, not only on its arrow and text.
    toggle(grid, 'East').click();
    await settled();
    expect(rows(grid)).toHaveLength(3);
    expect(told).toEqual(['expanding row East true', 'expanded row East true', 'expanding row East false', 'expanding row East false', 'expanded row East false']);
    await grid.dispose();
  });

  it('moves the active cell with the keys, keeps one Tab stop, opens a member with Enter, and names a cell for assistive technology', async () => {
    const grid = await make();
    const stops = () => [...grid.element.querySelectorAll<HTMLElement>('[tabindex="0"]')].map((e) => e.textContent!.trim());
    const at = () => (document.activeElement as HTMLElement).textContent!.trim();
    const press = (key: string, init: KeyboardEventInit = {}) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
    // The first data cell is the one Tab stop: East × Figs.
    expect(stops()).toEqual(['20']);
    grid.element.querySelector<HTMLElement>('[tabindex="0"]')!.focus();
    const moves: string[] = [];
    for (const [key, init] of [['ArrowRight'], ['End'], ['ArrowDown'], ['Home'], ['ArrowUp'], ['ArrowLeft']] as [string, KeyboardEventInit?][]) {
      press(key, init);
      moves.push(at());
    }
    // Home goes to the row header; the left arrow stops at the first column.
    expect(moves).toEqual(['15', '35', '10', 'West', 'East', 'East']);
    expect(stops()).toEqual(['East']);
    press('Enter');
    await settled();
    // The member opens, and its header keeps the focus.
    expect([at(), toggle(grid, 'East').getAttribute('aria-expanded'), rows(grid)[1]]).toEqual(['East', 'true', 'Ankara | 20 | 10 | 30']);
    press('ArrowDown');
    press('ArrowRight');
    expect([at(), document.activeElement!.getAttribute('aria-label')]).toEqual(['20', 'East › Ankara, Figs, Amount: 20']);
    press('ArrowDown');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('East › Bursa, Figs, Amount: no value');
    // What `emptyText` shows is not read: the cell has no value.
    grid.emptyText = '–';
    await settled();
    expect([document.activeElement!.textContent, document.activeElement!.getAttribute('aria-label')]).toEqual(['–', 'East › Bursa, Figs, Amount: no value']);
    press('Home', { ctrlKey: true });
    expect(at()).toBe('Region · City');
    press('ArrowRight');
    expect([at(), stops()]).toEqual(['Figs', ['Figs']]);
    await grid.dispose();
  });

  it('lays the result out again for the layout props without loading it again', async () => {
    let loads = 0;
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'region' ? { ...f, expanded: true } : f)), onContentReady: () => loads++ });
    grid.rowHeaderLayout = 'tabular';
    grid.showTotalsPrior = 'rows';
    grid.emptyText = '–';
    await settled();
    expect(rows(grid)).toEqual(['Grand total | 27 | 18 | 45', 'East total | 20 | 15 | 35', 'East | Ankara | 20 | 10 | 30', 'Bursa | – | 5 | 5', 'West total | 7 | 3 | 10', 'West | İzmir | 7 | 3 | 10']);
    expect(loads).toBe(1);
    grid.collapseAll('row');
    await settled();
    expect(rows(grid)).toEqual(['Grand total | 27 | 18 | 45', 'East | 20 | 15 | 35', 'West | 7 | 3 | 10']);
    expect(loads).toBe(1);
    await grid.dispose();
  });

  it('asks a server for the members open, and for a member’s children when it opens', async () => {
    const server = new Server(SALES);
    const told: string[] = [];
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), onExpanded: (e) => told.push(e.path.join('/')) });
    expect(server.asked.map((o) => o.expandedRows)).toEqual([[]]);
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    toggle(grid, 'West').click();
    // Told once the children came and are drawn.
    expect(told).toEqual([]);
    await settled();
    expect(server.asked.map((o) => o.expandedRows)).toEqual([[], [['West']]]);
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West |  |  | ', 'İzmir | 7 | 3 | 10', 'West total | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    expect(told).toEqual(['West']);
    await grid.dispose();
  });

  it('follows the query of its data source', async () => {
    const source = new data.DataSource<Sale, number>({ adapter: new data.ArrayAdapter<Sale, number>({ data: SALES, key: 'id' }) });
    const grid = await make({ data: undefined, dataSource: source });
    await source.setFilter(data.where('product', '=', 'Tea'));
    await settled();
    expect(rows(grid)).toEqual(['East | 15 | 15', 'West | 3 | 3', 'Grand total | 18 | 18']);
    await grid.dispose();
  });

  it('shows a failed load with a way to try again, and tells it', async () => {
    const server = new Server(SALES);
    server.failures = 1;
    const errors: string[] = [];
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: server }), onDataErrorOccurred: (e) => errors.push(e.error.operation) });
    const note = grid.element.querySelector<HTMLElement>('.mx-pivot-grid__note')!;
    expect([grid.status, errors, note.isConnected && !note.hidden, note.textContent]).toEqual(['error', ['load'], true, expect.stringContaining('Retry')]);
    note.querySelector<HTMLButtonElement>('button')!.click();
    await settled();
    expect([grid.status, rows(grid).length]).toEqual(['ready', 3]);
    await grid.dispose();
  });

  it('tells a click on a cell with its place, and gives cells a template and a class', async () => {
    const clicks: string[] = [];
    const grid = await make({
      cellClass: (ctx) => (typeof ctx.value === 'number' && ctx.value > 15 ? 'big' : undefined),
      onCellClick: (e) => clicks.push(`${e.rowKind} ${e.rowPath.join('/')} × ${e.columnKind} ${e.columnPath.join('/')} = ${String(e.value)} (${e.text}, ${e.dataField?.title})`),
    });
    const cells = [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__cell')];
    expect(cells.filter((c) => c.classList.contains('big')).map((c) => c.textContent)).toEqual(['20', '35', '27', '18', '45']);
    cells.find((c) => c.textContent === '35')!.click();
    expect(clicks).toEqual(['member East × grand  = 35 (35, Amount)']);
    await grid.dispose();
    const templated = await make({ cellTemplate: (ctx) => `<${ctx.text}>` });
    expect(rows(templated)[0]).toBe('East | <20> | <15> | <35>');
    await templated.dispose();
  });

  it('draws only the rows in view, with a few more, and the rows that come into view as it scrolls', async () => {
    const many = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, region: `R${String(i).padStart(3, '0')}`, city: 'x', product: 'Tea', amount: i }));
    const grid = await make({ data: many });
    const drawn = () => grid.body.element.querySelectorAll('.mx-pivot-grid__row').length;
    // 400 pixels less the header row, 30 a row, and 4 more each way.
    expect(drawn()).toBeLessThan(20);
    expect(rows(grid)[0]).toBe('R000 | 0 | 0');
    Object.defineProperty(grid.viewport.element, 'scrollTop', { configurable: true, get: () => 3000 });
    grid.viewport.element.dispatchEvent(new Event('scroll'));
    await settled();
    expect(drawn()).toBeLessThan(25);
    expect(rows(grid)).toContain('R100 | 100 | 100');
    expect(rows(grid)).not.toContain('R001 | 1 | 1');
    // The active cell's row stays drawn out of view, so the Tab stop is there.
    expect([rows(grid)[0], grid.body.element.querySelector('[tabindex="0"]')?.textContent]).toEqual(['R000 | 0 | 0', '0']);
    await grid.dispose();
  });

  it('scales the scroll across where the columns are wider than a browser scrolls, drawing those in view', async () => {
    // 100,000 columns of 120 pixels: 12 million pixels, past the 10 million the scroll room keeps.
    const wide = Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1, region: 'East', city: 'x', product: `P${String(i).padStart(6, '0')}`, amount: i }));
    const grid = await make({ data: wide, fields: [{ field: 'region', title: 'Region', area: 'row' }, { field: 'product', title: 'Product', area: 'column' }, FIELDS[3]] });
    const tracks = () => grid.viewport.element.style.getPropertyValue('--_columns').split(' ').map((t) => parseFloat(t));
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    expect(sum(tracks()) - 160).toBe(10_000_000);
    expect(tracks().length).toBeLessThan(30);
    const columns = () => [...grid.head.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-axis="column"]')].map((h) => h.textContent!.trim());
    expect(columns()[0]).toBe('P000000');
    // The far end of the scroll shows the last columns and the grand total, whatever the scale.
    Object.defineProperty(grid.viewport.element, 'scrollLeft', { configurable: true, get: () => 10_000_000 - (900 - 160) });
    grid.viewport.element.dispatchEvent(new Event('scroll'));
    await settled();
    expect(columns()).toContain('Grand total');
    expect(columns()).toContain('P099999');
    expect(sum(tracks()) - 160).toBe(10_000_000);
    // Half way: the columns half way through the whole.
    Object.defineProperty(grid.viewport.element, 'scrollLeft', { configurable: true, get: () => (10_000_000 - 740) / 2 });
    grid.viewport.element.dispatchEvent(new Event('scroll'));
    await settled();
    expect(columns().some((c) => c.startsWith('P0499') || c.startsWith('P0500'))).toBe(true);
    await grid.dispose();
  });

  it('places no row past the end of the body, however far the viewport says it is scrolled', async () => {
    const many = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, region: `R${String(i).padStart(3, '0')}`, city: 'x', product: 'Tea', amount: i }));
    const grid = await make({ data: many });
    // The header is a pixel taller than its row with its line: the scroll goes a pixel further than the rows alone.
    Object.defineProperty(grid.head.element, 'offsetHeight', { configurable: true, get: () => 31 });
    Object.defineProperty(grid.viewport.element, 'scrollTop', { configurable: true, get: () => 100000 });
    grid.viewport.element.dispatchEvent(new Event('scroll'));
    await settled();
    const height = parseFloat(grid.body.element.style.blockSize);
    const bottoms = [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')].map((r) => Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)![1]) + 30);
    expect(height).toBe(101 * 30);
    expect(Math.max(...bottoms)).toBe(height);
    expect(rows(grid).at(-1)).toBe('Grand total | 4,950 | 4,950');
    await grid.dispose();
  });
});
