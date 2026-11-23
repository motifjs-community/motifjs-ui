import { Component, FromService, type ComponentBase } from '@motifx/core';
import { STEP_DRAG_TYPE } from '../documents/ItemEditor';
import { DecisionIcon, EndIcon, StartIcon, TaskIcon, WaitIcon } from '../icons';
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
 * The Toolbox panel: the steps a workflow is made of. A click or Enter adds one after the step selected, joined to it;
 * dragged onto the workflow, one stands where it is dropped.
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

    override view() {
        const workflow = () => this.workspace.active?.item.kind === 'workflow';
        return (
            <>
                <p class="fs-quiet fs-toolbox__empty" x-display={() => !workflow()}>
                    {t('Open a workflow to add its steps from here.')}
                </p>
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
            </>
        );
    }
}
