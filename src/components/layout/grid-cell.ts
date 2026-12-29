import type { Bind } from '@motifx/core';
import type { Responsive } from '../../core/responsive';

/**
 * The position of a child of a `Grid`, in its own props: `<TextBox row={2} column={1} columnSpan={2} />`.
 * Lines are counted from 1, as in CSS, and a string is passed to CSS as is (`'-1'`, `'span 2'`). Each also takes values
 * per breakpoint of the room the grid is laid out in: `columnSpan={{ xs: 2, md: 1 }}`.
 */
export interface GridCell {
  row?: Bind<Responsive<number | string>>;
  column?: Bind<Responsive<number | string>>;
  rowSpan?: Bind<Responsive<number>>;
  /**
   * The number of columns it spans. With `columns` given it is never more than there are, unless more are made as needed
   * (`autoColumns`, or a `flow` by column).
   */
  columnSpan?: Bind<Responsive<number>>;
}
