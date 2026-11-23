import type { DiagramNode } from '@motifx-community/ui';

/** The kinds of the steps of a workflow. */
export type FlowStepKind = 'start' | 'task' | 'decision' | 'wait' | 'end';

/** What a step carries besides its name (`text`): plain data, which saving and copying take as it is. */
export interface FlowStepData {
    /** Who does a task. */
    assignee?: string;
    /** How long a task or a wait takes, in minutes. */
    minutes?: number;
}

/** A step of a workflow. */
export interface FlowNode extends DiagramNode {
    kind: FlowStepKind;
    data: FlowStepData;
}
