import { Component, FromService, type ComponentBase } from '@motifx/core';
import type { AutomationStepKind } from '../automation/automation-node';
import { STEP_TYPES, type StepGroup } from '../automation/step-types';
import { AUTOMATION_DRAG_TYPE, STEP_DRAG_TYPE, TABLE_DRAG_TYPE } from '../documents/ItemEditor';
import { DecisionIcon, EndIcon, RelationIcon, StartIcon, TaskIcon, WaitIcon, glyphIcon } from '../icons';
import { t } from '../locale';
import type { FlowStepKind } from '../model/flow-node';
import { Workspace } from '../Workspace';

interface Tool {
    kind: FlowStepKind;
    name: string;
    hint: string;
    icon: () => ComponentBase;
}

/**
 * The Toolbox panel: what the active document is made of. A step of a workflow, a click or Enter adds after the step
 * selected, joined to it; a table, beside the table selected; dragged onto the document, either stands where it is
 * dropped. A relation asks for its two columns.
 */
export class ToolboxPanel extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;
    private readonly tools: Tool[] = [
        { kind: 'start', name: t('Start'), hint: t('Where the workflow begins'), icon: StartIcon },
        { kind: 'task', name: t('Task'), hint: t('Work someone does, and how long it takes'), icon: TaskIcon },
        { kind: 'decision', name: t('Decision'), hint: t('A question with a way for each answer'), icon: DecisionIcon },
        { kind: 'wait', name: t('Wait'), hint: t('A pause for a while'), icon: WaitIcon },
        { kind: 'end', name: t('End'), hint: t('Where the workflow ends'), icon: EndIcon }
    ];

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-toolbox');
    }

    /** A group of the steps of an automation: its title and a tool for each of its kinds. */
    private automationGroup(group: StepGroup, title: string) {
        const kinds = (Object.keys(STEP_TYPES) as AutomationStepKind[]).filter((kind) => STEP_TYPES[kind].group === group);
        return (
            <div class="fs-toolbox__group" role="group" aria-label={title}>
                <h3 class="fs-toolbox__title">{title}</h3>
                {kinds.map((kind) => (
                    <button
                        key={kind}
                        type="button"
                        class="fs-tool"
                        draggable="true"
                        ondragstart={(e: DragEvent) => {
                            e.dataTransfer?.setData(AUTOMATION_DRAG_TYPE, kind);
                            if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onclick={() => this.workspace.insertAutomationStep(kind)}
                    >
                        <span class={`fs-tool__icon fs-tool__icon--${kind}`}>{STEP_TYPES[kind].icon()}</span>
                        <span class="fs-tool__text">
                            <span class="fs-tool__name">{STEP_TYPES[kind].name()}</span>
                            <span class="fs-tool__hint">{STEP_TYPES[kind].hint()}</span>
                        </span>
                    </button>
                ))}
            </div>
        );
    }

    override view() {
        const workflow = () => this.workspace.active?.item.kind === 'workflow';
        const tables = () => this.workspace.active?.item.kind === 'tables';
        const automation = () => this.workspace.active?.item.kind === 'automation';
        return (
            <>
                <p class="fs-quiet fs-toolbox__empty" x-display={() => !workflow() && !tables() && !automation()}>
                    {t('Open a workflow, a table diagram or an automation to add to it from here.')}
                </p>
                <div class="fs-toolbox__steps" x-display={automation}>
                    {this.automationGroup('trigger', t('Start'))}
                    {this.automationGroup('action', t('Actions'))}
                    {this.automationGroup('logic', t('Logic'))}
                </div>
                <div class="fs-toolbox__group" role="group" aria-label={t('Steps')} x-display={workflow}>
                    <h3 class="fs-toolbox__title">{t('Steps')}</h3>
                    {this.tools.map((tool) => (
                        <button
                            key={tool.kind}
                            type="button"
                            class="fs-tool"
                            draggable="true"
                            ondragstart={(e: DragEvent) => {
                                e.dataTransfer?.setData(STEP_DRAG_TYPE, tool.kind);
                                if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
                            }}
                            onclick={() => this.workspace.insertStep(tool.kind)}
                        >
                            <span class={`fs-tool__icon fs-tool__icon--${tool.kind}`}>{tool.icon()}</span>
                            <span class="fs-tool__text">
                                <span class="fs-tool__name">{tool.name}</span>
                                <span class="fs-tool__hint">{tool.hint}</span>
                            </span>
                        </button>
                    ))}
                </div>
                <div class="fs-toolbox__group" role="group" aria-label={t('Tables')} x-display={tables}>
                    <h3 class="fs-toolbox__title">{t('Tables')}</h3>
                    <button
                        type="button"
                        class="fs-tool"
                        draggable="true"
                        ondragstart={(e: DragEvent) => {
                            e.dataTransfer?.setData(TABLE_DRAG_TYPE, 'table');
                            if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onclick={() => this.workspace.insertTable()}
                    >
                        <span class="fs-tool__icon fs-tool__icon--task">{glyphIcon('table')()}</span>
                        <span class="fs-tool__text">
                            <span class="fs-tool__name">{t('Table')}</span>
                            <span class="fs-tool__hint">{t('Rows of data, with a key')}</span>
                        </span>
                    </button>
                    <button type="button" class="fs-tool fs-tool--click" onclick={() => void this.workspace.addRelation()}>
                        <span class="fs-tool__icon">{RelationIcon()}</span>
                        <span class="fs-tool__text">
                            <span class="fs-tool__name">{t('Relation')}</span>
                            <span class="fs-tool__hint">{t('A column that names the key of a table')}</span>
                        </span>
                    </button>
                </div>
            </>
        );
    }
}
