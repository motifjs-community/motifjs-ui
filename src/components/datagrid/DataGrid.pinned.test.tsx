import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string; amount: number | null };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number', width: 80, editable: false },
  { field: 'name', title: 'Name', flex: 1 },
  { field: 'amount', title: 'Amount', type: 'number' },
];

const makeRows = (n: number, from = 1): Row[] => Array.from({ length: n }, (_, i) => ({ id: from + i, name: `Name ${from + i}`, amount: i * 10 }));

async function settle() {
  await settled(4);
}

/** jsdom has no layout: give the viewport a height (the grid measures it minus the header). */
function layout(grid: DataGrid<any>, viewport = 360) {
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  let top = 0;
  Object.defineProperty(vp, 'scrollTop', { configurable: true, get: () => top, set: (v: number) => (top = Math.max(0, v)) });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => viewport });
  (grid as any).measure();
}

function make(props: Partial<DataGridProps<Row>>) {
  let next = 100;
  const grid = mount(
    new DataGrid<Row>({
      rowKey: 'id',
      columns,
      rowHeight: 36,
      locale: 'en-US',
      settings: { editable: true, addRows: true },
      ...props,
      newRow: { pinned: true, create: () => ({ id: next++ }), ...props.newRow },
    } as DataGridProps<Row>),
  );
  layout(grid);
  return grid;
}

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));

/** Row element of grid row `i`. */
const rowEl = (grid: DataGrid<any>, i: number) => grid.element.querySelector(`.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="${i + 2}"]:not([hidden])`) as HTMLElement;
const cellOf = (grid: DataGrid<any>, i: number, field: string) => rowEl(grid, i).querySelector(`[data-field="${field}"]`) as HTMLElement;
const text = (grid: DataGrid<any>, i: number, field: string) => cellOf(grid, i, field).firstChild?.textContent ?? '';
/** The rows drawn as pinned: their grid row and edge. */
const pinned = (grid: DataGrid<any>) => [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row[data-pinned]:not([hidden])')].map((el) => ({ row: Number(el.getAttribute('aria-rowindex')) - 2, edge: el.dataset.pinned }));

/** Where focus is: grid row, field and whether an editor has it. */
function where() {
  const el = document.activeElement as HTMLElement;
  const cell = el.closest('.mx-data-grid__cell') as HTMLElement | null;
  return {
    row: cell ? Number(cell.closest('[role="row"]')!.getAttribute('aria-rowindex')) - 2 : -1,
    field: cell?.dataset.field ?? '',
    editing: !!el.closest('.mx-data-grid__editor'),
  };
}

/** Types into the focused editor (replacing its text) and presses a key there. */
function enter(value: string, then?: string) {
  const input = document.activeElement as HTMLInputElement;
  expect(input.closest('.mx-data-grid__editor')).not.toBeNull();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  if (then) key(input, then);
}

/** Starts editing a cell by typing its first character. */
function typeInto(grid: DataGrid<any>, i: number, field: string, value: string, then?: string) {
  const cell = cellOf(grid, i, field);
  cell.focus();
  key(cell, value[0]);
  enter(value, then);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('pinned new row', () => {
  it('stands empty after the rows; typed into, it is a new row in its place, and the chain comes back to it', async () => {
    const rows = makeRows(3);
    const grid = make({ rows });
    await settle();
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    expect(rowEl(grid, 3).hasAttribute('data-status')).toBe(false);
    expect(cellOf(grid, 3, 'name').dataset.placeholder).toBe(uiLocale.strings.gridNewRow);
    expect(grid.total).toBe(3);
    typeInto(grid, 3, 'name', 'N1', 'Tab');
    // Typed into: a new row, still in the pinned place while it is edited.
    expect(where()).toEqual({ row: 3, field: 'amount', editing: true });
    expect(rowEl(grid, 3).dataset.status).toBe('new');
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    expect(cellOf(grid, 3, 'name').hasAttribute('data-placeholder')).toBe(false);
    enter('5', 'Tab');
    await settle();
    // Left: it joins the rows (saved into the array), and the chain opens the empty row again.
    expect(rows).toHaveLength(4);
    expect(rows[3]).toMatchObject({ id: 100, name: 'N1', amount: 5 });
    expect(text(grid, 3, 'name')).toBe('N1');
    expect(rowEl(grid, 3).hasAttribute('data-pinned')).toBe(false);
    expect(pinned(grid)).toEqual([{ row: 4, edge: 'bottom' }]);
    expect(where()).toEqual({ row: 4, field: 'name', editing: true });
    // Escape leaves it empty again: no new row is left behind.
    key(document.activeElement!, 'Escape');
    await settle();
    expect(pinned(grid)).toEqual([{ row: 4, edge: 'bottom' }]);
    expect(rowEl(grid, 4).hasAttribute('data-status')).toBe(false);
    expect(rowEl(grid, 5)).toBeNull();
    expect(grid.hasChanges).toBe(false);
    await grid.dispose();
  });

  it('at the top: the row typed in moves below it once left, and a click on a row goes to that row', async () => {
    const grid = make({ rows: makeRows(3), newRow: { position: 'top' } });
    await settle();
    expect(pinned(grid)).toEqual([{ row: 0, edge: 'top' }]);
    expect(text(grid, 1, 'name')).toBe('Name 1');
    typeInto(grid, 0, 'name', 'T1', 'Tab');
    enter('1', 'Tab');
    await settle();
    expect(where()).toEqual({ row: 0, field: 'name', editing: true });
    expect(text(grid, 1, 'name')).toBe('T1');
    expect(text(grid, 2, 'name')).toBe('Name 1');
    // Typed into again, then a click on a data row: the row typed in moves down, focus goes to the row clicked.
    enter('T2');
    cellOf(grid, 3, 'amount').focus();
    await settle();
    expect(text(grid, 1, 'name')).toBe('T2');
    expect(text(grid, 4, 'name')).toBe('Name 2');
    expect(where()).toEqual({ row: 4, field: 'amount', editing: false });
    expect(pinned(grid)).toEqual([{ row: 0, edge: 'top' }]);
    await grid.dispose();
  });

  it('"New row" and addRow() open the pinned row; left untouched it stays the empty row', async () => {
    const grid = make({ rows: makeRows(2) });
    await settle();
    expect(await grid.addRow({ name: 'Given' })).toBe(true);
    expect(where()).toEqual({ row: 2, field: 'name', editing: true });
    expect(rowEl(grid, 2).dataset.status).toBe('new');
    expect(pinned(grid)).toEqual([{ row: 2, edge: 'bottom' }]);
    key(document.activeElement!, 'Escape');
    await settle();
    expect(await grid.addRow()).toBe(true);
    expect(where()).toEqual({ row: 2, field: 'name', editing: true });
    key(document.activeElement!, 'ArrowUp');
    await settle();
    expect(where().row).toBe(1);
    expect(pinned(grid)).toEqual([{ row: 2, edge: 'bottom' }]);
    expect(rowEl(grid, 2).hasAttribute('data-status')).toBe(false);
    expect(grid.hasChanges).toBe(false);
    await grid.dispose();
  });

  it('in batch mode the rows typed in wait for saveChanges', async () => {
    const rows = makeRows(1);
    const grid = make({ rows, settings: { editable: true, addRows: true, editMode: 'batch' } });
    await settle();
    typeInto(grid, 1, 'name', 'B1', 'Tab');
    enter('1', 'Tab');
    enter('B2', 'Tab');
    enter('2', 'Tab');
    await settle();
    expect(rows).toHaveLength(1);
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    key(document.activeElement!, 'Escape');
    await settle();
    expect(await grid.saveChanges()).toEqual({ saved: 2, failed: 0 });
    expect(rows.map((r) => r.name)).toEqual(['Name 1', 'B1', 'B2']);
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    await grid.dispose();
  });

  it('a value written by code makes a new row among the others and leaves the empty row', async () => {
    const rows = makeRows(2);
    const grid = make({ rows });
    await settle();
    grid.cellValue(2, 'name', 'Code');
    await settle();
    expect(rows).toHaveLength(3);
    expect(text(grid, 2, 'name')).toBe('Code');
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    await grid.dispose();
  });

  it('a paste into it makes a new row that stays in edit; the lines past it open new rows', async () => {
    const rows = makeRows(2);
    const grid = make({ rows, settings: { editable: true, addRows: true, paste: true, pasteNewRows: true } });
    await settle();
    cellOf(grid, 2, 'name').focus();
    await settle();
    expect(grid.paste('P1\t1')).toBe(2);
    await settle();
    expect(rowEl(grid, 2).dataset.status).toBe('new');
    expect(text(grid, 2, 'name')).toBe('P1');
    expect(pinned(grid)).toEqual([{ row: 2, edge: 'bottom' }]);
    expect(rows).toHaveLength(2);
    // Left, it is saved and the empty row is back.
    key(document.activeElement!, 'ArrowUp');
    await settle();
    expect(rows.map((r) => r.name)).toEqual(['Name 1', 'Name 2', 'P1']);
    expect(pinned(grid)).toEqual([{ row: 3, edge: 'bottom' }]);
    cellOf(grid, 3, 'name').focus();
    await settle();
    expect(grid.paste('Q1\t1\nQ2\t2')).toBe(4);
    key(document.activeElement!, 'ArrowUp');
    await settle();
    // The line past the active row is saved at once, the active row when it is left.
    expect(rows.map((r) => r.name)).toEqual(['Name 1', 'Name 2', 'P1', 'Q2', 'Q1']);
    expect([3, 4].map((i) => text(grid, i, 'name'))).toEqual(['Q1', 'Q2']);
    expect(pinned(grid)).toEqual([{ row: 5, edge: 'bottom' }]);
    expect(grid.hasChanges).toBe(false);
    await grid.dispose();
  });

  it('copy and a one-value fill over cell ranges leave the empty row out', async () => {
    const grid = make({ rows: makeRows(2), settings: { editable: true, addRows: true, paste: true, cellSelection: true } as any });
    await settle();
    const model = (grid as any).model;
    const clip = (grid as any).clipboard;
    model.cellRanges.set([{ anchor: model.cellRanges.corner(0, 'name'), extent: model.cellRanges.corner(2, 'amount'), fields: ['name', 'amount'] }]);
    expect(clip.copyRanges().rows).toBe(2);
    expect(clip.fill('X').rowIds).toHaveLength(2);
    expect(model.isPinned(model.rowIdAt(2))).toBe(true);
    await grid.dispose();
  });

  it('shows the empty message over a grid with no rows, and is on every page in paged mode', async () => {
    const empty = make({ rows: [] });
    await settle();
    expect(empty.element.dataset.state).toBe('empty');
    expect(pinned(empty)).toEqual([{ row: 0, edge: 'bottom' }]);
    await empty.dispose();
    const grid = make({ rows: makeRows(5), mode: 'paged', pageSize: 2 });
    await settle();
    expect(pinned(grid)).toEqual([{ row: 5, edge: 'bottom' }]);
    expect(text(grid, 0, 'name')).toBe('Name 1');
    grid.pageIndex(1);
    await settle();
    expect(pinned(grid)).toEqual([{ row: 5, edge: 'bottom' }]);
    typeInto(grid, 5, 'name', 'P', 'Enter');
    await settle();
    expect(grid.page).toBe(1);
    await grid.dispose();
  });

  it('is not there in the form modes, without addRows, or without pinned', async () => {
    for (const props of [{ settings: { editable: true, addRows: true, editMode: 'form' as const } }, { settings: { editable: true, addRows: false } }, { newRow: { pinned: false } }]) {
      const grid = make({ rows: makeRows(2), ...props });
      await settle();
      expect(pinned(grid)).toEqual([]);
      expect(rowEl(grid, 2)).toBeNull();
      await grid.dispose();
    }
  });

  it('has no actions, selection or drag handle, and Delete clears nothing in it', async () => {
    const grid = make({ rows: makeRows(2), settings: { editable: true, addRows: true, selection: 'multiple' }, actions: ['edit', 'delete'] } as Partial<DataGridProps<Row>>);
    await settle();
    const row = rowEl(grid, 2);
    expect(row.querySelectorAll('.mx-data-grid__actions button')).toHaveLength(0);
    expect(row.getAttribute('aria-selected')).toBe('false');
    expect(rowEl(grid, 0).querySelectorAll('.mx-data-grid__actions button').length).toBeGreaterThan(0);
    const cell = cellOf(grid, 2, 'name');
    cell.focus();
    key(cell, 'Delete');
    await tick();
    expect(grid.hasChanges).toBe(false);
    await grid.deleteRow((grid as any).model.rowAt(2) as Row);
    await settle();
    expect(grid.hasChanges).toBe(false);
    expect(pinned(grid)).toEqual([{ row: 2, edge: 'bottom' }]);
    await grid.dispose();
  });
});

/** Where the row with this text stands: its place in the view, between the header's edge and the pinned row's. */
function inView(grid: DataGrid<any>, i: number): boolean {
  const { body, model } = grid as any;
  const g = body.geometry();
  const top = model.mode === 'paged' ? (grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement).scrollTop : body.virtualTop;
  const pin = g.rowHeightOf(model.localOf(model.pinIndex()));
  const at = g.offsetOf(model.localOf(i));
  const head = model.newRowPosition === 'top' ? pin : 0;
  return at >= top + head && at + g.rowHeightOf(model.localOf(i)) <= top + g.viewport - (pin - head);
}

describe('a new row that was typed into the pinned row and left', () => {
  afterEach(() => void vi.useRealTimers());

  /** A grid of 30 rows scrolled to its end, with a name typed into the pinned row. */
  async function typed(props: Partial<DataGridProps<Row>> = {}, scroll = true) {
    const grid = make({ rows: makeRows(30), ...props });
    await settle();
    if (scroll) grid.scrollToIndex(29, 'end');
    await settle();
    typeInto(grid, (grid as any).model.pinIndex(), 'name', 'N1', 'Enter');
    await settle();
    return grid;
  }

  const press = (cell: HTMLElement) => {
    cell.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }));
    cell.focus();
    cell.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, button: 0 }));
    cell.click();
  };

  for (const saveMode of ['background', 'wait', 'batch'] as const) {
    it(`is in view after ArrowUp (${saveMode})`, async () => {
      const grid = await typed({ saveMode });
      const i = (grid as any).model.pinIndex();
      key(document.activeElement!, 'ArrowUp');
      await settle();
      expect(text(grid, 30, 'name')).toBe('N1');
      expect(where().row).toBeLessThanOrEqual(i);
      expect([29, 30].map((k) => inView(grid, k))).toEqual([true, true]);
      await grid.dispose();
    });
  }

  it('is in view after Tab, with the next empty row in edit', async () => {
    const grid = await typed();
    key(document.activeElement!, 'Enter');
    key(document.activeElement!, 'Tab');
    key(document.activeElement!, 'Tab');
    await settle();
    expect(text(grid, 30, 'name')).toBe('N1');
    expect(inView(grid, 30)).toBe(true);
    await grid.dispose();
  });

  it('is in view after focus leaves the grid', async () => {
    const other = document.body.appendChild(document.createElement('input'));
    const grid = await typed();
    other.focus();
    await settle();
    expect(text(grid, 30, 'name')).toBe('N1');
    expect(inView(grid, 30)).toBe(true);
    await grid.dispose();
  });

  it('after a press on another row, the rows move only once a double click is over', async () => {
    const grid = await typed();
    const top = (grid as any).body.virtualTop;
    press(cellOf(grid, 28, 'name'));
    await settle();
    expect(where().row).toBe(28);
    expect((grid as any).body.virtualTop).toBe(top);
    expect(inView(grid, 30)).toBe(false);
    await new Promise((r) => setTimeout(r, 550));
    expect(inView(grid, 30)).toBe(true);
    expect(where().row).toBe(28);
    await grid.dispose();
  });

  it('a press on a row far from the end leaves the rows where they are', async () => {
    const grid = await typed({}, false);
    press(cellOf(grid, 2, 'name'));
    await new Promise((r) => setTimeout(r, 550));
    expect(where().row).toBe(2);
    expect((grid as any).body.virtualTop).toBe(0);
    // With the arrow the last row comes into view, and the new one with it.
    typeInto(grid, (grid as any).model.pinIndex(), 'name', 'N2', 'Enter');
    key(document.activeElement!, 'ArrowUp');
    await settle();
    expect(inView(grid, 31)).toBe(true);
    await grid.dispose();
  });

  it('is in view at the top too, and on the last page of a paged grid', async () => {
    const top = make({ rows: makeRows(30), newRow: { position: 'top' } });
    await settle();
    typeInto(top, 0, 'name', 'N1', 'Enter');
    key(document.activeElement!, 'ArrowDown');
    await settle();
    expect(text(top, 1, 'name')).toBe('N1');
    expect([1, 2].map((i) => inView(top, i))).toEqual([true, true]);
    await top.dispose();
    const paged = make({ rows: makeRows(30), mode: 'paged', pageSize: 30 });
    await settle();
    typeInto(paged, 30, 'name', 'N1', 'Enter');
    key(document.activeElement!, 'ArrowUp');
    await settle();
    expect(text(paged, 30, 'name')).toBe('N1');
    expect([29, 30].map((i) => inView(paged, i))).toEqual([true, true]);
    await paged.dispose();
  });
});
