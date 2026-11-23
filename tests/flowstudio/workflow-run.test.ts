import { describe, expect, it } from 'vitest';
import type { DiagramEdge } from '@motifx-community/ui';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import type { FlowNode } from '../../apps/docs/flowstudio/model/flow-node';
import { WorkflowRun, type RunWay } from '../../apps/docs/flowstudio/run/workflow-run';

/** Runs a demo to its end, choosing at each fork the way `choose` names (its words); the steps it came to. */
function runDemo(id: string, choose: (ways: RunWay[], at: FlowNode) => string): { run: WorkflowRun; path: string[] } {
    const demo = sampleItems().find((item) => item.id === id)!;
    const run = new WorkflowRun(demo.data);
    const path = [run.start()!.id];
    while (!run.ended && path.length < 50) {
        const ways = run.ways();
        const chosen = ways.length === 1 ? ways[0].text : choose(ways, run.at!);
        const way = ways.find((w) => w.text === chosen)!;
        path.push(run.go(way).id);
    }
    return { run, path };
}

describe('FlowStudio, a run of a workflow', () => {
    it('takes every demo workflow from its start to an end', () => {
        for (const demo of sampleItems().filter((item) => item.kind === 'workflow')) {
            const { run } = runDemo(demo.id, (ways) => ways[0].text);
            expect(run.ended, demo.id).toBe(true);
        }
    });

    it('offers the ways out of a decision by their labels, and adds up the minutes of the tasks and waits it passed', () => {
        const { run, path } = runDemo('order-approval', (ways, at) => (at.id === 'amount' ? 'Yes' : ways[0].text));
        expect(path.slice(0, 4)).toEqual(['received', 'check', 'amount', 'approval']);
        expect(run.steps).toBe(path.length);
        expect(run.passed.has('received') && run.passed.has('amount')).toBe(true);
        expect(run.followed.has('amount-approval')).toBe(true);
        expect(run.minutes).toBeGreaterThanOrEqual(10 + 30);
    });

    it('goes round a loop as often as it is told, counting each step again', () => {
        let rounds = 0;
        const { run, path } = runDemo('incident-response', (ways, at) => {
            if (at.id === 'severity') return 'Critical';
            return at.id === 'resolved' && rounds++ < 2 ? 'No' : 'Yes';
        });
        expect(path.filter((id) => id === 'mitigate')).toHaveLength(3);
        expect(path.at(-1)).toBe('closed');
        expect(run.steps).toBe(path.length);
        expect(run.minutes).toBe(10 + 5 + 3 * 60 + 2 * 15 + 120);
    });

    it('names an unlabelled way by the step it leads to, and has no start or way out in an empty workflow', () => {
        const nodes: FlowNode[] = [
            { id: 's', x: 0, y: 0, kind: 'start', text: 'Begin', data: {} },
            { id: 'a', x: 0, y: 0, kind: 'task', text: 'Pack', data: { minutes: 5 } },
            { id: 'b', x: 0, y: 0, kind: 'end', text: 'Done', data: {} }
        ];
        const edges: DiagramEdge[] = [{ id: 's-a', source: 's', target: 'a' }, { id: 's-b', source: 's', target: 'b', label: ' ' }];
        const run = new WorkflowRun({ nodes, edges });
        run.start();
        expect(run.ways().map((way) => way.text)).toEqual(['Pack', 'Done']);
        const empty = new WorkflowRun({ nodes: [] });
        expect(empty.start()).toBeNull();
        expect(empty.ways()).toEqual([]);
        expect(empty.ended).toBe(false);
    });
});
