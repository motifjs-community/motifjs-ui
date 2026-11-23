import { describe, expect, it } from 'vitest';
import { SavedMark } from '../../apps/docs/flowstudio/model/SavedMark';

describe('FlowStudio, whether a document shows what was saved', () => {
    it('follows the steps of the history back to the save and away from it', () => {
        const mark = new SavedMark();
        expect(mark.dirty).toBe(false);
        mark.step('add');
        expect(mark.dirty).toBe(true);
        mark.step('undo');
        expect(mark.dirty).toBe(false);
        mark.step('redo');
        mark.save();
        expect(mark.dirty).toBe(false);
        mark.step('undo');
        expect(mark.dirty).toBe(true);
        mark.step('redo');
        expect(mark.dirty).toBe(false);
    });

    it('stays changed once a new step drops the saved one', () => {
        const mark = new SavedMark();
        mark.step('add');
        mark.save();
        mark.step('undo');
        mark.step('add');
        expect(mark.dirty).toBe(true);
        mark.step('undo');
        expect(mark.dirty).toBe(true);
    });

    it('starts changed for a draft, and keeps what it was when the history is cleared', () => {
        const draft = new SavedMark(false);
        expect(draft.dirty).toBe(true);
        draft.step('clear');
        expect(draft.dirty).toBe(true);
        draft.save();
        expect(draft.dirty).toBe(false);
        const saved = new SavedMark();
        saved.step('add');
        saved.step('undo');
        saved.step('clear');
        expect(saved.dirty).toBe(false);
    });
});
