import { data } from '@motifx-community/data';
import type { DiagramEdge } from '@motifx-community/ui';
import type { AutomationNode, AutomationStepKind } from '../automation/automation-node';
import { CULTURE, t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import type { SolutionItem } from '../model/solution-item';
import type { TableColumn, TableNode } from '../model/table-node';

/** A step; the layout places it the first time its workflow shows. */
function step(id: string, kind: FlowStepKind, text: string, data: FlowStepData = {}): FlowNode {
    return { id, x: 0, y: 0, kind, text: t(text), data: data.assignee ? { ...data, assignee: t(data.assignee) } : data };
}

function link(source: string, target: string, label?: string): DiagramEdge {
    return label ? { id: `${source}-${target}`, source, target, label: t(label) } : { id: `${source}-${target}`, source, target };
}

/** A table, with a box before each column for the query. */
function table(id: string, columns: TableColumn[]): TableNode {
    return { id, x: 0, y: 0, kind: 'table', text: id, checkable: true, columns };
}

/** A relation from a foreign key to the key it names: many rows on its side, one on the other. */
function relation(source: string, column: string, target: string, many: 'zero-or-many' | 'one-or-many' = 'zero-or-many'): DiagramEdge {
    return { id: `${source}.${column}`, source, sourcePort: column, target, targetPort: 'id', sourceMarker: many, targetMarker: 'one' };
}

const key = (name = 'id'): TableColumn => ({ name, type: 'int', primaryKey: true });

function orderApproval(): SolutionItem {
    return {
        id: 'order-approval',
        kind: 'workflow',
        name: t('Order approval'),
        description: t('An order over 1,000 waits for a manager before the customer hears back.'),
        placed: false,
        data: {
            nodes: [
                step('received', 'start', 'Order received'),
                step('check', 'task', 'Check the order', { assignee: 'Sales', minutes: 10 }),
                step('amount', 'decision', 'Over 1,000?'),
                step('approval', 'task', 'Manager approval', { assignee: 'Manager', minutes: 30 }),
                step('approved', 'decision', 'Approved?'),
                step('confirm', 'task', 'Confirm to the customer', { assignee: 'Sales', minutes: 5 }),
                step('reject', 'task', 'Tell the customer', { assignee: 'Sales', minutes: 5 }),
                step('confirmed', 'end', 'Order confirmed'),
                step('declined', 'end', 'Order declined')
            ],
            edges: [
                link('received', 'check'),
                link('check', 'amount'),
                link('amount', 'approval', 'Yes'),
                link('amount', 'confirm', 'No'),
                link('approval', 'approved'),
                link('approved', 'confirm', 'Yes'),
                link('approved', 'reject', 'No'),
                link('confirm', 'confirmed'),
                link('reject', 'declined')
            ]
        }
    };
}

function customerOnboarding(): SolutionItem {
    return {
        id: 'customer-onboarding',
        kind: 'workflow',
        name: t('Customer onboarding'),
        description: t('From a signed contract to a first call, with a reminder until the customer signs in.'),
        placed: false,
        data: {
            nodes: [
                step('signed', 'start', 'Contract signed'),
                step('account', 'task', 'Create the account', { assignee: 'IT', minutes: 15 }),
                step('welcome', 'task', 'Send the welcome email', { assignee: 'Support', minutes: 5 }),
                step('first-sign-in', 'wait', 'Wait for the first sign-in', { minutes: 1440 }),
                step('signed-in', 'decision', 'Signed in?'),
                step('reminder', 'task', 'Send a reminder', { assignee: 'Support', minutes: 5 }),
                step('call', 'task', 'Onboarding call', { assignee: 'Success team', minutes: 45 }),
                step('onboarded', 'end', 'Customer onboarded')
            ],
            edges: [
                link('signed', 'account'),
                link('account', 'welcome'),
                link('welcome', 'first-sign-in'),
                link('first-sign-in', 'signed-in'),
                link('signed-in', 'call', 'Yes'),
                link('signed-in', 'reminder', 'No'),
                link('reminder', 'first-sign-in'),
                link('call', 'onboarded')
            ]
        }
    };
}

function incidentResponse(): SolutionItem {
    return {
        id: 'incident-response',
        kind: 'workflow',
        name: t('Incident response'),
        description: t('A critical incident is mitigated until it is resolved; a minor one becomes a ticket.'),
        placed: false,
        data: {
            nodes: [
                step('reported', 'start', 'Incident reported'),
                step('triage', 'task', 'Triage', { assignee: 'On-call engineer', minutes: 10 }),
                step('severity', 'decision', 'Severity'),
                step('page', 'task', 'Page the team', { assignee: 'On-call engineer', minutes: 5 }),
                step('mitigate', 'task', 'Mitigate', { assignee: 'Engineering', minutes: 60 }),
                step('resolved', 'decision', 'Resolved?'),
                step('escalate', 'task', 'Escalate', { assignee: 'Engineering manager', minutes: 15 }),
                step('postmortem', 'task', 'Write the postmortem', { assignee: 'Engineering', minutes: 120 }),
                step('closed', 'end', 'Incident closed'),
                step('ticket', 'task', 'Open a ticket', { assignee: 'Support', minutes: 10 }),
                step('queued', 'end', 'Ticket queued')
            ],
            edges: [
                link('reported', 'triage'),
                link('triage', 'severity'),
                link('severity', 'page', 'Critical'),
                link('severity', 'ticket', 'Minor'),
                link('page', 'mitigate'),
                link('mitigate', 'resolved'),
                link('resolved', 'postmortem', 'Yes'),
                link('resolved', 'escalate', 'No'),
                link('escalate', 'mitigate'),
                link('postmortem', 'closed'),
                link('ticket', 'queued')
            ]
        }
    };
}

function shopDatabase(): SolutionItem {
    return {
        id: 'shop-database',
        kind: 'tables',
        name: t('Shop database'),
        description: t('Customers, their orders and the products in them.'),
        placed: false,
        data: {
            nodes: [
                table('customers', [key(), { name: 'name', type: 'varchar(100)', checked: true, query: { alias: 'customer', sort: 'asc', sortOrder: 2 } }, { name: 'email', type: 'varchar(200)', unique: true }, { name: 'created_at', type: 'timestamp' }]),
                table('orders', [key(), { name: 'customer_id', type: 'int', foreignKey: true }, { name: 'ordered_at', type: 'timestamp' }, { name: 'status', type: 'varchar(20)' }]),
                table('order_items', [
                    { name: 'order_id', type: 'int', primaryKey: true, foreignKey: true },
                    { name: 'product_id', type: 'int', primaryKey: true, foreignKey: true },
                    { name: 'quantity', type: 'int', checked: true, query: { alias: 'items', summary: 'sum', sort: 'desc', sortOrder: 1 } },
                    { name: 'unit_price', type: 'decimal(10, 2)' }
                ]),
                table('products', [key(), { name: 'category_id', type: 'int', foreignKey: true }, { name: 'name', type: 'varchar(200)' }, { name: 'price', type: 'decimal(10, 2)' }]),
                table('categories', [key(), { name: 'name', type: 'varchar(100)' }])
            ],
            edges: [
                relation('orders', 'customer_id', 'customers'),
                relation('order_items', 'order_id', 'orders', 'one-or-many'),
                relation('order_items', 'product_id', 'products'),
                relation('products', 'category_id', 'categories')
            ],
            query: { where: { field: 'orders.status', op: '=', value: 'shipped' } }
        }
    };
}

function library(): SolutionItem {
    return {
        id: 'library',
        kind: 'tables',
        name: t('Library'),
        description: t('Books and their authors, members and what they borrowed.'),
        placed: false,
        data: {
            nodes: [
                table('authors', [key(), { name: 'name', type: 'varchar(200)', checked: true, query: { alias: 'author' } }]),
                table('books', [
                    key(),
                    { name: 'author_id', type: 'int', foreignKey: true },
                    { name: 'title', type: 'varchar(300)', checked: true, query: { sort: 'asc' } },
                    { name: 'isbn', type: 'varchar(13)', unique: true },
                    { name: 'published_on', type: 'date', nullable: true }
                ]),
                table('members', [key(), { name: 'name', type: 'varchar(200)' }, { name: 'email', type: 'varchar(200)', unique: true }, { name: 'joined_on', type: 'date' }]),
                table('loans', [
                    key(),
                    { name: 'book_id', type: 'int', foreignKey: true },
                    { name: 'member_id', type: 'int', foreignKey: true },
                    { name: 'loaned_on', type: 'date' },
                    { name: 'returned_on', type: 'date', nullable: true }
                ])
            ],
            edges: [relation('books', 'author_id', 'authors'), relation('loans', 'book_id', 'books'), relation('loans', 'member_id', 'members')],
            query: { where: { field: 'books.published_on', op: 'isnotblank' } }
        }
    };
}

/** The demos of a new solution, made anew on each call: what Reset demos goes back to. */
/** The orders still waiting to be shipped, before a day the query is given, with their customers. */
function lateOrders(): SolutionItem {
    return {
        id: 'late-orders',
        kind: 'tables',
        name: t('Late orders'),
        description: t('The orders still open before a day, with who to tell.'),
        placed: false,
        data: {
            nodes: [
                table('customers', [key(), { name: 'name', type: 'varchar(100)', checked: true, query: { alias: 'customer' } }, { name: 'email', type: 'varchar(200)', checked: true }]),
                table('orders', [
                    { ...key(), checked: true, query: { alias: 'order_id', sort: 'asc' } },
                    { name: 'customer_id', type: 'int', foreignKey: true },
                    { name: 'ordered_at', type: 'timestamp', checked: true },
                    { name: 'status', type: 'varchar(20)' }
                ])
            ],
            edges: [relation('orders', 'customer_id', 'customers')],
            query: { where: data.and(data.where('orders.status', '=', 'open'), data.where('orders.ordered_at', '<', { parameter: 'before' })) }
        }
    };
}

/** A step of an automation, with the settings of its kind. */
function auto(id: string, kind: AutomationStepKind, text: string, settings: Record<string, unknown> = {}): AutomationNode {
    return { id, x: 0, y: 0, kind, text: t(text), settings };
}

/** A connection of an automation, from a port of a step to one of the next. */
function way(source: string, sourcePort: string, target: string, targetPort = 'in'): DiagramEdge {
    return { id: `${source}.${sourcePort}`, source, sourcePort, target, targetPort };
}

/** Every morning, the customers of the orders still open after a week hear that theirs is late. */
function lateOrderReminders(): SolutionItem {
    return {
        id: 'late-order-reminders',
        kind: 'automation',
        name: t('Late order reminders'),
        description: t('Every morning, each customer whose order is still open after a week gets an email.'),
        placed: false,
        data: {
            nodes: [
                auto('timer1', 'timer', 'Every morning', { every: 'day', time: '08:00', timeZone: 'Europe/Istanbul', culture: CULTURE }),
                auto('query1', 'query', 'Find late orders', { connection: 'shop-db', diagram: t('Late orders'), parameters: { before: 'addDays(trigger.at, -7)' } }),
                auto('decision1', 'decision', 'Any late orders?', { condition: 'steps.query1.count > 0' }),
                auto('forEach1', 'forEach', 'Each late order', { list: 'steps.query1.rows' }),
                auto('email1', 'email', 'Tell the customer', {
                    account: 'sales-mail',
                    to: 'item.email',
                    subject: t('Your order {{ item.order_id }} is late'),
                    body: `${t('Dear {{ item.customer }},')}\n${t("Your order of {{ formatDate(item.ordered_at, 'dd MMMM yyyy') }} is late. We are on it and will write again when it is on its way.")}`
                }),
                auto('set1', 'set', 'Count the reminders', { variable: 'sent', value: 'count(steps.query1.rows)' }),
                auto('end1', 'end', 'Reminders sent'),
                auto('end2', 'end', 'Nothing to send')
            ],
            edges: [
                way('timer1', 'out', 'query1'),
                way('query1', 'out', 'decision1'),
                way('decision1', 'yes', 'forEach1'),
                way('decision1', 'no', 'end2'),
                way('forEach1', 'each', 'email1'),
                way('email1', 'out', 'forEach1', 'next'),
                way('forEach1', 'done', 'set1'),
                way('set1', 'out', 'end1')
            ]
        }
    };
}

/** Every Monday, what was shipped, in one email to the sales team: rows summed up and written as lines. */
function weeklySales(): SolutionItem {
    return {
        id: 'weekly-sales',
        kind: 'automation',
        name: t('Weekly sales summary'),
        description: t('Every Monday, the sales team gets the customers of the shipped orders and how many items each bought.'),
        placed: false,
        data: {
            nodes: [
                auto('timer1', 'timer', 'Every Monday', { every: 'week', weekday: '1', time: '09:00', timeZone: 'Europe/Istanbul', culture: CULTURE }),
                auto('query1', 'query', 'Items by customer', { connection: 'shop-db', diagram: t('Shop database') }),
                auto('decision1', 'decision', 'Anything shipped?', { condition: 'steps.query1.count > 0' }),
                auto('set1', 'set', 'Items in all', { variable: 'total', value: 'sum(steps.query1.rows, r => r.items)' }),
                auto('set2', 'set', 'A line for each customer', { variable: 'lines', value: "join(map(steps.query1.rows, r => r.customer + ': ' + text(r.items)), '\\n')" }),
                auto('email1', 'email', 'Tell the sales team', {
                    account: 'sales-mail',
                    to: "'sales@example.com'",
                    subject: t("{{ vars.total }} items shipped, {{ formatDate(trigger.at, 'dd MMMM') }}"),
                    body: `${t('The customers of the shipped orders, and how many items each bought:')}\n{{ vars.lines }}`
                }),
                auto('end1', 'end', 'Summary sent'),
                auto('end2', 'end', 'Nothing shipped')
            ],
            edges: [
                way('timer1', 'out', 'query1'),
                way('query1', 'out', 'decision1'),
                way('decision1', 'yes', 'set1'),
                way('decision1', 'no', 'end2'),
                way('set1', 'out', 'set2'),
                way('set2', 'out', 'email1'),
                way('email1', 'out', 'end1')
            ]
        }
    };
}

/** Every half hour, each late order asked about: a loop with a call and a decision in it, two ways back to its next item. */
function shipmentCheck(): SolutionItem {
    return {
        id: 'shipment-check',
        kind: 'automation',
        name: t('Shipment check'),
        description: t('Every half hour, the service is asked where each late order is; the sales team hears of those that are stuck.'),
        placed: false,
        data: {
            nodes: [
                auto('timer1', 'timer', 'Every half hour', { every: 'minutes', minutes: 30, timeZone: 'Europe/Istanbul', culture: CULTURE }),
                auto('query1', 'query', 'Find late orders', { connection: 'shop-db', diagram: t('Late orders'), parameters: { before: 'addDays(trigger.at, -3)' } }),
                auto('forEach1', 'forEach', 'Each late order', { list: 'steps.query1.rows' }),
                auto('http1', 'http', 'Ask where it is', {
                    connection: 'crm-api',
                    method: 'GET',
                    path: '/shipments/{{ item.order_id }}',
                    sampleStatus: 200,
                    sampleBody: '{\n  "state": "waiting",\n  "place": "Ankara"\n}'
                }),
                auto('decision1', 'decision', 'Is it stuck?', { condition: "steps.http1.body?.state = 'waiting' and item.ordered_at < addDays(trigger.at, -12)" }),
                auto('email1', 'email', 'Tell the sales team', {
                    account: 'sales-mail',
                    to: "'sales@example.com'",
                    subject: t('Order {{ item.order_id }} is stuck in {{ steps.http1.body.place }}'),
                    body: t("{{ item.customer }} has waited for it since {{ formatDate(item.ordered_at, 'dd MMMM yyyy') }}.")
                }),
                auto('http2', 'http', 'Report the check', {
                    connection: 'crm-api',
                    method: 'POST',
                    path: '/checks',
                    headers: "{ 'X-Source': 'shipment check' }",
                    body: '{ asked: steps.query1.count, at: trigger.at }',
                    sampleStatus: 201,
                    sampleBody: '{ "id": 7 }'
                }),
                auto('end1', 'end', 'All asked about')
            ],
            edges: [
                way('timer1', 'out', 'query1'),
                way('query1', 'out', 'forEach1'),
                way('forEach1', 'each', 'http1'),
                way('http1', 'out', 'decision1'),
                way('decision1', 'yes', 'email1'),
                way('decision1', 'no', 'forEach1', 'next'),
                way('email1', 'out', 'forEach1', 'next'),
                way('forEach1', 'done', 'http2'),
                way('http2', 'out', 'end1')
            ]
        }
    };
}

export function sampleItems(): SolutionItem[] {
    return [orderApproval(), customerOnboarding(), incidentResponse(), shopDatabase(), library(), lateOrders(), lateOrderReminders(), weeklySales(), shipmentCheck()];
}
