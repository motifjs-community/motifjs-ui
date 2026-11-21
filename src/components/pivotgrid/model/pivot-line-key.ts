import type { PivotLine } from './pivot-line';

/** A line as it is drawn: its kind, its member and its data field. */
export const lineKey = (l: PivotLine) => `${l.kind}|${JSON.stringify(l.member.path)}|${l.measure}`;

/** The key `placeKey` gives a line of this kind, member and data field. */
export const placeKeyOf = (kind: 'member' | 'total' | 'grand', path: readonly unknown[], measure: number) => `${kind}|${JSON.stringify(path)}|${measure}`;

/**
 * A line as the active cell and the cell ranges remember it: a member keeps it when it opens or closes (its line's kind
 * changes).
 */
export const placeKey = (l: PivotLine) => placeKeyOf(l.kind === 'total' || l.kind === 'grand' ? l.kind : 'member', l.member.path, l.measure);
