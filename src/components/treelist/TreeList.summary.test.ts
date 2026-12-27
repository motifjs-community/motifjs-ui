import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { exportDataGrid as exportExcel } from '../../excel/export-data-grid';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListNodeSummaryItem } from './tree-list-node-summary-item';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId: number | null; name: string; cost: number | null; total?: number; hasChildren?: boolean };

const rows = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A', cost: null },
  { id: 2, parentId: 1, name: 'A one', cost: null },
  { id: 4, parentId: 2, name: 'A one one', cost: 30 },
  { id: 5, parentId: 2, name: 'A one two', cost: 10 },
  { id: 3, parentId: 1, name: 'A two', cost: 20 },
  { id: 6, parentId: null, name: 'Root B', cost: 7 },
];

const columns = (): GridColumn<Item>[] => [
  { field: 'name', title: 'Name' },
  { field: 'cost', title: 'Cost', type: 'number', format: { maximumFractionDigits: 1 } },
];

async function settle() {
  await settled(8);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: rows(), rowHeight: 36, locale: 'en-US', autoExpandAll: true, ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const costs = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="cost"]')!.textContent);
const costCell = (list: TreeList<any>, i: number) => shownRows(list)[i].querySelector<HTMLElement>('[data-field="cost"]')!;

describe('TreeList node summaries', () => {
  it('shows the sum of the rows below a row in its cell, read only', async () => {
    const list = make({ nodeSummary: [{ column: 'cost' }], settings: { editable: true } });
    await settle();
    expect(costs(list)).toEqual(['60', '40', '30', '10', '20', '7']);
    expect(costCell(list, 0).hasAttribute('data-node-summary')).toBe(true);
    expect(costCell(list, 2).hasAttribute('data-node-summary')).toBe(false);
    expect((list as any).model.columns.canEdit('cost', list.getNode(1)!.row)).toBe(false);
    expect((list as any).model.columns.canEdit('cost', list.getNode(4)!.row)).toBe(true);
    list.dispose();
  });

  it('follows unsaved edits and the filter', async () => {
    const list = make({ nodeSummary: [{ column: 'cost' }], settings: { editable: true, editMode: 'batch' } });
    await settle();
    list.cellValue(2, 'cost', 35);
    await settle();
    expect(costs(list).slice(0, 3)).toEqual(['65', '45', '35']);
    list.searchByText('one two');
    await settle();
    // The rows the filter leaves: Root A > A one > A one two.
    expect(costs(list)).toEqual(['10', '10', '10']);
    list.dispose();
  });

  it('counts, averages, takes leaves only, and works a value out of its own', async () => {
    const items: TreeListNodeSummaryItem<Item>[] = [{ column: 'cost', summaryType: 'count', leavesOnly: true }];
    const list = make({ nodeSummary: items });
    await settle();
    expect(costs(list).slice(0, 2)).toEqual(['3', '2']);
    list.nodeSummary = [{ column: 'cost', summaryType: 'avg', displayFormat: 'Avg {0}' }];
    await settle();
    expect(costs(list).slice(0, 2)).toEqual(['Avg 20', 'Avg 20']);
    list.nodeSummary = [{ column: 'cost', summaryType: 'max' }];
    await settle();
    expect(costs(list).slice(0, 2)).toEqual(['30', '30']);
    list.nodeSummary = [{ column: 'cost', summaryType: 'custom', calculate: (below, row) => `${row.name}: ${below.length}` }];
    await settle();
    expect(costs(list).slice(0, 2)).toEqual(['Root A: 4', 'A one: 2']);
    list.dispose();
  });

  it('reads the value from a field of the row on demand', async () => {
    const list = make({
      rows: [
        { id: 1, parentId: null, name: 'Root A', cost: null, total: 99, hasChildren: true },
        { id: 2, parentId: null, name: 'Root B', cost: 5, total: 0, hasChildren: false },
      ],
      autoExpandAll: false,
      loadChildren: async () => [],
      nodeSummary: [{ column: 'cost', valueField: 'total' }],
    });
    await settle();
    expect(costs(list)).toEqual(['99', '5']);
    list.dispose();
  });

  it('writes a summary as a number in Excel, and its text in CSV', async () => {
    const list = make({ nodeSummary: [{ column: 'cost' }, { column: 'name', summaryType: 'count' }] });
    await settle();
    const ws = new ExcelJS.Workbook().addWorksheet('Tree');
    await exportExcel({ component: list, worksheet: ws });
    expect([ws.getCell(2, 1).value, ws.getCell(2, 2).value, ws.getCell(3, 2).value, ws.getCell(4, 2).value]).toEqual([4, 60, 40, 30]);
    const csv = await list.exportCsv({ download: false });
    expect(csv.split('\r\n')[1]).toBe('4,60');
    list.dispose();
  });
});
