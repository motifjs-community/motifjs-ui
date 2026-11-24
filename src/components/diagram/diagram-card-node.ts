import type { IconSource } from '../../core/icon-source';
import type { DiagramNode } from './diagram-node';

/**
 * A node of the `card` kind: a header with an icon, its text as the title and a line under it, and a row for each of
 * its ports that has a `label`, the port beside its row.
 */
export interface DiagramCardNode extends DiagramNode {
  icon?: IconSource;
  /** The line under the title, such as what the step does or what it is set to. */
  subtitle?: string;
}
