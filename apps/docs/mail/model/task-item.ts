/** A task. A task made from a flagged message keeps the message's id. */
export interface TaskItem {
    id: number;
    title: string;
    list: string;
    due: Date | null;
    important: boolean;
    done: boolean;
    myDay: boolean;
    notes: string;
    categories: string[];
    message: number | null;
}
