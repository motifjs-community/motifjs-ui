import type { ComponentBase } from '@motifx/core';
import type { FocusMark } from '../../core/focus-mark';
import type { Point } from '../../core/measure';

/** The options of `Popup.open`, besides the anchor. */
export interface PopupOpenOptions {
  /**
   * A point of the window (a pointer's `clientX` and `clientY`) to open at, in place of the anchor's edge. The popup
   * still goes along with the anchor: the point keeps its place on it.
   */
  at?: Point;
  /** What opens and closes the popup (a press on it is not "outside"). The default is the anchor. */
  toggle?: ComponentBase;
  /**
   * Where focus goes when the popup closes with focus inside: a component (a control takes it on its focus part), or a
   * place remembered with `rememberFocus`. The default is the toggle.
   */
  returnFocus?: ComponentBase | FocusMark;
}
