import type { ItemKind } from './item-kind';
import type { TablesData } from './tables-query';

/** An item of the solution, as it was last saved: a workflow, a diagram of tables or an automation. */
export interface SolutionItem {
    id: string;
    kind: ItemKind;
    name: string;
    description: string;
    /** Its nodes, connections and view; of a diagram of tables, the filters of its query too. */
    data: TablesData;
    /** Whether its nodes stand where they were saved; an item never placed is laid out when it first shows. */
    placed: boolean;
}
