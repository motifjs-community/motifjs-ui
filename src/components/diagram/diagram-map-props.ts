import type { Bind } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { DiagramMapTarget } from './diagram-map-target';

/** Props of `DiagramMap`. Each prop is also a settable property, and a function is tracked. */
export interface DiagramMapProps extends ControlProps {
  /** The diagram the map shows and moves the view of: give it by `ref`, or later. */
  diagram?: Bind<DiagramMapTarget | null>;
  /** The accessible name of the map. */
  label?: Bind<string>;
}
