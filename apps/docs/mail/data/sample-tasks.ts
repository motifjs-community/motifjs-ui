import type { TaskItem } from '../model/task-item';
import type { TaskList } from '../model/task-list';

export const TASK_LISTS: TaskList[] = [
    { key: 'myday', name: 'My day', smart: true, count: 0 },
    { key: 'important', name: 'Important', smart: true, count: 0 },
    { key: 'planned', name: 'Planned', smart: true, count: 0 },
    { key: 'flagged', name: 'Flagged email', smart: true, count: 0 },
    { key: 'tasks', name: 'Tasks', smart: false, count: 0 },
    { key: 'website', name: 'Website relaunch', smart: false, count: 0 },
    { key: 'personal', name: 'Personal', smart: false, count: 0 }
];

function inDays(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function sampleTasks(): TaskItem[] {
    let id = 1;
    const task = (title: string, list: string, due: Date | null, extra: Partial<TaskItem> = {}): TaskItem => ({ id: id++, title, list, due, important: false, done: false, myDay: false, notes: '', categories: [], message: null, ...extra });
    return [
        task('Confirm the navigation labels', 'website', inDays(1), { important: true, myDay: true, categories: ['project'], notes: 'Jonas needs them for the last round of tests.' }),
        task('Answer Noah about the product pages', 'website', inDays(0), { myDay: true, categories: ['project'] }),
        task('Pick the hero image for the announcement', 'website', inDays(3), { categories: ['project'] }),
        task('Prepare the design review', 'website', inDays(4), { important: true }),
        task('Check the two budget lines with Daniel', 'tasks', inDays(2), { categories: ['finance'] }),
        task('Vote for the offsite dates', 'tasks', inDays(5)),
        task('Pick up the new laptop', 'tasks', inDays(0), { myDay: true }),
        task('Return the old badge', 'tasks', null, { done: true }),
        task('Send the interview questions', 'website', inDays(-3), { done: true }),
        task('Book the pottery class with Can', 'personal', inDays(6), { categories: ['personal'] }),
        task('Buy a present for Zeynep', 'personal', inDays(2), { important: true, categories: ['personal'] }),
        task('Renew the gym membership', 'personal', null)
    ];
}
