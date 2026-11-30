import type { Bind } from '@motifx/core';
import type { Responsive } from '../../core/responsive';

/** The prop a child of a `Stack` sets for its position: `<TextBox grow />`. */
export interface StackChildProps {
  /** Takes the free space along the direction. Numbers share it proportionally. Also per breakpoint of the room the stack is laid out in. */
  grow?: Bind<Responsive<boolean | number>>;
}
