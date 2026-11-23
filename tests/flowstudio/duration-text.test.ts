import { describe, expect, it } from 'vitest';
import { durationText } from '../../apps/docs/flowstudio/documents/flow-kinds';

describe('FlowStudio, how long a step takes', () => {
    it('says minutes, hours and days as a person does', () => {
        expect(durationText(undefined)).toBe('');
        expect(durationText(0)).toBe('');
        expect(durationText(45)).toBe('45 min');
        expect(durationText(60)).toBe('1 h');
        expect(durationText(90)).toBe('1 h 30 min');
        expect(durationText(1440)).toBe('1 day');
        expect(durationText(2880)).toBe('2 days');
    });
});
