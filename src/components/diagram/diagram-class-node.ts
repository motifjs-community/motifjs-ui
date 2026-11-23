import type { DiagramClassMember } from './diagram-class-member';
import type { DiagramNode } from './diagram-node';

/** A node of the built-in `class` kind: its `text` is the class's name. */
export interface DiagramClassNode extends DiagramNode {
  /** Shown over its name between guillemets, such as `interface` or `enumeration`. */
  stereotype?: string;
  /** An abstract class: its name slanted. */
  abstract?: boolean;
  /** Its fields and its methods, each in a compartment of its own. Changed in place, they are read on `refresh()`. */
  attributes?: DiagramClassMember[];
  methods?: DiagramClassMember[];
}
