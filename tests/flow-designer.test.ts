import { expression } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { define, flowOf, namesOf, problemsOf, runFlow, stepsBefore, wayOf, type Flow, type FlowDefinition } from '../apps/docs/pages/diagram/examples/DesignerFlow';
import { STEPS, type StepKind, type StepNode } from '../apps/docs/pages/diagram/examples/DesignerSteps';

/** The flow designer of the docs guide (`/diagram/designer`): what its code does, and a kind written as the guide says. */

const step = (id: string, kind: string, settings: Record<string, unknown>): StepNode => ({ id, x: 0, y: 0, kind, text: STEPS[kind].title, settings });

const sample = (): Flow => ({
    nodes: [
        step('orders1', 'orders', { state: 'open' }),
        step('discount1', 'discount', { amount: 'sum(steps.orders1.rows, r => r.total)', percent: 10 }),
        step('message1', 'message', { text: '{{ count(steps.orders1.rows) }} orders, {{ steps.discount1.amount }} in all.' })
    ],
    edges: [wayOf('orders1', 'discount1'), wayOf('discount1', 'message1')]
});

async function ran(flow: Flow) {
    const shown: string[] = [];
    const given = await runFlow(define(flow), { pause: 0, show: (id, status, text) => shown.push(`${id}:${status}${text ? `:${text}` : ''}`) });
    return { shown, given };
}

const kinds = Object.keys(STEPS);
afterEach(() => {
    for (const name of Object.keys(STEPS)) if (!kinds.includes(name)) delete STEPS[name];
});

describe('the flow designer of the guide', () => {
    it('gives a step the steps before it, nearest first, with the types of what they give', () => {
        const flow = sample();
        expect(stepsBefore(flow, 'message1').map((node) => node.id)).toEqual(['discount1', 'orders1']);
        expect(stepsBefore(flow, 'orders1')).toEqual([]);
        expect(expression.typeText(namesOf(flow, 'discount1').steps as expression.Type)).toBe('{ orders1: { rows: list<{ customer: text, total: number }> } }');
        // A way that comes back to itself ends there.
        flow.edges.push(wayOf('message1', 'orders1'));
        expect(stepsBefore(flow, 'message1').map((node) => node.id)).toEqual(['discount1', 'orders1', 'message1']);
    });

    it('runs, each step with what the ones before it gave', async () => {
        const { shown, given } = await ran(sample());
        expect(shown).toEqual(['orders1:running', 'orders1:done', 'discount1:running', 'discount1:done', 'message1:running', 'message1:done']);
        expect(given.discount1).toEqual({ amount: 180, saved: 20 });
        expect(given.message1).toEqual({ text: '2 orders, 180 in all.' });
    });

    it('says what keeps it from running: the ways, the settings, the expressions', () => {
        expect(problemsOf(sample())).toEqual([]);
        const flow = sample();
        flow.edges.shift();
        flow.nodes[0].settings.state = 'lost';
        flow.nodes[1].settings.percent = 95;
        expect(problemsOf(flow).map((p) => p.node)).toEqual(['orders1', 'discount1', 'discount1', 'discount1', 'message1']);
        expect(problemsOf(flow).map((p) => p.text)).toContain('Discount: Nothing leads to it.');
        expect(problemsOf(flow).some((p) => p.text.startsWith('Discount: Amount: ') && p.text.includes('orders1'))).toBe(true);
        // An expression of another type than the one wanted.
        const typed = sample();
        typed.nodes[1].settings.amount = 'first(steps.orders1.rows)?.customer';
        expect(problemsOf(typed)).toHaveLength(1);
    });

    it('keeps the flow in a definition, and reads it back the same', () => {
        const definition = define(sample());
        expect(JSON.stringify(definition)).not.toMatch(/"x":|"y":|status/);
        const amount = definition.steps[1].settings.amount as expression.Tree;
        expect([amount.version, amount.source, amount.root.kind]).toEqual([1, 'sum(steps.orders1.rows, r => r.total)', 'call']);
        const read = JSON.parse(JSON.stringify(definition)) as FlowDefinition;
        expect(define(flowOf(read))).toEqual(definition);
    });

    it('ends at a step that fails, with its reason', async () => {
        const flow = sample();
        flow.nodes[1].settings.amount = '10 / (count(steps.orders1.rows) - 2)';
        const { shown, given } = await ran(flow);
        expect(shown.at(-1)).toBe('discount1:error:A division by zero.');
        expect(Object.keys(given)).toEqual(['orders1']);
    });

    it('takes a kind written as the guide says, with nothing else changed', async () => {
        // The five parts of the guide, in their order: settings, what it gives, ports, work, and its entry.
        const largest: StepKind = {
            title: 'Largest',
            icon: 'chart',
            ports: STEPS.discount.ports,
            settings: {
                type: 'object',
                required: ['list'],
                properties: {
                    list: { type: 'string', title: 'List', 'x-editor': 'expression', 'x-editorProps': { expect: 'list<{ total: number, * }>' } },
                    least: { type: 'number', title: 'At least', minimum: 0, default: 0 }
                }
            },
            gives: expression.type('{ total: number, found: boolean }'),
            line: (settings) => `At least ${Number(settings.least)}`,
            run: (settings) => {
                const totals = (settings.list as { total: number }[]).map((row) => row.total).filter((total) => total >= (settings.least as number));
                return { total: totals.length ? Math.max(...totals) : 0, found: totals.length > 0 };
            }
        };
        STEPS.largest = largest;
        const flow = sample();
        flow.nodes.splice(1, 1, step('largest1', 'largest', { list: 'steps.orders1.rows', least: 100 }));
        flow.nodes[2].settings.text = 'The largest is {{ steps.largest1.total }}.';
        flow.edges = [wayOf('orders1', 'largest1'), wayOf('largest1', 'message1')];
        expect(problemsOf(flow)).toEqual([]);
        expect(expression.typeText(namesOf(flow, 'message1').steps as expression.Type)).toBe('{ largest1: { total: number, found: boolean }, orders1: { rows: list<{ customer: text, total: number }> } }');
        expect((await ran(flow)).given).toMatchObject({ largest1: { total: 120, found: true }, message1: { text: 'The largest is 120.' } });
        expect(define(flowOf(define(flow)))).toEqual(define(flow));
        // What its schema and its type say is checked: a field that is not there, a setting out of its bounds.
        flow.nodes[2].settings.text = '{{ steps.largest1.sum }}';
        flow.nodes[1].settings.least = -1;
        expect(problemsOf(flow).map((p) => p.node)).toEqual(['largest1', 'message1']);
    });
});
