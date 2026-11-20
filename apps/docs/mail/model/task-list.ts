/** A list of the tasks pane. `smart` lists gather tasks by a rule (due today, important, flagged mail) instead of holding them. */
export interface TaskList {
    key: string;
    name: string;
    smart: boolean;
    count: number;
}
