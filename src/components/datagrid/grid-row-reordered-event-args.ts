import type { GridRowReorderingEventArgs } from './grid-row-reordering-event-args';

/** Occurs after a row of a tree moved (`TreeList`'s `onRowReordered`), with where it went and where it was. */
export type GridRowReorderedEventArgs<T = any> = Omit<GridRowReorderingEventArgs<T>, 'cancel'>;
