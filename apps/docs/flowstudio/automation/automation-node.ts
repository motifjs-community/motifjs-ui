import type { DiagramCardNode } from '@motifx-community/ui';
import type { TablesData } from '../model/tables-query';
import type { SolutionConnection } from '../model/connection';

/** The kinds of the steps of an automation: the timer that starts it, the work it does, and the ways it goes. */
export type AutomationStepKind = 'timer' | 'query' | 'http' | 'email' | 'decision' | 'set' | 'forEach' | 'end';

export const AUTOMATION_KINDS: readonly AutomationStepKind[] = ['timer', 'query', 'http', 'email', 'decision', 'set', 'forEach', 'end'];

/**
 * A step of an automation: its kind, its name (`text`), and its settings as its kind's schema says. Plain data, which
 * saving and copying take as it is; its `id` is a name the expressions after it use (`steps.query1.rows`).
 */
export interface AutomationNode extends DiagramCardNode {
    kind: AutomationStepKind;
    settings: Record<string, unknown>;
}

/** What the steps read of the solution: its connections, and its table diagrams, whose queries a query step runs. */
export interface AutomationContext {
    connections: readonly SolutionConnection[];
    diagrams: readonly { name: string; data: TablesData }[];
}
