import { describe, expect, it } from 'vitest';
import type { DiagramEdge, DiagramNode } from '@motifx-community/ui';
import type { ItemEditor } from '../../apps/docs/flowstudio/documents/ItemEditor';
import { addRelation, editColumn, moveColumn, relationProblem, removeColumn, renameTable, syncForeignKeys, tableOf } from '../../apps/docs/flowstudio/documents/tables';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';

/** The parts of a document of tables that the tables' code reads and changes, without a diagram on a page. */
function shop() {
    const data = sampleItems().find((item) => item.id === 'shop-database')!.data;
    const nodes = data.nodes as DiagramNode[];
    const edges = data.edges as DiagramEdge[];
    let steps = 0;
    const editor = {
        nodes,
        edges,
        query: { where: data.query?.where ?? null, having: null },
        state: { nodes: [] as string[], edges: [] as string[] },
        edge: (id: string) => edges.find((edge) => edge.id === id),
        changeAll: (mutate: () => void) => {
            mutate();
            steps++;
        },
        diagram: { select: () => {} }
    } as unknown as ItemEditor;
    return { editor, nodes, edges, steps: () => steps };
}

describe('FlowStudio, the tables of a diagram', () => {
    it('marks a column a foreign key while a relation starts from it', () => {
        const { editor, nodes, edges } = shop();
        const orders = tableOf(editor, 'orders')!;
        delete orders.columns[1].foreignKey;
        orders.columns[2].foreignKey = true;
        expect(syncForeignKeys(nodes, edges)).toBe(true);
        expect(orders.columns.map((c) => !!c.foreignKey)).toEqual([false, true, false, false]);
        expect(syncForeignKeys(nodes, edges)).toBe(false);
    });

    it('gives a column renamed to the relations that name it, and keeps two columns from sharing a name', () => {
        const { editor, edges } = shop();
        expect(editColumn(editor, 'orders', 'customer_id', { name: ' buyer_id ' })).toBeNull();
        expect(edges.find((edge) => edge.id === 'orders.customer_id')).toMatchObject({ sourcePort: 'buyer_id' });
        expect(editColumn(editor, 'customers', 'id', { name: 'key' })).toBeNull();
        expect(edges.find((edge) => edge.id === 'orders.customer_id')).toMatchObject({ targetPort: 'key' });
        expect(editColumn(editor, 'orders', 'status', { name: 'BUYER_ID' })).toBe('Another column of the table has this name.');
        expect(editColumn(editor, 'orders', 'status', { name: ' ' })).toBe('Give it a name.');
        expect(editColumn(editor, 'orders', 'status', { primaryKey: true, nullable: false })).toBeNull();
        expect(tableOf(editor, 'orders')!.columns.find((c) => c.name === 'status')).toEqual({ name: 'status', type: 'varchar(20)', primaryKey: true });
        // The filter of the query that names a column names it again once it is renamed.
        expect(editColumn(editor, 'orders', 'status', { name: 'state' })).toBeNull();
        expect(editor.query.where).toEqual({ field: 'orders.state', op: '=', value: 'shipped' });
        expect(editColumn(editor, 'orders', 'state', { name: 'status' })).toBeNull();
    });

    it('takes a column away with its relations, and moves one up and down', () => {
        const { editor, edges } = shop();
        removeColumn(editor, 'order_items', 'product_id');
        expect(edges.map((edge) => edge.id)).toEqual(['orders.customer_id', 'order_items.order_id', 'products.category_id']);
        moveColumn(editor, 'orders', 'status', -1);
        expect(tableOf(editor, 'orders')!.columns.map((c) => c.name)).toEqual(['id', 'customer_id', 'status', 'ordered_at']);
        moveColumn(editor, 'orders', 'id', -1);
        expect(tableOf(editor, 'orders')!.columns[0].name).toBe('id');
    });

    it('relates a column to a key once, and not to itself', () => {
        const { editor, edges } = shop();
        const spec = { source: 'orders', sourceColumn: 'customer_id', target: 'customers', targetColumn: 'id', many: 'zero-or-many' as const };
        expect(relationProblem(editor, spec)).toBe('These columns are related already.');
        expect(relationProblem(editor, { ...spec, source: 'customers', sourceColumn: 'id' })).toBe('A column cannot name itself.');
        expect(relationProblem(editor, { ...spec, sourceColumn: 'nothing' })).toBe('Choose a column on both sides.');
        expect(addRelation(editor, { ...spec, sourceColumn: 'status', many: 'one-or-many' })).toBeNull();
        expect(edges.at(-1)).toMatchObject({ source: 'orders', sourcePort: 'status', target: 'customers', targetPort: 'id', sourceMarker: 'one-or-many', targetMarker: 'one' });
        expect(tableOf(editor, 'orders')!.columns.find((c) => c.name === 'status')!.foreignKey).toBe(true);
    });

    it('names a table only once, whatever its case', () => {
        const { editor, steps } = shop();
        expect(renameTable(editor, 'orders', 'CUSTOMERS')).toBe('Another table has this name.');
        expect(renameTable(editor, 'orders', 'orders')).toBeNull();
        expect(steps()).toBe(0);
        expect(renameTable(editor, 'orders', 'purchases')).toBeNull();
        expect(tableOf(editor, 'orders')!.text).toBe('purchases');
    });
});
