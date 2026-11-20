import type { data } from '@motifx-community/data';

type Axis = 'row' | 'column';
type Levels = readonly { readonly field: { readonly expanded?: boolean } }[];

/**
 * Which members are open on each axis: those the user opened or closed, else the axis's `expandAll` / `collapseAll`,
 * else their field's `expanded`.
 */
export class PivotExpansion {
  private readonly own = { row: new Map<string, { path: unknown[]; open: boolean }>(), column: new Map<string, { path: unknown[]; open: boolean }>() };
  private readonly all: Record<Axis, boolean | null> = { row: null, column: null };

  isOpen(axis: Axis, member: data.PivotMember, levels: Levels): boolean {
    const own = this.own[axis].get(JSON.stringify(member.path));
    if (own) return own.open;
    return this.all[axis] ?? levels[member.path.length - 1]?.field.expanded === true;
  }

  set(axis: Axis, path: readonly unknown[], open: boolean) {
    this.own[axis].set(JSON.stringify(path), { path: [...path], open });
  }

  /** Opens or closes every member of the axis; what the user opened or closed one by one is forgotten. */
  setAll(axis: Axis, open: boolean) {
    this.all[axis] = open;
    this.own[axis].clear();
  }

  /**
   * Forgets the members opened or closed one by one deeper than `depth` levels on the axis: the levels from there down
   * are others now, and a path through them names another member.
   */
  keep(axis: Axis, depth: number) {
    for (const [key, e] of this.own[axis]) if (e.path.length > depth) this.own[axis].delete(key);
  }

  /** What a server is asked for on an axis: every member while members open by default, else the paths opened. */
  request(axis: Axis, levels: Levels): true | unknown[][] {
    const all = this.all[axis];
    if (all === true || (all === null && levels.some((l) => l.field.expanded === true))) return true;
    return [...this.own[axis].values()].filter((e) => e.open).map((e) => e.path);
  }
}
