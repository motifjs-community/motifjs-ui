import { expression } from '@motifx-community/data';
import { expressionProblemText } from '@motifx-community/ui';
import { countText, t } from '../locale';
import { isTree, type AutomationDefinition, type DefinitionStep, type DefinitionTransition, type DefinitionValue } from './definition';
import { sampleRows } from './sample-rows';
import { STEP_TYPES } from './step-types';

/** What a step did the last time it ran. */
export interface StepResult {
    /** What it was given: its settings worked out, as far as it came. */
    input: Record<string, unknown>;
    /** What it gave (`steps.<id>`); `undefined` for a step that gives nothing. */
    output: unknown;
    /** Why it failed; `null` when it did not. */
    error: string | null;
    /** How many times it ran: more than once in a loop. */
    times: number;
    /** A few words about it for its card, such as `3 rows`; empty for a step with nothing to say. */
    text: string;
}

/** An email the run wrote in place of sending it. */
export interface SentEmail {
    to: string[];
    subject: string;
    body: string;
}

/** A loop the run is in: its list, and the item it stands at. */
interface Frame {
    loop: string;
    list: unknown[];
    index: number;
}

/** Why a step failed, as the user reads it. */
class StepFailure extends Error {}

/** The key of a transition: a way out leads to one step, so its port says which it is. */
export const wayKey = (way: { from: string; port: string }) => `${way.from}.${way.port}`;

const short = (text: string) => (text.length > 24 ? `${text.slice(0, 23)}…` : text);

/** The kind of a value, as the types of expressions are named. */
function kindOf(value: unknown): string {
    if (value === null || value === undefined) return 'null';
    if (Array.isArray(value)) return 'list';
    if (value instanceof Date) return 'datetime';
    if (value instanceof expression.Day) return 'date';
    return { string: 'text', number: 'number', boolean: 'boolean' }[typeof value as string] ?? 'object';
}

/** The text of a problem an expression met as it was worked out. */
function problemText(error: expression.ExpressionError): string {
    return expressionProblemText({ code: error.code, severity: 'error', at: error.at, params: error.params, message: error.message });
}

/** The title of a setting in the form of its step. */
function titleOf(step: DefinitionStep, key: string): string {
    const schema = STEP_TYPES[step.kind].settings({ id: step.id, x: 0, y: 0, kind: step.kind, settings: {} }, { connections: [], diagrams: [] });
    return schema.properties?.[key]?.title ?? key;
}

/**
 * A run of an automation in the studio, step by step, of its definition alone. Nothing outside is reached: the timer
 * starts it at once, a query gives sample rows of its type, an HTTP request gives the sample answer of its settings, and
 * an email is only written. It stands on a step (`at`); `perform` does its work and says which way the run goes on, and
 * `go` takes that way. A step that fails ends the run there.
 */
export class AutomationRun {
    readonly definition: AutomationDefinition;
    /** The moment it started, which its expressions read as `trigger.at`. */
    readonly startedAt: Date;
    /** The steps it left, and the transitions it went along (see `wayKey`). */
    readonly passed = new Set<string>();
    readonly followed = new Set<string>();
    /** What each step that ran did, by its id. */
    readonly results = new Map<string, StepResult>();
    readonly emails: SentEmail[] = [];
    at: DefinitionStep;
    /** How many steps it did. */
    steps = 0;
    /** Whether it is over: it came to an end, or a step failed (`failed`). */
    over = false;
    failed: DefinitionStep | null = null;
    private readonly byId: Map<string, DefinitionStep>;
    private readonly options: expression.EvaluateOptions;
    /** The way in it came by, and the loops it is in, the innermost last. */
    private port = 'in';
    private readonly frames: Frame[] = [];
    private readonly outputs = Object.create(null) as Record<string, unknown>;
    private readonly vars = Object.create(null) as Record<string, unknown>;
    /** How many emails each step wrote. */
    private readonly written = new Map<string, number>();

    /** `startedAt`: the moment it starts; its expressions read it as now, too. */
    constructor(definition: AutomationDefinition, startedAt = new Date()) {
        this.definition = definition;
        this.startedAt = startedAt;
        this.byId = new Map(definition.steps.map((step) => [step.id, step]));
        this.at = this.byId.get(definition.trigger)!;
        const { timeZone, culture } = this.at.settings as { timeZone?: string; culture?: string };
        this.options = { now: startedAt, ...(timeZone ? { timeZone } : {}), ...(culture ? { culture } : {}) };
    }

    /** Does the step it stands on: the port the run goes on by; `null` when it is over. */
    perform(): string | null {
        const step = this.at;
        const result: StepResult = { input: {}, output: undefined, error: null, times: (this.results.get(step.id)?.times ?? 0) + 1, text: '' };
        this.results.set(step.id, result);
        this.steps++;
        try {
            const port = this.work(step, result);
            if (result.output !== undefined && step.kind !== 'timer') this.outputs[step.id] = result.output;
            if (port === null) this.over = true;
            return port;
        } catch (error) {
            if (!(error instanceof StepFailure)) throw error;
            result.error = error.message;
            this.failed = step;
            this.over = true;
            return null;
        }
    }

    /** Goes on by a port of the step it stands on: the transition it took; `null` where nothing is joined to the port. */
    go(port: string): DefinitionTransition | null {
        const way = this.definition.transitions.find((one) => one.from === this.at.id && one.port === port);
        const next = way && this.byId.get(way.to);
        if (!way || !next) return null;
        this.passed.add(this.at.id);
        this.followed.add(wayKey(way));
        this.at = next;
        this.port = way.toPort;
        return way;
    }

    /** The work of a step: the port it goes on by, `null` at an end. */
    private work(step: DefinitionStep, result: StepResult): string | null {
        switch (step.kind) {
            case 'timer':
                result.output = { at: this.startedAt };
                return 'out';
            case 'query':
                return this.query(step, result);
            case 'http':
                return this.http(step, result);
            case 'email':
                return this.email(step, result);
            case 'decision': {
                const holds = this.value(step, 'condition', result);
                if (holds !== null && typeof holds !== 'boolean') this.wrongType(step, 'condition', holds, 'boolean');
                result.text = holds ? t('Yes') : t('No');
                return holds ? 'yes' : 'no';
            }
            case 'set': {
                const name = String(step.settings.variable);
                const value = this.value(step, 'value', result);
                this.vars[name] = value;
                result.text = short(`${name} = ${typeof value === 'string' ? value.replace(/\s+/g, ' ') : JSON.stringify(value)}`);
                return 'out';
            }
            case 'forEach':
                return this.loop(step, result);
            case 'end':
                return null;
        }
    }

    private query(step: DefinitionStep, result: StepResult): string {
        const parameters: Record<string, unknown> = {};
        for (const [name, given] of Object.entries((step.settings.parameters ?? {}) as Record<string, DefinitionValue>)) parameters[name] = this.evaluate(given, name);
        if (Object.keys(parameters).length) result.input.parameters = parameters;
        const output = step.output;
        const rows = output?.name === 'object' ? output.fields.rows : undefined;
        const found = rows?.name === 'list' ? sampleRows(rows.item, this.startedAt) : [];
        result.output = { rows: found, count: found.length };
        result.text = countText(found.length, 'row');
        return 'out';
    }

    private http(step: DefinitionStep, result: StepResult): string {
        result.input.method = step.settings.method;
        this.value(step, 'path', result);
        if (step.settings.headers !== undefined) {
            const headers = this.value(step, 'headers', result);
            if (headers !== null && kindOf(headers) !== 'object') this.wrongType(step, 'headers', headers, '{ * }');
        }
        if (step.settings.body !== undefined) this.value(step, 'body', result);
        const sample = typeof step.settings.sampleBody === 'string' ? step.settings.sampleBody.trim() : '';
        let body: unknown = null;
        try {
            if (sample) body = JSON.parse(sample);
        } catch {
            // An answer that is not JSON is the text it is.
            body = sample;
        }
        const status = typeof step.settings.sampleStatus === 'number' ? step.settings.sampleStatus : 200;
        result.output = { status, body };
        result.text = String(status);
        return 'out';
    }

    private email(step: DefinitionStep, result: StepResult): string {
        const given = this.value(step, 'to', result);
        const to = (Array.isArray(given) ? given : [given]) as unknown[];
        for (const address of to) if (typeof address !== 'string') this.wrongType(step, 'to', address, 'text');
        if (!to.length || to.some((address) => !(address as string).trim())) throw new StepFailure(t('{field}: {problem}', { field: titleOf(step, 'to'), problem: t('There is no address.') }));
        const subject = String(this.value(step, 'subject', result));
        const body = step.settings.body === undefined ? '' : String(this.value(step, 'body', result));
        this.emails.push({ to: to as string[], subject, body });
        this.written.set(step.id, (this.written.get(step.id) ?? 0) + 1);
        result.output = { sent: true, to };
        result.text = t('{count} written', { count: this.written.get(step.id)! });
        return 'out';
    }

    /** A loop, come to by its way in (its list is worked out) or from its body (the next item). */
    private loop(step: DefinitionStep, result: StepResult): string {
        const open = this.frames.findIndex((frame) => frame.loop === step.id);
        if (this.port === 'next' && open >= 0) {
            // The loops inside it are left, however their bodies came back.
            this.frames.length = open + 1;
            this.frames[open].index++;
        } else {
            if (open >= 0) this.frames.length = open;
            const list = this.value(step, 'list', result);
            if (!Array.isArray(list)) this.wrongType(step, 'list', list, 'list<any>');
            this.frames.push({ loop: step.id, list: list as unknown[], index: 0 });
        }
        const frame = this.frames[this.frames.length - 1];
        result.input = { list: frame.list };
        if (frame.index >= frame.list.length) {
            this.frames.pop();
            result.text = countText(frame.list.length, 'item');
            return 'done';
        }
        result.input.item = frame.list[frame.index];
        result.input.index = frame.index;
        result.text = t('{n} of {count}', { n: frame.index + 1, count: frame.list.length });
        return 'each';
    }

    /** A setting worked out, kept as a part of what the step was given. */
    private value(step: DefinitionStep, key: string, result: StepResult): unknown {
        const value = this.evaluate(step.settings[key], titleOf(step, key)) ?? null;
        result.input[key] = value;
        return value;
    }

    /** The value of a setting: an expression's or a template's with the names the run has now, any other as it is. */
    private evaluate(setting: DefinitionValue | undefined, title: string): unknown {
        if (!isTree(setting)) return setting;
        const frame = this.frames[this.frames.length - 1];
        const names = {
            trigger: { at: this.startedAt },
            steps: this.outputs,
            vars: this.vars,
            ...(frame ? { item: frame.list[frame.index], index: frame.index } : {})
        };
        try {
            return expression.evaluate(setting, names, this.options);
        } catch (error) {
            if (!(error instanceof expression.ExpressionError)) throw error;
            throw new StepFailure(t('{field}: {problem}', { field: title, problem: problemText(error) }));
        }
    }

    /** Fails a step whose setting gave a value of another type than the one wanted. */
    private wrongType(step: DefinitionStep, key: string, value: unknown, expected: string): never {
        const error = new expression.ExpressionError('resultType', [0, 0], { found: kindOf(value), expected });
        throw new StepFailure(t('{field}: {problem}', { field: titleOf(step, key), problem: problemText(error) }));
    }
}
