import { effect, reactive, untracked, type ComponentBase } from '@motifx/core';
import { commands, type Command } from '@motifx-community/ui';
import type { ItemEditor } from '../documents/ItemEditor';
import { cardOf, durationText } from '../documents/flow-kinds';
import { countText, t } from '../locale';
import type { FlowNode, FlowStepKind } from '../model/flow-node';
import { Output } from '../model/Output';
import { Problems } from '../model/Problems';
import { askWay, type WayQuestion } from '../parts/ask-way';
import { Workspace } from '../Workspace';
import { WorkflowRun, type RunWay } from './workflow-run';

/** What a run does: goes on by itself, waits for Step, asks which way, or there is none. */
export type RunMode = 'stopped' | 'running' | 'paused' | 'asking';

/** A run that goes round a loop this many times stops. */
const MAX_STEPS = 500;

/** How long a step shows while the run goes on by itself: a moment, and a little more for each minute it takes. */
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

/**
 * Runs the active workflow from its start: each step shows for a moment (longer for a long task or wait), a step with
 * more than one way out asks which one, and the run ends at an end. Run goes on by itself, Step goes one step at a
 * time, Stop ends it. A workflow with errors does not run. While it runs, its document is not edited: a change made
 * all the same, or the document closed, stops it. Every step is written to Output.
 */
export class Runner {
    static inject = [Workspace, Output, Problems];
    readonly state = reactive({ mode: 'stopped' as RunMode, item: null as string | null });
    private readonly workspace: Workspace;
    private readonly output: Output;
    private readonly problems: Problems;
    private run: WorkflowRun | null = null;
    private editor: ItemEditor | null = null;
    private timer: ReturnType<typeof setTimeout> | null = null;
    private question: WayQuestion | null = null;
    private unwatch: (() => void) | null = null;

    constructor(workspace: Workspace, output: Output, problems: Problems) {
        this.workspace = workspace;
        this.output = output;
        this.problems = problems;
    }

    get running(): boolean {
        return this.state.mode !== 'stopped';
    }

    /** Whether Run starts the active workflow, or lets a run that waits for Step go on by itself. */
    get canRun(): boolean {
        const mode = this.state.mode;
        return mode === 'stopped' ? this.workspace.active?.item.kind === 'workflow' : mode === 'paused';
    }

    /** Whether Step starts the active workflow, or takes the run one step on. */
    get canStep(): boolean {
        const mode = this.state.mode;
        return mode === 'stopped' ? this.workspace.active?.item.kind === 'workflow' : mode !== 'asking';
    }

    /**
     * Adds Run (F5), Step (F10) and Stop (Shift+F5), held to the studio's `host`; `show` brings a panel to the front:
     * Errors when the workflow cannot run, Output when it starts.
     */
    attach(host: ComponentBase, show: (panel: 'errors' | 'output') => void): void {
        const add = (command: Omit<Command, 'scope' | 'category'>) => commands.add({ category: () => 'FlowStudio', scope: host, ...command });
        const started = (ok: boolean, fresh: boolean) => {
            if (!ok) show('errors');
            else if (fresh) show('output');
            this.workspace.backToDocument();
        };
        add({
            key: 'flow-run',
            text: () => t('Run'),
            shortcut: 'F5',
            enabled: () => this.canRun,
            run: () => {
                const fresh = !this.running;
                started(this.go(), fresh);
            }
        });
        add({
            key: 'flow-step',
            text: () => t('Step'),
            shortcut: 'F10',
            enabled: () => this.canStep,
            run: () => {
                const fresh = !this.running;
                started(this.step(), fresh);
            }
        });
        add({ key: 'flow-stop', text: () => t('Stop'), shortcut: 'Shift+F5', enabled: () => this.running, run: () => this.stop() });
    }

    /** Runs the active workflow on by itself, or lets a run that waits for Step go on; `false` when it has errors. */
    go(): boolean {
        if (this.state.mode === 'paused') {
            this.state.mode = 'running';
            this.next();
            return true;
        }
        return this.state.mode === 'stopped' ? this.begin('running') : true;
    }

    /** Starts the active workflow one step at a time, or takes the run one step on; `false` when it has errors. */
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

    private begin(mode: 'running' | 'paused'): boolean {
        const editor = this.workspace.active;
        if (editor?.item.kind !== 'workflow') return true;
        const name = editor.item.name;
        this.workspace.check();
        const { errors } = this.problems.of(editor.item.id);
        if (errors) {
            this.output.write(t('Execution'), t('{name} cannot run: {errors}.', { name, errors: countText(errors, 'error') }));
            return false;
        }
        const run = new WorkflowRun({ nodes: editor.nodes, edges: editor.edges });
        if (!run.start()) return true;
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

    /** Shows the step the run came to, along `flowing`, and goes on after a moment when it goes on by itself. */
    private arrive(flowing: string | null): void {
        const run = this.run!;
        const editor = this.editor!;
        const at = run.at!;
        editor.showRun({ at: at.id, passed: run.passed, followed: run.followed, flowing });
        this.output.write(t('Execution'), lineOf(at));
        this.bringIntoView(at.id);
        if (this.state.mode === 'running') this.timer = setTimeout(() => this.next(), pauseOf(at));
    }

    /** Leaves the step the run stands on: at an end the run is over; the only way out is taken, more are asked. */
    private next(): void {
        this.clearTimer();
        const run = this.run;
        if (!run) return;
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

    private take(way: RunWay): void {
        this.run!.go(way);
        this.arrive(way.edge.id);
    }

    /** Asks which way the run goes on; the run waits until the user chooses, and Stop in the question ends it. */
    private ask(ways: RunWay[]): void {
        const run = this.run!;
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

    private bringIntoView(id: string): void {
        const d = this.editor!.diagram;
        const r = d.nodeRect(id);
        const area = d.visibleArea;
        if (r && (r.x < area.x || r.y < area.y || r.x + r.width > area.x + area.width || r.y + r.height > area.y + area.height)) d.centerOn(id, { animate: true });
    }

    /** Ends the run: the question and the marks go (those of a document still open), and Output says `text`. */
    private end(text: string, open = true): void {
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
            editor.showRun(null);
            editor.state.running = false;
        }
        this.output.write(t('Execution'), text);
    }

    private clearTimer(): void {
        if (this.timer) clearTimeout(this.timer);
        this.timer = null;
    }
}
