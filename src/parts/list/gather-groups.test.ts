import { describe, expect, it } from 'vitest';
import { gatherGroups } from './gather-groups';

const groupOf = (item: string) => (item[1] === '-' ? item[0] : undefined);

describe('gatherGroups', () => {
  it('puts the items of a group together, the groups in the order of their first item', () => {
    expect(gatherGroups(['b-1', 'a-1', 'b-2', 'a-2', 'b-3'], groupOf)).toEqual(['b-1', 'b-2', 'b-3', 'a-1', 'a-2']);
  });

  it('puts the items of no group in the place of their first one', () => {
    expect(gatherGroups(['a-1', 'one', 'b-1', 'a-2', 'two'], groupOf)).toEqual(['a-1', 'a-2', 'one', 'two', 'b-1']);
    expect(gatherGroups(['one', 'a-1', 'two'], groupOf)).toEqual(['one', 'two', 'a-1']);
  });

  it('returns a list in that order as it is, not a copy', () => {
    for (const items of [[], ['one', 'two'], ['one', 'a-1', 'a-2', 'b-1'], ['a-1', 'one', 'two', 'b-1']]) {
      expect(gatherGroups(items, groupOf)).toBe(items);
    }
  });
});
