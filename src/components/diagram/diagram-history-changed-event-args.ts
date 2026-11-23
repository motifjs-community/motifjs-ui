import type { DiagramChange } from './diagram-change';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/**
 * Occurs whenever the history changes: a step was added (the user changed the diagram), undone or redone, or the
 * history was cleared. After an undo or a redo, `nodes` and `edges` and their objects already say what the diagram shows.
 */
export interface DiagramHistoryChangedEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly reason: 'add' | 'undo' | 'redo' | 'clear';
  /** The step added, undone or redone; `null` when the history was cleared. */
  readonly change: DiagramChange<N, E> | null;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}
