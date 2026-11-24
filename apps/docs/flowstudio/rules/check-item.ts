import type { DiagramData } from '@motifx-community/ui';
import type { AutomationContext } from '../automation/automation-node';
import type { Problem } from '../model/problem';
import type { SolutionItem } from '../model/solution-item';
import { checkAutomation } from './automation-rules';
import type { CheckedItem } from './checked-item';
import { checkTables } from './table-rules';
import { checkWorkflow } from './workflow-rules';

/** The problems of an item, by the rules of its kind; an automation's read the solution's connections and diagrams. */
export function checkItem(item: CheckedItem & Pick<SolutionItem, 'kind'>, data: DiagramData, context: AutomationContext): Problem[] {
    if (item.kind === 'workflow') return checkWorkflow(item, data);
    if (item.kind === 'automation') return checkAutomation(item, data, context);
    return checkTables(item, data);
}
