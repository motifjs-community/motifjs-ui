import type { Bind } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { Responsive } from '../../core/responsive';
import type { GridFlow } from './grid-flow';
import type { GridJustify } from './grid-justify';
import type { GridTracks } from './grid-tracks';
import type { LayoutAlign } from './layout-align';
import type { LayoutSpace } from './layout-space';

/**
 * Props of `Grid`: the shared `ControlProps` plus its own. Each prop is also a settable, reactive property. Every one but
 * `inline` also takes values per breakpoint of the room it is laid out in: `columns={{ xs: 1, md: 2, xl: 4 }}`, each value
 * holding from its breakpoint up to the next one given.
 */
export interface GridProps extends ControlProps {
  /**
   * The rows: `'auto 1fr 120'` (a bare number is in pixels, and `*` is `1fr`), a list, or a count. By default,
   * rows are created as needed.
   */
  rows?: Bind<Responsive<GridTracks>>;
  /** The columns, in the same form as `rows`. The default is one column. */
  columns?: Bind<Responsive<GridTracks>>;
  /** The space between rows and columns. The default is the `layout.gap` token. */
  gap?: Bind<Responsive<LayoutSpace>>;
  /** The space between rows. It takes precedence over `gap`. */
  rowGap?: Bind<Responsive<LayoutSpace>>;
  /** The space between columns. It takes precedence over `gap`. */
  columnGap?: Bind<Responsive<LayoutSpace>>;
  /** The space inside the edges, one to four values as in CSS. There is none by default. */
  padding?: Bind<Responsive<LayoutSpace>>;
  /** The size of rows created as needed. A number is in pixels. The default is `'auto'`. */
  autoRows?: Bind<Responsive<number | string>>;
  /** The size of columns created as needed. A number is in pixels. The default is `'auto'`. */
  autoColumns?: Bind<Responsive<number | string>>;
  /** How children without a position fill the grid. The default is `'row'`. */
  flow?: Bind<Responsive<GridFlow>>;
  /** The vertical alignment of children in their cells. The default is `'stretch'`. */
  align?: Bind<Responsive<LayoutAlign>>;
  /** The horizontal alignment of children in their cells. The default is `'stretch'`. */
  justify?: Bind<Responsive<GridJustify>>;
  /** Flows within a line of text, as wide as its content. The default is `false`. */
  inline?: Bind<boolean>;
}
