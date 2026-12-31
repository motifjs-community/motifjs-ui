import { reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number' },
  { field: 'name', title: 'Name' },
];

const makeRows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}` }));

const ROW = 36;
/** The rows in view: the viewport is as tall as they are. */
const SEEN = 10;

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const viewportOf = (grid: DataGrid<any>) => grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;

/** Lays the viewport out with `SEEN` rows in view, and lets it scroll. */
function layout(grid: DataGrid<any>) {
  const vp = viewportOf(grid);
  let top = 0;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => SEEN * ROW });
  Object.defineProperty(vp, 'scrollTop', { configurable: true, get: () => top, set: (v: number) => (top = Math.max(0, v)) });
  (grid as any).measure();
}

async function make(props: Partial<DataGridProps<Row>> = {}) {
  const grid = mount(new DataGrid<Row>({ rowKey: 'id', columns, rows: makeRows(1000), rowHeight: ROW, locale: 'en-US', ...props } as DataGridProps<Row>));
  layout(grid);
  await settled(4);
  return grid;
}

describe('DataGrid: the rows drawn around those in view', () => {
  /** The rows drawn above and below the `SEEN` in view, from the row at `first` on. */
  const around = (grid: DataGrid<any>, first: number) => {
    const drawn = new Set([...grid.element.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')].map((r) => Number(r.getAttribute('aria-rowindex')) - 2));
    let above = 0;
    let below = 0;
    while (drawn.has(first - above - 1)) above++;
    while (drawn.has(first + SEEN + below)) below++;
    return [above, below];
  };
  /** Scrolls so that the row at `first` is the first in view. */
  const scrollTo = async (grid: DataGrid<any>, first: number) => {
    const vp = viewportOf(grid);
    vp.scrollTop = first * ROW;
    vp.dispatchEvent(new Event('scroll'));
    await settled(2);
    return around(grid, first);
  };

  it('are twice as many where the scroll goes, and as many as before behind, also as it turns', async () => {
    const grid = await make();
    expect(around(grid, 0)).toEqual([0, 4]);
    expect(await scrollTo(grid, 9)).toEqual([4, 8]);
    expect(await scrollTo(grid, 18)).toEqual([4, 8]);
    expect(await scrollTo(grid, 15)).toEqual([8, 4]);
    expect(await scrollTo(grid, 16)).toEqual([4, 8]);
    await grid.dispose();
  });

  it('stay where they are while the rows rest, and when the rows are laid out again in place', async () => {
    const s = reactive({ rows: makeRows(1000) });
    const grid = await make({ rows: () => s.rows });
    await scrollTo(grid, 10);
    await scrollTo(grid, 20);
    expect(await scrollTo(grid, 19)).toEqual([8, 4]);
    // The same scroll told again, the rows drawn again, other data, another height of the grid.
    expect(await scrollTo(grid, 19)).toEqual([8, 4]);
    grid.repaint();
    await settled(2);
    expect(around(grid, 19)).toEqual([8, 4]);
    s.rows = makeRows(900);
    await settled(4);
    expect(grid.total).toBe(900);
    expect(around(grid, 19)).toEqual([8, 4]);
    (grid as any).model.state.viewport += ROW;
    (grid as any).body.relayout();
    expect(around(grid, 19)).toEqual([8, 5]);
    await grid.dispose();
  });

  it('are not turned by a grid that grows at the end of its rows, where the browser takes the scroll back', async () => {
    const grid = await make();
    await scrollTo(grid, 985);
    await scrollTo(grid, 990);
    (grid as any).model.state.viewport += 3 * ROW;
    (grid as any).body.relayout();
    await scrollTo(grid, 987);
    expect((grid as any).body.way).toBe(1);
    await grid.dispose();
  });

  it('are fewer where the rows start and end, with none more on the other side', async () => {
    const grid = await make();
    await scrollTo(grid, 8);
    expect(await scrollTo(grid, 5)).toEqual([5, 4]);
    expect(await scrollTo(grid, 0)).toEqual([0, 4]);
    await scrollTo(grid, 980);
    expect(await scrollTo(grid, 985)).toEqual([4, 5]);
    expect(await scrollTo(grid, 990)).toEqual([4, 0]);
    expect(await scrollTo(grid, 988)).toEqual([8, 2]);
    await grid.dispose();
  });

  it('are as many on both sides again after a jump past a whole view', async () => {
    const grid = await make();
    await scrollTo(grid, 8);
    expect(await scrollTo(grid, 500)).toEqual([4, 4]);
    expect(await scrollTo(grid, 499)).toEqual([8, 4]);
    await grid.dispose();
  });

  it.each([
    [0, [0, 0], [0, 0]],
    [1, [1, 2], [2, 1]],
    [4, [4, 8], [8, 4]],
  ])('go by extraRows, %i', async (extraRows, down, up) => {
    const grid = await make({ settings: { extraRows } });
    await scrollTo(grid, 10);
    expect(await scrollTo(grid, 20)).toEqual(down);
    expect(await scrollTo(grid, 19)).toEqual(up);
    await grid.dispose();
  });

  it('are still twice as many above while the rows above come out taller and move the scroll', async () => {
    // Rows of two lines: twice as tall as they were taken for.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.classList.contains('mx-data-grid__row') ? 2 * ROW : 0;
    });
    const grid = await make({ columns: [columns[0], { ...columns[1], wrap: true }] });
    await scrollTo(grid, 300);
    const vp = viewportOf(grid);
    const before = vp.scrollTop;
    vp.scrollTop = before - 5 * ROW;
    vp.dispatchEvent(new Event('scroll'));
    await settled(2);
    // The rows drawn above added their second lines, and the scroll went down with them.
    const moved = vp.scrollTop;
    expect(moved).toBeGreaterThan(before - 5 * ROW);
    expect((grid as any).body.way).toBe(-1);
    // A step up from there is still one up.
    vp.scrollTop = moved - ROW;
    vp.dispatchEvent(new Event('scroll'));
    await settled(2);
    expect((grid as any).body.way).toBe(-1);
    await grid.dispose();
  });
});
