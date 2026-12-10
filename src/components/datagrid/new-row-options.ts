import type { Bind } from '@motifx/core';

/** Where new rows open, and their initial values. */
export interface NewRowOptions<T> {
  /** `'bottom'` (the default) opens below the last row, and `'top'` opens above the first. */
  position?: Bind<'top' | 'bottom'>;
  /**
   * An empty row stays at `position`, in view while the rows scroll: typed into, it becomes a new row, and it stays
   * there while it is edited. Once it is left, it joins the new rows and the empty row comes back. The "New row"
   * button and the Tab chain go to it. It shows while rows can be added (`settings.addRows`), not with
   * `editMode` `'form'` or `'popup'`. The default is `false`.
   */
  pinned?: Bind<boolean>;
  /** The initial values of a new row. */
  create?: () => Partial<T>;
}
