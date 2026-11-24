import { expression } from '@motifx-community/data';
import type { DiagramEdge } from '@motifx-community/ui';
import { describe, expect, it } from 'vitest';
import type { AutomationContext, AutomationNode } from '../../apps/docs/flowstudio/automation/automation-node';
import { queryShape } from '../../apps/docs/flowstudio/automation/query-shape';
import { AutomationScope } from '../../apps/docs/flowstudio/automation/scope';
import { STEP_TYPES } from '../../apps/docs/flowstudio/automation/step-types';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import { sampleConnections } from '../../apps/docs/flowstudio/model/connection';
import type { TablesData } from '../../apps/docs/flowstudio/model/tables-query';
import { checkAutomation } from '../../apps/docs/flowstudio/rules/automation-rules';

const items = sampleItems();
const demo = items.find((item) => item.id === 'late-order-reminders')!;
const context: AutomationContext = {
    connections: sampleConnections(),
    diagrams: items.filter((item) => item.kind === 'tables').map((item) => ({ name: item.name, data: item.data as TablesData }))
};
const copy = () => JSON.parse(JSON.stringify(demo.data)) as { nodes: AutomationNode[]; edges: DiagramEdge[] };
const codes = (data: { nodes: AutomationNode[]; edges: DiagramEdge[] }) => checkAutomation(demo, data, context).map((p) => `${p.code}${p.node ? `@${p.node}` : p.edge ? `@${p.edge}` : ''}`);

describe('FlowStudio automations', () => {
    it('reads the shape of a table diagram’s query: its row and its parameters', () => {
        const late = context.diagrams.find((d) => d.name === 'Late orders')!;
        const shape = queryShape(late.data);
        expect(expression.typeText(shape.row)).toBe('{ customer: text, email: text, order_id: number, ordered_at: datetime }');
        expect(shape.parameters).toEqual(['before']);
    });

    it('gives each step the steps that surely ran before it, and in a loop its item', () => {
        const data = copy();
        const scope = new AutomationScope(data.nodes, data.edges, context);
        const names = (id: string) => scope.namesOf(id);
        const fields = (schema: expression.Schema, name: string) => Object.keys((schema[name] as { fields: Record<string, unknown> }).fields);
        expect(fields(names('query1'), 'steps')).toEqual([]);
        expect(fields(names('decision1'), 'steps')).toEqual(['query1']);
        expect(fields(names('email1'), 'steps')).toEqual(['query1']);
        expect(expression.typeText(names('email1').item as expression.Type)).toBe('{ customer: text, email: text, order_id: number, ordered_at: datetime }');
        // After the loop, its body's steps are not sure to have run, and there is no item.
        expect(fields(names('set1'), 'steps')).toEqual(['query1']);
        expect(names('set1').item).toBeUndefined();
        expect(fields(names('end1'), 'vars')).toEqual(['sent']);
        expect(expression.typeText((names('end1').vars as { fields: Record<string, expression.Type> }).fields.sent)).toBe('number');
        expect(scope.bodyOf('forEach1')).toEqual(new Set(['email1']));
    });

    it('finds no problem in the demo', () => {
        expect(checkAutomation(demo, copy(), context)).toEqual([]);
    });

    it('finds what keeps an automation from running', () => {
        const data = copy();
        const node = (id: string) => data.nodes.find((n) => n.id === id)!;
        // A step no timer reaches, a way out that leads nowhere, a loop that does not come back.
        data.nodes.push({ id: 'http1', x: 0, y: 0, kind: 'http', text: 'Call', settings: { connection: 'nowhere', method: 'GET', path: '/' } });
        data.edges = data.edges.filter((edge) => edge.id !== 'email1.out' && edge.id !== 'decision1.no');
        node('timer1').settings.time = '25:00';
        node('email1').settings.subject = 'Order {{ item.orderId }}';
        node('set1').settings.value = 'steps.email1.sent';
        node('decision1').settings.condition = 'steps.query1.count';
        // By step, in their order; the end the No way led to is not reached either.
        expect(codes(data)).toEqual([
            'A007@timer1',
            'A005@decision1',
            'A008@decision1',
            'A009@forEach1',
            'A005@email1',
            'A008@email1',
            'A008@set1',
            'A004@end2',
            'A004@http1',
            'A005@http1',
            'A010@http1'
        ]);
        const texts = checkAutomation(demo, data, context).map((p) => p.text);
        expect(texts).toContain('Every morning: At is not written as it should be.');
        expect(texts).toContain('The No way of Any late orders? leads nowhere.');
        expect(texts.find((text) => text.startsWith('Tell the customer: Subject:'))).toContain('orderId');
        expect(texts).toContain('Call uses the connection nowhere, which the solution does not have.');
    });

    it('wants one timer, and says so of a step without a name', () => {
        const data = copy();
        data.nodes.push({ ...data.nodes[0], id: 'timer2', text: '' });
        data.edges.push({ id: 'timer2.out', source: 'timer2', sourcePort: 'out', target: 'query1', targetPort: 'in' });
        expect(codes(data)).toEqual(['A002@timer2', 'A011@timer2']);
        data.nodes = data.nodes.filter((n) => n.kind !== 'timer');
        expect(codes(data)[0]).toBe('A001');
    });

    it('gives every kind a schema its new step fits, but those that ask for a value first', () => {
        for (const type of Object.values(STEP_TYPES)) {
            const node: AutomationNode = { id: `${type.kind}1`, x: 0, y: 0, kind: type.kind, text: type.name(), settings: type.start() };
            expect(type.settings(node, context).type, type.kind).toBe('object');
            expect(typeof type.summary(node), type.kind).toBe('string');
        }
    });
});
