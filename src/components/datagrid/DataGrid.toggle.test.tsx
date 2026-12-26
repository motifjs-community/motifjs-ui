import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string; paid: boolean; urgent: boolean | null };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number', width: 80 },
  { field: 'name', title: 'Name', width: 160 },
  { field: 'paid', title: 'Paid', type: 'boolean', width: 80 },
  { field: 'urgent', title: 'Urgent', type: 'boolean', width: 80 },
];

const makeRows = (): Row[] => Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}`, paid: i % 2 === 0, urgent: i === 1 ? null : false }));

/** Rows in an array, with writes the test can count and make fail. */
class TestRows extends data.ArrayAdapter<Row, number> {
  readonly updates: Partial<Row>[] = [];
  failUpdate: (changes: Partial<Row>) => string | null = () => null;

  protected override updateRow(key: number, changes: Partial<Row>): Promise<Partial<Row>> {
    this.updates.push({ id: key, ...changes });
    const message = this.failUpdate(changes);
    return message ? Promise.reject(data.DataError.create('MJD202', { operation: 'update' }, message)) : super.updateRow(key, changes);
  }
}

async function settle() {
  await settled(4);
}

function make(props: Partial<DataGridProps<Row>> = {}) {
  const adapter = new TestRows({ data: makeRows(), key: 'id' });
  const source = new data.DataSource<Row, number>({ adapter, loadMode: 'all' });
  const grid = mount(new DataGrid<Row>({ dataSource: source, columns, rowHeight: 36, locale: 'en-US', saveMode: 'wait', ...props } as DataGridProps<Row>));
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 360 });
  (grid as any).measure();
  return { grid, adapter };
}

const rowEl = (grid: DataGrid<any>, i: number) => grid.element.querySelector(`.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="${i + 2}"]:not([hidden])`) as HTMLElement;
const cellOf = (grid: DataGrid<any>, i: number, field: string) => rowEl(grid, i).querySelector(`[data-field="${field}"]`) as HTMLElement;
const box = (grid: DataGrid<any>, i: number, field: string) => cellOf(grid, i, field).querySelector('[role="checkbox"]') as HTMLElement | null;
const state = (grid: DataGrid<any>, i: number, field: string) => box(grid, i, field)?.getAttribute('aria-checked');
const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const headerBox = (grid: DataGrid<any>, field: string) => grid.element.querySelector(`.mx-data-grid__header-cell[data-field="${field}"] > .mx-data-grid__header-check`) as HTMLElement | null;

describe('DataGrid check box columns', () => {
  it('shows yes/no as text by default, and as check boxes with booleanDisplay or a column display', async () => {
    const { grid } = make();
    await settle();
    expect(box(grid, 0, 'paid')).toBeNull();
    expect(cellOf(grid, 0, 'paid').textContent).toBe('Yes');
    grid.settings.booleanDisplay = 'check';
    await settle();
    expect(state(grid, 0, 'paid')).toBe('true');
    expect(state(grid, 1, 'paid')).toBe('false');
    expect(cellOf(grid, 0, 'paid').getAttribute('data-display')).toBe('check');
    expect(box(grid, 0, 'paid')!.getAttribute('aria-label')).toBe('Paid');
    // Back to text: the box goes.
    grid.columnSettings('paid');
    grid.settings.booleanDisplay = 'text';
    await settle();
    expect(box(grid, 0, 'paid')).toBeNull();
    expect(cellOf(grid, 0, 'paid').textContent).toBe('Yes');
  });

  it('a column display takes precedence over the setting', async () => {
    const { grid } = make({ columns: columns.map((c) => (c.field === 'urgent' ? { ...c, display: 'check' as const } : c)) });
    await settle();
    expect(box(grid, 0, 'paid')).toBeNull();
    expect(state(grid, 0, 'urgent')).toBe('false');
  });

  it('is read only where it cannot change: a click does nothing', async () => {
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check' } });
    await settle();
    expect(box(grid, 1, 'paid')!.getAttribute('aria-readonly')).toBe('true');
    click(box(grid, 1, 'paid')!);
    await settle();
    expect(state(grid, 1, 'paid')).toBe('false');
    expect(grid.hasChanges).toBe(false);
    expect(adapter.updates).toEqual([]);
  });

  it('toggleable: a click checks it in a grid that is not editable, and the row is saved when it is left', async () => {
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true } });
    await settle();
    expect(box(grid, 1, 'paid')!.hasAttribute('aria-readonly')).toBe(false);
    click(box(grid, 1, 'paid')!);
    await settle();
    expect(state(grid, 1, 'paid')).toBe('true');
    expect(grid.hasChanges).toBe(true);
    expect(adapter.updates).toEqual([]);
    // Leaving the row sends it.
    grid.focusCell(3, 'name');
    await settle();
    expect(adapter.updates).toEqual([{ id: 2, paid: true }]);
    expect(grid.hasChanges).toBe(false);
  });

  it("a column's own editable: false keeps it read only under toggleable", async () => {
    const { grid } = make({ settings: { booleanDisplay: 'check', toggleable: true }, columns: columns.map((c) => (c.field === 'paid' ? { ...c, editable: false } : c)) });
    await settle();
    expect(box(grid, 1, 'paid')!.getAttribute('aria-readonly')).toBe('true');
    expect(box(grid, 1, 'urgent')!.hasAttribute('aria-readonly')).toBe(false);
  });

  it('saveOnToggle sends the row at once, telling it before and after; onCellToggling can keep it', async () => {
    const toggling = vi.fn();
    const toggled = vi.fn();
    const updated = vi.fn();
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true, saveOnToggle: true }, onCellToggling: toggling, onCellToggled: toggled, onRowUpdated: updated });
    await settle();
    click(box(grid, 1, 'paid')!);
    await settle();
    expect(adapter.updates).toEqual([{ id: 2, paid: true }]);
    expect(grid.hasChanges).toBe(false);
    expect(toggling).toHaveBeenCalledTimes(1);
    expect(toggling.mock.calls[0][0]).toMatchObject({ field: 'paid', value: true, previous: false, rows: [expect.objectContaining({ id: 2 })] });
    expect(toggled.mock.calls[0][0]).toMatchObject({ field: 'paid', value: true, previous: false });
    expect(updated).toHaveBeenCalledTimes(1);
    // Canceled: nothing changes.
    grid.onCellToggling((e) => (e.cancel = true));
    click(box(grid, 3, 'paid')!);
    await settle();
    expect(state(grid, 3, 'paid')).toBe('false');
    expect(adapter.updates).toHaveLength(1);
  });

  it('saveOnToggle waits for saveChanges() in batch mode', async () => {
    const { grid, adapter } = make({ saveMode: 'batch', settings: { booleanDisplay: 'check', toggleable: true, saveOnToggle: true } });
    await settle();
    click(box(grid, 1, 'paid')!);
    click(box(grid, 3, 'paid')!);
    await settle();
    expect(state(grid, 1, 'paid')).toBe('true');
    expect(adapter.updates).toEqual([]);
    expect(grid.changes.count).toBe(2);
    await grid.saveChanges();
    await settle();
    expect(adapter.updates).toEqual([
      { id: 2, paid: true },
      { id: 4, paid: true },
    ]);
  });

  it('applyToSelected gives the value to every selected row, saved together; a row not selected changes alone', async () => {
    const saved = vi.fn();
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true, applyToSelected: true, selection: 'multiple' }, onSaved: saved });
    await settle();
    grid.selectedKeys = [2, 4, 5];
    await settle();
    // Row 4 (index 3) is not paid: the selected rows all become paid, the first one was already.
    click(box(grid, 3, 'paid')!);
    await settle();
    expect([state(grid, 1, 'paid'), state(grid, 3, 'paid'), state(grid, 4, 'paid')]).toEqual(['true', 'true', 'true']);
    expect(saved).toHaveBeenCalledTimes(1);
    expect(adapter.updates.map((u) => u.id).sort()).toEqual([2, 4]);
    expect(grid.selectedKeys).toEqual([2, 4, 5]);
    // A row outside the selection changes alone.
    click(box(grid, 5, 'paid')!);
    await settle();
    expect(state(grid, 5, 'paid')).toBe('true');
    expect(state(grid, 1, 'paid')).toBe('true');
  });

  it('threeState shows an empty value as indeterminate and cycles unchecked, checked, indeterminate', async () => {
    const { grid } = make({ settings: { booleanDisplay: 'check', toggleable: true } });
    await settle();
    expect(state(grid, 1, 'urgent')).toBe('false');
    click(box(grid, 1, 'urgent')!);
    await settle();
    expect(state(grid, 1, 'urgent')).toBe('true');
    // Leaving that row for the next click sends it first.
    grid.focusCell(1, 'name');
    grid.focusCell(4, 'name');
    await settle();
    grid.settings.threeState = true;
    await settle();
    expect(state(grid, 2, 'urgent')).toBe('false');
    const seen: (string | null | undefined)[] = [];
    for (let k = 0; k < 3; k++) {
      click(box(grid, 2, 'urgent')!);
      await settle();
      seen.push(state(grid, 2, 'urgent'));
    }
    expect(seen).toEqual(['true', 'mixed', 'false']);
  });

  it('Space on the cell toggles it, as a click on the box does', async () => {
    const { grid } = make({ settings: { booleanDisplay: 'check', toggleable: true, selection: 'multiple' } });
    await settle();
    grid.focusCell(1, 'paid');
    key(document.activeElement!, ' ');
    await settle();
    expect(state(grid, 1, 'paid')).toBe('true');
    // Space on a read-only column still selects the row.
    grid.focusCell(1, 'name');
    key(document.activeElement!, ' ');
    await settle();
    expect(grid.selectedKeys).toEqual([2]);
  });

  it('a save that fails takes the former value back and tells it', async () => {
    const failed = vi.fn();
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true, saveOnToggle: true }, onDataErrorOccurred: failed });
    adapter.failUpdate = () => 'Locked';
    await settle();
    click(box(grid, 1, 'paid')!);
    await settle();
    expect(adapter.updates).toEqual([{ id: 2, paid: true }]);
    expect(state(grid, 1, 'paid')).toBe('false');
    expect(grid.hasChanges).toBe(false);
    expect(grid.errorCount).toBe(0);
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('the header box shows whether every row is checked, and checks or unchecks them all, saved together', async () => {
    const saved = vi.fn();
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true }, onSaved: saved });
    await settle();
    // Half the rows are paid.
    expect(headerBox(grid, 'paid')!.getAttribute('aria-checked')).toBe('mixed');
    expect(headerBox(grid, 'paid')!.getAttribute('aria-label')).toBe('Paid, every row');
    expect(headerBox(grid, 'urgent')!.getAttribute('aria-checked')).toBe('false');
    click(headerBox(grid, 'paid')!);
    await settle();
    expect(headerBox(grid, 'paid')!.getAttribute('aria-checked')).toBe('true');
    expect([0, 1, 2, 3, 9].map((i) => state(grid, i, 'paid'))).toEqual(['true', 'true', 'true', 'true', 'true']);
    expect(saved).toHaveBeenCalledTimes(1);
    expect(adapter.updates.map((u) => u.id).sort((a, b) => a! - b!)).toEqual([2, 4, 6, 8, 10]);
    // The sort stays as it was.
    expect(grid.sort).toEqual([]);
    // All checked: the box unchecks them.
    click(headerBox(grid, 'paid')!);
    await settle();
    expect(headerBox(grid, 'paid')!.getAttribute('aria-checked')).toBe('false');
    expect(state(grid, 0, 'paid')).toBe('false');
  });

  it('the header box is not there for a column that cannot change, nor with toggleAll off', async () => {
    const { grid } = make({ settings: { booleanDisplay: 'check' }, columns: columns.map((c) => (c.field === 'urgent' ? { ...c, editable: true, toggleAll: false } : c)) });
    await settle();
    expect(headerBox(grid, 'paid')).toBeNull();
    expect(headerBox(grid, 'urgent')).toBeNull();
    expect(state(grid, 0, 'urgent')).toBe('false');
    grid.settings.toggleable = true;
    await settle();
    expect(headerBox(grid, 'paid')).not.toBeNull();
  });

  it('Space on the header checks every row; batch mode keeps them for saveChanges()', async () => {
    const { grid, adapter } = make({ saveMode: 'batch', settings: { booleanDisplay: 'check', toggleable: true } });
    await settle();
    grid.focusCell(-1, 'urgent');
    key(document.activeElement!, ' ');
    await settle();
    expect(headerBox(grid, 'urgent')!.getAttribute('aria-checked')).toBe('true');
    expect(adapter.updates).toEqual([]);
    expect(grid.changes.count).toBe(10);
  });

  it('the header box takes every value back when their save fails', async () => {
    const { grid, adapter } = make({ settings: { booleanDisplay: 'check', toggleable: true } });
    adapter.failUpdate = (changes) => (changes.paid ? 'Locked' : null);
    await settle();
    click(headerBox(grid, 'paid')!);
    await settle();
    expect(headerBox(grid, 'paid')!.getAttribute('aria-checked')).toBe('mixed');
    expect([0, 1].map((i) => state(grid, i, 'paid'))).toEqual(['true', 'false']);
    expect(grid.hasChanges).toBe(false);
  });

});
