import type { DiagramData, DiagramEdge } from '@motifx-community/ui';
import type { FlowNode } from '../model/flow-node';

/** A way out of the step a run stands on: the connection, the step it leads to, and the words it is chosen by. */
export interface RunWay {
    edge: DiagramEdge;
    to: FlowNode;
    /** The connection's label, else the name of the step it leads to. */
    text: string;
}

/**
 * A run of a workflow, step by step: the step it stands on, the steps and the connections it passed, how many steps it
 * took and how many minutes its tasks and waits add up to. It reads the steps and the connections it is given as they
 * are when it looks, and changes none of them.
 */
export class WorkflowRun {
    /** The steps it left, and the connections it went along. */
    readonly passed = new Set<string>();
    readonly followed = new Set<string>();
    at: FlowNode | null = null;
    steps = 0;
    minutes = 0;
    private readonly nodes: readonly FlowNode[];
    private readonly edges: readonly DiagramEdge[];

    constructor(data: DiagramData) {
        this.nodes = data.nodes as FlowNode[];
        this.edges = data.edges ?? [];
    }

    /** Stands on the start; `null` when the workflow has none. */
    start(): FlowNode | null {
        const first = this.nodes.find((node) => node.kind === 'start') ?? null;
        if (first) this.enter(first);
        return first;
    }

    /** Whether it stands on an end, where the run is over. */
    get ended(): boolean {
        return this.at?.kind === 'end';
    }

    /** The ways out of the step it stands on, in the order of the connections. */
    ways(): RunWay[] {
        const at = this.at;
        if (!at) return [];
        return this.edges
            .filter((edge) => edge.source === at.id)
            .flatMap((edge) => {
                const to = this.nodes.find((node) => node.id === edge.target);
                return to ? [{ edge, to, text: edge.label?.trim() || to.text?.trim() || to.id }] : [];
            });
    }

    /** Goes along `way`: the step it stood on is passed, and it stands on the next one. */
    go(way: RunWay): FlowNode {
        if (this.at) this.passed.add(this.at.id);
        this.followed.add(way.edge.id);
        this.enter(way.to);
        return way.to;
    }

    private enter(node: FlowNode): void {
        this.at = node;
        this.steps++;
        if (node.kind === 'task' || node.kind === 'wait') this.minutes += node.data.minutes ?? 0;
    }
}
