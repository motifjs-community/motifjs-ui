import { afterEach, describe, expect, it } from 'vitest';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import { Solution } from '../../apps/docs/flowstudio/model/Solution';
import { readSolutionFile, writeSolutionFile } from '../../apps/docs/flowstudio/model/solution-file';

afterEach(() => localStorage.clear());

describe('FlowStudio, a file of the solution', () => {
    it('gives back what it was written with: every demo the same', () => {
        const items = sampleItems();
        expect(readSolutionFile(writeSolutionFile(items))).toEqual({ items });
        const one = { ...items[0], placed: true, data: { ...items[0].data, viewport: { x: 10, y: 20, zoom: 0.8 } } };
        expect(readSolutionFile(writeSolutionFile([one]))).toEqual({ items: [one] });
    });

    it('says why a file gives no items', () => {
        const file = (value: unknown) => readSolutionFile(JSON.stringify(value));
        const item = sampleItems()[0];
        expect(readSolutionFile('{ not json')).toEqual({ problem: 'It is not a JSON file.' });
        expect(file({ items: [item] })).toEqual({ problem: 'It is not a FlowStudio file.' });
        expect(file({ format: 'flowstudio', version: 2, items: [item] })).toEqual({ problem: 'It was written by a newer FlowStudio.' });
        expect(file({ format: 'flowstudio', version: 1, items: [] })).toEqual({ problem: 'It holds no items.' });
        for (const broken of [{ ...item, kind: 'chart' }, { ...item, name: ' ' }, { ...item, data: { nodes: [{ id: 'a', x: '0', y: 0 }] } }, { ...item, data: { nodes: [], edges: [{ id: 'e', source: 'a' }] } }]) {
            expect(file({ format: 'flowstudio', version: 1, items: [broken] })).toEqual({ problem: 'An item in it cannot be read.' });
        }
    });

    it('adds the items of a file after the others, an id or a name that is taken made free, and goes back to the demos', () => {
        const solution = new Solution();
        const [orders] = sampleItems();
        const added = solution.add([orders, { ...orders, id: 'fresh', name: 'Order approval' }]);
        expect(added.map((item) => item.name)).toEqual(['Order approval 2', 'Order approval 3']);
        expect(added[0].id).not.toBe('order-approval');
        expect(added[1].id).toBe('fresh');
        expect(added[0].data).toEqual(orders.data);
        expect(solution.items).toHaveLength(7);
        solution.setDraft('library', { nodes: [] });
        solution.reset();
        expect(solution.items.map((item) => item.id)).toEqual(sampleItems().map((item) => item.id));
        expect(solution.draftOf('library')).toBeNull();
        expect(new Solution().items).toHaveLength(5);
    });
});
