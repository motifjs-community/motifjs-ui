/** What a step of a diagram's history did, as `onHistoryChanged` tells it. */
export type HistoryReason = 'add' | 'undo' | 'redo' | 'clear';

/**
 * Whether a document shows what was saved, from the steps of its history: the steps are counted, and the count at
 * the last save is kept, so an undo back to it is saved again. A new step after undoing past the save drops the steps
 * undone, the saved one among them: nothing leads back to it any more.
 */
export class SavedMark {
    private depth = 0;
    /** The count at the last save; `-1` when no step leads back to it. */
    private savedDepth: number;

    /** `saved`: whether the document starts with what was saved (a draft does not). */
    constructor(saved = true) {
        this.savedDepth = saved ? 0 : -1;
    }

    get dirty(): boolean {
        return this.depth !== this.savedDepth;
    }

    step(reason: HistoryReason): void {
        if (reason === 'add') {
            if (this.savedDepth > this.depth) this.savedDepth = -1;
            this.depth++;
        } else if (reason === 'undo') {
            this.depth--;
        } else if (reason === 'redo') {
            this.depth++;
        } else {
            // A cleared history keeps what is shown: saved or not, as it was.
            this.savedDepth = this.dirty ? -1 : 0;
            this.depth = 0;
        }
    }

    save(): void {
        this.savedDepth = this.depth;
    }
}
