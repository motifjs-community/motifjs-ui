/** The undo and redo steps of an `HtmlEditor`: the document and the selection before each edit. */
import type { Doc, Selection } from './doc';
import type { EditorState } from './edit';

/** What an edit was, for grouping: typing in a row, or deleting in a row, is one step. */
export type EditKind = 'typing' | 'delete' | 'other';

interface Step {
  readonly doc: Doc;
  readonly selection: Selection;
}

/** The longest a run of typing stays one step, in milliseconds between two edits. */
const GROUP_GAP = 1000;

const DEPTH = 200;

export class EditHistory {
  private done: Step[] = [];
  private undone: Step[] = [];
  private lastKind: EditKind | null = null;
  private lastTime = 0;

  /** Notes the state before an edit of `kind`. A run of typing or of deleting joins the step it started. */
  record(before: EditorState, kind: EditKind, now = Date.now()): void {
    const joins = kind !== 'other' && kind === this.lastKind && now - this.lastTime < GROUP_GAP;
    this.lastKind = kind;
    this.lastTime = now;
    this.undone = [];
    if (joins) return;
    this.done.push({ doc: before.doc, selection: before.selection });
    if (this.done.length > DEPTH) this.done.shift();
  }

  /** The next edit starts a step of its own (the caret moved, the editor lost focus). */
  breakGroup(): void {
    this.lastKind = null;
  }

  get canUndo(): boolean {
    return this.done.length > 0;
  }

  get canRedo(): boolean {
    return this.undone.length > 0;
  }

  /** The state before the last step, or `null` with nothing to undo. */
  undo(current: EditorState): EditorState | null {
    const step = this.done.pop();
    if (!step) return null;
    this.undone.push({ doc: current.doc, selection: current.selection });
    this.lastKind = null;
    return { doc: step.doc, selection: step.selection, storedMarks: null };
  }

  /** The state the last undo went back from, or `null` with nothing to redo. */
  redo(current: EditorState): EditorState | null {
    const step = this.undone.pop();
    if (!step) return null;
    this.done.push({ doc: current.doc, selection: current.selection });
    this.lastKind = null;
    return { doc: step.doc, selection: step.selection, storedMarks: null };
  }

  /** Forgets every step (a value set from code starts a new history). */
  clear(): void {
    this.done = [];
    this.undone = [];
    this.lastKind = null;
  }
}
