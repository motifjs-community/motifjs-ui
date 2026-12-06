import type { Bind } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { Responsive } from '../../core/responsive';
import type { LayoutOrientation } from './layout-orientation';
import type { LayoutSpace } from './layout-space';
import type { StackAlign } from './stack-align';
import type { StackJustify } from './stack-justify';

/** Props of `Stack`: the shared `ControlProps` plus its own. Each prop is also a settable, reactive property. */
export interface StackProps extends ControlProps {
  /** The direction of the children. The default is `'vertical'`. */
  orientation?: Bind<Responsive<LayoutOrientation>>;
  /** The space between the children. The default is the `layout.gap` token. */
  gap?: Bind<Responsive<LayoutSpace>>;
  /** The space inside the edges, one to four values as in CSS. There is none by default. */
  padding?: Bind<Responsive<LayoutSpace>>;
  /**
   * The alignment across the direction. The default is `'stretch'`. `'control'` puts a row on the controls' line: the
   * labels above the fields on one line, every box, button and check box on the line under it. With `wrap` the row
   * stays on that line while its children fit on one line. A row that wraps onto more lines, or runs from the end,
   * cannot share lines: there the children's bottom edges meet instead.
   */
  align?: Bind<Responsive<StackAlign>>;
  /** The alignment along the direction. The default is `'start'`. */
  justify?: Bind<Responsive<StackJustify>>;
  /**
   * Moves children that do not fit to a new line. The default is `false`. With `align="control"` the row wraps only
   * when its children do not fit on one line.
   */
  wrap?: Bind<Responsive<boolean>>;
  /** Lays out the children from the opposite end. The default is `false`. */
  reverse?: Bind<Responsive<boolean>>;
  /** Flows within a line of text, as wide as its children. The default is `false`. */
  inline?: Bind<boolean>;
}
