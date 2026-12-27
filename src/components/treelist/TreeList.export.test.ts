import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import { describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { exportDataGrid as exportExcel } from '../../excel/export-data-grid';
import { exportDataGrid as exportPdf } from '../../pdf/export-data-grid';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId: number | null; name: string; cost: number };

const rows = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A', cost: 0 },
  { id: 2, parentId: 1, name: 'A one', cost: 0 },
  { id: 4, parentId: 2, name: 'A one one', cost: 30 },
  { id: 3, parentId: 1, name: 'A two', cost: 20 },
  { id: 6, parentId: null, name: 'Root B', cost: 0 },
  { id: 7, parentId: 6, name: 'B one', cost: 5 },
];

const columns = (): GridColumn<Item>[] => [
  { field: 'cost', title: 'Cost', type: 'number' },
  { field: 'name', title: 'Name' },
];

async function settle() {
  await settled(8);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: rows(), rowHeight: 36, locale: 'en-US', treeColumn: 'name', expandedKeys: [1, 2], ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

describe('TreeList export', () => {
  it('writes the rows that show open in tree order, with outline levels and the tree column indented', async () => {
    const list = make();
    await settle();
    const ws = new ExcelJS.Workbook().addWorksheet('Tree');
    await exportExcel({ component: list, worksheet: ws });
    const names = [2, 3, 4, 5, 6].map((r) => ws.getCell(r, 2).value);
    expect(names).toEqual(['Root A', 'A one', 'A one one', 'A two', 'Root B']);
    expect([2, 3, 4, 5, 6].map((r) => ws.getRow(r).outlineLevel ?? 0)).toEqual([0, 1, 2, 1, 0]);
    expect([2, 3, 4].map((r) => ws.getCell(r, 2).alignment?.indent)).toEqual([undefined, 1, 2]);
    // The other columns sit where they are.
    expect(ws.getCell(4, 1).alignment?.indent).toBeUndefined();
    list.dispose();
  });

  it('writes the rows below closed rows too with collapsedRows', async () => {
    const list = make();
    await settle();
    const ws = new ExcelJS.Workbook().addWorksheet('Tree');
    await exportExcel({ component: list, worksheet: ws, collapsedRows: true });
    expect([2, 3, 4, 5, 6, 7].map((r) => ws.getCell(r, 2).value)).toEqual(['Root A', 'A one', 'A one one', 'A two', 'Root B', 'B one']);
    expect(ws.getRow(7).outlineLevel).toBe(1);
    expect(await list.exportCsv({ download: false, collapsedRows: true })).toContain('5,B one');
    expect(await list.exportCsv({ download: false })).not.toContain('B one');
    list.dispose();
  });

  it('draws the tree column of a PDF indented by level', async () => {
    const list = make();
    await settle();
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const texts: { text: string; x: number }[] = [];
    const text = doc.text.bind(doc);
    vi.spyOn(doc, 'text').mockImplementation(((t: string | string[], x: number, y: number, o?: unknown) => {
      texts.push({ text: Array.isArray(t) ? t.join('\n') : t, x });
      return text(t, x, y, o as never);
    }) as typeof doc.text);
    await exportPdf({ jsPDFDocument: doc, component: list, treeIndent: 10 });
    const x = (name: string) => texts.find((t) => t.text === name)!.x;
    expect(x('A one') - x('Root A')).toBeCloseTo(10);
    expect(x('A one one') - x('Root A')).toBeCloseTo(20);
    // The cost column is not moved.
    const costs = texts.filter((t) => t.text === '0');
    expect(new Set(costs.map((t) => Math.round(t.x))).size).toBe(1);
    list.dispose();
  });
});
