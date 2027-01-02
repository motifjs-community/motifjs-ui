import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import tr from '../../locales/tr.json';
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

beforeAll(() => {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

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

const MIN = { type: 'range', min: 0 } as const;
const amount = (more: object = {}) => ({ field: 'amount' as const, title: 'Amount', width: 110, type: 'number' as const, validationRules: [MIN], ...more });
const withRule = (more?: object) => columns().map((c) => (c.field === 'amount' ? amount(more) : c)) as DataGridProps<Row>['columns'];
/** Gives a text input the whole text, as typing it does. */
const put = (input: HTMLInputElement, text: string) => ((input.value = ''), type(input, text));
const typeInto = (grid: DataGrid<Row>, row: number, field: string, text: string) => (grid.editCell(row, field), put(grid.getCellPart(row, field)!.element.querySelector('input')!, text));
/** A grid to edit, whose amounts start at 0, and what its saves sent. */
const editable = async (props: Partial<DataGridProps<Row>> = {}, tree = false) => {
  const sent: unknown[] = [];
  const grid = await make({ columns: withRule(), saveMode: 'batch', onSaving: (e) => void sent.push(...e.changes.map((c) => c.type !== 'remove' && { ...c.data })), ...props, settings: { editable: true, ...props.settings } }, tree);
  return { grid, sent };
};

describe('DataGrid: a value entered in a column that is hidden, grouped or no longer editable', () => {
  const said = (grid: DataGrid<Row>, row: number) => grid.getCellPart(row, 'mx:status')!.element.dataset.error;
  const hide = (grid: DataGrid<Row>) => grid.columnOption('amount', 'visible', false);
  const lock = (grid: DataGrid<Row>) => grid.columnOption('amount', 'editable', false);
  const ways: [string, (grid: DataGrid<Row>) => void, string, boolean?][] = [
    ['hidden', hide, 'Amount: Enter 0 or more.'],
    ['hidden, TreeList', hide, 'Amount: Enter 0 or more.', true],
    ['grouped', (g) => g.columnOption('amount', 'groupIndex', 0), 'Amount: Enter 0 or more.'],
    ['not editable', lock, 'Enter 0 or more.'],
    ['not editable, TreeList', lock, 'Enter 0 or more.', true],
  ];

  for (const [what, change, message, tree] of ways) {
    it(`is checked before it is saved, and the row tells its message (${what})`, async () => {
      const { grid, sent } = await editable({}, tree);
      grid.cellValue(1, 'amount', -5);
      grid.cellValue(2, 'amount', 5);
      await settle();
      change(grid);
      await settle();
      expect(said(grid, grid.getRowIndexByKey(2))).toBe(message);
      expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 1 });
      await settle();
      expect([sent, grid.errorCount]).toEqual([[{ amount: 5 }], 1]);
      expect(grid.goToNextError()).toBe(true);
      await settle();
      expect([grid.focusedRowIndex, said(grid, grid.focusedRowIndex)]).toEqual([grid.getRowIndexByKey(2), message]);
      await grid.dispose();
    });
  }

  for (const saveMode of ['wait', 'background'] as const) {
    it(`keeps the row from being left, with focus on its status cell (${saveMode})`, async () => {
      const { grid, sent } = await editable({ saveMode });
      typeInto(grid, 1, 'amount', '-5');
      hide(grid);
      await settle();
      grid.focusCell(3, 'name');
      await settle();
      expect(sent).toEqual([]);
      expect([grid.focusedRowIndex, grid.activeField, said(grid, 1)]).toEqual([1, 'mx:status', 'Amount: Enter 0 or more.']);
      expect(document.activeElement).toBe(grid.getCellPart(1, 'mx:status')!.element);
      await grid.dispose();
    });
  }

  for (const editMode of ['form', 'popup'] as const) {
    it(`tells the message in a form that has no field for it (${editMode})`, async () => {
      const { grid, sent } = await editable({ form: { items: ['name'] } });
      grid.cellValue(1, 'amount', -5);
      await settle();
      hide(grid);
      grid.settings.editMode = editMode;
      await settle();
      grid.editRow(1);
      await settle();
      const form = (editMode === 'popup' ? document.querySelector('dialog.mx-data-grid__popup[open]') : grid.element)!;
      expect(await grid.saveEditData()).toBe(false);
      await settle();
      expect(sent).toEqual([]);
      expect([...form.querySelectorAll('.mx-data-grid__form-message:not([hidden])')].map((m) => m.textContent)).toEqual(['Amount: Enter 0 or more.']);
      await grid.dispose();
    });
  }

  it('tells the message above the form when the app gives its field no editor', async () => {
    const { grid } = await editable({ settings: { editMode: 'form' }, onEditorPreparing: (e) => void (e.cancel = e.field === 'amount') });
    grid.cellValue(1, 'amount', -5);
    hide(grid);
    await settle();
    grid.editRow(1);
    await settle();
    expect(grid.element.querySelector('.mx-data-grid__form-message:not([hidden])')?.textContent).toBe('Amount: Enter 0 or more.');
    await grid.dispose();
  });

  it('goes from one such row to the next with "Next error", and saves the rows without a message', async () => {
    const { grid, sent } = await editable();
    for (const row of [1, 4]) grid.cellValue(row, 'amount', -5);
    grid.cellValue(6, 'name', 'N');
    await settle();
    hide(grid);
    await settle();
    const rows: number[] = [];
    for (let i = 0; i < 3; i++) {
      expect(grid.goToNextError()).toBe(true);
      await settle();
      rows.push(grid.focusedRowIndex);
    }
    expect(rows).toEqual([1, 4, 1]);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 2 });
    expect([sent, said(grid, 1), said(grid, 4)]).toEqual([[{ name: 'N' }], 'Amount: Enter 0 or more.', 'Amount: Enter 0 or more.']);
    await grid.dispose();
  });

  it('tells the message in the language of the page', async () => {
    const before = uiLocale.strings;
    uiLocale.strings = tr;
    try {
      const { grid } = await editable({ columns: withRule({ title: 'Tutar' }) });
      grid.cellValue(1, 'amount', -5);
      hide(grid);
      await settle();
      expect(said(grid, 1)).toBe('Tutar: 0 veya daha büyük bir değer girin.');
      await grid.dispose();
    } finally {
      uiLocale.strings = before;
    }
  });

  it('puts focus on a cell with a message before the status cell', async () => {
    const { grid, sent } = await editable({ saveMode: 'wait', onRowValidating: (e) => void (e.errors.name = 'Too short.') });
    typeInto(grid, 1, 'amount', '-5');
    hide(grid);
    await settle();
    grid.focusCell(3, 'city');
    await settle();
    expect([sent, grid.focusedRowIndex, grid.activeField, said(grid, 1)]).toEqual([[], 1, 'name', 'Amount: Enter 0 or more.']);
    await grid.dispose();
  });

  it('leaves the message to the row while the adaptive detail is open', async () => {
    const { grid } = await editable({ settings: { columnHidingEnabled: true }, columns: withRule().map((c) => ((c as { field: string }).field === 'city' ? { ...c, validate: () => 'No such city.' } : c)) as DataGridProps<Row>['columns'] });
    Object.defineProperty(viewport(grid), 'clientWidth', { configurable: true, get: () => 300 });
    (grid as any).measure();
    await settle();
    grid.cellValue(1, 'city', 'X');
    grid.columnOption('city', 'visible', false);
    await settle();
    grid.expandAdaptiveDetailRow(2);
    await settle();
    expect(grid.element.querySelector('.mx-data-grid__form-field[data-field="amount"]')).not.toBeNull();
    expect([said(grid, 1), grid.element.querySelector('.mx-data-grid__form-message:not([hidden])')]).toEqual(['city: No such city.', null]);
    await grid.dispose();
  });

  it("tells the server's messages for it with its title, and those of a field without a column not at all", async () => {
    const fields = { amount: 'Too few.', note: 'No note.' };
    class Refusing extends data.ArrayAdapter<Row, number> {
      protected override updateRow = () => Promise.reject(data.DataError.create('MJD201', { operation: 'save', fields }, 'Refused.'));
    }
    const source = new data.DataSource<Row, number>({ adapter: new Refusing({ data: makeRows(), key: 'id' }) });
    const { grid } = await editable({ rows: undefined, dataSource: source });
    grid.cellValue(1, 'amount', 5);
    hide(grid);
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
    await settle();
    expect(said(grid, 1)).toBe('Refused. Amount: Too few.');
    // Other rules for the column say nothing of the server's answer.
    grid.columnOption('amount', 'validationRules', [{ type: 'range', min: 1 }]);
    await settle();
    expect(said(grid, 1)).toBe('Refused. Amount: Too few.');
    await grid.dispose();
    source.dispose();
  });

  it('is checked when it empties a field, but an empty one of a new row is no entry where the user cannot fill it in', async () => {
    const ways = [{ hidden: true }, { editable: false }, { groupIndex: 0 }];
    for (const way of ways) {
      const { grid, sent } = await editable({ columns: withRule({ ...way, required: true, validationRules: [{ type: 'required' }] }) });
      for (const empty of [null, undefined, '']) await grid.addRow({ name: 'New', amount: empty as never });
      expect(await grid.saveChanges()).toEqual({ saved: 3, failed: 0 });
      expect(sent.length).toBe(3);
      grid.cellValue(grid.getRowIndexByKey(1), 'amount', null);
      expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
      expect(sent.length).toBe(3);
      await grid.dispose();
    }
  });

  // This held before too.
  it('saves a new root row of a tree whose hidden parent column has a rule', async () => {
    const parent = { field: 'parent', title: 'Parent', width: 110, hidden: true, validationRules: [{ type: 'required' as const }] };
    const { grid, sent } = await editable({ columns: [...withRule(), parent] as DataGridProps<Row>['columns'] }, true);
    await grid.addRow({ name: 'Root', parent: null });
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ name: 'Root', parent: null }]);
    await grid.dispose();
  });

  it('keeps the message beside one of the row, whether or not the app listens', async () => {
    for (const onRowValidating of [undefined, () => {}]) {
      const { grid, sent } = await editable({ validateRow: () => 'Not today.', onRowValidating });
      grid.cellValue(1, 'amount', -5);
      hide(grid);
      await grid.saveChanges();
      await settle();
      expect([sent, said(grid, 1)]).toEqual([[], 'Not today. Amount: Enter 0 or more.']);
      await grid.dispose();
    }
  });

  // These held before too.
  it("gives the row the app's messages for it", async () => {
    for (const props of [{ validateRow: () => ({ amount: 'Too few.' }) }, { onRowValidating: (e) => void (e.errors.amount = 'Too few.') }] as Partial<DataGridProps<Row>>[]) {
      const { grid, sent } = await editable(props);
      grid.cellValue(1, 'amount', 5);
      hide(grid);
      await grid.saveChanges();
      await settle();
      expect([sent, said(grid, 1)]).toEqual([[], 'Too few.']);
      await grid.dispose();
    }
  });

  it('leaves alone what was not entered: a value the row came with, a required one of a new row', async () => {
    const { grid, sent } = await editable({ rows: makeRows().map((row) => ({ ...row, amount: -1 })), columns: withRule({ required: true, hidden: true }) });
    grid.cellValue(1, 'name', 'N');
    await grid.addRow({ name: 'New' });
    expect(await grid.saveChanges()).toEqual({ saved: 2, failed: 0 });
    expect(sent).toEqual([{ name: 'N' }, { name: 'New' }]);
    await grid.dispose();
  });
});

describe('DataGrid: what was entered in a column taken out', () => {
  /** Rows a server keeps: it answers once `gate` has, and refuses the fields `refuse` gives messages for. */
  class Served extends data.ArrayAdapter<Row, number> {
    calls: unknown[] = [];
    gate: Promise<void> | null = null;
    refuse: (values: Partial<Row>) => Record<string, string> | null = () => null;

    private async answer(values: Partial<Row>) {
      this.calls.push({ ...values });
      if (this.gate) await this.gate;
      const fields = this.refuse(values);
      if (fields) throw data.DataError.create('MJD201', { operation: 'save', fields }, 'Refused.');
    }

    protected override async updateRow(key: number, changes: Partial<Row>) {
      await this.answer(changes);
      return super.updateRow(key, changes);
    }

    protected override async insertRow(values: Partial<Row>) {
      await this.answer(values);
      return super.insertRow({ ...values, id: 100 + this.calls.length });
    }
  }
  const served = async (props: Partial<DataGridProps<Row>> = {}) => {
    const adapter = new Served({ data: makeRows(), key: 'id' });
    const source = new data.DataSource<Row, number>({ adapter, loadMode: 'all' });
    const { grid } = await editable({ rows: undefined, dataSource: source, ...props });
    const dispose = async () => (await grid.dispose(), source.dispose());
    /** Holds the answers back until the function given is called. */
    const hold = () => {
      let open!: () => void;
      adapter.gate = new Promise<void>((done) => (open = done));
      return open;
    };
    return { grid, adapter, hold, dispose };
  };
  const noAmount = (values: Partial<Row>) => ('amount' in values ? { amount: 'No amount.' } : null);

  for (const tree of [false, true]) {
    it(`sends the values that passed and lets the ones with a message go (${tree ? 'TreeList' : 'DataGrid'})`, async () => {
      const { grid, sent } = await editable({}, tree);
      grid.cellValue(0, 'amount', 5);
      grid.cellValue(1, 'amount', -5);
      grid.cellValue(1, 'name', 'N');
      grid.cellValue(2, 'amount', -5);
      await settle();
      expect(grid.errorCount).toBe(2);
      grid.deleteColumn('amount');
      await settle();
      expect([grid.changes.count, grid.errorCount]).toEqual([2, 0]);
      expect(await grid.saveChanges()).toEqual({ saved: 2, failed: 0 });
      expect(sent).toEqual([{ amount: 5 }, { name: 'N' }]);
      await grid.dispose();
    });
  }

  it('does so when the rows are saved in the same turn, before the rules are done', async () => {
    const { grid, sent } = await editable();
    grid.cellValue(0, 'amount', -5);
    grid.deleteColumn('amount');
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 0 });
    grid.addColumn(amount());
    grid.cellValue(0, 'amount', -5);
    await settle();
    grid.deleteColumn('amount');
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 0 });
    expect([sent, grid.hasChanges]).toEqual([[], false]);
    await grid.dispose();
  });

  it('does so for a rule that answers after the column went, while the save waits', async () => {
    let asked = 0;
    let answer!: (ok: boolean) => void;
    const rule = { type: 'async' as const, validationCallback: () => (asked++ ? new Promise<boolean>((done) => (answer = done)) : true) };
    const { grid, sent } = await editable({ columns: withRule({ validationRules: [rule] }) });
    grid.cellValue(0, 'amount', -5);
    await settle();
    const saved = grid.saveChanges();
    grid.deleteColumn('amount');
    await settle();
    answer(false);
    expect(await saved).toEqual({ saved: 0, failed: 0 });
    expect(sent).toEqual([]);
    await grid.dispose();
  });

  it('sends what else the row has when the column goes while the save waits for another row', async () => {
    let answer!: (ok: boolean) => void;
    const slow = { type: 'async' as const, validationCallback: () => new Promise<boolean>((done) => (answer = done)) };
    const given = withRule().map((c) => ((c as { field: string }).field === 'city' ? { ...c, validationRules: [slow] } : c)) as DataGridProps<Row>['columns'];
    const { grid, sent } = await editable({ columns: given, onRowValidating: () => {} });
    grid.cellValue(0, 'amount', -5);
    grid.cellValue(0, 'name', 'N');
    await settle();
    grid.cellValue(1, 'city', 'X');
    const saved = grid.saveChanges();
    await settle();
    grid.deleteColumn('amount');
    await settle();
    answer(true);
    expect(await saved).toEqual({ saved: 2, failed: 0 });
    expect(sent).toEqual([{ name: 'N' }, { city: 'X' }]);
    await grid.dispose();
  });

  it('leaves the row with what else it has when it is saved as it is left', async () => {
    const { grid, sent } = await editable({ saveMode: 'wait' });
    grid.editCell(1, 'name');
    put(grid.getCellPart(1, 'name')!.element.querySelector('input')!, 'N');
    grid.editCell(1, 'amount');
    put(grid.getCellPart(1, 'amount')!.element.querySelector('input')!, '-5');
    grid.closeEditCell();
    await settle();
    grid.deleteColumn('amount');
    await settle();
    expect(sent).toEqual([]);
    grid.focusCell(3, 'name');
    await settle();
    expect(sent).toEqual([{ name: 'N' }]);
    await grid.dispose();
  });

  it('sends what else a row has that was left with the message', async () => {
    const { grid, sent } = await editable({ saveMode: 'wait', sort: [{ field: 'amount', dir: 'asc' }] });
    grid.editCell(1, 'name');
    put(grid.getCellPart(1, 'name')!.element.querySelector('input')!, 'N');
    grid.editCell(1, 'amount');
    put(grid.getCellPart(1, 'amount')!.element.querySelector('input')!, '-5');
    grid.closeEditCell();
    await settle();
    // Its sort goes with the column, which leaves the row.
    grid.deleteColumn('amount');
    await settle();
    expect([sent, grid.hasChanges]).toEqual([[{ name: 'N' }], false]);
    await grid.dispose();
  });

  it('lets a key go that the lookup source turns out not to have after the column went', async () => {
    type Person = { id: number; name: string };
    const answers: (() => void)[] = [];
    class People extends data.ArrayAdapter<Person, number> {
      protected override async loadRows(options: data.LoadOptions): Promise<data.LoadResult<Person>> {
        await new Promise<void>((done) => answers.push(done));
        return super.loadRows(options);
      }
    }
    const people = new data.DataSource<Person, number>({ adapter: new People({ data: [{ id: 1, name: 'Ada' }], key: 'id' }), loadMode: 'page' });
    const answer = () => answers.splice(0).forEach((done) => done());
    const { grid, sent } = await editable({ rows: makeRows().map((row) => ({ ...row, amount: 1 })), columns: withRule({ validationRules: [], lookup: { dataSource: people, valueField: 'id', textField: 'name' } }) });
    answer();
    await settle();
    grid.cellValue(0, 'name', 'N');
    grid.cellValue(0, 'amount', 77);
    await settle();
    grid.deleteColumn('amount');
    await settle();
    expect(answers.length).toBe(1);
    answer();
    await settle();
    expect(grid.errorCount).toBe(0);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ name: 'N' }]);
    await grid.dispose();
    people.dispose();
  });

  it('lets a refused value go that is written once more after the column went', async () => {
    const writes: (() => void)[] = [];
    const { grid } = await editable({ columns: withRule({ setCellValue: () => new Promise<void>((done) => writes.push(done)) }) });
    grid.cellValue(0, 'amount', -5);
    writes[0]();
    await settle();
    expect(grid.errorCount).toBe(1);
    grid.cellValue(0, 'amount', -5);
    grid.deleteColumn('amount');
    await settle();
    writes[1]();
    await settle();
    expect([grid.errorCount, grid.hasChanges]).toEqual([0, false]);
    await grid.dispose();
  });

  // This held before too.
  it('keeps all of it for a column added again at once', async () => {
    const { grid, sent } = await editable();
    grid.cellValue(0, 'amount', 5);
    grid.cellValue(1, 'amount', -5);
    await settle();
    grid.deleteColumn('amount');
    grid.addColumn(amount());
    await settle();
    expect([grid.cellValue(0, 'amount'), grid.cellValue(1, 'amount'), grid.errorCount]).toEqual([5, -5, 1]);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 1 });
    expect(sent).toEqual([{ amount: 5 }]);
    await grid.dispose();
  });

  it('keeps what is typed in an editor still open, when it can be read', async () => {
    const { grid, sent } = await editable();
    for (const [row, text] of [[0, '5'], [1, 'abc']] as const) {
      grid.editCell(row, 'amount');
      await settle();
      put(grid.getCellPart(row, 'amount')!.element.querySelector('input')!, text);
      grid.deleteColumn('amount');
      await settle();
      grid.addColumn(amount());
      await settle();
    }
    expect([grid.changes.count, grid.errorCount]).toEqual([1, 0]);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ amount: 5 }]);
    await grid.dispose();
  });

  it('checks such a value by the rules the column had last', async () => {
    let write!: () => void;
    const { grid, sent } = await editable({ columns: withRule({ setCellValue: () => new Promise<void>((done) => (write = done)) }) });
    grid.cellValue(0, 'amount', 5);
    grid.cellValue(0, 'name', 'N');
    grid.columnOption('amount', 'validationRules', [{ type: 'range', min: 10 }]);
    grid.deleteColumn('amount');
    await settle();
    write();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ name: 'N' }]);
    await grid.dispose();
  });

  for (const open of [false, true]) {
    it(`checks a value its column writes only after it went (${open ? 'typed in the open editor' : 'written before'})`, async () => {
      let write!: () => void;
      const setCellValue = (values: Partial<Row>, value: unknown) => new Promise<void>((done) => (write = () => ((values.amount = value as number), done())));
      const { grid, sent } = await editable({ columns: withRule({ setCellValue, validate: open ? (v: unknown) => ((v as number) < 0 ? 'no' : null) : undefined }) });
      if (open) {
        grid.editCell(0, 'amount');
        put(grid.getCellPart(0, 'amount')!.element.querySelector('input')!, '-5');
      } else grid.cellValue(0, 'amount', -5);
      grid.deleteColumn('amount');
      await settle();
      write();
      await settle();
      expect(grid.errorCount).toBe(0);
      expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 0 });
      expect([sent, grid.hasChanges]).toEqual([[], false]);
      await grid.dispose();
    });
  }

  // This held before too.
  it('keeps a value entered while the one before it is being checked', async () => {
    const answers: (() => void)[] = [];
    const rule = { type: 'async' as const, validationCallback: ({ value }: { value: unknown }) => new Promise<boolean>((done) => answers.push(() => done((value as number) >= 0))) };
    const answer = async () => {
      for (let i = 0; i < 3; i++) {
        answers.splice(0).forEach((done) => done());
        await settle();
      }
    };
    const { grid, sent } = await editable({ columns: withRule({ validationRules: [rule] }) });
    grid.cellValue(0, 'amount', -5);
    await answer();
    const saved = grid.saveChanges();
    grid.cellValue(0, 'amount', 7);
    grid.deleteColumn('amount');
    await answer();
    expect(await saved).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ amount: 7 }]);
    await grid.dispose();
  });

  for (const [what, before, added] of [
    ['before the column went', true, false],
    ['after it', false, false],
    ['in a new row', true, true],
  ] as [string, boolean, boolean][]) {
    it(`lets a value the server refused go, and the row with it when it has no other (${what})`, async () => {
      const refuse = () => Promise.reject(data.DataError.create('MJD201', { operation: 'save', fields: { amount: 'no' } }, 'no'));
      class Refusing extends data.ArrayAdapter<Row, number> {
        protected override updateRow = refuse;
        protected override insertRow = refuse;
      }
      const source = new data.DataSource<Row, number>({ adapter: new Refusing({ data: makeRows(), key: 'id' }) });
      const { grid } = await editable({ rows: undefined, dataSource: source });
      if (added) await grid.addRow({ amount: 5 });
      else grid.cellValue(0, 'amount', 5);
      const saved = grid.saveChanges();
      if (before) await saved;
      grid.deleteColumn('amount');
      expect((await saved).failed).toBe(1);
      await settle();
      expect([grid.hasChanges, grid.errorCount]).toEqual([false, 0]);
      await grid.dispose();
      source.dispose();
    });
  }

  it('sends a new row the server refused without the value it refused', async () => {
    const inserted: unknown[] = [];
    class Refusing extends data.ArrayAdapter<Row, number> {
      protected override insertRow(values: Partial<Row>): Promise<Row> {
        inserted.push({ ...values });
        return 'amount' in values ? Promise.reject(data.DataError.create('MJD201', { operation: 'save', fields: { amount: 'no' } }, 'no')) : Promise.resolve({ ...values, id: 100 } as Row);
      }
    }
    const source = new data.DataSource<Row, number>({ adapter: new Refusing({ data: makeRows(), key: 'id' }) });
    const { grid } = await editable({ rows: undefined, dataSource: source });
    await grid.addRow({ name: 'New', amount: 5 });
    expect((await grid.saveChanges()).failed).toBe(1);
    grid.deleteColumn('amount');
    await settle();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(inserted).toEqual([{ name: 'New', amount: 5 }, { name: 'New' }]);
    await grid.dispose();
    source.dispose();
  });

  it('puts back what a new row started with for the value refused in it', async () => {
    const { grid, adapter, dispose } = await served({ newRow: { create: () => ({ amount: 10 }) } });
    adapter.refuse = (values) => (values.amount === 99 ? { amount: 'Too many.' } : null);
    await grid.addRow({ name: 'New', amount: 99 });
    for (let i = 0; i < 2; i++) expect((await grid.saveChanges()).failed).toBe(1);
    grid.deleteColumn('amount');
    await settle();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls.at(-1)).toEqual({ name: 'New', amount: 10 });
    await dispose();
  });

  it('lets what a new row started with go when the server refuses that', async () => {
    const { grid, adapter, dispose } = await served({ newRow: { create: () => ({ amount: 10 }) } });
    adapter.refuse = noAmount;
    await grid.addRow({ name: 'New' });
    expect((await grid.saveChanges()).failed).toBe(1);
    grid.deleteColumn('amount');
    await settle();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls).toEqual([{ name: 'New', amount: 10 }, { name: 'New' }]);
    await dispose();
  });

  // These held before too.
  const gone: [string, (grid: DataGrid<Row>) => unknown][] = [
    ['had nothing in it', () => undefined],
    ['had something else to save', (grid) => grid.cellValue(0, 'name', 'N')],
    ['was saved since', (grid) => (grid.cellValue(0, 'amount', 5), grid.deleteColumn('amount'), settle().then(() => grid.saveChanges()))],
    ['was given up since', (grid) => (grid.cellValue(0, 'amount', 5), grid.deleteColumn('amount'), settle().then(() => grid.discardChanges()))],
    ['had a value on its way that wrote none', (grid) => (grid.cellValue(0, 'amount', 5), grid.deleteColumn('amount'))],
  ];
  for (const [what, before] of gone) {
    it(`keeps, with its message, a value the app gives the field after the column went, and the server refuses (the row ${what})`, async () => {
      const given = withRule(what.startsWith('had a value') ? { setCellValue: async (values: Partial<Row>) => void delete values.amount } : {});
      const city = { setCellValue: (values: Partial<Row>) => void (delete values.city, (values.amount = 7)) };
      const columns = given!.map((c) => ((c as { field: string }).field === 'city' ? { ...c, ...city } : c)) as DataGridProps<Row>['columns'];
      const { grid, adapter, dispose } = await served({ columns });
      await before(grid);
      await settle();
      grid.deleteColumn('amount');
      await settle();
      adapter.refuse = noAmount;
      await grid.addRow({ name: 'New', amount: 5 });
      grid.cellValue(0, 'city', 'X');
      for (let i = 0; i < 2; i++) expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 2 });
      await settle();
      expect([grid.changes.count, grid.errorCount]).toEqual([2, 2]);
      expect(adapter.calls.slice(-2)).toMatchObject([{ amount: 7 }, { name: 'New', amount: 5 }]);
      await dispose();
    });
  }

  // This held before too.
  it('does so in other data too', async () => {
    const adapters = [0, 1].map(() => new Served({ data: makeRows(), key: 'id' }));
    const sources = adapters.map((adapter) => new data.DataSource<Row, number>({ adapter, loadMode: 'all' }));
    const state = reactive({ which: 0 });
    const { grid } = await editable({ rows: undefined, dataSource: () => sources[state.which] });
    grid.cellValue(0, 'amount', 5);
    grid.deleteColumn('amount');
    await settle();
    state.which = 1;
    await settle();
    adapters[1].refuse = noAmount;
    const { model } = grid as any;
    model.setValue(model.rowIdAt(0), model.rowAt(0), 'amount', 7);
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
    await settle();
    expect([grid.changes.count, grid.errorCount]).toEqual([1, 1]);
    await grid.dispose();
    for (const source of sources) source.dispose();
  });

  // This held before too.
  it('keeps, with its message, a value refused in the column once it was added again', async () => {
    const { grid, adapter, dispose } = await served();
    grid.cellValue(0, 'amount', 5);
    grid.deleteColumn('amount');
    await settle();
    grid.addColumn(amount());
    await settle();
    adapter.refuse = noAmount;
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
    await settle();
    expect([grid.cellValue(0, 'amount'), grid.errorCount, grid.getCellPart(0, 'amount')!.element.dataset.error]).toEqual([5, 1, 'No amount.']);
    await dispose();
  });

  for (const [what, more, then] of [
    ['', {}, []],
    [', then what else was entered meanwhile', { city: 'X' }, [{ city: 'X' }]],
  ] as [string, Partial<Row>, unknown[]][]) {
    for (const added of [false, true]) {
      it(`sends ${added ? 'a new row' : 'a row'} once when the column goes while it is being sent${what}`, async () => {
        const { grid, adapter, hold, dispose } = await served({ saveMode: 'wait' });
        const { model } = grid as any;
        const open = hold();
        if (added) await grid.addRow({ name: 'N' });
        else grid.cellValue(0, 'name', 'N');
        const i = added ? 9 : 0;
        if (added) (model.setSession(null), void model.commit(model.rowIdAt(i)));
        await settle();
        grid.cellValue(i, 'amount', -5);
        for (const [field, value] of Object.entries(more)) grid.cellValue(i, field as keyof Row, value);
        await settle();
        grid.deleteColumn('amount');
        await settle();
        expect(adapter.calls).toEqual([{ name: 'N' }]);
        open();
        await settle();
        expect(adapter.calls).toEqual([{ name: 'N' }, ...then]);
        expect([grid.hasChanges, grid.errorCount]).toEqual([false, 0]);
        await dispose();
      });
    }
  }

  it('sends what else a row has whose value is refused after the column went', async () => {
    const { grid, adapter, hold, dispose } = await served({ saveMode: 'wait' });
    adapter.refuse = noAmount;
    const open = hold();
    const { model } = grid as any;
    model.writeCell(model.rowIdAt(0), model.rowAt(0), 'name', 'N');
    grid.cellValue(0, 'amount', 5);
    await settle();
    grid.deleteColumn('amount');
    open();
    await settle();
    expect(adapter.calls).toEqual([{ name: 'N', amount: 5 }, { name: 'N' }]);
    expect([grid.hasChanges, grid.errorCount]).toEqual([false, 0]);
    await dispose();
  });

  it('sends a new row without the value refused, though another one was entered over it', async () => {
    const { grid, adapter, hold, dispose } = await served();
    adapter.refuse = noAmount;
    const open = hold();
    await grid.addRow({ name: 'New', amount: 5 });
    const saved = grid.saveChanges();
    await settle();
    grid.cellValue(9, 'amount', -5);
    grid.deleteColumn('amount');
    await settle();
    open();
    expect((await saved).failed).toBe(1);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls).toEqual([{ name: 'New', amount: 5 }, { name: 'New' }]);
    await dispose();
  });

  it('takes the message of a value that was not written away', async () => {
    const setCellValue = () => {
      throw new Error('Not now.');
    };
    const { grid } = await editable({ columns: withRule({ setCellValue }) });
    grid.cellValue(0, 'amount', 5);
    await settle();
    expect([grid.errorCount, grid.hasChanges]).toEqual([1, false]);
    grid.deleteColumn('amount');
    await settle();
    expect(grid.errorCount).toBe(0);
    await grid.dispose();
  });

  it('checks nothing more of the row in batch mode: that is done as the rows are saved', async () => {
    let asked = 0;
    const { grid, sent } = await editable({ validateRow: () => (asked++, 'Not today.') });
    grid.cellValue(0, 'name', 'N');
    grid.cellValue(0, 'amount', -5);
    await settle();
    grid.deleteColumn('amount');
    await settle();
    expect([asked, grid.errorCount, grid.changes.count]).toEqual([0, 0, 1]);
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
    expect([asked > 0, sent]).toEqual([true, []]);
    await grid.dispose();
  });

  // This held before too.
  it('does not send a row again that the server refused, though the column went while it was being sent', async () => {
    const { grid, adapter, hold, dispose } = await served({ saveMode: 'wait' });
    adapter.refuse = () => ({ name: 'Taken.' });
    const open = hold();
    grid.cellValue(0, 'name', 'N');
    await settle();
    grid.cellValue(0, 'amount', -5);
    await settle();
    grid.deleteColumn('amount');
    open();
    await settle();
    expect(adapter.calls).toEqual([{ name: 'N' }]);
    expect([grid.changes.count, grid.errorCount, grid.getCellPart(0, 'name')!.element.dataset.error]).toEqual([1, 1, 'Taken.']);
    await dispose();
  });

  // This held before too.
  it('leaves what is entered in a row while it is being sent to the next save, when no column goes', async () => {
    const { grid, adapter, hold, dispose } = await served({ saveMode: 'wait' });
    const open = hold();
    grid.cellValue(0, 'name', 'N');
    await settle();
    const { model } = grid as any;
    model.writeCell(model.rowIdAt(0), model.rowAt(0), 'city', 'X');
    await settle();
    open();
    await settle();
    expect([adapter.calls, grid.changes.count]).toEqual([[{ name: 'N' }], 1]);
    await dispose();
  });

  it('takes back only the values entered in the column: one the app gives the field in another row stays, with its message', async () => {
    const city = { setCellValue: (values: Partial<Row>) => void (delete values.city, (values.amount = 7)) };
    const columns = withRule()!.map((c) => ((c as { field: string }).field === 'city' ? { ...c, ...city } : c)) as DataGridProps<Row>['columns'];
    const { grid, adapter, dispose } = await served({ columns });
    adapter.refuse = noAmount;
    grid.cellValue(1, 'amount', 5);
    grid.deleteColumn('amount');
    await settle();
    grid.cellValue(0, 'city', 'X');
    expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 2 });
    await settle();
    expect(grid.changes.updated).toMatchObject([{ row: { id: 1 }, changed: { amount: 7 } }]);
    expect(grid.errorCount).toBe(1);
    await dispose();
  });

  it('checks by its column the value that comes after it went, not what is written with it into a field without one', async () => {
    let write!: () => void;
    const setCellValue = (values: Partial<Row>) => new Promise<void>((done) => (write = () => ((values.parent = 3), done())));
    const { grid, sent } = await editable({ columns: withRule({ setCellValue, validationRules: [], validate: () => 'No.' }) });
    grid.cellValue(0, 'amount', -5);
    grid.deleteColumn('amount');
    await settle();
    write();
    await settle();
    expect(grid.errorCount).toBe(0);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ parent: 3 }]);
    await grid.dispose();
  });

  it('sends a row once that waits for its checks to be sent', async () => {
    let answer!: (ok: boolean) => void;
    const slow = { type: 'async' as const, reevaluate: false, validationCallback: () => new Promise<boolean>((done) => (answer = done)) };
    const given = withRule()!.map((c) => ((c as { field: string }).field === 'name' ? { ...c, validationRules: [slow] } : c)) as DataGridProps<Row>['columns'];
    const { grid, adapter, hold, dispose } = await served({ columns: given, saveMode: 'wait' });
    const { model } = grid as any;
    hold();
    grid.cellValue(0, 'name', 'N');
    model.writeCell(model.rowIdAt(0), model.rowAt(0), 'amount', -5);
    await settle();
    grid.deleteColumn('amount');
    await settle();
    answer(true);
    await settle();
    expect(adapter.calls).toEqual([{ name: 'N' }]);
    await dispose();
  });

  // These held before too.
  for (const left of [false, true]) {
    it(`gives up a text that cannot be read, tells no message of it, and keeps the value before it (${left ? 'after a save' : 'still typed'})`, async () => {
      const { grid, sent } = await editable();
      const say = vi.spyOn((grid as any).model, 'announce');
      grid.cellValue(0, 'amount', 5);
      typeInto(grid, 0, 'amount', 'abc');
      if (left) {
        expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 1 });
        expect([grid.getCellPart(0, 'amount')!.element.dataset.error, say.mock.calls.length]).toEqual(['Enter a number.', 1]);
      }
      say.mockClear();
      grid.deleteColumn('amount');
      await settle();
      expect([say.mock.calls, grid.errorCount]).toEqual([[], 0]);
      expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
      expect(sent).toEqual([{ amount: 5 }]);
      await grid.dispose();
    });
  }

  // This held before too.
  it('sends nothing for a grid disposed in the same turn', async () => {
    const updated: unknown[] = [];
    class Counting extends data.ArrayAdapter<Row, number> {
      protected override updateRow(key: number, changes: Partial<Row>) {
        updated.push(changes);
        return super.updateRow(key, changes);
      }
    }
    const source = new data.DataSource<Row, number>({ adapter: new Counting({ data: makeRows(), key: 'id' }) });
    const { grid } = await editable({ rows: undefined, dataSource: source, saveMode: 'wait', sort: [{ field: 'amount', dir: 'asc' }] });
    grid.editCell(1, 'name');
    put(grid.getCellPart(1, 'name')!.element.querySelector('input')!, 'N');
    grid.editCell(1, 'amount');
    put(grid.getCellPart(1, 'amount')!.element.querySelector('input')!, '-5');
    grid.closeEditCell();
    await settle();
    grid.deleteColumn('amount');
    void grid.dispose();
    await settle();
    expect(updated).toEqual([]);
    source.dispose();
  });

  // A text that cannot be read went before too, while it was still typed: once its field was left, its message stayed.
  for (const [text, kept, left] of [['5', 5], ['abc', 3], ['abc', 3, true]] as [string, number, boolean?][]) {
    it(`keeps what is typed in the adaptive detail, or the value before it when it cannot be read (${text}${left ? ', the field left' : ''})`, async () => {
      const { grid, sent } = await editable({ settings: { columnHidingEnabled: true } });
      Object.defineProperty(viewport(grid), 'clientWidth', { configurable: true, get: () => 300 });
      (grid as any).measure();
      await settle();
      grid.cellValue(0, 'amount', 3);
      grid.expandAdaptiveDetailRow(1);
      await settle();
      const input = grid.element.querySelector<HTMLInputElement>('.mx-data-grid__form-field[data-field="amount"] input')!;
      put(input, text);
      if (left) input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      grid.deleteColumn('amount');
      await settle();
      expect(grid.errorCount).toBe(0);
      expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
      expect(sent).toEqual([{ amount: kept }]);
      await grid.dispose();
    });
  }
});

describe('DataGrid: other rules for a column with values entered', () => {
  const atLeast = (min: number) => [{ type: 'range' as const, min }];
  const said = (grid: DataGrid<Row>, row: number) => grid.getCellPart(row, 'amount')!.element.dataset.error;
  const ways: [string, (grid: DataGrid<Row>, min: number) => void, boolean?][] = [
    ['validationRules', (g, min) => g.columnOption('amount', 'validationRules', atLeast(min))],
    ['validationRules, TreeList', (g, min) => g.columnOption('amount', 'validationRules', atLeast(min)), true],
    ['another definition', (g, min) => g.columnOption('amount', { title: 'Sum', validationRules: atLeast(min) })],
    ['a column added again', (g, min) => (g.deleteColumn('amount'), g.addColumn(amount({ validationRules: atLeast(min) })))],
  ];
  for (const [what, change, tree] of ways) {
    it(`checks them again at once, and saves by those rules (${what})`, async () => {
      const { grid, sent } = await editable({}, tree);
      grid.cellValue(0, 'amount', 5);
      grid.cellValue(1, 'amount', -5);
      await settle();
      expect([said(grid, 0), said(grid, 1)]).toEqual([undefined, 'Enter 0 or more.']);
      change(grid, 10);
      await settle();
      expect([said(grid, 0), said(grid, 1)]).toEqual(['Enter 10 or more.', 'Enter 10 or more.']);
      expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 2 });
      change(grid, -10);
      await settle();
      expect([said(grid, 0), said(grid, 1), grid.errorCount]).toEqual([undefined, undefined, 0]);
      expect(await grid.saveChanges()).toEqual({ saved: 2, failed: 0 });
      expect(sent).toEqual([{ amount: 5 }, { amount: -5 }]);
      await grid.dispose();
    });
  }

  for (const [passed, min, result] of [[true, 10, { saved: 0, failed: 1 }], [false, 0, { saved: 1, failed: 0 }]] as const) {
    it(`takes no answer of a rule the column had before (it ${passed ? 'passed' : 'did not pass'})`, async () => {
      const answers: ((ok: boolean) => void)[] = [];
      const rule = { type: 'async' as const, validationCallback: () => new Promise<boolean>((done) => answers.push(done)) };
      const { grid, sent } = await editable({ columns: withRule({ validationRules: [rule] }) });
      grid.cellValue(0, 'amount', 5);
      const saved = grid.saveChanges();
      await settle();
      grid.columnOption('amount', 'validationRules', atLeast(min));
      await settle();
      const now = said(grid, 0);
      answers.forEach((done) => done(passed));
      expect(await saved).toEqual(result);
      await settle();
      expect([sent.length, now, said(grid, 0)]).toEqual(passed ? [0, 'Enter 10 or more.', 'Enter 10 or more.'] : [1, undefined, undefined]);
      await grid.dispose();
    });
  }

  // This held before too.
  it('leaves a row marked to be deleted as it is, and deletes it', async () => {
    const removed: number[] = [];
    class Removing extends data.ArrayAdapter<Row, number> {
      protected override removeRow(key: number) {
        removed.push(key);
        return super.removeRow(key);
      }
    }
    const source = new data.DataSource<Row, number>({ adapter: new Removing({ data: makeRows(), key: 'id' }) });
    const { grid } = await editable({ rows: undefined, dataSource: source });
    grid.cellValue(1, 'amount', 5);
    await settle();
    expect(await grid.deleteRow((grid as any).model.rowAt(1))).toBe(true);
    grid.columnOption('amount', 'validate', () => 'Too few.');
    await settle();
    expect(grid.errorCount).toBe(0);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(removed).toEqual([2]);
    await grid.dispose();
    source.dispose();
  });

  it('checks them against another `validate` too', async () => {
    const { grid, sent } = await editable({ columns: withRule({ validationRules: [] }) });
    grid.cellValue(0, 'amount', 5);
    await settle();
    grid.columnOption('amount', 'validate', (v: unknown) => ((v as number) < 10 ? 'Too few.' : null));
    await settle();
    expect(said(grid, 0)).toBe('Too few.');
    grid.columnOption('amount', 'validate', undefined);
    await settle();
    expect(said(grid, 0)).toBeUndefined();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ amount: 5 }]);
    await grid.dispose();
  });

  it('shows no message a former rule answers with later', async () => {
    let answer!: (ok: boolean) => void;
    const rule = { type: 'async' as const, validationCallback: () => new Promise<boolean>((done) => (answer = done)) };
    const { grid } = await editable({ columns: withRule({ validationRules: [rule] }) });
    grid.cellValue(0, 'amount', 5);
    await settle();
    grid.columnOption('amount', 'validationRules', atLeast(0));
    await settle();
    answer(false);
    await settle();
    expect([said(grid, 0), grid.errorCount]).toEqual([undefined, 0]);
    await grid.dispose();
  });

  it('checks a field left empty in a new row when it gets its rule while the save waits', async () => {
    let answer!: (ok: boolean) => void;
    const slow = { type: 'async' as const, validationCallback: () => new Promise<boolean>((done) => (answer = done)) };
    const given = withRule().map((c) => ((c as { field: string }).field === 'city' ? { ...c, validationRules: [slow] } : c)) as DataGridProps<Row>['columns'];
    const { grid, sent } = await editable({ columns: given });
    await grid.addRow({ name: 'New', city: 'X' });
    const saved = grid.saveChanges();
    await settle();
    grid.columnOption('amount', 'validationRules', [{ type: 'required' }]);
    answer(true);
    expect(await saved).toEqual({ saved: 0, failed: 1 });
    expect(sent).toEqual([]);
    await grid.dispose();
  });

  it('takes the message of a field left empty away with its rule', async () => {
    const { grid, sent } = await editable({ columns: withRule({ required: true, validationRules: [] }) });
    await grid.addRow({ name: 'New' });
    expect((await grid.saveChanges()).failed).toBe(1);
    await settle();
    expect(said(grid, 9)).toBe('This field is required.');
    grid.columnOption('amount', 'required', false);
    await settle();
    expect(said(grid, 9)).toBeUndefined();
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(sent).toEqual([{ name: 'New' }]);
    await grid.dispose();
  });
});
