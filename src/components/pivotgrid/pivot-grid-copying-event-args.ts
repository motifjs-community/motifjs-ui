import type { EventArgs } from '@motifx/core';

/** Occurs before cells are copied to the clipboard (Ctrl+C, `copy()`). Change `text` or `html`, or set `cancel = true`. */
export interface PivotGridCopyingEventArgs extends EventArgs {
  /** The tab-separated text: the cells of the ranges under their columns' names and beside their rows', or the active cell's text. */
  text: string;
  /** The same as an HTML table. */
  html: string;
  /** The cells of the ranges copied; 0 for the active cell alone. */
  readonly cells: number;
}
