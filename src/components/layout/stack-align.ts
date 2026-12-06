import type { LayoutAlign } from './layout-align';

/**
 * How a `Stack` aligns its children across its direction: a `LayoutAlign`, or `'control'`, a row on the controls' line
 * as in a form: the labels above the fields on one line, and every box, button and check box on the line under it.
 */
export type StackAlign = LayoutAlign | 'control';
