import type { DiagramEdge } from './diagram-edge';
import type { DiagramHistoryStep } from './diagram-history-step';
import type { DiagramNode } from './diagram-node';

/** The most steps kept: the oldest go first. */
const MOST = 200;

/** The steps the user took on a diagram, to undo and redo. A new step drops the steps undone before it. */
export class DiagramHistory<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  private done: DiagramHistoryStep<N, E>[] = [];
  private undone: DiagramHistoryStep<N, E>[] = [];

  get canUndo(): boolean {
    return this.done.length > 0;
  }

  get canRedo(): boolean {
    return this.undone.length > 0;
  }

  add(step: DiagramHistoryStep<N, E>): void {
    this.done.push(step);
    if (this.done.length > MOST) this.done.shift();
    this.undone = [];
  }

  /** Puts the last step back; returns it, or `null` when there is none. */
  undo(): DiagramHistoryStep<N, E> | null {
    const step = this.done.pop();
    if (!step) return null;
    step.undo();
    this.undone.push(step);
    return step;
  }

  /** Makes the last step undone again; returns it, or `null` when there is none. */
  redo(): DiagramHistoryStep<N, E> | null {
    const step = this.undone.pop();
    if (!step) return null;
    step.redo();
    this.done.push(step);
    return step;
  }

  clear(): void {
    this.done = [];
    this.undone = [];
  }
}
