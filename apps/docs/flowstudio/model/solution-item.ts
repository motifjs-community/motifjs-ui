import type { DiagramData } from '@motifx-community/ui';
import type { ItemKind } from './item-kind';

/** An item of the solution, as it was last saved: a workflow or a diagram of tables. */
export interface SolutionItem {
    id: string;
    kind: ItemKind;
    name: string;
    description: string;
    data: DiagramData;
    /** Whether its nodes stand where they were saved; an item never placed is laid out when it first shows. */
    placed: boolean;
}
