import { describe, expect, it } from 'vitest';
import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import type { FlowNode, FlowStepData, FlowStepKind } from '../../apps/docs/flowstudio/model/flow-node';
import type { TableColumn, TableNode } from '../../apps/docs/flowstudio/model/table-node';
import type { TablesData } from '../../apps/docs/flowstudio/model/tables-query';
import { sampleConnections } from '../../apps/docs/flowstudio/model/connection';
import { checkItem } from '../../apps/docs/flowstudio/rules/check-item';
import { checkTables } from '../../apps/docs/flowstudio/rules/table-rules';
import { checkWorkflow } from '../../apps/docs/flowstudio/rules/workflow-rules';

const item = { id: 'w', name: 'Flow' };
const step = (id: string, kind: FlowStepKind, data: FlowStepData = {}): FlowNode => ({ id, x: 0, y: 0, kind, text: id, data });
const link = (source: string, target: string, label?: string): DiagramEdge => ({ id: `${source}-${target}`, source, target, ...(label ? { label } : {}) });
const codes = (data: DiagramData, check = checkWorkflow) => check(item, data).map((p) => `${p.code}:${p.node ?? p.edge ?? ''}`);

/** A workflow with nothing to say about it. */
function good(): { nodes: FlowNode[]; edges: DiagramEdge[] } {
    return {
        nodes: [step('s', 'start'), step('t', 'task', { assignee: 'Ada', minutes: 5 }), step('d', 'decision'), step('w', 'wait', { minutes: 60 }), step('e', 'end')],
        edges: [link('s', 't'), link('t', 'd'), link('d', 'w', 'Later'), link('d', 'e', 'Now'), link('w', 'e')]
    };
}

describe('FlowStudio, the rules of a workflow', () => {
    it('find nothing in the demos, in a good workflow, or in an empty one', () => {
        const demos = sampleItems();
        const context = { connections: sampleConnections(), diagrams: demos.filter((d) => d.kind === 'tables').map((d) => ({ name: d.name, data: d.data })) };
        for (const demo of demos) expect(checkItem(demo, demo.data, context)).toEqual([]);
        expect(codes(good())).toEqual([]);
        expect(codes({ nodes: [] })).toEqual([]);
    });

    it('want one start and an end, and no connection into the start or out of an end', () => {
        const flow = good();
        flow.nodes.push(step('s2', 'start'));
        flow.edges.push(link('s2', 't'), link('e', 's'));
        expect(codes(flow)).toEqual(expect.arrayContaining(['W002:s2', 'W004:e-s', 'W005:e-s']));
        expect(codes({ nodes: [step('t', 'task', { assignee: 'A', minutes: 1 })], edges: [] })).toEqual(['W001:', 'W003:']);
    });

    it('find a step the start does not reach, and one that reaches no end', () => {
        const flow = good();
        flow.nodes.push(step('lost', 'task', { assignee: 'A', minutes: 1 }), step('stuck', 'task', { assignee: 'A', minutes: 1 }));
        flow.edges.push(link('lost', 'e'), link('t', 'stuck'));
        expect(codes(flow)).toEqual(['W006:lost', 'W007:stuck']);
    });

    it('want two ways out of a decision, each labelled, and a task given to someone for a time', () => {
        const flow = good();
        flow.edges.splice(flow.edges.findIndex((e) => e.id === 'd-w'), 1);
        flow.edges.find((e) => e.id === 'd-e')!.label = '';
        flow.nodes.find((n) => n.id === 't')!.data = {};
        flow.nodes.find((n) => n.id === 'w')!.text = ' ';
        const found = checkWorkflow(item, flow);
        expect(found.map((p) => `${p.code}:${p.node ?? p.edge}`)).toEqual(['W006:w', 'W010:t', 'W011:t', 'W008:d', 'W009:d-e', 'W012:w']);
        expect(found.find((p) => p.code === 'W008')).toMatchObject({ severity: 'error', text: 'The decision d has one way out; it needs two or more.', place: 'd', item: 'w', itemName: 'Flow' });
        expect(found.find((p) => p.code === 'W009')).toMatchObject({ severity: 'warning', place: 'd → e' });
    });
});

describe('FlowStudio, the rules of a diagram of tables', () => {
    const table = (id: string, columns: TableColumn[], text = id): TableNode => ({ id, x: 0, y: 0, kind: 'table', text, columns });
    const relation = (source: string, column: string, target: string, key = 'id'): DiagramEdge => ({ id: `${source}.${column}`, source, sourcePort: column, target, targetPort: key });

    it('want a primary key in each table, one name for each, and names SQL takes', () => {
        const data = {
            nodes: [
                table('a', [{ name: 'id', type: 'int' }]),
                table('b', [{ name: 'id', type: 'int', primaryKey: true }], 'A'),
                table('c', [], '2nd'),
                table('d', [{ name: 'id', type: 'int', primaryKey: true }, { name: 'ID', type: 'int' }, { name: 'my name', type: '' }])
            ],
            edges: []
        };
        expect(codes(data, checkTables)).toEqual(['T001:a', 'T002:b', 'T004:c', 'T007:c', 'T003:d', 'T004:d', 'T008:d']);
    });

    it('want a relation between columns of one type, to a key, and to columns that are there', () => {
        const data = {
            nodes: [
                table('customers', [{ name: 'id', type: 'int', primaryKey: true }, { name: 'email', type: 'varchar(200)' }]),
                table('orders', [{ name: 'id', type: 'int', primaryKey: true }, { name: 'customer_id', type: 'bigint' }, { name: 'email', type: 'VARCHAR (200)' }])
            ],
            edges: [relation('orders', 'customer_id', 'customers'), relation('orders', 'email', 'customers', 'email'), relation('orders', 'gone', 'customers')]
        };
        const found = checkTables(item, data);
        expect(found.map((p) => `${p.code}:${p.edge}`)).toEqual(['T005:orders.customer_id', 'T006:orders.email', 'T009:orders.gone']);
        expect(found[0]).toMatchObject({ text: 'The relation orders.customer_id → customers.id joins a column of type bigint to one of type int.', place: 'orders.customer_id → customers.id' });
    });

    it('find what keeps the query from being made: a table apart, a value or a parameter the filter cannot take, a column not there, a name twice, a sum of text', () => {
        const data: TablesData = {
            nodes: [
                table('a', [
                    { name: 'id', type: 'int', primaryKey: true, checked: true },
                    { name: 'label', type: 'text', checked: true, query: { summary: 'sum', alias: 'id' } }
                ]),
                table('b', [{ name: 'id', type: 'int', primaryKey: true, checked: true }, { name: 'note', type: 'text', query: { alias: '2nd' } }])
            ],
            edges: [],
            query: {
                where: {
                    and: [
                        { field: 'a.id', op: '>', value: 'x' },
                        { field: 'b.note', op: '=' },
                        { field: 'a.gone', op: '=', value: 1 },
                        { field: 'b.id', op: '=', value: { parameter: '2nd' } }
                    ]
                },
                having: { field: 'sum(a.label)', op: '>', value: 1 }
            }
        };
        expect(codes(data, checkTables)).toEqual(['T010:b', 'T013:a', 'T004:b', 'T011:a', 'T014:b', 'T015:a', 'T011:b', 'T012:a']);
        const found = checkTables(item, data);
        expect(found.find((p) => p.code === 'T010')).toMatchObject({ severity: 'error', text: 'The table b is in the query, but no relation joins it to a.' });
        expect(found.find((p) => p.code === 'T014')).toMatchObject({ severity: 'warning', place: 'b.note', text: 'A condition of WHERE on b.note has no value to compare with: it is left out.' });
        expect(found.find((p) => p.code === 'T015')).toMatchObject({ text: 'A condition of WHERE names a.gone, which is not there.' });
        // A summary the column no longer gives is not there either.
        (data.nodes[0] as TableNode).columns[1].query = { alias: 'id' };
        expect(codes(data, checkTables)).toContain('T015:a');
    });
});
