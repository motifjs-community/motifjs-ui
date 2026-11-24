import { effect, reactive, untracked, type ComponentBase } from '@motifx/core';
import { commands, type Command, type DiagramEdge } from '@motifx-community/ui';
import type { AutomationNode } from '../automation/automation-node';
import { automationDefinition, type AutomationDefinition, type DefinitionStep, type DefinitionTransition } from '../automation/definition';
import { AutomationRun, wayKey } from '../automation/simulation';
import { STEP_TYPES } from '../automation/step-types';
import type { ItemEditor } from '../documents/ItemEditor';
import { cardOf, durationText } from '../documents/flow-kinds';
import { countText, t } from '../locale';
import type { FlowNode, FlowStepKind } from '../model/flow-node';
import { Output } from '../model/Output';
import { Problems } from '../model/Problems';
import { askWay, type WayQuestion } from '../parts/ask-way';
import { Workspace } from '../Workspace';
import type { RunMarks } from './run-marks';
import { WorkflowRun, type RunWay } from './workflow-run';

/** What a run does: goes on by itself, waits for Step, asks which way, or there is none. */
export type RunMode = 'stopped' | 'running' | 'paused' | 'asking';

/** A run that goes round a loop this many times stops. */
const MAX_STEPS = 500;

/** How long a step of an automation shows while the run goes on by itself: the first time, and again in a loop. */
const FIRST_TIME = 650;
const AGAIN = 250;

/** How long a step of a workflow shows while the run goes on by itself: a moment, and a little more for each minute it takes. */
function pauseOf(node: FlowNode): number {
    const minutes = node.kind === 'task' || node.kind === 'wait' ? (node.data.minutes ?? 0) : 0;
    return Math.min(2400, 700 + minutes * 10);
}

function kindText(kind: FlowStepKind): string {
    return { start: t('Start'), task: t('Task'), decision: t('Decision'), wait: t('Wait'), end: t('End') }[kind];
}

/** The line Output shows for a step the run comes to: its kind, its name, and who does it for how long. */
function lineOf(node: FlowNode): string {
    const card = cardOf(node);
    const values = { kind: kindText(node.kind), name: card.name || node.id, meta: card.meta };
    return card.meta ? t('{kind}: {name} ({meta})', values) : t('{kind}: {name}', values);
}

/** The line Output shows for a step of an automation: its kind, its name, and what came of it. */
function resultLine(step: DefinitionStep, text: string): string {
    const values = { kind: STEP_TYPES[step.kind].name(), name: step.name || step.id, meta: text };
    return text ? t('{kind}: {name} ({meta})', values) : t('{kind}: {name}', values);
}

/** The key of the transition a connection of an automation is, as its run names it. */
function edgeKey(editor: ItemEditor, edge: DiagramEdge): string {
    const source = editor.node(edge.source) as AutomationNode | undefined;
    const first = source && STEP_TYPES[source.kind]?.ports.find((port) => port.direction === 'source');
    return wayKey({ from: edge.source, port: edge.sourcePort ?? first?.id ?? '' });
}

/** What runs in an automation, apart from its names: two that are the same here run the same. */
const flowOf = (definition: AutomationDefinition | null) => JSON.stringify([definition?.steps.map((step) => [step.id, step.kind, step.settings, step.query]), definition?.transitions]);

/**
 * Runs the active document from its start, a step at a time. A workflow's steps show for a moment (longer for a long
 * task or wait), and one with more than one way out asks which one. An automation's steps do their work in the studio
 * (see `AutomationRun`), with the sample rows and answers. A run ends at an end, or where a step fails; Run goes on by
 * itself, Step goes one step at a time, Stop ends it. A document with errors does not run. While it runs, its document
 * is not edited: a change made all the same, or the document closed, stops it. Every step is written to Output, and what
 * an automation's steps did shows on them until it is changed, cleared or run again.
 */
export class Runner {
    static inject = [Workspace, Output, Problems];
    readonly state = reactive({ mode: 'stopped' as RunMode, item: null as string | null });
    private readonly workspace: Workspace;
    private readonly output: Output;
    private readonly problems: Problems;
    private run: WorkflowRun | AutomationRun | null = null;
    private editor: ItemEditor | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private question: WayQuestion | null = null;
    private unwatch: (() => void) | null = null;
    /** What stops watching the document of each automation whose last run still shows, by its item. */
    private readonly kept = new Map<string, () => void>();

    constructor(workspace: Workspace, output: Output, problems: Problems) {
        this.workspace = workspace;
        this.output = output;
        this.problems = problems;
    }

    get running(): boolean {
        return this.state.mode !== 'stopped';
    }

    /** Whether the active document is one that runs: a workflow or an automation. */
    private get runs(): boolean {
        const kind = this.workspace.active?.item.kind;
        return kind === 'workflow' || kind === 'automation';
    }

    /** Whether Run starts the active document, or lets a run that waits for Step go on by itself. */
    get canRun(): boolean {
        const mode = this.state.mode;
        return mode === 'stopped' ? this.runs : mode === 'paused';
    }

    /** Whether Step starts the active document, or takes the run one step on. */
    get canStep(): boolean {
        const mode = this.state.mode;
        return mode === 'stopped' ? this.runs : mode !== 'asking';
    }

    /** Whether the active document shows a run that is over, which Clear takes away. */
    get canClear(): boolean {
        const editor = this.workspace.active;
        return !!editor && editor.state.marked && !editor.state.running;
    }

    /**
     * Adds Run (F5), Step (F10), Stop (Shift+F5) and Clear, held to the studio's `host`; `show` brings a panel to the
     * front: Errors when the document cannot run, Output when it starts.
     */
    attach(host: ComponentBase, show: (panel: 'errors' | 'output') => void): void {
        const add = (command: Omit<Command, 'scope' | 'category'>) => commands.add({ category: () => 'FlowStudio', scope: host, ...command });
        const start = (run: () => boolean) => {
            const fresh = !this.running;
            // A field of Properties left writes what was typed in it: a run begun before that would stop at the change.
            if (fresh) this.workspace.backToDocument();
            if (!run()) show('errors');
            else if (fresh) show('output');
            this.workspace.backToDocument();
        };
        add({
            key: 'flow-run',
            text: () => t('Run'),
            shortcut: 'F5',
            enabled: () => this.canRun,
            run: () => start(() => this.go())
        });
        add({
            key: 'flow-step',
            text: () => t('Step'),
            shortcut: 'F10',
            enabled: () => this.canStep,
            run: () => start(() => this.step())
        });
        add({ key: 'flow-stop', text: () => t('Stop'), shortcut: 'Shift+F5', enabled: () => this.running, run: () => this.stop() });
        add({
            key: 'flow-clear-run',
            text: () => t('Clear the run'),
            enabled: () => this.canClear,
            run: () => {
                this.clear();
                this.workspace.backToDocument();
            }
        });
    }

    /** Runs the active document on by itself, or lets a run that waits for Step go on; `false` when it has errors. */
    go(): boolean {
        if (this.state.mode === 'paused') {
            this.state.mode = 'running';
            this.next();
            return true;
        }
        return this.state.mode === 'stopped' ? this.begin('running') : true;
    }

    /** Starts the active document one step at a time, or takes the run one step on; `false` when it has errors. */
    step(): boolean {
        if (this.state.mode === 'stopped') return this.begin('paused');
        if (this.state.mode === 'asking') return true;
        this.state.mode = 'paused';
        this.next();
        return true;
    }

    /** Ends the run, as the user asks: the marks go, and Output says so. */
    stop(): void {
        if (this.running) this.end(t('Stopped {name}.', { name: this.editor?.item.name ?? '' }));
    }

    /** Takes away what the last run of the active document shows. */
    clear(): void {
        const editor = this.workspace.active;
        if (!editor || !this.canClear) return;
        this.forget(editor.item.id);
        editor.showRun(null);
    }

    private begin(mode: 'running' | 'paused'): boolean {
        const editor = this.workspace.active;
        if (!editor || !this.runs) return true;
        const name = editor.item.name;
        this.workspace.check();
        const { errors } = this.problems.of(editor.item.id);
        if (errors) {
            this.output.write(t('Execution'), t('{name} cannot run: {errors}.', { name, errors: countText(errors, 'error') }));
            return false;
        }
        const run = this.runOf(editor);
        if (!run) {
            this.output.write(t('Execution'), t('{name} has no steps to run.', { name }));
            return true;
        }
        this.forget(editor.item.id);
        this.run = run;
        this.editor = editor;
        this.state.item = editor.item.id;
        this.state.mode = mode;
        editor.state.running = true;
        this.output.write(t('Execution'), t('Running {name}.', { name }));
        this.watch(editor);
        this.arrive(null);
        return true;
    }

    /** A run of what the document shows, standing on its start; `null` when it has none. */
    private runOf(editor: ItemEditor): WorkflowRun | AutomationRun | null {
        if (editor.item.kind === 'automation') {
            const definition = automationDefinition(editor.item, editor.shown(), this.workspace.automationContext());
            return definition && new AutomationRun(definition);
        }
        const run = new WorkflowRun({ nodes: editor.nodes, edges: editor.edges });
        return run.start() ? run : null;
    }

    /** Shows the step the run came to, along `flowing`, and goes on after a moment when it goes on by itself. */
    private arrive(flowing: string | null): void {
        const run = this.run!;
        const at = run.at!;
        this.show(flowing);
        this.editor!.reveal(at.id);
        if (run instanceof WorkflowRun) this.output.write(t('Execution'), lineOf(run.at!));
        if (this.state.mode !== 'running') return;
        const pause = run instanceof WorkflowRun ? pauseOf(run.at!) : run.results.has(at.id) ? AGAIN : FIRST_TIME;
        this.timer = setTimeout(() => this.next(), pause);
    }

    /** Shows the run on its document: the step it stands on, what it passed, and the connection it just took. */
    private show(flowing: string | null): void {
        const run = this.run!;
        const editor = this.editor!;
        if (run instanceof AutomationRun) editor.showRun(this.automationMarks(run, flowing), run.results);
        else {
            editor.showRun({
                step: (id) => (id === run.at?.id ? { status: 'running' } : run.passed.has(id) ? { status: 'done' } : null),
                line: (edge) => (edge.id === flowing ? 'flowing' : run.followed.has(edge.id) ? 'passed' : null)
            });
        }
    }

    /** What a run of an automation shows: what came of each step, and once it is over, the steps it did not come to. */
    private automationMarks(run: AutomationRun, flowing: string | null): RunMarks {
        const editor = this.editor!;
        return {
            step: (id) => {
                const result = run.results.get(id);
                if (run.failed?.id === id) return { status: 'error', text: result?.error ?? undefined };
                if (id === run.at.id && !run.over) return { status: 'running', text: result?.text };
                if (result) return { status: 'done', text: result.text };
                return run.over ? { status: 'skipped' } : null;
            },
            line: (edge) => {
                const key = edgeKey(editor, edge);
                return key === flowing ? 'flowing' : run.followed.has(key) ? 'passed' : null;
            }
        };
    }

    /** Leaves the step the run stands on: at an end the run is over; the only way out is taken, more are asked. */
    private next(): void {
        this.clearTimer();
        const run = this.run;
        if (!run) return;
        if (run instanceof AutomationRun) {
            this.work(run);
            return;
        }
        const name = this.editor!.item.name;
        if (run.ended) {
            const values = { name, count: run.steps, time: durationText(run.minutes) };
            this.end(run.minutes ? t('{name} ended after {count} steps, which take {time}.', values) : t('{name} ended after {count} steps.', values));
            return;
        }
        const ways = run.ways();
        if (!ways.length) this.end(t('Stopped {name}: {step} has no way out.', { name, step: run.at!.text ?? run.at!.id }));
        else if (run.steps >= MAX_STEPS) this.end(t('Stopped {name} after {count} steps.', { name, count: MAX_STEPS }));
        else if (ways.length === 1) this.take(ways[0]);
        else this.ask(ways);
    }

    /** Does the step a run of an automation stands on, writes what came of it, and goes on by the way it says. */
    private work(run: AutomationRun): void {
        const name = this.editor!.item.name;
        const step = run.at;
        const written = run.emails.length;
        const port = run.perform();
        const result = run.results.get(step.id)!;
        this.output.write(t('Execution'), resultLine(step, run.failed ? t('failed') : result.text));
        for (const email of run.emails.slice(written)) this.output.write(t('Email'), `${t('To {to}: {subject}', { to: email.to.join(', '), subject: email.subject })}\n${email.body}`.trimEnd());
        if (run.failed) this.finish(t('{name} failed at {step}: {problem}', { name, step: step.name || step.id, problem: result.error ?? '' }));
        else if (port === null) this.finish(t('{name} ended after {count} steps.', { name, count: run.steps }));
        else if (run.steps >= MAX_STEPS) this.end(t('Stopped {name} after {count} steps.', { name, count: MAX_STEPS }));
        else {
            const way: DefinitionTransition | null = run.go(port);
            if (way) this.arrive(wayKey(way));
            else this.end(t('Stopped {name}: {step} has no way out.', { name, step: step.name || step.id }));
        }
    }

    /** Ends a run of an automation and leaves what its steps did on them, until the automation is another one. */
    private finish(text: string): void {
        const editor = this.editor!;
        const run = this.run as AutomationRun;
        this.show(null);
        const { item } = editor;
        const shown = run.definition;
        this.end(text, true, true);
        this.kept.set(
            item.id,
            effect(() => {
                const open = this.workspace.editorOf(item.id) === editor;
                if (open) void editor.state.revision;
                untracked(() =>
                    queueMicrotask(() => {
                        if (!this.kept.has(item.id) || this.workspace.editorOf(item.id) !== editor) {
                            this.forget(item.id);
                            return;
                        }
                        const now = automationDefinition(item, editor.shown(), this.workspace.automationContext());
                        if (flowOf(now) === flowOf(shown)) return;
                        this.forget(item.id);
                        editor.showRun(null);
                    })
                );
            })
        );
    }

    /** Stops watching the document whose last run shows. */
    private forget(id: string): void {
        this.kept.get(id)?.();
        this.kept.delete(id);
    }

    private take(way: RunWay): void {
        (this.run as WorkflowRun).go(way);
        this.arrive(way.edge.id);
    }

    /** Asks which way the run goes on; the run waits until the user chooses, and Stop in the question ends it. */
    private ask(ways: RunWay[]): void {
        const run = this.run as WorkflowRun;
        const goOn = this.state.mode;
        this.state.mode = 'asking';
        const question = askWay(this.editor!, run.at!.text || kindText(run.at!.kind), ways.map((way) => way.text));
        this.question = question;
        void question.answer.then((k) => {
            // A run stopped meanwhile closed the question; the answer is no one's.
            if (this.question !== question) return;
            this.question = null;
            if (k === null) {
                this.stop();
                return;
            }
            this.state.mode = goOn;
            this.output.write(t('Execution'), t('Chose {way}.', { way: ways[k].text }));
            this.take(ways[k]);
        });
    }

    /** Stops the run once its document changes or closes. */
    private watch(editor: ItemEditor): void {
        // A closed document's editor is disposed and keeps none of its fields: the item is read from here.
        const item = editor.item;
        const revision = editor.state.revision;
        this.unwatch = effect(() => {
            const open = this.workspace.editorOf(item.id) === editor;
            if (open && editor.state.revision === revision) return;
            const name = item.name;
            const text = open ? t('Stopped {name}: it was changed.', { name }) : t('Stopped {name}: its document was closed.', { name });
            untracked(() =>
                queueMicrotask(() => {
                    if (this.editor === editor) this.end(text, open);
                })
            );
        });
    }

    /** Ends the run: the question and the marks go (those of a document still open, unless they stay), and Output says `text`. */
    private end(text: string, open = true, marks = false): void {
        const editor = this.editor;
        this.clearTimer();
        this.question?.close();
        this.question = null;
        this.unwatch?.();
        this.unwatch = null;
        this.run = null;
        this.editor = null;
        this.state.mode = 'stopped';
        this.state.item = null;
        // A closed document is disposed, its marks with it: it is not touched again.
        if (editor && open) {
            if (!marks) editor.showRun(null);
            editor.state.running = false;
        }
        this.output.write(t('Execution'), text);
    }

    private clearTimer(): void {
        if (this.timer) clearTimeout(this.timer);
        this.timer = null;
    }
}
