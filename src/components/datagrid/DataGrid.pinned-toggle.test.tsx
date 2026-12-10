import { reactive } from '@motifx/core';
import { expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from './DataGrid';

/** The empty pinned row's grid index and edge as the grid holds it, or `null`. */
function pin(grid: DataGrid<any>) {
  const model = (grid as any).model;
  const i = model.pinIndex();
  return i < 0 ? null : { row: i, edge: model.newRowPosition, empty: model.isPinned(model.rowIdAt(i)) };
}

it('follows newRow.pinned and newRow.position while the grid runs', async () => {
  const s = reactive({ pinned: false, position: 'bottom' as 'top' | 'bottom' });
  const grid = mount(
    new DataGrid<any>({
      rowKey: 'id',
      rowHeight: 36,
      columns: [
        { field: 'id', title: 'Id' },
        { field: 'name', title: 'Name' },
      ],
      rows: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }],
      settings: { editable: true, addRows: true },
      newRow: { pinned: () => s.pinned, position: () => s.position },
    }),
  );
  await settled(4);
  expect(pin(grid)).toBeNull();
  s.pinned = true;
  await settled(4);
  expect(pin(grid)).toEqual({ row: 2, edge: 'bottom', empty: true });
  s.position = 'top';
  await settled(4);
  expect(pin(grid)).toEqual({ row: 0, edge: 'top', empty: true });
  expect((grid as any).model.count).toBe(3);
  s.pinned = false;
  await settled(4);
  expect(pin(grid)).toBeNull();
  expect((grid as any).model.count).toBe(2);
  await grid.dispose();
});
