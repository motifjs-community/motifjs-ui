import type { PivotWindowLine } from './PivotAxisWindow';

/** A line as its key reads it: its kind, its member's path and its data field. */
type Keyed = Pick<PivotWindowLine, 'kind' | 'measure'> & { readonly member: { readonly path: readonly unknown[] } };

/** A line as it is drawn: its kind, its member and its data field. */
export const lineKey = (l: Keyed) => `${l.kind}|${JSON.stringify(l.member.path)}|${l.measure}`;

/** The key `placeKey` gives a line of this kind, member and data field. */
export const placeKeyOf = (kind: 'member' | 'total' | 'grand', path: readonly unknown[], measure: number) => `${kind}|${JSON.stringify(path)}|${measure}`;

/**
 * A line as the active cell and the cell ranges remember it: a member keeps it when it opens or closes (its line's kind
 * changes); a member not read yet is named by its place (`{ loading: place }`), which stays good once it is read.
 */
export const placeKey = (l: Keyed) => placeKeyOf(l.kind === 'total' || l.kind === 'grand' ? l.kind : 'member', l.member.path, l.measure);
