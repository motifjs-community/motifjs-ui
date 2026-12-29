/**
 * `items` with those of a group together: the groups in the order of their first item, the items of a group in their own.
 * Items of no group stand together too, in the place of their first one. A list in that order already is returned as it is.
 */
export function gatherGroups<T>(items: readonly T[], groupOf: (item: T) => string | undefined): readonly T[] {
  const seen = new Set<string | undefined>();
  let last: string | undefined;
  const inOrder = items.every((item) => {
    const group = groupOf(item);
    if (seen.size && group === last) return true;
    if (seen.has(group)) return false;
    seen.add((last = group));
    return true;
  });
  if (inOrder) return items;
  const groups = new Map<string | undefined, T[]>();
  for (const item of items) {
    const group = groupOf(item);
    const own = groups.get(group);
    if (own) own.push(item);
    else groups.set(group, [item]);
  }
  return [...groups.values()].flat();
}
