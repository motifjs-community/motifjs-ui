import { afterEach, describe, expect, it } from 'vitest';
import { Solution } from '../../apps/docs/flowstudio/model/Solution';

afterEach(() => localStorage.clear());

describe('FlowStudio, the solution', () => {
    it('starts with the demos: three workflows and two table diagrams, none placed yet', () => {
        const solution = new Solution();
        expect(solution.ofKind('workflow').map((item) => item.name)).toEqual(['Order approval', 'Customer onboarding', 'Incident response']);
        expect(solution.ofKind('tables').map((item) => item.name)).toEqual(['Shop database', 'Library']);
        expect(solution.items.every((item) => !item.placed)).toBe(true);
    });

    it('names a new item after its kind, a number added while the name is taken', () => {
        const solution = new Solution();
        expect(solution.create('workflow').name).toBe('New workflow');
        expect(solution.create('workflow').name).toBe('New workflow 2');
        const tables = solution.create('tables');
        expect(tables).toMatchObject({ kind: 'tables', name: 'New table diagram', placed: true, data: { nodes: [], edges: [] } });
    });

    it('copies an item after it, with a name and data of its own', () => {
        const solution = new Solution();
        const copy = solution.duplicate('library')!;
        expect(solution.items.map((item) => item.name).slice(-2)).toEqual(['Library', 'Library copy']);
        expect(copy.id).not.toBe('library');
        copy.data.nodes.pop();
        expect(solution.find('library')!.data.nodes).toHaveLength(4);
        expect(solution.duplicate('library')!.name).toBe('Library copy 2');
    });

    it('renames an item to a name no other item has, whatever its case', () => {
        const solution = new Solution();
        expect(solution.nameProblem('library', '  ')).toBe('Give it a name.');
        expect(solution.nameProblem('library', 'shop DATABASE')).toBe('Another item has this name.');
        expect(solution.rename('library', 'Shop database')).toBe(false);
        expect(solution.rename('library', '  City library ')).toBe(true);
        expect(solution.find('library')!.name).toBe('City library');
        expect(solution.nameProblem('library', 'city library')).toBeNull();
    });

    it('saves an item and its draft in the browser, and a new solution reads them back', () => {
        const solution = new Solution();
        solution.setDraft('library', { nodes: [] });
        solution.save('order-approval', { nodes: [{ id: 'a', x: 10, y: 20 }], edges: [] });
        const again = new Solution();
        expect(again.find('order-approval')).toMatchObject({ placed: true, data: { nodes: [{ id: 'a', x: 10, y: 20 }] } });
        expect(again.draftOf('library')).toEqual({ nodes: [] });
        expect(again.draftOf('order-approval')).toBeNull();
    });

    it('deletes an item with its draft', () => {
        const solution = new Solution();
        solution.setDraft('library', { nodes: [] });
        solution.remove('library');
        expect(solution.find('library')).toBeUndefined();
        expect(new Solution().draftOf('library')).toBeNull();
        expect(new Solution().items).toHaveLength(4);
    });
});
