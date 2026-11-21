import type { data } from '@motifx-community/data';
import type { PivotGridAxisState } from '../pivot-grid-state';

type Axis = 'row' | 'column';
type Levels = readonly { readonly field: { readonly expanded?: boolean } }[];

/**
 * Which members are open on each axis: those the user opened or closed, else their level's `expandAll` /
 * `collapseAll`, else the axis's, else their field's `expanded`.
 */
export class PivotExpansion {
  private readonly own = { row: new Map<string, { path: unknown[]; open: boolean }>(), column: new Map<string, { path: unknown[]; open: boolean }>() };
  private readonly all: Record<Axis, boolean | null> = { row: null, column: null };
  /** The levels opened or closed whole, by their place from the top (0). */
  private readonly whole = { row: new Map<number, boolean>(), column: new Map<number, boolean>() };

  isOpen(axis: Axis, member: data.PivotMember, levels: Levels): boolean {
    const own = this.own[axis].get(JSON.stringify(member.path));
    if (own) return own.open;
    const level = member.path.length - 1;
    return this.whole[axis].get(level) ?? this.all[axis] ?? levels[level]?.field.expanded === true;
  }

  /** Whether the members of a level (0 is the top) are open unless opened or closed one by one. */
  levelOpen(axis: Axis, level: number, levels: Levels): boolean {
    return this.whole[axis].get(level) ?? this.all[axis] ?? levels[level]?.field.expanded === true;
  }

  /** The members of an axis opened or closed one by one. */
  explicit(axis: Axis): { path: unknown[]; open: boolean }[] {
    return [...this.own[axis].values()].map((e) => ({ path: [...e.path], open: e.open }));
  }

  set(axis: Axis, path: readonly unknown[], open: boolean) {
    this.own[axis].set(JSON.stringify(path), { path: [...path], open });
  }

  /**
   * Opens or closes every member of the axis, or of one of its levels (0 is the top); what the user opened or closed one
   * by one there is forgotten.
   */
  setAll(axis: Axis, open: boolean, level?: number) {
    if (level === undefined) {
      this.all[axis] = open;
      this.own[axis].clear();
      this.whole[axis].clear();
      return;
    }
    this.whole[axis].set(level, open);
    for (const [key, e] of this.own[axis]) if (e.path.length === level + 1) this.own[axis].delete(key);
  }

  /**
   * Forgets the members opened or closed one by one deeper than `depth` levels on the axis, and the levels opened or
   * closed whole from there: the levels from there down are others now, and a path through them names another member.
   */
  keep(axis: Axis, depth: number) {
    for (const [key, e] of this.own[axis]) if (e.path.length > depth) this.own[axis].delete(key);
    for (const level of [...this.whole[axis].keys()]) if (level >= depth) this.whole[axis].delete(level);
  }

  /** What an axis opened or closed, as `PivotGridState` keeps it. */
  stateOf(axis: Axis): PivotGridAxisState {
    const out: PivotGridAxisState = {
      levels: [...this.whole[axis]].map(([level, expanded]) => ({ level, expanded })),
      members: [...this.own[axis].values()].map((e) => ({ path: [...e.path], expanded: e.open })),
    };
    const all = this.all[axis];
    if (all !== null) out.all = all;
    return out;
  }

  /** Takes what an axis opened or closed from a state, in place of what it had. */
  takeState(axis: Axis, state: PivotGridAxisState) {
    this.all[axis] = state.all ?? null;
    this.whole[axis].clear();
    for (const l of state.levels) this.whole[axis].set(l.level, l.expanded);
    this.own[axis].clear();
    for (const m of state.members) this.set(axis, m.path, m.expanded);
  }

  /** What a server is asked for on an axis: every member while members open by default, else the paths opened. */
  request(axis: Axis, levels: Levels): true | unknown[][] {
    const all = this.all[axis];
    // A level opened whole has members whose paths are not known before they come: every member is asked for.
    if (all === true || [...this.whole[axis].values()].includes(true) || (all === null && levels.some((l) => l.field.expanded === true))) return true;
    return [...this.own[axis].values()].filter((e) => e.open).map((e) => e.path);
  }
}
