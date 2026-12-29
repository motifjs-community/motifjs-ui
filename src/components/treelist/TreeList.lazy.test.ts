import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId?: number | null; name: string; hasChildren?: boolean };

const columns = (): GridColumn<Item>[] => [
  { field: 'name', title: 'Name' },
  { field: 'id', title: 'Id', type: 'number' },
];

/** A promise and the hands that settle it. */
function deferred<V>() {
  let resolve!: (value: V) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<V>((ok, fail) => ((resolve = ok), (reject = fail)));
  return { promise, resolve, reject };
}

async function settle() {
  await settled(8);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rowHeight: 36, locale: 'en-US', ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const names = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="name"]')!.textContent);
const rowOf = (list: TreeList<any>, name: string) => shownRows(list).find((r) => r.querySelector('[data-field="name"]')!.textContent === name)!;

const ROOTS = (): Item[] => [
  { id: 1, parentId: null, name: 'Has', hasChildren: true },
  { id: 2, parentId: null, name: 'None', hasChildren: false },
  { id: 3, parentId: null, name: 'Unknown' },
];

describe('TreeList on demand', () => {
  it('loads the rows below a row the first time it opens, busy meanwhile', async () => {
    const asked: number[] = [];
    const told: string[] = [];
    let wait = deferred<Item[]>();
    const list = make({
      rows: ROOTS(),
      loadChildren: (row) => {
        asked.push(row.id);
        return wait.promise;
      },
      onRowExpanding: (e) => told.push(`expanding ${String(e.key)}`),
      onRowExpanded: (e) => told.push(`expanded ${String(e.key)}`),
    });
    await settle();
    expect(names(list)).toEqual(['Has', 'None', 'Unknown']);
    // A row that says it has none has no arrow; one that does not say keeps it.
    expect(rowOf(list, 'None').querySelector('.mx-data-grid__tree-toggle')!.hasAttribute('data-leaf')).toBe(true);
    expect(rowOf(list, 'Unknown').getAttribute('aria-expanded')).toBe('false');
    expect(list.expandRow(1)).toBe(true);
    await settle();
    expect(asked).toEqual([1]);
    expect(rowOf(list, 'Has').getAttribute('aria-busy')).toBe('true');
    expect(rowOf(list, 'Has').getAttribute('aria-expanded')).toBe('true');
    expect(rowOf(list, 'Has').querySelector('.mx-data-grid__tree-spinner')).not.toBeNull();
    expect(told).toEqual(['expanding 1']);
    wait.resolve([
      { id: 11, name: 'Child one' },
      { id: 12, name: 'Child two', hasChildren: false },
    ]);
    await settle();
    expect(names(list)).toEqual(['Has', 'Child one', 'Child two', 'None', 'Unknown']);
    expect(rowOf(list, 'Has').hasAttribute('aria-busy')).toBe(false);
    expect(rowOf(list, 'Child one').getAttribute('aria-level')).toBe('2');
    expect(told).toEqual(['expanding 1', 'expanded 1']);
    expect(list.getNode(11)!.parentKey).toBe(1);
    // Closed and opened again, it does not load again.
    list.collapseRow(1);
    list.expandRow(1);
    await settle();
    expect(asked).toEqual([1]);
    expect(names(list)).toHaveLength(5);
    // A row that did not say, and opens empty, has no arrow after.
    wait = deferred<Item[]>();
    list.expandRow(3);
    wait.resolve([]);
    await settle();
    expect(rowOf(list, 'Unknown').hasAttribute('aria-expanded')).toBe(false);
    expect(rowOf(list, 'Unknown').querySelector('.mx-data-grid__tree-toggle')!.hasAttribute('data-leaf')).toBe(true);
    expect(list.expandedKeys).toEqual([1]);
    await list.dispose();
  });

  it('asks hasChildrenField whether a row has an arrow before its rows load', async () => {
    const asked: number[] = [];
    const folders = [
      { id: 1, parentId: null, name: 'Many', count: 2 },
      { id: 2, parentId: null, name: 'None', count: 0 },
    ];
    const list = make({
      rows: folders as Item[],
      hasChildrenField: (row) => (row as unknown as { count: number }).count > 0,
      loadChildren: async (row) => {
        asked.push(row.id);
        return [{ id: 10, name: 'Below', count: 0 }, { id: 11, name: 'Deeper', count: 1 }] as unknown as Item[];
      },
    });
    await settle();
    expect(list.getNode(1)!.hasChildren).toBe(true);
    expect(list.getNode(2)!.hasChildren).toBe(false);
    expect(rowOf(list, 'Many').getAttribute('aria-expanded')).toBe('false');
    expect(rowOf(list, 'None').hasAttribute('aria-expanded')).toBe(false);
    expect(list.expandRow(2)).toBe(false);
    list.expandRow(1);
    await settle();
    expect(asked).toEqual([1]);
    expect(names(list)).toEqual(['Many', 'Below', 'Deeper', 'None']);
    expect(rowOf(list, 'Below').hasAttribute('aria-expanded')).toBe(false);
    expect(rowOf(list, 'Deeper').getAttribute('aria-expanded')).toBe('false');
    await list.dispose();

    const source = new data.DataSource<Item, number>({ adapter: new data.ArrayAdapter({ data: [{ id: 1, name: 'Yes', branch: true }, { id: 2, name: 'No', branch: false }] as unknown as Item[], key: 'id' }), loadMode: 'blocks' });
    const remote = make({ dataSource: source, hasChildrenField: 'branch' });
    await settle();
    expect(rowOf(remote, 'Yes').getAttribute('aria-expanded')).toBe('false');
    expect(rowOf(remote, 'No').hasAttribute('aria-expanded')).toBe(false);
    await remote.dispose();
  });

  it('marks a row whose rows failed to load, says so, and tries again when it opens again', async () => {
    const errors: unknown[] = [];
    let fail = true;
    const list = make({
      rows: ROOTS(),
      loadChildren: () => (fail ? Promise.reject(new Error('down')) : Promise.resolve([{ id: 11, name: 'Child one' }])),
      onDataErrorOccurred: (e) => errors.push([e.operation, (e.row as Item).id]),
    });
    await settle();
    list.expandRow(1);
    await settle();
    expect(errors).toEqual([['load', 1]]);
    expect(rowOf(list, 'Has').getAttribute('aria-expanded')).toBe('false');
    expect(rowOf(list, 'Has').querySelector('.mx-data-grid__tree-error:not([hidden])')).not.toBeNull();
    fail = false;
    rowOf(list, 'Has').querySelector<HTMLElement>('.mx-data-grid__tree-toggle')!.click();
    await settle();
    expect(names(list)).toEqual(['Has', 'Child one', 'None', 'Unknown']);
    expect(rowOf(list, 'Has').querySelector('.mx-data-grid__tree-error:not([hidden])')).toBeNull();
    await list.dispose();
  });

  it('reads a source on demand: the roots first, then the rows below a row by its key', async () => {
    const rows: Item[] = [
      { id: 1, parentId: null, name: 'Root A', hasChildren: true },
      { id: 2, parentId: 1, name: 'A one', hasChildren: true },
      { id: 3, parentId: 2, name: 'A one one', hasChildren: false },
      { id: 4, parentId: null, name: 'Root B', hasChildren: false },
    ];
    const filters: string[] = [];
    class Counting extends data.ArrayAdapter<Item, number> {
      protected override loadRows(options: data.LoadOptions) {
        filters.push(JSON.stringify(options.filter));
        return super.loadRows(options);
      }
    }
    const source = new data.DataSource<Item, number>({ adapter: new Counting({ data: rows, key: 'id' }) });
    const list = make({ dataSource: source });
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    expect(filters).toHaveLength(1);
    expect(filters[0]).toContain('isblank');
    list.expandRow(1);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'Root B']);
    list.expandRow(2);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B']);
    expect(filters).toHaveLength(3);
    // Loading again drops what loaded and reads it again: the roots, then the rows below the open rows.
    list.reloadRows();
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B']);
    expect(filters).toHaveLength(6);
    await list.dispose();
  });

  it('shows the grid failed when the roots fail, and Retry reads them again', async () => {
    let fail = true;
    class Flaky extends data.ArrayAdapter<Item, number> {
      protected override loadRows(options: data.LoadOptions) {
        if (fail) return Promise.reject(new Error('down'));
        return super.loadRows(options);
      }
    }
    const source = new data.DataSource<Item, number>({ adapter: new Flaky({ data: ROOTS(), key: 'id' }) });
    const list = make({ dataSource: source });
    await settle();
    const failed = list.element.querySelector<HTMLElement>('.mx-data-grid__state[data-tone="danger"]')!;
    expect(failed.hidden || failed.style.display === 'none').toBe(false);
    fail = false;
    list.retry();
    await settle();
    expect(names(list)).toEqual(['Has', 'None', 'Unknown']);
    await list.dispose();
  });
});
