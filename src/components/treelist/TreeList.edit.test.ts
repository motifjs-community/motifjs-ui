import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId?: number | null; name: string; children?: Item[] };

const flat = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A' },
  { id: 2, parentId: 1, name: 'A one' },
  { id: 3, parentId: 2, name: 'A one one' },
  { id: 4, parentId: null, name: 'Root B' },
];

const nested = (): Item[] => [
  { id: 1, name: 'Root A', children: [{ id: 2, name: 'A one', children: [{ id: 3, name: 'A one one' }] }] },
  { id: 4, name: 'Root B' },
];

const columns = (): GridColumn<Item>[] => [
  { field: 'name', title: 'Name' },
  { field: 'parentId', title: 'Parent', type: 'number' },
];

async function settle() {
  await settled(10);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(
    new TreeList<Item>({ columns: columns(), rows: flat(), rowHeight: 36, locale: 'en-US', autoExpandAll: true, settings: { editable: true, confirmDelete: false }, ...props } as TreeListProps<Item>),
  );
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const names = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="name"]')!.textContent);

describe('TreeList editing', () => {
  it('adds a row below a row, into the rows given', async () => {
    const given = flat();
    const list = make({ rows: given });
    await settle();
    expect(await list.addChildRow(4, { id: 10, name: 'B new' })).toBe(true);
    await list.saveChanges();
    await settle();
    expect(given.find((r) => r.id === 10)?.parentId).toBe(4);
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B', 'B new']);
    expect(list.getNode(10)!.level).toBe(1);
    await list.dispose();
  });

  it('adds a row below a nested row, into its children', async () => {
    const given = nested();
    const list = make({ rows: given });
    await settle();
    await list.addChildRow(2, { id: 10, name: 'A one new' });
    await list.saveChanges();
    await settle();
    expect(given[0].children![0].children!.map((r) => r.id)).toEqual([3, 10]);
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'A one new', 'Root B']);
    // Deleting it takes it out of the children again.
    await list.deleteRow(list.getNode(10)!.row);
    await settle();
    expect(given[0].children![0].children!.map((r) => r.id)).toEqual([3]);
    await list.dispose();
  });

  it('deletes a row with the rows below it, or none of it with restrict', async () => {
    const given = flat();
    const list = make({ rows: given });
    await settle();
    await list.deleteRow(given[1]);
    await settle();
    expect(given.map((r) => r.id)).toEqual([1, 4]);
    expect(names(list)).toEqual(['Root A', 'Root B']);
    list.deleteMode = 'restrict';
    const told: string[] = [];
    expect(await list.deleteRow(given[0])).toBe(true);
    await settle();
    expect(given.map((r) => r.id)).toEqual([4]);
    await list.dispose();
    void told;
  });

  it('leaves a row with rows below it with restrict, and its delete action is off', async () => {
    const given = flat();
    const list = make({ rows: given, deleteMode: 'restrict' });
    await settle();
    expect(await list.deleteRow(given[0])).toBe(false);
    await settle();
    expect(given).toHaveLength(4);
    const state = { isEditing: false, isDirty: false, isNew: false, isRemoved: false, isSaving: false } as any;
    expect((list.actions.remove.disabled as (row: Item, s: unknown) => boolean)(given[0], state)).toBe(true);
    expect((list.actions.remove.disabled as (row: Item, s: unknown) => boolean)(given[2], state)).toBe(false);
    expect(list.actions.addChild).toBeDefined();
    // Back to cascade, the delete action of a row with rows below it is on again.
    list.deleteMode = 'cascade';
    expect((list.actions.remove.disabled as (row: Item, s: unknown) => boolean)(given[0], state)).toBe(false);
    await list.dispose();
  });

  it('moves a row when its parent key changes', async () => {
    const list = make();
    await settle();
    // Row "A one one" (index 2) goes below Root B.
    list.cellValue(2, 'parentId', 4);
    await list.saveChanges();
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'Root B', 'A one one']);
    expect(list.getNode(3)!.parentKey).toBe(4);
    await list.dispose();
  });

  it('writes saved rows to a source read on demand', async () => {
    const server = new data.ArrayAdapter<Item, number>({ data: flat(), key: 'id' });
    const list = make({ rows: undefined, dataSource: new data.DataSource<Item, number>({ adapter: server }) });
    await settle();
    // Every row is open: each level loads when the one above has come.
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B']);
    await list.addChildRow(4, { id: 10, name: 'B new' });
    await list.saveChanges();
    await settle();
    expect(server.rows.find((r) => r.id === 10)?.parentId).toBe(4);
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B', 'B new']);
    await list.dispose();
  });
});

describe('TreeList in a window', () => {
  const proto = HTMLDialogElement.prototype;
  const own = { showModal: proto.showModal, close: proto.close };
  afterEach(() => void Object.assign(proto, own));

  it('gives up the field being typed in with Cancel', async () => {
    proto.showModal = function () {
      this.setAttribute('open', '');
    };
    // A browser lets focus out of a modal window only as it closes it.
    const left = vi.fn();
    proto.close = function () {
      this.removeAttribute('open');
      this.contains(document.activeElement) && document.activeElement!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      left();
    };
    const given = flat();
    const list = make({ rows: given, saveMode: 'batch', settings: { editable: true, editMode: 'popup' } });
    await settle();
    list.editRow(1);
    const name = () => document.querySelector<HTMLInputElement>('dialog[open] [data-field="name"] input')!;
    await vi.waitFor(() => expect(document.activeElement).toBe(name()));
    name().value = 'Given up';
    name().dispatchEvent(new Event('input', { bubbles: true }));
    [...document.querySelectorAll<HTMLButtonElement>('dialog[open] button')].find((b) => b.textContent?.trim() === 'Cancel')!.click();
    await vi.waitFor(() => expect(left).toHaveBeenCalled());
    expect(list.hasChanges).toBe(false);
    expect(await list.saveChanges()).toEqual({ saved: 0, failed: 0 });
    expect(given[1].name).toBe('A one');
    await list.dispose();
  });
});
