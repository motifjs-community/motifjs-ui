import { expression } from '@motifx-community/data';
import type { DiagramEdge } from '@motifx-community/ui';
import { describe, expect, it } from 'vitest';
import type { AutomationContext, AutomationNode } from '../../apps/docs/flowstudio/automation/automation-node';
import { automationDefinition, isDefinition, isTree, readDefinition, writeDefinition, type AutomationDefinition } from '../../apps/docs/flowstudio/automation/definition';
import { sampleRows } from '../../apps/docs/flowstudio/automation/sample-rows';
import { AutomationRun } from '../../apps/docs/flowstudio/automation/simulation';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import { sampleConnections } from '../../apps/docs/flowstudio/model/connection';
import type { SolutionItem } from '../../apps/docs/flowstudio/model/solution-item';
import type { TablesData } from '../../apps/docs/flowstudio/model/tables-query';
import { checkAutomation } from '../../apps/docs/flowstudio/rules/automation-rules';

const items = sampleItems();
const demos = items.filter((item) => item.kind === 'automation');
const context: AutomationContext = {
    connections: sampleConnections(),
    diagrams: items.filter((item) => item.kind === 'tables').map((item) => ({ name: item.name, data: item.data as TablesData }))
};
const NOW = new Date('2026-03-02T06:00:00Z');

const demo = (id: string): SolutionItem => JSON.parse(JSON.stringify(demos.find((item) => item.id === id))) as SolutionItem;
const define = (item: SolutionItem) => automationDefinition(item, item.data, context)!;
const stepOf = (definition: AutomationDefinition, id: string) => definition.steps.find((step) => step.id === id)!;

/** Runs a definition to its end: the steps it did, in their order. */
function runToEnd(definition: AutomationDefinition): { run: AutomationRun; did: string[] } {
    const run = new AutomationRun(definition, NOW);
    const did: string[] = [];
    for (let k = 0; k < 200 && !run.over; k++) {
        did.push(run.at.id);
        const port = run.perform();
        if (port !== null && !run.go(port)) throw new Error(`${run.at.id}.${port} leads nowhere`);
    }
    return { run, did };
}

describe('FlowStudio, the definition of an automation', () => {
    it('is the same again when it is read and made once more, for every demo', () => {
        expect(demos.map((item) => item.id)).toEqual(['late-order-reminders', 'weekly-sales', 'shipment-check']);
        for (const item of demos) {
            const text = writeDefinition(define(item));
            expect(isDefinition(text)).toBe(true);
            const read = readDefinition(text);
            if ('problem' in read) throw new Error(read.problem);
            const [back] = read.items;
            expect(back.placed, item.id).toBe(false);
            expect(writeDefinition(define(back)), item.id).toBe(text);
            // What is read is an automation the rules find nothing wrong with, its connections known by their names.
            expect(checkAutomation(back, back.data, context), item.id).toEqual([]);
            for (const connection of read.connections) expect(context.connections.some((c) => c.name === connection.name && c.type === connection.type)).toBe(true);
        }
    });

    it('holds what runs and nothing of the look', () => {
        const item = demo('late-order-reminders');
        const plain = writeDefinition(define(item));
        // Moved, reordered, marked by a run, with a setting another way of the timer left: it is the same.
        item.data.nodes.reverse();
        item.data.edges!.reverse();
        for (const node of item.data.nodes as AutomationNode[]) {
            Object.assign(node, { x: 400, y: 80, status: 'done', statusText: '3 rows', cssClass: 'red' });
            if (node.kind === 'timer') node.settings.weekday = '3';
        }
        for (const edge of item.data.edges!) Object.assign(edge, { path: 'curve', cssClass: 'fs-run-passed', animated: true });
        expect(writeDefinition(define(item))).toBe(plain);
        for (const word of ['"x"', '"cssClass"', '"status":', '"path": "curve"', 'weekday']) expect(plain).not.toContain(word);
    });

    it('gives the trigger, the steps as the ways lead to them, the transitions by their ports, the variables and the connections', () => {
        const definition = define(demo('late-order-reminders'));
        expect(definition.trigger).toBe('timer1');
        expect(definition.steps.map((step) => step.id)).toEqual(['timer1', 'query1', 'decision1', 'forEach1', 'end2', 'email1', 'set1', 'end1']);
        expect(definition.transitions).toContainEqual({ from: 'email1', port: 'out', to: 'forEach1', toPort: 'next' });
        expect(definition.variables).toEqual([{ name: 'sent', type: { name: 'number' } }]);
        expect(definition.connections).toEqual([
            { name: 'shop-db', type: 'database' },
            { name: 'sales-mail', type: 'email' }
        ]);
    });

    it('keeps an expression as its tree, a query as its SQL tree, and the type of what a step gives', () => {
        const definition = define(demo('late-order-reminders'));
        const query = stepOf(definition, 'query1');
        expect(isTree((query.settings.parameters as Record<string, unknown>).before)).toBe(true);
        expect(query.query).toMatchObject({ kind: 'select', from: 'customers', joins: [{ table: 'orders' }] });
        expect(expression.typeText(query.output!)).toBe('{ rows: list<{ customer: text, email: text, order_id: number, ordered_at: datetime }>, count: number }');
        const subject = stepOf(definition, 'email1').settings.subject;
        expect(isTree(subject) && subject.root.kind).toBe('template');
        expect(stepOf(definition, 'decision1').output).toBeNull();
        // Left empty, a setting is its default, or is not there.
        const item = demo('shipment-check');
        const call = (item.data.nodes as AutomationNode[]).find((node) => node.id === 'http1')!;
        delete call.settings.method;
        call.settings.body = '  ';
        const settings = stepOf(define(item), 'http1').settings;
        expect(settings.method).toBe('GET');
        expect('body' in settings).toBe(false);
    });

    it('makes none of an automation with no timer', () => {
        const item = demo('late-order-reminders');
        item.data.nodes = item.data.nodes.filter((node) => node.kind !== 'timer');
        expect(automationDefinition(item, item.data, context)).toBeNull();
    });

    it('says why a file gives no automation', () => {
        const definition = define(demo('late-order-reminders'));
        const file = (patch: Record<string, unknown>) => readDefinition(JSON.stringify({ ...definition, ...patch }));
        expect(readDefinition('{ no')).toEqual({ problem: 'It is not a JSON file.' });
        expect(isDefinition('{ no')).toBe(false);
        expect(isDefinition('{ "format": "flowstudio" }')).toBe(false);
        expect(file({ format: 'other' })).toEqual({ problem: 'It is not the definition of an automation.' });
        expect(file({ version: 2 })).toEqual({ problem: 'It was written by a newer FlowStudio.' });
        const [first] = definition.steps;
        for (const steps of [[first, first], [{ ...first, id: 'a b' }], [{ ...first, kind: 'constructor' }], [{ ...first, name: 3 }], [null]]) {
            expect(file({ steps, transitions: [] })).toEqual({ problem: 'A step in it cannot be read.' });
        }
        const [way] = definition.transitions;
        for (const transitions of [[way, way], [{ ...way, to: 'nowhere' }], [{ ...way, port: 1 }]]) expect(file({ transitions })).toEqual({ problem: 'A transition in it cannot be read.' });
    });
});

describe('FlowStudio, a run of an automation', () => {
    it('brings every demo to its end, its emails filled in', () => {
        for (const item of demos) {
            const { run } = runToEnd(define(item));
            expect(run.failed, item.id).toBeNull();
            expect(run.at.kind, item.id).toBe('end');
            expect(run.emails.length, item.id).toBeGreaterThan(0);
            for (const email of run.emails) {
                expect(email.to.every((address) => /^[^@\s]+@example\.com$/.test(address)), item.id).toBe(true);
                expect(`${email.subject}${email.body}`, item.id).not.toMatch(/\{\{|\}\}|undefined|null|\[object/);
                expect(email.subject.length).toBeGreaterThan(0);
            }
        }
    });

    it('goes round a loop once for each item, and reads the item, the steps, the variables and the trigger', () => {
        const { run, did } = runToEnd(define(demo('late-order-reminders')));
        expect(did).toEqual(['timer1', 'query1', 'decision1', 'forEach1', 'email1', 'forEach1', 'email1', 'forEach1', 'email1', 'forEach1', 'set1', 'end1']);
        expect(run.steps).toBe(12);
        expect(run.results.get('query1')).toMatchObject({ text: '3 rows', times: 1, output: { count: 3 } });
        expect((run.results.get('query1')!.input.parameters as { before: Date }).before.toISOString()).toBe('2026-02-23T06:00:00.000Z');
        expect(run.results.get('email1')).toMatchObject({ times: 3, text: '3 written', output: { sent: true, to: ['mira.novak@example.com'] } });
        expect(run.results.get('forEach1')!.text).toBe('3 items');
        expect(run.results.get('set1')).toMatchObject({ input: { value: 3 }, text: 'sent = 3' });
        expect(run.emails[0]).toEqual({
            to: ['elif.kaya@example.com'],
            subject: 'Your order 1001 is late',
            body: 'Dear Elif Kaya,\nYour order of 20 February 2026 is late. We are on it and will write again when it is on its way.'
        });
        expect(run.followed.has('decision1.yes')).toBe(true);
        expect(run.followed.has('decision1.no')).toBe(false);
    });

    it('takes both ways of a decision in a loop, and gives the sample answers', () => {
        const { run, did } = runToEnd(define(demo('shipment-check')));
        expect(did.filter((id) => id === 'email1')).toHaveLength(2);
        expect(did.filter((id) => id === 'http1')).toHaveLength(3);
        expect(run.results.get('http1')).toMatchObject({ input: { method: 'GET', path: '/shipments/1003' }, output: { status: 200, body: { state: 'waiting', place: 'Ankara' } }, text: '200' });
        expect(run.results.get('http2')!.input).toEqual({ method: 'POST', path: '/checks', headers: { 'X-Source': 'shipment check' }, body: { asked: 3, at: NOW } });
        expect(run.emails.map((email) => email.subject)).toEqual(['Order 1002 is stuck in Ankara', 'Order 1003 is stuck in Ankara']);
    });

    it('goes past a loop over no item, and takes No of a condition that is null', () => {
        const item = demo('late-order-reminders');
        const node = (id: string) => (item.data.nodes as AutomationNode[]).find((n) => n.id === id)!;
        node('forEach1').settings.list = 'filter(steps.query1.rows, r => r.order_id > 5000)';
        const { run, did } = runToEnd(define(item));
        expect(did).toEqual(['timer1', 'query1', 'decision1', 'forEach1', 'set1', 'end1']);
        expect(run.emails).toEqual([]);
        node('decision1').settings.condition = 'first(filter(steps.query1.rows, r => r.order_id > 5000))?.order_id > 1';
        expect(runToEnd(define(item)).did.at(-1)).toBe('end2');
    });

    it('stops where a step fails and says which setting it was', () => {
        const item = demo('late-order-reminders');
        const node = (id: string) => (item.data.nodes as AutomationNode[]).find((n) => n.id === id)!;
        node('email1').settings.subject = '{{ 10 / index }}';
        const { run } = runToEnd(define(item));
        expect(run.failed?.id).toBe('email1');
        const result = run.results.get('email1')!;
        expect(result.error).toBe('Subject: A division by zero.');
        // What was worked out before it is there.
        expect(result.input).toEqual({ to: 'elif.kaya@example.com' });
        expect(result.output).toBeUndefined();
        // An address that is none; a list that is no list, of an answer whose shape is not known.
        node('email1').settings.subject = 'Late';
        node('email1').settings.to = "' '";
        expect(runToEnd(define(item)).run.results.get('email1')!.error).toBe('To: There is no address.');
        const check = demo('shipment-check');
        (check.data.nodes as AutomationNode[]).find((n) => n.id === 'http2')!.settings.headers = 'steps.http1.body.state';
        expect(runToEnd(define(check)).run.results.get('http2')!.error).toBe('Headers: The expression gives text; { * } is wanted here.');
        (check.data.nodes as AutomationNode[]).find((n) => n.id === 'forEach1')!.settings.list = 'trigger';
        expect(runToEnd(define(check)).run.results.get('forEach1')!.error).toMatch(/^List: .*object/);
    });

    it('leaves the loops a way out of them leaves, and starts a loop come to again anew', () => {
        const node = (id: string, kind: AutomationNode['kind'], settings: Record<string, unknown> = {}): AutomationNode => ({ id, x: 0, y: 0, kind, text: id, settings });
        const way = (source: string, sourcePort: string, target: string, targetPort = 'in'): DiagramEdge => ({ id: `${source}.${sourcePort}`, source, sourcePort, target, targetPort });
        const data = {
            nodes: [
                node('timer1', 'timer', { every: 'day', time: '08:00', timeZone: 'UTC' }),
                node('outer', 'forEach', { list: "['a', 'b']" }),
                node('inner', 'forEach', { list: '[1, 2, 3]' }),
                node('seen', 'set', { variable: 'last', value: 'item' }),
                node('stop', 'decision', { condition: 'item = 2' }),
                node('end1', 'end')
            ],
            edges: [
                way('timer1', 'out', 'outer'),
                way('outer', 'each', 'inner'),
                way('inner', 'each', 'seen'),
                way('seen', 'out', 'stop'),
                // Out of the inner loop, on to the next item of the outer one.
                way('stop', 'yes', 'outer', 'next'),
                way('stop', 'no', 'inner', 'next'),
                way('inner', 'done', 'outer', 'next'),
                way('outer', 'done', 'end1')
            ]
        };
        const item: SolutionItem = { id: 'loops', kind: 'automation', name: 'Loops', description: '', placed: false, data };
        expect(checkAutomation(item, data, context)).toEqual([]);
        const { run, did } = runToEnd(define(item));
        expect(did.filter((id) => id === 'seen')).toHaveLength(4);
        expect(did.at(-1)).toBe('end1');
        expect(run.results.get('outer')).toMatchObject({ times: 3, text: '2 items' });
    });

    it('gives sample rows of the type of a query, the same each time', () => {
        const type = expression.type('{ id: number, name: text, email: text, open: boolean, day: date, at: datetime, tags: list<text> }');
        const rows = sampleRows(type, NOW) as Record<string, unknown>[];
        expect(rows).toHaveLength(3);
        expect(rows[0]).toMatchObject({ id: 1001, name: 'Elif Kaya', email: 'elif.kaya@example.com', open: true });
        expect(String(rows[1].day)).toBe('2026-02-17');
        expect((rows[2].at as Date) < NOW).toBe(true);
        expect(sampleRows(type, NOW)).toEqual(rows);
    });
});
