import type { ComponentBase } from '@motifx/core';
import type { expression, jsonSchema } from '@motifx-community/data';
import type { DiagramPort } from '@motifx-community/ui';
import { DecisionIcon, EndIcon, HttpIcon, glyphIcon } from '../icons';
import { CULTURE, t } from '../locale';
import type { ConnectionType } from '../model/connection';
import type { AutomationContext, AutomationNode, AutomationStepKind } from './automation-node';
import { queryShape } from './query-shape';

type Schema = jsonSchema.JsonSchema;

/** Where a step belongs in the Toolbox: what starts an automation, the work it does, and the ways it goes. */
export type StepGroup = 'trigger' | 'action' | 'logic';

/** A kind of step: how it shows, its ports, its settings and what it gives the steps after it. */
export interface StepType {
    kind: AutomationStepKind;
    group: StepGroup;
    /** Its name in the Toolbox, which a new step takes, and what it does. */
    name: () => string;
    hint: () => string;
    icon: () => ComponentBase;
    ports: DiagramPort[];
    /** The settings a new step starts with. */
    start: () => Record<string, unknown>;
    /** The schema of its settings, which may read the solution: its connections, the parameters of a diagram's query. */
    settings: (node: AutomationNode, context: AutomationContext) => Schema;
    /** The type of what it gives, `steps.<id>` in the expressions after it; `null` for a step that gives nothing. */
    output: (node: AutomationNode, context: AutomationContext) => expression.Type | null;
    /** The line under its name: what it is set to. */
    summary: (node: AutomationNode) => string;
}

/** Every connection of an automation carries the flow: a port takes only a port of the same type, and one way out leads to one step. */
const FLOW = 'flow';
const IN: DiagramPort = { id: 'in', side: 'left', direction: 'target', type: FLOW };
const way = (id: string, label?: string): DiagramPort => ({ id, side: 'right', direction: 'source', type: FLOW, maxConnections: 1, ...(label ? { label } : {}) });
const OUT = way('out');

/** A setting written as an expression, or as a template of text with expressions in it. */
function expressionField(title: string, options: { expect?: string; template?: boolean; multiline?: boolean; description?: string } = {}): Schema {
    return {
        type: 'string',
        title,
        ...(options.description ? { description: options.description } : {}),
        'x-editor': options.template ? 'template' : 'expression',
        'x-editorProps': { ...(options.expect ? { expect: options.expect } : {}), ...(options.multiline ? { multiline: true, rows: 4 } : {}) }
    };
}

/** A setting that names a connection of the solution, of one type. */
function connectionField(title: string, type: ConnectionType): Schema {
    return { type: 'string', title, 'x-editor': 'connection', 'x-editorProps': { connectionType: type } };
}

/** A setting that is one of some values, each shown by its text. */
function choiceField(title: string, choices: [string, string][], fallback?: string): Schema {
    return {
        type: 'string',
        title,
        enum: choices.map(([value]) => value),
        ...(fallback !== undefined ? { default: fallback } : {}),
        'x-editorProps': { items: choices.map(([value, text]) => ({ value, text })), textField: 'text', valueField: 'value' }
    };
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const object = (properties: Record<string, Schema>, required: string[] = []): Schema => ({ type: 'object', required, properties });

const TIMES: () => [string, string][] = () => [
    ['minutes', t('Every few minutes')],
    ['day', t('Every day')],
    ['week', t('Every week')],
    ['once', t('Once')]
];
const WEEKDAYS: () => [string, string][] = () => [
    ['1', t('Monday')],
    ['2', t('Tuesday')],
    ['3', t('Wednesday')],
    ['4', t('Thursday')],
    ['5', t('Friday')],
    ['6', t('Saturday')],
    ['7', t('Sunday')]
];
const METHODS: [string, string][] = [
    ['GET', 'GET'],
    ['POST', 'POST'],
    ['PUT', 'PUT'],
    ['DELETE', 'DELETE']
];

/** When a timer starts the automation, as a person says it. */
function timerText(settings: Record<string, unknown>): string {
    const at = text(settings.time) || '08:00';
    switch (settings.every) {
        case 'minutes':
            return t('Every {count} min', { count: Number(settings.minutes) || 15 });
        case 'week':
            return t('{day} at {time}', { day: WEEKDAYS().find(([value]) => value === text(settings.weekday))?.[1] ?? t('Monday'), time: at });
        case 'once':
            return text(settings.at) ? t('Once, {at}', { at: text(settings.at).replace('T', ' ').slice(0, 16) }) : t('Once');
        default:
            return t('Every day at {time}', { time: at });
    }
}

const timer: StepType = {
    kind: 'timer',
    group: 'trigger',
    name: () => t('Timer'),
    hint: () => t('Starts the automation at a time, again and again'),
    icon: glyphIcon('clock'),
    ports: [OUT],
    start: () => ({ every: 'day', time: '08:00', timeZone: 'Europe/Istanbul', culture: CULTURE }),
    // The fields of the way it runs: a field of another way would only be in the way.
    settings: (node) => {
        const every = text(node.settings.every) || 'day';
        const fields: Record<string, Schema> = { every: choiceField(t('Runs'), TIMES(), 'day') };
        if (every === 'minutes') fields.minutes = { type: 'integer', title: t('Every how many minutes'), minimum: 1, maximum: 1440, default: 15 };
        if (every === 'day' || every === 'week') fields.time = { type: 'string', title: t('At'), pattern: '^([01]\\d|2[0-3]):[0-5]\\d$', description: t('A time of day, such as 08:30.') };
        if (every === 'week') fields.weekday = choiceField(t('On'), WEEKDAYS(), '1');
        if (every === 'once') fields.at = { type: 'string', title: t('On'), format: 'date-time' };
        fields.timeZone = { type: 'string', title: t('Time zone'), description: t('The time zone its times are read in, such as Europe/Istanbul.'), minLength: 1 };
        fields.culture = { type: 'string', title: t('Language of texts'), description: t('The language of the names of months and days in what it writes, such as en-US.') };
        return object(fields, ['every', 'timeZone', ...(every === 'minutes' ? ['minutes'] : every === 'once' ? ['at'] : ['time'])]);
    },
    output: () => null,
    summary: (node) => timerText(node.settings)
};

const query: StepType = {
    kind: 'query',
    group: 'action',
    name: () => t('Query'),
    hint: () => t('Reads rows with the query of a table diagram'),
    icon: glyphIcon('table'),
    ports: [IN, OUT],
    start: () => ({ connection: 'shop-db', diagram: '', parameters: {} }),
    // A field for each parameter of the query chosen, given as an expression.
    settings: (node, context) => {
        const chosen = context.diagrams.find((d) => d.name === text(node.settings.diagram));
        const parameters: Record<string, Schema> = {};
        for (const name of chosen ? queryShape(chosen.data).parameters : []) parameters[name] = expressionField(name);
        const fields: Record<string, Schema> = {
            connection: connectionField(t('Database'), 'database'),
            diagram: { ...choiceField(t('Query of'), context.diagrams.map((d) => [d.name, d.name])), description: t('The table diagram whose query is run, with its filters.') }
        };
        if (Object.keys(parameters).length) fields.parameters = { type: 'object', title: t('Parameters'), required: Object.keys(parameters), properties: parameters };
        return object(fields, ['connection', 'diagram']);
    },
    output: (node, context) => {
        const chosen = context.diagrams.find((d) => d.name === text(node.settings.diagram));
        const row = chosen ? queryShape(chosen.data).row : { name: 'object' as const, fields: {}, open: true };
        return { name: 'object', fields: { rows: { name: 'list', item: row }, count: { name: 'number' } } };
    },
    summary: (node) => text(node.settings.diagram) || t('No query chosen')
};

const http: StepType = {
    kind: 'http',
    group: 'action',
    name: () => t('HTTP request'),
    hint: () => t('Calls an address of a service and reads its answer'),
    icon: HttpIcon,
    ports: [IN, OUT],
    start: () => ({ connection: 'crm-api', method: 'GET', path: '/', sampleStatus: 200, sampleBody: '{}' }),
    settings: () =>
        object(
            {
                connection: connectionField(t('Service'), 'http'),
                method: choiceField(t('Method'), METHODS, 'GET'),
                path: expressionField(t('Path'), { template: true, description: t('After the address of the service, such as /customers/{{ item.id }}.') }),
                headers: expressionField(t('Headers'), { expect: '{ * }', description: t("An object of names and values, such as { 'X-Source': 'studio' }; the keys of the service stay with the server.") }),
                body: expressionField(t('Body'), { multiline: true, description: t('The value sent, as JSON; none for GET.') }),
                sampleStatus: { type: 'integer', title: t('Sample status'), minimum: 100, maximum: 599, description: t('What a run in the studio answers, in place of the service.') },
                sampleBody: { type: 'string', title: t('Sample answer'), 'x-editor': 'textarea', description: t('The JSON a run in the studio answers.') }
            },
            ['connection', 'method', 'path']
        ),
    output: () => ({ name: 'object', fields: { status: { name: 'number' }, body: { name: 'any' } } }),
    summary: (node) => `${text(node.settings.method) || 'GET'} ${text(node.settings.path) || '/'}`
};

const email: StepType = {
    kind: 'email',
    group: 'action',
    name: () => t('Email'),
    hint: () => t('Sends an email, its subject and body written from the data'),
    icon: glyphIcon('send'),
    ports: [IN, OUT],
    start: () => ({ account: 'sales-mail', to: '', subject: '', body: '' }),
    settings: () =>
        object(
            {
                account: connectionField(t('Account'), 'email'),
                to: expressionField(t('To'), { description: t('An address, or a list of addresses.') }),
                subject: expressionField(t('Subject'), { template: true }),
                body: expressionField(t('Body'), { template: true, multiline: true })
            },
            ['account', 'to', 'subject']
        ),
    output: () => ({ name: 'object', fields: { sent: { name: 'boolean' }, to: { name: 'list', item: { name: 'text' } } } }),
    summary: (node) => text(node.settings.subject) || t('No subject')
};

const decision: StepType = {
    kind: 'decision',
    group: 'logic',
    name: () => t('Decision'),
    hint: () => t('Goes one way or the other, as a condition holds'),
    icon: DecisionIcon,
    ports: [IN, way('yes', t('Yes')), way('no', t('No'))],
    start: () => ({ condition: '' }),
    settings: () => object({ condition: expressionField(t('Condition'), { expect: 'boolean', description: t('Yes when it is true, No when it is false or null.') }) }, ['condition']),
    output: () => null,
    summary: (node) => text(node.settings.condition)
};

const set: StepType = {
    kind: 'set',
    group: 'logic',
    name: () => t('Set variable'),
    hint: () => t('Keeps a value under a name, vars.name, for the steps after it'),
    icon: glyphIcon('pencil'),
    ports: [IN, OUT],
    start: () => ({ variable: '', value: '' }),
    settings: () =>
        object(
            {
                variable: { type: 'string', title: t('Variable'), pattern: '^[A-Za-z_][A-Za-z0-9_]*$', description: t('A name of letters, digits and _, read as vars.name.') },
                value: expressionField(t('Value'))
            },
            ['variable', 'value']
        ),
    output: () => null,
    summary: (node) => (text(node.settings.variable) ? `vars.${text(node.settings.variable)} = ${text(node.settings.value)}` : '')
};

const forEach: StepType = {
    kind: 'forEach',
    group: 'logic',
    name: () => t('For each'),
    hint: () => t('Runs the steps after Each item for every item of a list, then goes on'),
    icon: glyphIcon('repeat'),
    ports: [
        IN,
        way('each', t('Each item')),
        { id: 'next', side: 'right', direction: 'target', type: FLOW, label: t('Next item') },
        way('done', t('After all'))
    ],
    start: () => ({ list: '' }),
    settings: () => object({ list: expressionField(t('List'), { expect: 'list<any>', description: t('The steps of the loop read the item as item, and its place as index.') }) }, ['list']),
    output: () => null,
    summary: (node) => text(node.settings.list)
};

const end: StepType = {
    kind: 'end',
    group: 'logic',
    name: () => t('End'),
    hint: () => t('Where the automation ends'),
    icon: EndIcon,
    ports: [IN],
    start: () => ({}),
    settings: () => object({}),
    output: () => null,
    summary: () => ''
};

/** The kinds of the steps of an automation, by the name a step gives in `kind`. */
export const STEP_TYPES: Record<AutomationStepKind, StepType> = { timer, query, http, email, decision, set, forEach, end };
