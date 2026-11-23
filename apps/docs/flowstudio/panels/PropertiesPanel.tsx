import { Component, FromService, reactive } from '@motifx/core';
import { NumberBox, Stack, TextArea, TextBox } from '@motifx-community/ui';
import { durationText } from '../documents/flow-kinds';
import { t } from '../locale';
import type { FlowNode, FlowStepData, FlowStepKind } from '../model/flow-node';
import { Solution } from '../model/Solution';
import { Workspace } from '../Workspace';

type Mode = 'none' | 'document' | 'step' | 'connection' | 'item' | 'many';

const KIND_NAMES: Record<FlowStepKind, () => string> = {
    start: () => t('Start'),
    task: () => t('Task'),
    decision: () => t('Decision'),
    wait: () => t('Wait'),
    end: () => t('End')
};

/**
 * The Properties panel: the fields of what is selected in the active document, or of the document when nothing is. A
 * field takes effect when it is left or Enter is pressed, as one step of the document's history, so Ctrl+Z undoes it;
 * an undo writes the fields again.
 */
export class PropertiesPanel extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;
    private readonly solution = FromService(Solution)!;
    /** Why the name typed cannot be the document's, until a name that can is typed. */
    private readonly state = reactive({ nameProblem: null as string | null });

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-pane--padded');
        this.class.add('fs-properties');
    }

    override view() {
        return (
            <>
                {() => {
                    switch (this.mode()) {
                        case 'none':
                            return <p class="fs-quiet">{t('Open a workflow or a table diagram to see its properties.')}</p>;
                        case 'many':
                            return <p class="fs-quiet">{() => t('{count} items selected.', { count: this.workspace.active?.state.selected ?? 0 })}</p>;
                        case 'step':
                            return this.stepFields();
                        case 'connection':
                            return this.connectionFields();
                        case 'item':
                            return <p class="fs-quiet">{t('Select a single step or connection of a workflow to change it here.')}</p>;
                        default:
                            return this.documentFields();
                    }
                }}
            </>
        );
    }

    private mode(): Mode {
        const editor = this.workspace.active;
        if (!editor) return 'none';
        const { nodes, edges } = editor.state;
        if (nodes.length + edges.length > 1) return 'many';
        if (nodes.length === 1) return editor.item.kind === 'workflow' ? 'step' : 'item';
        if (edges.length === 1) return 'connection';
        return 'document';
    }

    /** The step selected, read again after every change of the history. */
    private step(): FlowNode | undefined {
        const editor = this.workspace.active;
        if (!editor) return undefined;
        void editor.state.revision;
        const id = editor.state.nodes[0];
        return id ? (editor.node(id) as FlowNode | undefined) : undefined;
    }

    private editStep(patch: { text?: string; data?: Partial<FlowStepData> }): void {
        const editor = this.workspace.active;
        const id = editor?.state.nodes[0];
        if (editor && id) editor.editNode(id, patch);
    }

    private stepFields() {
        const kind = () => this.step()?.kind;
        const timed = () => kind() === 'task' || kind() === 'wait';
        return (
            <Stack gap="md">
                <h3 class="fs-properties__title">{() => (kind() ? KIND_NAMES[kind()!]() : '')}</h3>
                <TextBox label={t('Name')} updateOn="change" stretch value={() => this.step()?.text ?? ''} onValueChanged={(e) => e.byUser && this.editStep({ text: e.value ?? '' })} />
                <TextBox
                    label={t('Assignee')}
                    updateOn="change"
                    stretch
                    x-display={() => kind() === 'task'}
                    value={() => this.step()?.data.assignee ?? ''}
                    onValueChanged={(e) => e.byUser && this.editStep({ data: { assignee: (e.value ?? '').trim() } })}
                />
                <NumberBox
                    label={t('Duration in minutes')}
                    updateOn="change"
                    min={0}
                    stretch
                    x-display={timed}
                    helpText={() => durationText(this.step()?.data.minutes)}
                    value={() => this.step()?.data.minutes ?? null}
                    onValueChanged={(e) => e.byUser && this.editStep({ data: { minutes: e.value ?? undefined } })}
                />
            </Stack>
        );
    }

    private connectionFields() {
        const edge = () => {
            const editor = this.workspace.active;
            if (!editor) return undefined;
            void editor.state.revision;
            const id = editor.state.edges[0];
            return id ? editor.edge(id) : undefined;
        };
        const name = (id: string | undefined) => (id ? (this.workspace.active?.node(id)?.text ?? id) : '');
        return (
            <Stack gap="md">
                <h3 class="fs-properties__title">{t('Connection')}</h3>
                <p class="fs-quiet">{() => t('From {source} to {target}', { source: name(edge()?.source), target: name(edge()?.target) })}</p>
                <TextBox
                    label={t('Label')}
                    updateOn="change"
                    stretch
                    helpText={t('The answer a decision gives for this way, such as Yes or No.')}
                    value={() => edge()?.label ?? ''}
                    onValueChanged={(e) => {
                        const id = this.workspace.active?.state.edges[0];
                        if (e.byUser && id) this.workspace.active!.editEdge(id, e.value ?? '');
                    }}
                />
            </Stack>
        );
    }

    private documentFields() {
        const item = () => this.workspace.active?.item;
        return (
            <Stack gap="md">
                <h3 class="fs-properties__title">{() => (item()?.kind === 'workflow' ? t('Workflow') : t('Table diagram'))}</h3>
                <TextBox
                    label={t('Name')}
                    updateOn="change"
                    stretch
                    value={() => item()?.name ?? ''}
                    error={() => (this.state.nameProblem ? t(this.state.nameProblem) : null)}
                    onValueChanged={(e) => {
                        const id = item()?.id;
                        if (e.byUser && id) this.state.nameProblem = this.workspace.renameTo(id, e.value ?? '');
                    }}
                />
                <TextArea
                    label={t('Description')}
                    updateOn="change"
                    rows={4}
                    stretch
                    value={() => item()?.description ?? ''}
                    onValueChanged={(e) => {
                        const id = item()?.id;
                        if (e.byUser && id) this.solution.describe(id, e.value ?? '');
                    }}
                />
            </Stack>
        );
    }
}
