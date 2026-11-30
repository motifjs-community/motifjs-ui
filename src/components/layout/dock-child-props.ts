import type { Bind } from '@motifx/core';
import type { Responsive } from '../../core/responsive';
import type { Dock } from './dock';

/**
 * The props a child of a `DockPanel` sets for its position:
 * `<Panel dock="start" />`, `<Button dock="float" right={16} bottom={16} />`.
 * The edges set on a `float` child are its anchors (a number is in pixels), and `left` and `right`
 * together stretch it. Each also takes values per breakpoint of the room the panel is laid out in: `dock={{ xs: 'top', md: 'start' }}`.
 */
export interface DockChildProps {
  /** The dock position. The default is `'fill'`. */
  dock?: Bind<Responsive<Dock>>;
  left?: Bind<Responsive<number | string>>;
  top?: Bind<Responsive<number | string>>;
  right?: Bind<Responsive<number | string>>;
  bottom?: Bind<Responsive<number | string>>;
}
