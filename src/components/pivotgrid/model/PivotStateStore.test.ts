import { describe, expect, it } from 'vitest';
import type { PivotGridState } from '../pivot-grid-state';
import { PivotStateStore, readState } from './PivotStateStore';

/** A storage in memory, as `localStorage` has it. */
function memory() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

const STATE: PivotGridState = {
  fields: [
    { id: 'region', area: null, areaIndex: null },
    { id: 2, area: 'row', areaIndex: 1, visible: true, sortOrder: 'desc', sortBySummaryField: 'Amount', sortBySummaryPath: [new Date(Date.UTC(2024, 0, 1))] },
    { id: 'date', filterValues: [new Date(Date.UTC(2024, 4, 5)), null, 'x'], filterType: 'exclude' },
  ],
  expanded: { row: { all: true, levels: [{ level: 1, expanded: false }], members: [{ path: ['East', new Date(Date.UTC(2024, 1, 2))], expanded: false }] }, column: { levels: [], members: [] } },
};

describe('PivotStateStore', () => {
  it('keeps a state under the key, dates as dates, and clears it', () => {
    const storage = memory();
    const store = new PivotStateStore('sales', storage);
    expect(store.read()).toBeNull();
    store.write(STATE);
    expect([...storage.items.keys()]).toEqual(['motifx-ui:pivot-grid:sales']);
    const kept = store.read()!;
    expect(kept).toEqual(STATE);
    expect(kept.fields[2].filterValues![0]).toBeInstanceOf(Date);
    expect(kept.expanded.row.members[0].path[1]).toBeInstanceOf(Date);
    store.clear();
    expect(store.read()).toBeNull();
  });

  it('reads no state from a value it cannot read, leaves out the parts it cannot read, and fails on no storage', () => {
    const storage = memory();
    const store = new PivotStateStore('sales', storage);
    storage.setItem('motifx-ui:pivot-grid:sales', '{not json');
    expect(store.read()).toBeNull();
    storage.setItem('motifx-ui:pivot-grid:sales', JSON.stringify({ fields: 'no' }));
    expect(store.read()).toBeNull();
    expect(
      readState({
        fields: [{ id: 'region', area: 'side', areaIndex: 1.5, sortOrder: 'up', visible: false, extra: 1 }, { area: 'row' }, 'x'],
        expanded: { row: { all: 'yes', levels: [{ level: -1, expanded: true }, { level: 0, expanded: true }], members: [{ path: 'East', expanded: true }] } },
      }),
    ).toEqual({ fields: [{ id: 'region', visible: false }], expanded: { row: { levels: [{ level: 0, expanded: true }], members: [] }, column: { levels: [], members: [] } } });
    const blocked = new PivotStateStore('sales', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    });
    expect(() => blocked.write(STATE)).not.toThrow();
    expect(blocked.read()).toBeNull();
    expect(() => blocked.clear()).not.toThrow();
  });
});
