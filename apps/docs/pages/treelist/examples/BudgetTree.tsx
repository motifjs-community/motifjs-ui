import { TreeList, type GridSummary, type TreeListNodeSummaryItem } from '@motifx-community/ui';
import { BUDGET, columns, type Task } from './budget';

/** Each row with rows below it shows their hours, cost and number of tasks; the totals row counts the whole project. */
export default function BudgetTree() {
  // A copy: an edit here does not reach the other examples.
  const tasks = BUDGET.map((t) => ({ ...t }));
  const nodeSummary: TreeListNodeSummaryItem<Task>[] = [
    { column: 'hours' },
    { column: 'cost' },
    { column: 'owner', summaryType: 'count', leavesOnly: true, displayFormat: '{0} tasks' },
  ];
  const summary: GridSummary<Task> = {
    totalItems: [
      { column: 'hours', summaryType: 'sum' },
      { column: 'cost', summaryType: 'sum' },
    ],
  };
  return (
    <TreeList
      class="tl-budget"
      style="block-size: 30rem"
      rows={tasks}
      autoExpandAll
      columns={columns}
      label="Project budget"
      locale="en"
      nodeSummary={nodeSummary}
      summary={summary}
      settings={{ editable: true, editMode: 'cell' }}
    />
  );
}
