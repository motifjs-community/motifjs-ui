import { reactive, type ComponentBase } from '@motifx/core';
import type { DiagramNodeContext, DiagramNodeKind, DiagramPort } from '@motifx-community/ui';
import { DecisionIcon, EndIcon, StartIcon, TaskIcon, WaitIcon } from '../icons';
import { t } from '../locale';
import type { FlowNode, FlowStepKind } from '../model/flow-node';

/** A step takes connections on its start side and above, and gives them from its end side and below. */
const IN: DiagramPort = { id: 'in', side: ['left', 'top'], direction: 'target' };
const OUT: DiagramPort = { id: 'out', side: ['right', 'bottom'], direction: 'source' };

const ICONS: Record<FlowStepKind, () => ComponentBase> = { start: StartIcon, task: TaskIcon, decision: DecisionIcon, wait: WaitIcon, end: EndIcon };

/** What a step shows. */
interface Card {
    name: string;
    meta: string;
}

/** A length of time in minutes, as a person says it: `45 min`, `1 h 30 min`, `2 days`. */
export function durationText(minutes: number | undefined): string {
    if (minutes === undefined || minutes <= 0) return '';
    if (minutes % 1440 === 0) return minutes === 1440 ? t('1 day') : t('{count} days', { count: minutes / 1440 });
    if (minutes < 60) return t('{count} min', { count: minutes });
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? t('{hours} h {minutes} min', { hours, minutes: rest }) : t('{count} h', { count: hours });
}

/** What a step shows: its name, and who does it for how long. */
export function cardOf(node: FlowNode): Card {
    const time = durationText(node.data.minutes);
    if (node.kind === 'task') return { name: node.text ?? '', meta: [node.data.assignee || t('No one'), time].filter(Boolean).join(' · ') };
    if (node.kind === 'wait') return { name: node.text ?? '', meta: time ? t('Waits {time}', { time }) : '' };
    return { name: node.text ?? '', meta: '' };
}

/** What each step's content shows, by its content area: `update` writes the node's fields into it. */
const shown = new WeakMap<ComponentBase, Card>();

function kind(step: FlowStepKind, ports: DiagramPort[]): DiagramNodeKind<FlowNode> {
    return {
        cssClass: `fs-step fs-step--${step}`,
        ports,
        content: (context: DiagramNodeContext<FlowNode>) => {
            const card = reactive(cardOf(context.node));
            shown.set(context.host, card);
            return (
                <div class="fs-step__body">
                    <span class="fs-step__icon">{ICONS[step]()}</span>
                    <span class="fs-step__text">
                        <span class="fs-step__name">{() => card.name}</span>
                        <span class="fs-step__meta" x-display={() => !!card.meta}>
                            {() => card.meta}
                        </span>
                    </span>
                </div>
            );
        },
        // Changed in code, undone or redone: the node is drawn again, and its card follows.
        update: (context: DiagramNodeContext<FlowNode>) => {
            const card = shown.get(context.host);
            if (card) Object.assign(card, cardOf(context.node));
        }
    };
}

/** The kinds of the steps of a workflow, by the name a step gives in `kind`. */
export const flowKinds: Record<FlowStepKind, DiagramNodeKind<FlowNode>> = {
    start: kind('start', [OUT]),
    task: kind('task', [IN, OUT]),
    decision: kind('decision', [IN, OUT]),
    wait: kind('wait', [IN, OUT]),
    end: kind('end', [IN])
};
