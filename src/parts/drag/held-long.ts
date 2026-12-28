/**
 * Whether a finger that landed at `since` (its event's `timeStamp`) had been down for `ms` when `e` came. A long press
 * is timed with a timer, and on a busy page the browser hands over the finger's move before a timer that is due: by the
 * clock of the events such a move still comes after the long press, not before it.
 */
export function heldLong(since: number, e: Event, ms: number): boolean {
  return e.timeStamp - since >= ms;
}
