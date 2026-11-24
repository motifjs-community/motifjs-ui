import { expression, type jsonSchema } from '@motifx-community/data';
import type { DiagramCardNode, DiagramPort } from '@motifx-community/ui';

/** A step of the flow: a card, with the settings of its kind. It is plain data, but for the icon. */
export interface StepNode extends DiagramCardNode {
    kind: string;
    settings: Record<string, unknown>;
}

/** A kind of step: everything the designer knows about it. */
export interface StepKind {
    title: string;
    /** The name of its icon, one of the kit's. */
    icon: string;
    ports: DiagramPort[];
    /** The schema of its settings: the form is made from it, and the settings are checked against it. */
    settings: jsonSchema.JsonSchema;
    /** The type of what it gives, which the steps after it read as `steps.<id>`. */
    gives: expression.Type;
    /** What it is set to, in the line under its title. */
    line: (settings: Record<string, unknown>) => string;
    /** Its work, with its settings worked out. Here it is made up; on a server it reads, calls and sends. */
    run: (settings: Record<string, unknown>) => unknown;
}

const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', maxConnections: 1 };
const OUT: DiagramPort = { id: 'out', side: 'right', direction: 'source', maxConnections: 1 };

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const orders: StepKind = {
    title: 'Read orders',
    icon: 'table',
    ports: [OUT],
    settings: {
        type: 'object',
        required: ['state'],
        properties: {
            state: { type: 'string', title: 'State', enum: ['open', 'paid'], default: 'open' },
        },
    },
    gives: expression.type('{ rows: list<{ customer: text, total: number }> }'),
    line: (settings) => `The ${text(settings.state)} ones`,
    run: () => ({
        rows: [
            { customer: 'Elif', total: 120 },
            { customer: 'Tom', total: 80 },
        ],
    }),
};

const discount: StepKind = {
    title: 'Discount',
    icon: 'star',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['amount', 'percent'],
        properties: {
            amount: {
                type: 'string',
                title: 'Amount',
                'x-editor': 'expression',
                'x-editorProps': { expect: 'number' },
            },
            percent: { type: 'integer', title: 'Percent', minimum: 1, maximum: 90, default: 10 },
        },
    },
    gives: expression.type('{ amount: number, saved: number }'),
    line: (settings) => `${Number(settings.percent)}% off`,
    run: (settings) => {
        const amount = settings.amount as number;
        const saved = (amount * (settings.percent as number)) / 100;
        return { amount: amount - saved, saved };
    },
};

const message: StepKind = {
    title: 'Write a message',
    icon: 'send',
    ports: [IN, OUT],
    settings: {
        type: 'object',
        required: ['text'],
        properties: {
            text: {
                type: 'string',
                title: 'Text',
                'x-editor': 'template',
                'x-editorProps': { multiline: true, rows: 3 },
            },
        },
    },
    gives: expression.type('{ text: text }'),
    line: (settings) => text(settings.text),
    run: (settings) => ({ text: settings.text }),
};

/** The kinds of the designer, by the name a step gives in `kind`. A new kind is one more entry: the rest reads this. */
export const STEPS: Record<string, StepKind> = { orders, discount, message };
