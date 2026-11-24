import type { DiagramEdge, DiagramNodeStatus } from '@motifx-community/ui';

/** What a run shows on a document: the status of each step, and each connection it passed or takes now. */
export interface RunMarks {
    /** The status of a step, and a few words with it; `null` for one that shows none. */
    step: (id: string) => { status: DiagramNodeStatus; text?: string } | null;
    /** Whether a connection is the one the run just took, one it passed, or neither. */
    line: (edge: DiagramEdge) => 'flowing' | 'passed' | null;
}
