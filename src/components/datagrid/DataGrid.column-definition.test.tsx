import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { TreeList, type TreeListProps } from '../treelist';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';

type Row = { id: number; parent: number | null; name: string; city: string; amount: number };

const makeRows = (): Row[] => Array.from({ length: 9 }, (_, i) => ({ id: i + 1, parent: null, name: `Name ${i + 1}`, city: ['Ankara', 'Bursa', 'İzmir'][i % 3], amount: i * 10 }));
const columns = () => ['id', 'name', 'city', 'amount'].map((field) => ({ field, title: field, width: 110 }));
const settle = () => settled(6);
const exclaimed = (v: unknown) => `${v}!`;

async function make(props: Partial<DataGridProps<Row>> = {}, tree = false) {
  const all = { rowKey: 'id', columns: columns(), rows: makeRows(), ...props, settings: { filterRow: true, ...props.settings } };
  const grid = mount(tree ? new TreeList<Row>({ ...all, parentField: 'parent' } as TreeListProps<Row>) : new DataGrid<Row>(all as DataGridProps<Row>)) as DataGrid<Row>;
  const vp = viewport(grid);
  let left = 0;
  Object.defineProperty(vp, 'scrollLeft', { configurable: true, get: () => left, set: (v: number) => (left = Math.max(0, v)) });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 800 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (grid as any).measure();
  await settle();
  return grid;
}

const viewport = (grid: DataGrid<Row>) => grid.element.querySelector<HTMLElement>('.mx-data-grid__viewport')!;
const headerRow = '.mx-data-grid__row--header:not(.mx-data-grid__row--band)';
const filterRow = '.mx-data-grid__row--filter';
const dataRow = '.mx-data-grid__body > .mx-data-grid__row:not([hidden]):not(.mx-data-grid__group-row):not(.mx-data-grid__group-footer)';
/** The data cells of the first row that matches, as they stand in it: field and `aria-colindex`. */
const cells = (grid: DataGrid<Row>, row: string) =>
  [...(grid.element.querySelector(row)?.children ?? [])].filter((c): c is HTMLElement => !!(c as HTMLElement).dataset.field && !(c as HTMLElement).dataset.field!.startsWith('mx:')).map((c) => `${c.dataset.field} ${c.getAttribute('aria-colindex')}`);
const places = (grid: DataGrid<Row>) => [headerRow, filterRow, dataRow, '.mx-data-grid__group-footer:not([hidden])', '.mx-data-grid__total-row'].map((row) => cells(grid, row));
const editor = (grid: DataGrid<Row>, field: string) => grid.element.querySelector<HTMLInputElement>(`${filterRow} [data-field="${field}"] input`);
const header = (grid: DataGrid<Row>, field: string) => grid.element.querySelector<HTMLElement>(`${headerRow} > [data-field="${field}"]`)!;
/** Types at the caret, over what is selected, as the keys do. */
const type = (input: HTMLInputElement, text: string) => {
  input.setRangeText(text, input.selectionStart!, input.selectionEnd!, 'end');
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const told = (grid: DataGrid<Row>) => (grid as any).model.notices.flush();

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DataGrid: another definition of a column', () => {
  const changes: [string, (grid: DataGrid<Row>) => void][] = [
    ['format', (g) => g.columnOption('name', 'format', exclaimed)],
    ['type', (g) => g.columnOption('name', { type: 'number', align: 'center' })],
    ['two columns', (g) => (g.columnOption('name', 'format', String), g.columnOption('city', 'format', String))],
    ['taken out and added again in one turn', (g) => (g.deleteColumn('name'), g.addColumn({ field: 'name', title: 'Name', width: 110 }, 1))],
  ];
  const grids: [string, Partial<DataGridProps<Row>>, boolean?][] = [
    ['a grid', {}],
    ['virtual columns', { settings: { columnRenderingMode: 'virtual' } }],
    ['groups and totals', { columns: columns().map((c) => (c.field === 'id' ? { ...c, groupIndex: 0 } : c)), settings: { groupPanel: true }, summary: { groupItems: [{ column: 'name', summaryType: 'max', alignByColumn: true }, { column: 'name', summaryType: 'min', showInGroupFooter: true }], totalItems: [{ column: 'name', summaryType: 'max' }] } }],
    ['a tree', {}, true],
  ];
  for (const [where, props, tree] of grids) {
    for (const [what, change] of changes) {
      it(`keeps the cells and the filter editor in their places: ${what}, ${where}`, async () => {
        const grid = await make(props, tree);
        const before = places(grid);
        if (props.summary) expect(before[3]).toEqual(['name 1', 'city 2', 'amount 3', 'id null']);
        change(grid);
        await settle();
        expect(places(grid)).toEqual(before);
        expect(editor(grid, 'name')).not.toBeNull();
        await grid.dispose();
      });
    }
  }

  const [id, name, city, amount] = columns();
  const zones: [string, DataGridProps<Row>['columns'], string[]][] = [
    ['pinned columns', [id, { ...name, sticky: 'start' }, { ...city, sticky: 'end' }, amount], ['name 1', 'id 2', 'amount 3', 'city 4']],
    ['columns under a band', [id, { name: 'who', title: 'Who', columns: [name, city] }, amount], ['id 1', 'name 2', 'city 3', 'amount 4']],
  ];
  for (const [where, given, stand] of zones) {
    it(`keeps the cells in their places: ${where}`, async () => {
      const grid = await make({ columns: given });
      const before = places(grid);
      expect(before[0]).toEqual(stand);
      grid.columnOption('name', 'format', exclaimed);
      grid.columnOption('city', 'format', exclaimed);
      await settle();
      expect(places(grid)).toEqual(before);
      await grid.dispose();
    });
  }

  it('gives no cells to a virtual column out of view, and its place once it comes in', async () => {
    const fields = ['id', ...Array.from({ length: 30 }, (_, i) => `c${i}`)];
    const grid = await make({ columns: fields.map((field) => ({ field: field as keyof Row & string, title: field, width: 100 })), settings: { columnRenderingMode: 'virtual' } });
    const scrollTo = async (px: number) => {
      viewport(grid).scrollLeft = px;
      viewport(grid).dispatchEvent(new Event('scroll'));
      await settle();
    };
    const before = places(grid);
    expect(before[0]).not.toContain('c20 22');
    grid.columnOption('c20', 'format', exclaimed);
    await settle();
    expect(places(grid)).toEqual(before);
    await scrollTo(1800);
    const [heads, filters, row] = places(grid);
    expect(heads).toContain('c20 22');
    expect(heads).toEqual([...heads].sort((a, b) => Number(a.split(' ')[1]) - Number(b.split(' ')[1])));
    expect(filters).toEqual(heads);
    expect(row).toEqual(heads);
    await grid.dispose();
  });

  it('keeps the items of a group row under their columns', async () => {
    const grid = await make({
      columns: columns().map((c) => (c.field === 'city' ? { ...c, groupIndex: 0 } : c)),
      summary: { groupItems: [{ column: 'name', summaryType: 'max', alignByColumn: true }, { column: 'amount', summaryType: 'sum', alignByColumn: true }] },
    });
    const items = () =>
      [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__group-row:not([hidden]) > .mx-data-grid__summary-cell:not([hidden])')].map((c) => `${c.dataset.field} ${c.getAttribute('aria-colindex')} ${c.style.gridColumn} ${c.textContent}`).sort();
    const before = items();
    expect(before).toHaveLength(6);
    grid.columnOption('name', 'align', 'end');
    await settle();
    expect(items()).toEqual(before);
    grid.deleteColumn('name');
    grid.addColumn({ field: 'name', title: 'name', width: 110 }, 1);
    await settle();
    expect(items()).toEqual(before);
    await grid.dispose();
  });

  it('keeps focus in the active cell of a row', async () => {
    const grid = await make();
    grid.focusCell(1, 'name');
    await settle();
    grid.columnOption('name', 'format', exclaimed);
    await settle();
    expect(document.activeElement).toBe(grid.getCellPart(1, 'name')!.element);
    expect((document.activeElement as HTMLElement).tabIndex).toBe(0);
    await grid.dispose();
  });

  it('keeps focus in the header', async () => {
    const grid = await make();
    header(grid, 'name').focus();
    await settle();
    grid.columnOption('name', 'format', exclaimed);
    await settle();
    expect(document.activeElement).toBe(header(grid, 'name'));
    expect((document.activeElement as HTMLElement).tabIndex).toBe(0);
    await grid.dispose();
  });

  it('keeps focus on a cell of the filter row', async () => {
    const grid = await make();
    const cell = () => grid.element.querySelector<HTMLElement>(`${filterRow} > [data-field="name"]`)!;
    cell().focus();
    await settle();
    grid.columnOption('name', 'format', exclaimed);
    await settle();
    expect(document.activeElement).toBe(cell());
    await grid.dispose();
  });

  it('lets the typing in its filter editor go on', async () => {
    const grid = await make();
    const was = editor(grid, 'name')!;
    was.focus();
    type(was, 'ab');
    grid.columnOption('name', 'format', exclaimed);
    const now = editor(grid, 'name')!;
    expect(now).not.toBe(was);
    expect(document.activeElement).toBe(now);
    expect([now.value, now.selectionStart, now.selectionEnd]).toEqual(['ab', 2, 2]);
    type(now, 'c');
    await settle();
    expect(document.activeElement).toBe(editor(grid, 'name'));
    expect(editor(grid, 'name')!.value).toBe('abc');
    expect((grid as any).model.filters.get('name').value).toBe('abc');
    await grid.dispose();
  });

  describe('with a filter between two values', () => {
    const filterCell = '[data-field="amount"]';
    const boxes = (grid: DataGrid<Row>) => [...grid.element.querySelectorAll<HTMLInputElement>(`${filterRow} ${filterCell} input`)];
    const makeBetween = async () => {
      const grid = await make({ columns: columns().map((c) => (c.field === 'amount' ? { ...c, type: 'number' as const } : c)) });
      (grid as any).model.filters.update('amount', { op: 'between', value: 1, value2: 2 });
      await settle();
      expect(boxes(grid)).toHaveLength(2);
      return grid;
    };

    it('lets the typing in the second box go on there', async () => {
      const grid = await makeBetween();
      const was = boxes(grid)[1];
      was.focus();
      was.setSelectionRange(1, 1);
      type(was, '5');
      grid.columnOption('amount', 'format', exclaimed);
      const now = boxes(grid)[1];
      expect(now).not.toBe(was);
      expect(document.activeElement).toBe(now);
      expect([now.value, now.selectionStart, now.selectionEnd]).toEqual(['25', 2, 2]);
      type(now, '0');
      await settle();
      expect(document.activeElement).toBe(boxes(grid)[1]);
      expect((grid as any).model.filters.get('amount')).toMatchObject({ value: 1, value2: 250 });
      await grid.dispose();
    });

    it('gives focus to the cell when the new one has no second box', async () => {
      const grid = await makeBetween();
      boxes(grid)[1].focus();
      grid.columnOption('amount', 'type', 'text');
      await settle();
      expect(boxes(grid)).toHaveLength(1);
      expect(document.activeElement).toBe(grid.element.querySelector(`${filterRow} > ${filterCell}`));
      await grid.dispose();
    });

    it('keeps focus on the condition button, or gives it to the cell when the new one has none', async () => {
      const grid = await makeBetween();
      const button = () => grid.element.querySelector<HTMLElement>(`${filterRow} ${filterCell} .mx-data-grid__condition`);
      const was = button()!;
      was.focus();
      grid.columnOption('amount', 'format', exclaimed);
      await settle();
      expect(button()).not.toBe(was);
      expect(document.activeElement).toBe(button());
      grid.columnOption('amount', 'type', 'boolean');
      await settle();
      expect(button()).toBeNull();
      expect(document.activeElement).toBe(grid.element.querySelector(`${filterRow} > ${filterCell}`));
      await grid.dispose();
    });
  });

  it('does not take focus from elsewhere', async () => {
    const grid = await make();
    const box = document.body.appendChild(document.createElement('input'));
    grid.focusCell(1, 'name');
    await settle();
    box.focus();
    grid.columnOption('name', 'format', String);
    await settle();
    expect(document.activeElement).toBe(box);
    await grid.dispose();
  });
});

describe('DataGrid: the flex of a column', () => {
  it('lets a column flex, and stop, with columnOption', async () => {
    const grid = await make();
    const tracks = () => viewport(grid).style.getPropertyValue('--_columns');
    grid.columnOption('name', 'flex', 1);
    await settle();
    expect(tracks()).toContain('minmax(110px, 1fr)');
    grid.columnOption('name', 'flex', 0);
    await settle();
    expect(tracks()).not.toContain('fr');
    await grid.dispose();
  });

  it('takes a negative number, or none, as 0', async () => {
    const grid = await make();
    for (const share of [-2, NaN]) {
      grid.columnOption('name', 'flex', 1);
      grid.columnOption('name', 'flex', share);
      await settle();
      expect(grid.columnOption('name', 'flex')).toBe(0);
      expect(viewport(grid).style.getPropertyValue('--_columns')).not.toContain('fr');
    }
    await grid.dispose();
  });
});

describe('DataGrid: a column taken out while something shows it', () => {
  for (const editMode of ['form', 'popup'] as const) {
    it(`closes the edit form (${editMode})`, async () => {
      const grid = await make({ settings: { editable: true, editMode } });
      grid.editRow(1);
      await settle();
      const { form } = (grid as any).formEdit;
      grid.deleteColumn('name');
      expect(() => told(grid)).not.toThrow();
      // The field loses focus as its window closes.
      expect(form.keep('name')).toBe(true);
      // A window goes a frame after it closes, and settled() does not see that frame as work to wait for.
      await vi.waitFor(() => expect(grid.element.querySelector('.mx-data-grid__form, .mx-data-grid__form-row')).toBeNull());
      await grid.dispose();
    });
  }

  it('takes its field out of the adaptive details that edit it', async () => {
    const grid = await make({ columns: columns().map((c) => ({ ...c, width: 300 })), saveMode: 'batch', settings: { editable: true, columnHidingEnabled: true } });
    const field = (name: string) => grid.element.querySelector<HTMLElement>(`.mx-data-grid__adaptive-row:not([hidden]) .mx-data-grid__form-field[data-field="${name}"]`);
    grid.expandAdaptiveDetailRow(1);
    await settle();
    const input = field('amount')!.querySelector('input')!;
    input.focus();
    type(input, '5');
    grid.deleteColumn('amount');
    expect(() => told(grid)).not.toThrow();
    await settle();
    expect(field('amount')).toBeNull();
    expect(field('city')).not.toBeNull();
    await grid.dispose();
  });

  it('lets the cell ranges over it go', async () => {
    const grid = await make({ settings: { cellSelection: 'multiple' } });
    grid.cellRanges = [{ from: { rowIndex: 0, field: 'city' }, to: { rowIndex: 2, field: 'amount' } }];
    await settle();
    grid.deleteColumn('name');
    await settle();
    expect(grid.cellRanges).toHaveLength(1);
    grid.deleteColumn('amount');
    expect(() => told(grid)).not.toThrow();
    expect(grid.cellRanges).toEqual([]);
    await grid.dispose();
  });

  it('lets a cell range go that it lies within', async () => {
    const grid = await make({ settings: { cellSelection: 'multiple' } });
    grid.cellRanges = [{ from: { rowIndex: 0, field: 'name' }, to: { rowIndex: 2, field: 'amount' } }];
    await settle();
    grid.deleteColumn('city');
    await settle();
    expect(grid.cellRanges).toEqual([]);
    await grid.dispose();
  });

  it('lets a cell range go that starts or ends at it, without it among its columns', async () => {
    const grid = await make({ settings: { cellSelection: 'multiple' } });
    for (const [from, to, gone] of [['name', 'amount', 'name'], ['city', 'amount', 'amount']]) {
      grid.cellRanges = [{ from: { rowIndex: 0, field: from }, to: { rowIndex: 2, field: to }, fields: ['city'] }];
      await settle();
      expect(grid.cellRanges).toHaveLength(1);
      grid.deleteColumn(gone);
      expect(grid.cellRanges).toEqual([]);
      await settle();
    }
    await grid.dispose();
  });

  it('gives focus to the cell active then', async () => {
    const grid = await make();
    grid.focusCell(1, 'name');
    await settle();
    grid.deleteColumn('name');
    await settle();
    expect(document.activeElement).toBe(grid.getCellPart(1, 'id')!.element);
    await grid.dispose();
  });

  it('leaves focus in the editor of a cell of another column', async () => {
    const grid = await make({ settings: { editable: true } });
    grid.editCell(1, 'name');
    await settle();
    const input = grid.getCellPart(1, 'name')!.element.querySelector('input')!;
    expect(document.activeElement).toBe(input);
    grid.deleteColumn('amount');
    await settle();
    expect(document.activeElement).toBe(input);
    await grid.dispose();
  });

  it('does not take focus from elsewhere', async () => {
    const grid = await make();
    const box = document.body.appendChild(document.createElement('input'));
    grid.focusCell(1, 'name');
    await settle();
    box.focus();
    grid.deleteColumn('name');
    await settle();
    expect(document.activeElement).toBe(box);
    await grid.dispose();
  });
});

describe('TreeList: the arrows after a change of their column', () => {
  /** 1 and 5 with three rows below each, 9 alone. */
  const branches = (): Row[] => makeRows().map((row) => ({ ...row, parent: row.id % 4 === 1 ? null : row.id - ((row.id - 1) % 4) }));
  const makeTree = (props: Partial<TreeListProps<Row>> = {}) => make({ rows: branches(), expandedKeys: [1], ...props } as Partial<DataGridProps<Row>>, true) as unknown as Promise<TreeList<Row>>;
  const rowsOf = (list: TreeList<Row>) => [...list.element.querySelectorAll<HTMLElement>(dataRow)].sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
  /** The column the rows have their arrow in: one each, at the start of the cell. */
  const arrows = (list: TreeList<Row>) => [...new Set(rowsOf(list).map((row) => [...row.querySelectorAll<HTMLElement>('.mx-data-grid__tree')].map((tree) => `${tree.parentElement!.dataset.field}${tree.previousSibling ? ' not first' : ''}`).join()))].join(' | ');
  const toggle = (list: TreeList<Row>, row: number) => rowsOf(list)[row].querySelector<HTMLElement>('.mx-data-grid__tree-toggle')!;

  it('gives them to the next column once theirs is taken out', async () => {
    const list = await makeTree();
    expect(arrows(list)).toBe('id');
    list.deleteColumn('id');
    await settle();
    expect(rowsOf(list)).toHaveLength(6);
    expect(arrows(list)).toBe('name');
    toggle(list, 0).click();
    await settle();
    expect(rowsOf(list)).toHaveLength(3);
    // The rows that show again were out of use, or are shown for the first time.
    toggle(list, 0).click();
    await settle();
    toggle(list, 4).click();
    await settle();
    expect(rowsOf(list)).toHaveLength(9);
    expect(arrows(list)).toBe('name');
    await list.dispose();
  });

  it('gives them to the rows out of use while their column is taken out', async () => {
    const list = await makeTree();
    list.collapseRow(1);
    await settle();
    list.deleteColumn('id');
    await settle();
    list.expandRow(1);
    await settle();
    expect(rowsOf(list)).toHaveLength(6);
    expect(arrows(list)).toBe('name');
    await list.dispose();
  });

  it('gives them on while columns are virtual, also from out of view', async () => {
    const more = Array.from({ length: 30 }, (_, i) => ({ field: `c${i}` as keyof Row & string, title: `c${i}`, width: 100 }));
    const list = await makeTree({ columns: [...columns(), ...more], settings: { columnRenderingMode: 'virtual' } });
    const scrollTo = async (px: number) => {
      const vp = viewport(list as unknown as DataGrid<Row>);
      vp.scrollLeft = px;
      vp.dispatchEvent(new Event('scroll'));
      await settle();
    };
    list.deleteColumn('id');
    await settle();
    expect(arrows(list)).toBe('name');
    list.focusCell(0, 'c20');
    await scrollTo(1800);
    expect(arrows(list)).toBe('');
    list.deleteColumn('name');
    await settle();
    await scrollTo(0);
    expect(arrows(list)).toBe('city');
    await list.dispose();
  });

  it('keeps them through another definition, and a column taken out and added again at once', async () => {
    const list = await makeTree();
    list.columnOption('id', 'format', exclaimed);
    await settle();
    expect(arrows(list)).toBe('id');
    list.deleteColumn('id');
    list.addColumn({ field: 'id', title: 'id', width: 110 }, 0);
    await settle();
    expect(arrows(list)).toBe('id');
    toggle(list, 0).click();
    await settle();
    expect(rowsOf(list)).toHaveLength(3);
    await list.dispose();
  });

  it('hands them on until no column is left, and to the next one added', async () => {
    const list = await makeTree();
    for (const [gone, next] of [['id', 'name'], ['name', 'city'], ['city', 'amount'], ['amount', '']]) {
      list.deleteColumn(gone);
      await settle();
      expect(arrows(list)).toBe(next);
    }
    list.addColumn({ field: 'city', title: 'city', width: 110 });
    await settle();
    expect(arrows(list)).toBe('city');
    await list.dispose();
  });

  it('shows in the next column what loads and what failed', async () => {
    let fail!: (error: Error) => void;
    const list = await makeTree({ rows: branches().filter((row) => row.parent === null), loadChildren: () => new Promise<Row[]>((_, no) => (fail = no)) });
    list.expandRow(1);
    await settle();
    list.deleteColumn('id');
    await settle();
    expect(arrows(list)).toBe('name');
    expect(toggle(list, 0).dataset.state).toBe('loading');
    expect(toggle(list, 0).querySelector('.mx-data-grid__tree-spinner:not([hidden])')).not.toBeNull();
    fail(new Error('no'));
    await settle();
    expect(toggle(list, 0).dataset.state).toBe('failed');
    list.deleteColumn('name');
    await settle();
    expect(arrows(list)).toBe('city');
    expect(toggle(list, 0).querySelector('.mx-data-grid__tree-error:not([hidden])')).not.toBeNull();
    await list.dispose();
  });

  it('disposes those without a column with the grid', async () => {
    const list = await makeTree();
    const parts = ((list as any).body.pool as any[]).map((row) => row.treePart).filter(Boolean);
    expect(parts.length).toBeGreaterThan(5);
    for (const { field } of columns()) list.deleteColumn(field);
    await settle();
    expect(parts.every((part) => !part.parent && !part.isDisposed)).toBe(true);
    await list.dispose();
    await settle();
    expect(parts.every((part) => part.isDisposed)).toBe(true);
  });

  it('leaves the rows of a grid without a tree as they are', async () => {
    const more = Array.from({ length: 30 }, (_, i) => ({ field: `c${i}` as keyof Row & string, title: `c${i}`, width: 100 }));
    const grid = await make({ columns: [...columns(), ...more], settings: { columnRenderingMode: 'virtual' } });
    viewport(grid).scrollLeft = 1800;
    viewport(grid).dispatchEvent(new Event('scroll'));
    await settle();
    expect(cells(grid, dataRow)).toContain('c16 21');
    expect(grid.element.querySelectorAll(dataRow)).toHaveLength(9);
    expect(grid.element.querySelector(`${dataRow}[aria-level]`)).toBeNull();
    await grid.dispose();
  });
});
