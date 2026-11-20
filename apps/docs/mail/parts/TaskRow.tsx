import { CheckCircleIcon, CircleIcon, glyphIcon } from '../icons';
import type { TaskItem } from '../model/task-item';
import type { TaskModel } from '../model/TaskModel';
import { LOCALE } from '../locale';

const due = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' });
const Star = glyphIcon('star-filled');

/** When a task is due, in words: today, tomorrow, overdue or the date. */
export function dueText(d: Date | null): string {
    if (!d) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((d.getTime() - today.getTime()) / 86_400_000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days < 0) return `Overdue, ${due.format(d)}`;
    return due.format(d);
}

/** A task in the list: done or not, its title, its list and when it is due. Each field follows the task. */
export function TaskRow(props: { task: TaskItem; model: TaskModel }) {
    const t = props.task;
    const model = props.model;
    const overdue = () => !t.done && !!t.due && t.due.getTime() < new Date().setHours(0, 0, 0, 0);
    return (
        <div class="ml-task" data-done={() => String(t.done)}>
            <span class="ml-task-check" aria-hidden="true">
                <span x-wait={() => t.done}>
                    <CircleIcon />
                </span>
                <span x-wait={() => !t.done}>
                    <CheckCircleIcon />
                </span>
            </span>
            <div class="ml-task-main">
                <span class="ml-task-title">{() => t.title}</span>
                <span class="ml-task-meta">
                    <span>{() => model.listName(t.list)}</span>
                    <span class="ml-task-due" data-overdue={() => String(overdue())} x-wait={() => !t.due}>
                        {() => dueText(t.due)}
                    </span>
                    <span x-wait={() => t.message === null}>From mail</span>
                </span>
            </div>
            <span class="ml-star" x-wait={() => !t.important} title="Important">
                <Star />
            </span>
        </div>
    );
}
