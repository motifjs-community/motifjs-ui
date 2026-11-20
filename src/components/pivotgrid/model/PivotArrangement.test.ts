import { describe, expect, it } from 'vitest';
import type { PivotGridField } from '../pivot-grid-field';
import { PivotArrangement } from './PivotArrangement';
import { PivotFields } from './PivotFields';

type Sale = { region: string; city: string; date: string; amount: number };

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', area: 'row' },
  { field: 'city', area: 'row' },
  { field: 'date', type: 'date', area: 'column', groupInterval: 'year', name: 'year' },
  { field: 'amount', area: 'data', summaryType: 'sum', title: 'Amount' },
  { field: 'amount', area: 'data', summaryType: 'avg', title: 'Average' },
  { field: 'product' } as PivotGridField<Sale>,
];

const names = (fields: readonly PivotGridField<Sale>[], area: 'row' | 'column' | 'data' | 'filter') => new PivotFields(fields).inArea(area).map((f) => f.title ?? f.field);

describe('PivotArrangement', () => {
  it('keeps the given fields as they are until one is changed', () => {
    const a = new PivotArrangement<Sale>();
    expect(a.use(FIELDS)).toBe(true);
    expect(a.fields).toBe(FIELDS);
    expect(a.use(FIELDS)).toBe(false);
    expect(a.change(0, { area: 'row' })).toBe(false);
    expect(a.fields).toBe(FIELDS);
    expect(a.change(0, { sortOrder: 'desc' })).toBe(true);
    // The changed field is a copy; the others keep their objects, and the given list is untouched.
    expect([a.fields[0] === FIELDS[0], a.fields[1] === FIELDS[1], a.fields[0].sortOrder, FIELDS[0].sortOrder]).toEqual([false, true, 'desc', undefined]);
  });

  it('finds a field by its place, its name, its field or its title', () => {
    const a = new PivotArrangement<Sale>();
    a.use(FIELDS);
    expect([a.find(1), a.find('year'), a.find('city'), a.find('Average'), a.find('amount'), a.find('none'), a.find(9), a.find(-1)]).toEqual([1, 2, 1, 4, 3, -1, -1, -1]);
  });

  it('moves a field into an area at a place, and numbers the area in that order', () => {
    const a = new PivotArrangement<Sale>();
    a.use(FIELDS);
    expect(a.move(2, 'row', 1)).toBe(true);
    expect([names(a.fields, 'row'), names(a.fields, 'column')]).toEqual([['region', 'date', 'city'], []]);
    // Along its own area.
    a.move(1, 'row', 0);
    expect(names(a.fields, 'row')).toEqual(['city', 'region', 'date']);
    // Past the end is last; a field without an area comes in, visible.
    a.move(5, 'filter', 9);
    a.move(4, 'column', 0);
    expect([names(a.fields, 'filter'), names(a.fields, 'column'), names(a.fields, 'data')]).toEqual([['product'], ['Average'], ['Amount']]);
    // Out of every area.
    a.move(0, undefined, 0);
    expect([names(a.fields, 'row'), a.fields[0].area]).toEqual([['city', 'date'], undefined]);
    expect(a.move(0, undefined, 0)).toBe(false);
  });

  it('brings a hidden field back when it is moved', () => {
    const a = new PivotArrangement<Sale>();
    a.use(FIELDS.map((f, i) => (i === 1 ? { ...f, visible: false } : f)));
    expect(names(a.fields, 'row')).toEqual(['region']);
    a.move(1, 'row', 0);
    expect(names(a.fields, 'row')).toEqual(['city', 'region']);
  });

  it('compares lists of values item by item, and drops every change for a new list of fields', () => {
    const a = new PivotArrangement<Sale>();
    a.use(FIELDS);
    expect(a.change(0, { filterValues: ['East'] })).toBe(true);
    expect(a.change(0, { filterValues: ['East'] })).toBe(false);
    expect(a.change(0, { filterValues: ['East', 'West'] })).toBe(true);
    const again = [...FIELDS];
    expect(a.use(again)).toBe(true);
    expect([a.fields, a.fields[0].filterValues]).toEqual([again, undefined]);
  });
});
