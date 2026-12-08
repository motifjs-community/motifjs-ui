import { describe, expect, it } from 'vitest';
import type { DiagramEdge } from '@motifx-community/ui';
import { sampleItems } from '../../apps/docs/flowstudio/data/sample-solution';
import type { TableColumn, TableNode, TableRelation } from '../../apps/docs/flowstudio/model/table-node';
import type { TablesData } from '../../apps/docs/flowstudio/model/tables-query';
import { sqlType } from '../../apps/docs/flowstudio/sql/schema-script';
import { sqlScript } from '../../apps/docs/flowstudio/sql/sql-script';
import { sql } from '@motifx-community/data';

const { writeSql } = sql;

const demo = (id: string) => sampleItems().find((item) => item.id === id)!;
const table = (id: string, columns: TableColumn[]): TableNode => ({ id, x: 0, y: 0, kind: 'table', text: id, columns });
const key = (name = 'id'): TableColumn => ({ name, type: 'int', primaryKey: true });
const relation = (source: string, column: string, target: string, targetColumn = 'id'): DiagramEdge => ({ id: `${source}.${column}`, source, sourcePort: column, target, targetPort: targetColumn });

describe('FlowStudio, the SQL of a diagram of tables', () => {
    it('writes the shop database, each table after the ones it names', () => {
        const item = demo('shop-database');
        expect(writeSql(sqlScript(item.name, item.data), 'schema')).toBe(`-- Shop database

CREATE TABLE customers (
    id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(200) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)
);

CREATE TABLE orders (
    id INT NOT NULL,
    customer_id INT NOT NULL,
    ordered_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (customer_id) REFERENCES customers (id)
);

CREATE TABLE categories (
    id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE products (
    id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (category_id) REFERENCES categories (id)
);

CREATE TABLE order_items (
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
);
`);
    });

    it('writes the library, a column that may be empty without NOT NULL', () => {
        const item = demo('library');
        expect(writeSql(sqlScript(item.name, item.data), 'schema')).toBe(`-- Library

CREATE TABLE authors (
    id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE books (
    id INT NOT NULL,
    author_id INT NOT NULL,
    title VARCHAR(300) NOT NULL,
    isbn VARCHAR(13) NOT NULL,
    published_on DATE,
    PRIMARY KEY (id),
    UNIQUE (isbn),
    FOREIGN KEY (author_id) REFERENCES authors (id)
);

CREATE TABLE members (
    id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(200) NOT NULL,
    joined_on DATE NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (email)
);

CREATE TABLE loans (
    id INT NOT NULL,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    loaned_on DATE NOT NULL,
    returned_on DATE,
    PRIMARY KEY (id),
    FOREIGN KEY (book_id) REFERENCES books (id),
    FOREIGN KEY (member_id) REFERENCES members (id)
);
`);
    });

    it('gives a tree that is plain data: its types by what they are, and the same again from JSON', () => {
        const item = demo('shop-database');
        const script = sqlScript(item.name, item.data);
        expect(script.version).toBe(1);
        expect(script.statements.map((s) => `${s.kind}:${s.kind === 'select' ? s.from : s.table}`)).toEqual(['createTable:customers', 'createTable:orders', 'createTable:categories', 'createTable:products', 'createTable:order_items', 'select:customers']);
        expect(script.statements[3]).toMatchObject({
            columns: [
                { name: 'id', type: { name: 'int' }, nullable: false },
                { name: 'category_id', type: { name: 'int' }, nullable: false },
                { name: 'name', type: { name: 'varchar', length: 200 }, nullable: false },
                { name: 'price', type: { name: 'decimal', precision: 10, scale: 2 }, nullable: false }
            ],
            foreignKeys: [{ columns: ['category_id'], references: { table: 'categories', columns: ['id'] } }]
        });
        expect(JSON.parse(JSON.stringify(script))).toEqual(script);
        expect([sqlType('VARCHAR (200)'), sqlType('numeric(8)'), sqlType('Integer'), sqlType('money'), sqlType(' ')]).toEqual([
            { name: 'varchar', length: 200 },
            { name: 'decimal', precision: 8, scale: 0 },
            { name: 'int' },
            { name: 'other', text: 'money' },
            null
        ]);
    });

    it('adds the foreign keys of a loop at the end, names a table itself in place, and joins a key of two columns', () => {
        const data = {
            nodes: [
                table('teams', [key(), { name: 'lead_id', type: 'int' }]),
                table('people', [key(), { name: 'team_id', type: 'int' }, { name: 'mentor_id', type: 'int', nullable: true }]),
                table('rooms', [key('building'), key('number')]),
                table('meetings', [key(), { name: 'building', type: 'int' }, { name: 'room', type: 'int' }, { name: 'notes', type: '' }])
            ],
            edges: [
                relation('teams', 'lead_id', 'people'),
                relation('people', 'team_id', 'teams'),
                relation('people', 'mentor_id', 'people'),
                relation('meetings', 'room', 'rooms', 'number'),
                relation('meetings', 'building', 'rooms', 'building')
            ]
        };
        const script = sqlScript('Office', data);
        // The loop is broken only where no table is ready: the tables out of it come first.
        expect(script.statements.map((s) => `${s.kind}:${s.kind === 'select' ? s.from : s.table}`)).toEqual(['createTable:rooms', 'createTable:meetings', 'createTable:teams', 'createTable:people', 'addForeignKey:teams']);
        const sql = writeSql(script, 'schema')!;
        expect(sql).toContain('    FOREIGN KEY (team_id) REFERENCES teams (id),\n    FOREIGN KEY (mentor_id) REFERENCES people (id)\n);');
        expect(sql).toContain('    mentor_id INT,\n');
        expect(sql).toContain('    notes NOT NULL,\n');
        expect(sql).toContain('    FOREIGN KEY (building, room) REFERENCES rooms (building, number)\n);');
        expect(sql.endsWith('\n\nALTER TABLE teams ADD FOREIGN KEY (lead_id) REFERENCES people (id);\n')).toBe(true);
    });
});

describe('FlowStudio, the query of a diagram of tables', () => {
    const query = (data: TablesData) => writeSql(sqlScript('Shop', data), 'query');

    it('writes the query of the shop database: its joins, the rows it takes, its groups and their order', () => {
        const item = demo('shop-database');
        expect(writeSql(sqlScript(item.name, item.data), 'query')).toBe(`-- Shop database

SELECT
    customers.name AS customer,
    SUM(order_items.quantity) AS items
FROM customers
    INNER JOIN orders ON orders.customer_id = customers.id
    INNER JOIN order_items ON order_items.order_id = orders.id
WHERE orders.status = 'shipped'
GROUP BY customers.name
ORDER BY items DESC, customer ASC;
`);
    });

    it('writes the query of the library, and none of a diagram where no column takes part', () => {
        const item = demo('library');
        expect(writeSql(sqlScript(item.name, item.data), 'query')).toBe(`-- Library

SELECT
    authors.name AS author,
    books.title
FROM authors
    INNER JOIN books ON books.author_id = authors.id
WHERE books.published_on IS NOT NULL
ORDER BY books.title ASC;
`);
        expect(query({ nodes: [table('a', [key()])], edges: [] })).toBeNull();
    });

    it('makes no query of filters and an order alone, with no column chosen', () => {
        const t = table('t', [{ ...key(), query: { sort: 'asc' } }, { name: 'open', type: 'boolean' }]);
        const kinds = (data: TablesData) => sqlScript('t', data).statements.map((s) => s.kind);
        expect(kinds({ nodes: [t], edges: [], query: { where: { field: 't.open', op: '=', value: true } } })).toEqual(['createTable']);
        t.columns[0].checked = true;
        expect(kinds({ nodes: [t], edges: [] })).toEqual(['createTable', 'select']);
    });

    it('joins through the tables on the way, left where the foreign key may be empty, as the relation says when it says', () => {
        const nodes = [
            table('customers', [key(), { name: 'name', type: 'text', checked: true }]),
            table('orders', [key(), { name: 'customer_id', type: 'int' }, { name: 'coupon_id', type: 'int', nullable: true }]),
            table('coupons', [key(), { name: 'code', type: 'text', checked: true }]),
            table('notes', [key(), { name: 'text', type: 'text', checked: true }])
        ];
        const edges: DiagramEdge[] = [relation('orders', 'customer_id', 'customers'), relation('orders', 'coupon_id', 'coupons')];
        expect(query({ nodes, edges })).toBe(`-- Shop

SELECT
    customers.name,
    coupons.code
FROM customers
    INNER JOIN orders ON orders.customer_id = customers.id
    LEFT JOIN coupons ON orders.coupon_id = coupons.id;
`);
        (edges[1] as TableRelation).join = 'inner';
        expect(query({ nodes, edges })).toContain('    INNER JOIN coupons ON orders.coupon_id = coupons.id;');
        // A table no relation joins is left out of the query; the rules tell it.
        expect(query({ nodes, edges })).not.toContain('notes');
    });

    it('names the result where two columns would have one name, sums with HAVING, groups, and takes a filter as its type does', () => {
        const nodes = [
            table('customers', [key(), { name: 'name', type: 'text', checked: true, query: { summary: 'group' } }]),
            table('products', [
                key(),
                { name: 'name', type: 'text', checked: true },
                { name: 'price', type: 'decimal(10, 2)', checked: true, query: { summary: 'avg' } },
                { name: 'stock', type: 'int' },
                { name: 'active', type: 'boolean', query: { sort: 'desc' } }
            ]),
            table('sales', [key(), { name: 'customer_id', type: 'int' }, { name: 'product_id', type: 'int' }])
        ];
        const edges: DiagramEdge[] = [relation('sales', 'customer_id', 'customers'), relation('sales', 'product_id', 'products')];
        // A value the type does not take leaves its condition out.
        const where = { and: [{ field: 'customers.name', op: 'startswith' as const, value: "O'B" }, { field: 'products.active', op: '=' as const, value: true }, { field: 'products.stock', op: '>=' as const, value: 'many' }] };
        const having = { field: 'avg(products.price)', op: '>' as const, value: 9.5 };
        expect(query({ nodes, edges, query: { where, having } })).toBe(`-- Shop

SELECT
    customers.name AS customers_name,
    products.name AS products_name,
    AVG(products.price) AS avg_price
FROM customers
    INNER JOIN sales ON sales.customer_id = customers.id
    INNER JOIN products ON sales.product_id = products.id
WHERE customers.name LIKE 'O''B%'
    AND products.active = TRUE
GROUP BY customers.name, products.name
HAVING AVG(products.price) > 9.5
ORDER BY products.active DESC;
`);
        const select = sqlScript('Shop', { nodes, edges, query: { where, having } }).statements.at(-1);
        expect(select).toMatchObject({ kind: 'select', having: { kind: 'compare', value: { kind: 'aggregate', name: 'avg' }, compare: '>', operands: [{ kind: 'literal', value: 9.5 }] } });
    });

    it('writes groups of conditions in brackets, lists, open ends, patterns, days, moments and parameters', () => {
        const nodes = [
            table('orders', [
                key(),
                { name: 'status', type: 'text' },
                { name: 'total', type: 'decimal(10, 2)' },
                { name: 'placed', type: 'date' },
                { name: 'at', type: 'timestamp' },
                { name: 'code', type: 'text' }
            ])
        ];
        nodes[0].columns[0].checked = true;
        const where = {
            or: [
                { and: [{ field: 'orders.status', op: 'in' as const, value: ['new', 'paid'] }, { field: 'orders.total', op: 'between' as const, value: [10, null] }] },
                { not: { field: 'orders.code', op: 'contains' as const, value: '50%_off' } },
                { field: 'orders.placed', op: '=' as const, value: '2026-01-31' },
                { field: 'orders.at', op: '<' as const, value: new Date(2026, 0, 31, 9, 5, 0) },
                { field: 'orders.total', op: '<' as const, value: { parameter: 'limit' } },
                { field: 'orders.code', op: 'startswith' as const, value: { parameter: 'prefix' } },
                { field: 'orders.status', op: 'isblank' as const }
            ]
        };
        expect(query({ nodes, edges: [], query: { where } })).toBe(`-- Shop

SELECT
    orders.id
FROM orders
WHERE (orders.status IN ('new', 'paid') AND orders.total >= 10)
    OR NOT (orders.code LIKE '%50\\%\\_off%' ESCAPE '\\')
    OR orders.placed = DATE '2026-01-31'
    OR orders.at < TIMESTAMP '2026-01-31 09:05:00'
    OR orders.total < :limit
    OR orders.code LIKE :prefix || '%'
    OR orders.status IS NULL;
`);
        const select = sqlScript('Shop', { nodes, edges: [], query: { where } }).statements.at(-1);
        expect(select).toMatchObject({ where: { kind: 'or', items: [{ kind: 'and' }, { kind: 'not' }, {}, {}, { operands: [{ kind: 'parameter', name: 'limit' }] }, {}, {}] } });
        // A condition without its value is left out, and a group of one is that one.
        expect(query({ nodes, edges: [], query: { where: { and: [{ field: 'orders.status', op: '=' }, { field: 'orders.total', op: '>', value: 5 }] } } })).toContain('WHERE orders.total > 5;');
    });

    it('takes into the query the tables its filters name, through the tables on the way', () => {
        const nodes = [
            table('customers', [key(), { name: 'name', type: 'text', checked: true }]),
            table('orders', [key(), { name: 'customer_id', type: 'int' }]),
            table('lines', [key(), { name: 'order_id', type: 'int' }, { name: 'quantity', type: 'int' }])
        ];
        const edges: DiagramEdge[] = [relation('orders', 'customer_id', 'customers'), relation('lines', 'order_id', 'orders')];
        const sql = query({ nodes, edges, query: { where: { field: 'lines.quantity', op: '>', value: 2 } } });
        expect(sql).toContain('    INNER JOIN orders ON orders.customer_id = customers.id\n    INNER JOIN lines ON lines.order_id = orders.id\nWHERE lines.quantity > 2;');
    });
});
