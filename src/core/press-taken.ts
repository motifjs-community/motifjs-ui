const taken = new WeakSet<Event>();

/** Notes that a press outside something open (a list, a popover) closed it: the press is used up. */
export function takePress(e: Event): void {
  taken.add(e);
}

/** Whether the press closed something open on its way here: what is under it must not close on it too. */
export function isPressTaken(e: Event): boolean {
  return taken.has(e);
}
