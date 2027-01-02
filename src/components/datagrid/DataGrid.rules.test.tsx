import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { windowStack } from '../../core/window-stack';
import { TreeList, type TreeListProps } from '../treelist';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';
import type { GridValidationRule } from './grid-validation-rule';

type Row = { id: number; name: string; amount: number | null };

const makeRows = (n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}`, amount: i * 10 }));

class TestRows extends data.ArrayAdapter<Row, number> {
  readonly calls: string[] = [];

  protected override updateRow(key: number, changes: Partial<Row>): Promise<Partial<Row>> {
    this.calls.push(`update ${key} ${JSON.stringify(changes)}`);
    return super.updateRow(key, changes);
  }

  protected override insertRow(values: Partial<Row>): Promise<Partial<Row>> {
    this.calls.push(`insert ${values.name}`);
    return super.insertRow({ ...values, id: 100 + this.calls.length });
  }
}

beforeAll(() => {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

async function settle() {
  await settled(8);
}

function make(rules: GridValidationRule<Row>[], props: Partial<DataGridProps<Row>> = {}, saveMode: data.SaveMode = 'wait') {
  const columns: GridColumn<Row>[] = [
    { field: 'id', title: 'Id', type: 'number', editable: false },
    { field: 'name', title: 'Name', validationRules: rules },
    { field: 'amount', title: 'Amount', type: 'number' },
  ];
  const source = new data.DataSource<Row, number>({ adapter: new TestRows({ data: makeRows(5), key: 'id' }), loadMode: 'all' });
  const grid = mount(new DataGrid<Row>({ dataSource: source, columns, rowHeight: 36, locale: 'en-US', saveMode, settings: { editable: true, addRows: true }, ...props } as DataGridProps<Row>));
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 360 });
  (grid as any).measure();
  return { grid, adapter: source.adapter as TestRows };
}

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const rowEl = (grid: DataGrid<any>, i: number) => grid.element.querySelector(`.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="${i + 2}"]:not([hidden])`) as HTMLElement;
const cellOf = (grid: DataGrid<any>, i: number, field: string) => rowEl(grid, i).querySelector(`[data-field="${field}"]`) as HTMLElement;
const message = (grid: DataGrid<any>, i: number, field: string) => (grid as any).model.error((grid as any).model.rowIdAt(i), field) as string;

/** Types a value into a cell's editor and keeps it with Enter. */
function type(grid: DataGrid<any>, i: number, field: string, value: string) {
  const cell = cellOf(grid, i, field);
  cell.focus();
  key(cell, 'F2');
  const input = document.activeElement as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  key(input, 'Enter');
}

afterEach(() => {
  while (windowStack.top()) windowStack.remove(windowStack.top()!);
  document.body.innerHTML = '';
});

describe('validation rules', () => {
  it('shows a rule message on the cell and keeps the row from being left or saved', async () => {
    const { grid, adapter } = make([{ type: 'stringLength', min: 3 }]);
    await settle();
    type(grid, 1, 'name', 'ab');
    await settle();
    expect(message(grid, 1, 'name')).toBe('Enter at least 3 characters.');
    expect(cellOf(grid, 1, 'name').getAttribute('aria-invalid')).toBe('true');
    key(cellOf(grid, 1, 'name'), 'ArrowDown');
    await settle();
    expect(grid.focusedRowIndex).toBe(1);
    expect(adapter.calls).toEqual([]);
    type(grid, 1, 'name', 'abc');
    key(cellOf(grid, 1, 'name'), 'ArrowDown');
    await settle();
    expect(adapter.calls).toEqual(['update 2 {"name":"abc"}']);
    await grid.dispose();
  });

  it('keeps working with required and validate on the same column', async () => {
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', editable: false },
      { field: 'name', title: 'Name', required: true, validate: (v) => (v === 'bad' ? 'Not that' : null), validationRules: [{ type: 'email' }] },
    ];
    const { grid } = make([], { columns });
    await settle();
    type(grid, 0, 'name', '');
    await settle();
    expect(message(grid, 0, 'name')).toBe('This field is required.');
    type(grid, 0, 'name', 'bad');
    await settle();
    expect(message(grid, 0, 'name')).toBe('Not that');
    type(grid, 0, 'name', 'a@b');
    await settle();
    expect(message(grid, 0, 'name')).toBe('Enter a valid email address.');
    await grid.dispose();
  });

  it('waits for an async rule before the row is sent; the cell shows it is busy', async () => {
    type Answer = boolean | { isValid: boolean; message?: string };
    let answer: (v: Answer) => void = () => {};
    const callback = vi.fn(() => new Promise<Answer>((resolve) => (answer = resolve)));
    const { grid, adapter } = make([{ type: 'async', validationCallback: callback }]);
    await settle();
    type(grid, 0, 'name', 'Taken');
    await settle();
    expect(cellOf(grid, 0, 'name').getAttribute('aria-busy')).toBe('true');
    key(cellOf(grid, 0, 'name'), 'ArrowDown');
    await settle();
    expect(adapter.calls).toEqual([]);
    expect(grid.saving).toBe(true);
    answer({ isValid: false, message: 'The name is taken' });
    await settle();
    expect(grid.saving).toBe(false);
    expect(message(grid, 0, 'name')).toBe('The name is taken');
    expect(grid.focusedRowIndex).toBe(0);
    expect(adapter.calls).toEqual([]);

    type(grid, 0, 'name', 'Free');
    await settle();
    answer(true);
    await settle();
    key(cellOf(grid, 0, 'name'), 'ArrowDown');
    await settle();
    // `reevaluate` (on for async rules): checked again before the row is sent.
    expect(callback).toHaveBeenCalledTimes(3);
    answer(true);
    await settle();
    expect(adapter.calls).toEqual(['update 1 {"name":"Free"}']);
    expect(grid.focusedRowIndex).toBe(1);
    await grid.dispose();
  });

  it('an answer that comes once focus went elsewhere leaves focus there: the message shows, the row waits', async () => {
    type Answer = boolean | { isValid: boolean; message?: string };
    let answer: (v: Answer) => void = () => {};
    const callback = vi.fn(() => new Promise<Answer>((resolve) => (answer = resolve)));
    const { grid, adapter } = make([{ type: 'async', validationCallback: callback }]);
    const outside = document.body.appendChild(document.createElement('button'));
    await settle();
    type(grid, 0, 'name', 'Taken');
    await settle();
    key(cellOf(grid, 0, 'name'), 'ArrowDown');
    await settle();
    outside.focus();
    answer({ isValid: false, message: 'The name is taken' });
    await settle();
    expect(document.activeElement).toBe(outside);
    expect(message(grid, 0, 'name')).toBe('The name is taken');
    expect(grid.focusedRowIndex).toBe(0);
    expect(adapter.calls).toEqual([]);

    // A row that is taken late: it is sent and the next row is the active one, focus stays outside.
    type(grid, 0, 'name', 'Free');
    await settle();
    answer(true);
    await settle();
    key(cellOf(grid, 0, 'name'), 'ArrowDown');
    await settle();
    outside.focus();
    answer(true);
    await settle();
    expect(document.activeElement).toBe(outside);
    expect(adapter.calls).toEqual(['update 1 {"name":"Free"}']);
    expect(grid.focusedRowIndex).toBe(1);
    outside.remove();
    await grid.dispose();
  });

  it('runs a rule without reevaluate once per value', async () => {
    const callback = vi.fn(() => true);
    const { grid } = make([{ type: 'custom', validationCallback: callback }], {}, 'batch');
    await settle();
    type(grid, 0, 'name', 'One');
    await settle();
    expect(callback).toHaveBeenCalledTimes(1);
    key(cellOf(grid, 0, 'name'), 'ArrowDown');
    await settle();
    await grid.saveChanges();
    expect(callback).toHaveBeenCalledTimes(1);
    const again = vi.fn(() => true);
    const { grid: other } = make([{ type: 'custom', validationCallback: again, reevaluate: true }], {}, 'batch');
    await settle();
    type(other, 0, 'name', 'One');
    await settle();
    key(cellOf(other, 0, 'name'), 'ArrowDown');
    await settle();
    await other.saveChanges();
    expect(again.mock.calls.length).toBeGreaterThanOrEqual(3);
    await grid.dispose();
    await other.dispose();
  });

  it('checks the rules of a new row before saveChanges sends it (batch)', async () => {
    const { grid, adapter } = make([{ type: 'required' }], {}, 'batch');
    await settle();
    await grid.addRow({ amount: 5 });
    await settle();
    key(document.activeElement as Element, 'Escape');
    await settle();
    await grid.addRow({ amount: 5 } as Partial<Row>);
    await settle();
    const result = await grid.saveChanges();
    expect(result.failed).toBe(1);
    expect(adapter.calls).toEqual([]);
    expect(message(grid, 5, 'name')).toBe('This field is required.');
    await grid.dispose();
  });

  it('asks onRowValidating once per check; it adds messages and can say no', async () => {
    const seen: any[] = [];
    let mode: 'field' | 'row' | 'ok' = 'field';
    const { grid, adapter } = make([], {
      onRowValidating: (e) => {
        seen.push({ key: e.key, changed: [...e.changed], isValid: e.isValid });
        if (mode === 'field') e.errors.amount = 'Too much for this name';
        if (mode === 'row') {
          e.isValid = false;
          e.errorText = 'Not today';
        }
      },
    });
    await settle();
    type(grid, 0, 'amount', '500');
    key(cellOf(grid, 0, 'amount'), 'ArrowDown');
    await settle();
    expect(seen).toEqual([{ key: 1, changed: ['amount'], isValid: true }]);
    expect(message(grid, 0, 'amount')).toBe('Too much for this name');
    expect(adapter.calls).toEqual([]);
    mode = 'row';
    key(cellOf(grid, 0, 'amount'), 'ArrowDown');
    await settle();
    expect(message(grid, 0, '')).toBe('Not today');
    mode = 'ok';
    key(cellOf(grid, 0, 'amount'), 'ArrowDown');
    await settle();
    expect(adapter.calls).toEqual(['update 1 {"amount":500}']);
    expect(seen.length).toBe(3);
    await grid.dispose();
  });

  it('shows rule messages on the fields of the edit form and in the window', async () => {
    const { grid, adapter } = make([{ type: 'async', validationCallback: ({ value }) => Promise.resolve(value !== 'Taken') , message: 'The name is taken' }], { settings: { editable: true, editMode: 'popup' } });
    await settle();
    grid.editRow(0);
    await settle();
    const win = document.querySelector('dialog.mx-data-grid__popup[open]')!;
    const input = win.querySelector('.mx-data-grid__form-field[data-field="name"] input') as HTMLInputElement;
    input.value = 'Taken';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    (win.querySelector('.mx-data-grid__form-buttons button') as HTMLButtonElement).click();
    await settle();
    expect(document.querySelector('dialog.mx-data-grid__popup[open]')).not.toBeNull();
    expect(win.querySelector('.mx-data-grid__form-field[data-field="name"]')!.textContent).toContain('The name is taken');
    expect(adapter.calls).toEqual([]);
    input.value = 'Fine';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    (win.querySelector('.mx-data-grid__form-buttons button') as HTMLButtonElement).click();
    await settle();
    expect(document.querySelector('dialog.mx-data-grid__popup[open]')).toBeNull();
    expect(adapter.calls).toEqual(['update 1 {"name":"Fine"}']);
    await grid.dispose();
  });
});

describe('a save waits for what is written meanwhile', () => {
  const MIN: GridValidationRule<Row> = { type: 'range', min: 0 };
  /** A grid that saves on `saveChanges`, its amounts written by `setCellValue` once `write` is called. */
  function makeLate(rules: GridValidationRule<Row>[], props: Partial<DataGridProps<Row>> = {}, tree = false) {
    const writes: (() => void)[] = [];
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name' },
      { field: 'amount', title: 'Amount', type: 'number', validationRules: rules, setCellValue: () => new Promise<void>((done) => writes.push(done)) },
    ];
    const adapter = new TestRows({ data: makeRows(5), key: 'id' });
    const all = { dataSource: new data.DataSource<Row, number>({ adapter, loadMode: 'all' }), columns, saveMode: 'batch', settings: { editable: true, creatable: true }, ...props };
    const grid = mount(tree ? new TreeList<Row>({ ...all, parentField: 'parent' } as TreeListProps<Row>) : new DataGrid<Row>(all as DataGridProps<Row>)) as DataGrid<Row>;
    return { grid, adapter, writes, write: () => writes.splice(0).forEach((done) => done()) };
  }
  /** A rule that answers when told to: a number below 0 does not pass. */
  function asked(more: object = {}) {
    const answers: (() => void)[] = [];
    const rule: GridValidationRule<Row> = { type: 'async', validationCallback: ({ value }) => new Promise<boolean>((done) => answers.push(() => done(Number(value) >= 0))), ...more };
    return { rule, answers, answer: () => answers.splice(0).forEach((done) => done()) };
  }
  const rowId = (grid: DataGrid<Row>, i: number) => (grid as any).model.rowIdAt(i) as string;

  const saves: [string, (grid: DataGrid<Row>) => Promise<{ saved: number; failed: number }>, boolean?][] = [
    ['saveChanges', (grid) => grid.saveChanges()],
    ['saveChanges, TreeList', (grid) => grid.saveChanges(), true],
    ['one row', (grid) => (grid as any).model.saveRow(rowId(grid, 0))],
    ['several rows', (grid) => (grid as any).model.saveRows([rowId(grid, 0), rowId(grid, 1)])],
  ];
  for (const [what, save, tree] of saves) {
    it(`checks the value an async setCellValue writes before it is sent (${what})`, async () => {
      const { grid, adapter, write } = makeLate([MIN], {}, tree);
      await settle();
      grid.cellValue(0, 'amount', -5);
      const saved = save(grid);
      await settle();
      write();
      expect(await saved).toEqual({ saved: 0, failed: 1 });
      expect(adapter.calls).toEqual([]);
      expect(message(grid, 0, 'amount')).toBe('Enter 0 or more.');
      grid.cellValue(0, 'amount', 5);
      const again = save(grid);
      await settle();
      write();
      expect(await again).toEqual({ saved: 1, failed: 0 });
      expect(adapter.calls).toEqual(['update 1 {"amount":5}']);
      await grid.dispose();
    });
  }

  for (const [last, sent] of [[7, ['update 1 {"amount":7}']], [-7, []]] as const) {
    it(`goes by the last value when one is entered during the wait (${last})`, async () => {
      const { rule, answer, answers } = asked();
      // Listened to, the answer kept for this save is of the value before.
      const { grid, adapter, write } = makeLate([rule], { onRowValidating: () => {} });
      await settle();
      grid.cellValue(0, 'amount', 1);
      write();
      await settle();
      const saved = grid.saveChanges();
      await settle();
      grid.cellValue(0, 'amount', last);
      answer();
      await settle();
      write();
      await vi.waitFor(() => expect(answers.length).toBe(1));
      answer();
      expect(await saved).toEqual({ saved: sent.length, failed: 1 - sent.length });
      expect(adapter.calls).toEqual(sent);
      await grid.dispose();
    });
  }

  const meanwhile: [string, (grid: DataGrid<Row>) => unknown][] = [
    ['edited again', (grid) => grid.cellValue(1, 'name', '-1')],
    ['first edited', (grid) => grid.cellValue(2, 'name', '-1')],
    ['added', (grid) => grid.addRow({ name: '-1' })],
  ];
  for (const [what, change] of meanwhile) {
    it(`checks a row ${what} while another is waited for`, async () => {
      const { rule, answer } = asked({ reevaluate: false });
      const names = asked({ reevaluate: false });
      const columns: GridColumn<Row>[] = [
        { field: 'id', title: 'Id', type: 'number' },
        { field: 'name', title: 'Name', validationRules: [names.rule] },
        { field: 'amount', title: 'Amount', type: 'number', validationRules: [rule] },
      ];
      const { grid, adapter } = makeLate([], { columns, onRowValidating: () => {} });
      await settle();
      grid.cellValue(0, 'amount', 1);
      grid.cellValue(1, 'name', '1');
      names.answer();
      await settle();
      const saved = grid.saveChanges();
      await settle();
      change(grid);
      await settle();
      answer();
      await settle();
      await vi.waitFor(() => expect(names.answers.length).toBe(1));
      names.answer();
      // A new row is asked about its empty amount too.
      answer();
      const { failed } = await saved;
      expect([failed, adapter.calls]).toEqual([1, what === 'edited again' ? ['update 1 {"amount":1}'] : ['update 1 {"amount":1}', 'update 2 {"name":"1"}']]);
      await grid.dispose();
    });
  }

  for (const [what, rule] of [
    ['compare', { type: 'compare', comparisonType: '!=', comparisonTarget: (_, context) => (Number(context.getValue('amount')) > 100 ? 'N' : '') }],
    ['custom', { type: 'custom', reevaluate: true, validationCallback: ({ context }) => Number(context.getValue('amount')) <= 100 }],
    ['async', { type: 'async', validationCallback: async ({ context }) => Number(context.getValue('amount')) <= 100 }],
  ] as [string, GridValidationRule<Row>][]) {
    it(`asks a rule again that looks at a field written meanwhile (${what})`, async () => {
      const slow = asked({ reevaluate: false });
      const columns: GridColumn<Row>[] = [
        { field: 'id', title: 'Id', type: 'number', validationRules: [slow.rule] },
        { field: 'name', title: 'Name', validationRules: [rule] },
        { field: 'amount', title: 'Amount', type: 'number' },
      ];
      const { grid, adapter } = makeLate([], { columns });
      await settle();
      grid.cellValue(0, 'name', 'N');
      grid.cellValue(1, 'id', 20);
      const saved = grid.saveChanges();
      await settle();
      grid.cellValue(0, 'amount', 500);
      await settle();
      slow.answer();
      expect(await saved).toEqual({ saved: 1, failed: 1 });
      expect(adapter.calls).toEqual(['update 2 {"id":20}']);
      expect(message(grid, 0, 'name')).not.toBe('');
      await grid.dispose();
    });
  }

  it('asks again though the rule is still to answer for the field as it was', async () => {
    const answers: (() => void)[] = [];
    const few: GridValidationRule<Row> = {
      type: 'async',
      validationCallback: ({ context }) => {
        const ok = Number(context.getValue('amount')) <= 100;
        return new Promise<boolean>((done) => answers.push(() => done(ok)));
      },
    };
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name', validationRules: [few] },
      { field: 'amount', title: 'Amount', type: 'number' },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'name', 'N');
    const saved = grid.saveChanges();
    await settle();
    grid.cellValue(0, 'amount', 500);
    expect(answers.length).toBe(1);
    answers.shift()!();
    await vi.waitFor(() => expect(answers.length).toBe(1));
    answers.shift()!();
    expect(await saved).toEqual({ saved: 0, failed: 1 });
    expect(adapter.calls).toEqual([]);
    await grid.dispose();
  });

  for (const saveMode of ['batch', 'wait'] as const) {
    for (const times of [4, 6]) {
      it(`goes by the last of ${times} values another field gets while the rule is to answer (${saveMode})`, async () => {
        const answers: (() => void)[] = [];
        const few: GridValidationRule<Row> = {
          type: 'async',
          validationCallback: ({ context }) => {
            const ok = Number(context.getValue('amount')) <= 100;
            return new Promise<boolean>((done) => answers.push(() => done(ok)));
          },
        };
        const columns: GridColumn<Row>[] = [
          { field: 'id', title: 'Id', type: 'number' },
          { field: 'name', title: 'Name', validationRules: [few] },
          { field: 'amount', title: 'Amount', type: 'number' },
        ];
        const { grid, adapter } = makeLate([], { columns, saveMode });
        await settle();
        const { model } = grid as any;
        const write = (field: string, value: unknown) => model.writeCell(rowId(grid, 0), model.rowAt(0), field, value);
        const answer = async () => {
          answers.splice(0).forEach((done) => done());
          await settle();
        };
        write('name', 'N');
        const saved = saveMode === 'batch' ? grid.saveChanges() : model.commit(rowId(grid, 0));
        await settle();
        for (let i = 1; i <= times; i++) {
          write('amount', i === times ? 500 : i);
          await answer();
        }
        while (answers.length) await answer();
        expect(await saved).toEqual(saveMode === 'batch' ? { saved: 0, failed: 1 } : false);
        expect([adapter.calls, message(grid, 0, 'name')]).toEqual([[], 'The value is not valid.']);
        await grid.dispose();
      });
    }

    for (const [what, text, most] of [
      ['the same each time', () => 'Same', 5],
      ['another each time', (n: number) => `Other ${n}`, 15],
    ] as [string, (n: number) => string, number][]) {
      // This held before too.
      it(`ends though a rule writes another field as it answers (${what}, ${saveMode})`, async () => {
        let asks = 0;
        const writing: GridValidationRule<Row> = {
          type: 'async',
          validationCallback: async () => {
            const n = ++asks;
            await settled(1);
            // Asked for ever, it stops here: the number tells.
            if (n < 50) grid.cellValue(0, 'name', text(n));
            return true;
          },
        };
        const columns: GridColumn<Row>[] = [
          { field: 'id', title: 'Id', type: 'number' },
          { field: 'name', title: 'Name' },
          { field: 'amount', title: 'Amount', type: 'number', validationRules: [writing] },
        ];
        const { grid, adapter } = makeLate([], { columns, saveMode });
        await settle();
        grid.cellValue(0, 'amount', 5);
        if (saveMode === 'batch') expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
        await vi.waitFor(() => expect([adapter.calls.length > 0, grid.hasChanges]).toEqual([true, false]));
        expect(asks).toBeLessThanOrEqual(most);
        await grid.dispose();
      });
    }
  }

  // This held before too.
  it('ends though two rules each write a field of their own as they answer', async () => {
    let asks = 0;
    const writing = (field: string, turns: number): GridValidationRule<Row> => ({
      type: 'async',
      validationCallback: async () => {
        const n = ++asks;
        await settled(turns);
        if (n < 100) (grid as any).model.writeCell(rowId(grid, 0), (grid as any).model.rowAt(0), field, `${field} ${n}`);
        return true;
      },
    });
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name' },
      { field: 'amount', title: 'Amount', type: 'number', validationRules: [writing('name', 1)] },
      ...([{ field: 'note' }, { field: 'rank', validationRules: [writing('note', 3)] }] as unknown as GridColumn<Row>[]),
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'amount', 5);
    grid.cellValue(0, 'rank' as keyof Row, 6);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls.length).toBe(1);
    expect(asks).toBeLessThanOrEqual(30);
    await grid.dispose();
  });

  /** A grid whose updates fail until `adapter.down` is `false`, with a rule that lets a name pass while the amount is at most 100; it answers when told to once `hold` was called. */
  function makeFailing(saveMode: data.SaveMode, rules: Partial<Record<keyof Row, GridValidationRule<Row>[]>> = {}) {
    class Failing extends TestRows {
      down = true;

      protected override async updateRow(key: number, changes: Partial<Row>) {
        if (this.down) throw new Error('Down.');
        return super.updateRow(key, changes);
      }
    }
    const adapter = new Failing({ data: makeRows(5), key: 'id' });
    const held: (() => void)[] = [];
    let holds = false;
    const few: GridValidationRule<Row> = {
      type: 'async',
      validationCallback: async ({ context }) => {
        const ok = Number(context.getValue('amount')) <= 100;
        if (holds) await new Promise<void>((done) => held.push(done));
        return ok;
      },
    };
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number', validationRules: rules.id },
      { field: 'name', title: 'Name', validationRules: rules.name ?? [few] },
      { field: 'amount', title: 'Amount', type: 'number', validationRules: rules.amount },
    ];
    const { grid } = makeLate([], { columns, saveMode, dataSource: new data.DataSource<Row, number>({ adapter, loadMode: 'all' }) });
    const { model } = grid as any;
    const write = (field: keyof Row, value: unknown) => model.writeCell(rowId(grid, 0), model.rowAt(0), field, value);
    /** Saves the row as leaving it does. */
    const save = () => (saveMode === 'batch' ? grid.saveChanges() : Promise.resolve(model.commit(rowId(grid, 0))));
    return { grid, adapter, write, save, hold: () => (holds = true), answer: () => held.splice(0).forEach((done) => done()) };
  }

  for (const saveMode of ['batch', 'wait', 'background'] as const) {
    for (const last of [500, 50]) {
      // These held before too, but for 500 outside batch mode.
      it(`goes by the last value of another field after many saves that failed (${saveMode}, ${last})`, async () => {
        const { grid, adapter, write, save } = makeFailing(saveMode);
        await settle();
        write('name', 'N');
        for (let i = 1; i <= 12; i++) {
          write('amount', last === 50 ? 500 + i : i);
          await save();
          await settle();
        }
        adapter.down = false;
        write('amount', last);
        await save();
        await settle();
        expect(adapter.calls).toEqual(last === 50 ? ['update 1 {"name":"N","amount":50}'] : []);
        await grid.dispose();
      });
    }

    it(`goes by a value written while the save waits, though nine failed before (${saveMode})`, async () => {
      const { grid, adapter, hold, answer } = makeFailing(saveMode);
      const save = () => (saveMode === 'batch' ? grid.saveChanges() : undefined);
      await settle();
      grid.cellValue(0, 'name', 'N');
      for (let i = 1; i <= 9; i++) {
        grid.cellValue(0, 'amount', i);
        await save();
        await settle();
      }
      adapter.down = false;
      hold();
      grid.cellValue(0, 'amount', 77);
      const saved = save();
      await settle();
      grid.cellValue(0, 'amount', 500);
      for (let i = 0; i < 4; i++) {
        answer();
        await settle();
      }
      await saved;
      expect(adapter.calls).toEqual([]);
      await grid.dispose();
    });
  }

  it('asks a rule in the next save that was not asked any more in the one before', async () => {
    const { grid, adapter, write, save, hold, answer } = makeFailing('wait');
    await settle();
    hold();
    write('name', 'N');
    const saved = save();
    await settle();
    for (let i = 1; i <= 14; i++) {
      write('amount', i === 14 ? 500 : i);
      answer();
      await settle();
    }
    expect(await saved).toBe(false);
    adapter.down = false;
    const again = save();
    await settle();
    answer();
    expect(await again).toBe(false);
    expect(adapter.calls).toEqual([]);
    await grid.dispose();
  });

  it('goes by the last value of another field after many saves that another message stopped', async () => {
    const { grid, adapter, write, save } = makeFailing('wait', { id: [MIN] });
    adapter.down = false;
    await settle();
    write('id', -1);
    write('name', 'N');
    for (let i = 1; i <= 12; i++) {
      write('amount', i);
      await save();
      await settle();
    }
    write('id', 20);
    write('amount', 500);
    await save();
    await settle();
    expect(adapter.calls).toEqual([]);
    await grid.dispose();
  });

  for (const saveMode of ['batch', 'wait'] as const) {
    // This held before too.
    it(`ends each of several saves though a rule writes another field as it answers (${saveMode})`, async () => {
      let asks = 0;
      const writing: GridValidationRule<Row> = {
        type: 'async',
        validationCallback: async () => {
          const n = ++asks;
          await settled(1);
          if (n < 200) grid.cellValue(0, 'name', `Other ${n}`);
          return true;
        },
      };
      const { grid, adapter, save } = makeFailing(saveMode, { name: [], amount: [writing] });
      await settle();
      const each: number[] = [];
      for (let i = 1; i <= 5; i++) {
        const before = asks;
        adapter.down = i < 5;
        grid.cellValue(0, 'amount', i);
        await save();
        // Until it is asked no more.
        for (let seen = -1; seen !== asks; await settle()) seen = asks;
        each.push(asks - before);
      }
      await vi.waitFor(() => expect([adapter.calls.length > 0, grid.hasChanges]).toEqual([true, false]));
      expect(Math.max(...each)).toBeLessThanOrEqual(25);
      await grid.dispose();
    });
  }

  it('waits for the rows of other data on their own, though a save of the data before ends then', async () => {
    const { grid, swap, writes, dispose } = makeSwapped();
    await settle();
    const { model } = grid as any;
    grid.cellValue(0, 'amount', 1);
    const before = model.data;
    const id = rowId(grid, 0);
    const first = grid.saveChanges();
    await settle();
    expect([...model.waiting]).toEqual([[id, 1]]);
    swap();
    // At once, before the first save is over: the rows of the new data are not loaded yet.
    while (model.data === before) await Promise.resolve();
    model.writeCell(id, makeRows(1)[0], 'amount', 2);
    const second = grid.saveChanges();
    expect(await first).toEqual({ saved: 0, failed: 0 });
    await settle();
    expect([...model.waiting]).toEqual([[id, 1]]);
    writes[1]();
    expect(await second).toEqual({ saved: 1, failed: 0 });
    expect(model.waiting.size).toBe(0);
    await dispose();
  });

  it('takes no answer for the fields as they were, when the save starts while the rule is to answer', async () => {
    const answers: (() => void)[] = [];
    const few: GridValidationRule<Row> = {
      type: 'async',
      validationCallback: ({ context }) => {
        const ok = Number(context.getValue('amount')) <= 100;
        return new Promise<boolean>((done) => answers.push(() => done(ok)));
      },
    };
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name', validationRules: [few] },
      { field: 'amount', title: 'Amount', type: 'number' },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'name', 'N');
    await settle();
    grid.cellValue(0, 'amount', 500);
    const saved = grid.saveChanges();
    await settle();
    for (let i = 0; i < 2; i++) {
      answers.splice(0).forEach((done) => done());
      await settle();
    }
    expect(await saved).toEqual({ saved: 0, failed: 1 });
    expect(adapter.calls).toEqual([]);
    await grid.dispose();
  });

  // This held before too.
  it('asks a rule once that looks at its own value only, though another field is written while it is to answer', async () => {
    const { rule, answers, answer } = asked({ reevaluate: false });
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name' },
      { field: 'amount', title: 'Amount', type: 'number', validationRules: [rule] },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'amount', 1);
    grid.cellValue(0, 'name', 'N');
    const saved = grid.saveChanges();
    await settle();
    expect(answers.length).toBe(1);
    answer();
    expect(await saved).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls).toEqual(['update 1 {"amount":1,"name":"N"}']);
    await grid.dispose();
  });

  it('is over when a rule throws', async () => {
    const { grid, adapter } = makeLate([], {
      columns: [
        { field: 'id', title: 'Id', type: 'number' },
        {
          field: 'name',
          title: 'Name',
          validationRules: [
            {
              type: 'custom',
              validationCallback: () => {
                throw new Error('Broken.');
              },
            },
          ],
        },
      ],
    });
    await settle();
    grid.cellValue(0, 'name', 'N');
    await expect(grid.saveChanges()).rejects.toThrow('Broken.');
    expect([(grid as any).model.waits.size, (grid as any).model.waiting.size]).toEqual([0, 0]);
    expect(adapter.calls).toEqual([]);
    await grid.dispose();
  });

  it('keeps to what it found when a row left meanwhile starts another check', async () => {
    const { rule, answer } = asked({ reevaluate: false });
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'name', title: 'Name', validationRules: [{ type: 'custom', validationCallback: ({ value }) => value !== 'No', reevaluate: true }] },
      { field: 'amount', title: 'Amount', type: 'number', validationRules: [rule] },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'name', 'No');
    grid.cellValue(1, 'amount', 1);
    const saved = grid.saveChanges();
    await settle();
    (grid as any).model.validate(rowId(grid, 1));
    answer();
    expect(await saved).toEqual({ saved: 1, failed: 1 });
    expect(adapter.calls).toEqual(['update 2 {"amount":1}']);
    await grid.dispose();
  });

  it('ends at once when the grid is given other data, and writes nothing there', async () => {
    const adapters = [0, 1].map(() => new TestRows({ data: makeRows(5), key: 'id' }));
    const sources = adapters.map((adapter) => new data.DataSource<Row, number>({ adapter, loadMode: 'all' }));
    const state = reactive({ which: 0 });
    const { grid, write } = makeLate([{ type: 'async', validationCallback: () => new Promise<boolean>(() => {}) }], { dataSource: () => sources[state.which] });
    await settle();
    grid.cellValue(0, 'amount', 1);
    write();
    grid.cellValue(1, 'amount', 2);
    await settle();
    const saved = grid.saveChanges();
    await settle();
    state.which = 1;
    expect(await saved).toEqual({ saved: 0, failed: 0 });
    write();
    await settle();
    expect((grid as any).model.isBusy(rowId(grid, 0), 'amount')).toBe(false);
    expect([grid.hasChanges, ...adapters.map((adapter) => adapter.calls.length)]).toEqual([false, 0, 0]);
    grid.cellValue(0, 'name', 'New');
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapters[1].calls).toEqual(['update 1 {"name":"New"}']);
    await grid.dispose();
    for (const source of sources) source.dispose();
  });

  /** Two sources of the same rows, the second given with `swap`, and a grid over them. */
  function makeSwapped(rules: GridValidationRule<Row>[] = []) {
    const adapters = [0, 1].map(() => new TestRows({ data: makeRows(5), key: 'id' }));
    const sources = adapters.map((adapter) => new data.DataSource<Row, number>({ adapter, loadMode: 'all' }));
    const state = reactive({ which: 0 });
    const made = makeLate(rules, { dataSource: () => sources[state.which] });
    const dispose = async () => {
      await made.grid.dispose();
      for (const source of sources) source.dispose();
    };
    return { ...made, calls: () => adapters.map((adapter) => adapter.calls), swap: () => (state.which = 1), dispose };
  }

  // This held before too.
  it('waits for a value of the new data, though one of the data before ends first', async () => {
    const { grid, calls, swap, writes, dispose } = makeSwapped();
    await settle();
    grid.cellValue(0, 'amount', 1);
    swap();
    await settle();
    grid.cellValue(0, 'amount', 2);
    writes[0]();
    await settle();
    const saved = grid.saveChanges();
    await settle();
    writes[1]();
    expect(await saved).toEqual({ saved: 1, failed: 0 });
    expect(calls()).toEqual([[], ['update 1 {"amount":2}']]);
    await dispose();
  });

  for (const [what, found] of [['its key', { ok: true, value: 7 }], ['that it has none', { ok: false, message: 'No such item.' }]] as const) {
    it(`writes nothing of a pasted text into other data, once the source tells ${what}`, async () => {
      const { grid, calls, swap, dispose } = makeSwapped();
      await settle();
      const { model } = grid as any;
      let tell!: (found: unknown) => void;
      model.writeLater(rowId(grid, 0), model.rowAt(0), 'name', new Promise((done) => (tell = done)), 0);
      swap();
      await settle();
      tell(found);
      await settle();
      expect([grid.hasChanges, grid.errorCount, grid.cellValue(0, 'name')]).toEqual([false, 0, 'Name 1']);
      expect(await grid.saveChanges()).toEqual({ saved: 0, failed: 0 });
      expect(calls()).toEqual([[], []]);
      await dispose();
    });
  }

  it('takes no failure of a setCellValue of the data before', async () => {
    const adapters = [0, 1].map(() => new TestRows({ data: makeRows(5), key: 'id' }));
    const sources = adapters.map((adapter) => new data.DataSource<Row, number>({ adapter, loadMode: 'all' }));
    const state = reactive({ which: 0 });
    let fail!: (error: Error) => void;
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'amount', title: 'Amount', type: 'number', setCellValue: () => new Promise<void>((_, reject) => (fail = reject)) },
    ];
    const { grid } = makeLate([], { columns, dataSource: () => sources[state.which] });
    await settle();
    grid.cellValue(0, 'amount', 1);
    state.which = 1;
    await settle();
    fail(new Error('Not now.'));
    await settle();
    expect([grid.errorCount, message(grid, 0, 'amount')]).toEqual([0, '']);
    await grid.dispose();
    for (const source of sources) source.dispose();
  });

  // This held before too.
  it('gives the message to the column written, not to a field without one that is written with it', async () => {
    const columns: GridColumn<Row>[] = [
      { field: 'id', title: 'Id', type: 'number' },
      { field: 'amount', title: 'Amount', type: 'number', validate: (v) => (Number(v) < 0 ? 'Too few.' : null), setCellValue: (values) => void Object.assign(values, { name: 'N' }) },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    grid.cellValue(0, 'amount', -5);
    await settle();
    expect([message(grid, 0, 'amount'), message(grid, 0, 'name')]).toEqual(['Too few.', '']);
    grid.cellValue(0, 'amount', 5);
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls).toEqual(['update 1 {"amount":5,"name":"N"}']);
    await grid.dispose();
  });

  // This held before too.
  it('waits for it as the row is left too, in a grid without rules', async () => {
    const { grid, adapter, write } = makeLate([], { saveMode: 'wait' });
    await settle();
    type(grid, 0, 'name', 'N');
    grid.cellValue(0, 'amount', 5);
    grid.focusCell(3, 'name');
    await settle();
    expect([adapter.calls, grid.focusedRowIndex]).toEqual([[], 0]);
    write();
    await vi.waitFor(() => expect(adapter.calls).toEqual(['update 1 {"name":"N","amount":5}']));
    await settle();
    expect(grid.focusedRowIndex).toBe(3);
    await grid.dispose();
  });

  it('sends nothing that does not pass once the grid is disposed', async () => {
    const { grid, adapter, write } = makeLate([MIN]);
    await settle();
    grid.cellValue(0, 'amount', -5);
    const saved = grid.saveChanges();
    await settle();
    await grid.dispose();
    write();
    await saved;
    expect(adapter.calls).toEqual([]);
  });

  it('sends a pasted text that setCellValue writes later, once the source told its key', async () => {
    const { grid, adapter, write } = makeLate([], { saveMode: 'wait' });
    await settle();
    const { model } = grid as any;
    model.writeLater(rowId(grid, 1), model.rowAt(1), 'amount', Promise.resolve({ ok: true, value: 7 }), 1);
    (grid as any).saveWritten({ rowIds: [rowId(grid, 1)], cells: 1, failed: 0 }, undefined);
    await settle();
    write();
    await vi.waitFor(() => expect(adapter.calls).toEqual(['update 2 {"amount":7}']));
    await grid.dispose();
  });

  // This held before too: the check does not start over for ever.
  it('saves a new row with a column whose value is made anew on each read', async () => {
    const columns: GridColumn<Row>[] = [
      { field: 'name', title: 'Name' },
      { field: 'amount', title: 'Amount', creatable: true, value: () => ({}), validationRules: [{ type: 'custom', validationCallback: () => true }] },
    ];
    const { grid, adapter } = makeLate([], { columns });
    await settle();
    await grid.addRow({ name: 'New' });
    expect(await grid.saveChanges()).toEqual({ saved: 1, failed: 0 });
    expect(adapter.calls).toEqual(['insert New']);
    await grid.dispose();
  });
});
