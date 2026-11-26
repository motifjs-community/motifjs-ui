import { data } from '@motifx-community/data';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

const KEY = 'docs-datalayer-tasks';

const SEED: Task[] = [
  { id: 1, title: 'Confirm the venue', done: true },
  { id: 2, title: 'Print the badges', done: false },
  { id: 3, title: 'Order lunch for the workshop', done: false },
  { id: 4, title: 'Send the invitations', done: true },
  { id: 5, title: 'Review the schedule', done: false },
];

/**
 * Tasks in the browser's localStorage, kept as JSON under one key. The store itself neither filters
 * nor sorts: the capabilities declare only the writes, and the base class runs every query in memory.
 */
export class TaskStore extends data.DataAdapter<Task, number> {
  constructor() {
    super({ key: 'id', fields: { title: 'string', done: 'boolean' } });
    if (!localStorage.getItem(KEY)) this.write(SEED);
  }

  protected backendCapabilities(): data.Capabilities {
    return { filter: false, sort: false, paging: false, count: false, select: false, group: false, summary: false, insert: true, update: true, remove: true };
  }

  protected loadRows(): Promise<data.LoadResult<Task>> {
    return Promise.resolve({ rows: this.read() });
  }

  // `values` is the caller's object; the stored row carries the next free key.
  protected override insertRow(values: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const row: Task = { title: '', done: false, ...values, id: rows.reduce((top, r) => Math.max(top, r.id), 0) + 1 };
    this.write([...rows, row]);
    return Promise.resolve(row);
  }

  protected override updateRow(key: number, changes: Partial<Task>): Promise<Partial<Task>> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'update' }));
    rows[at] = { ...rows[at], ...changes, id: key };
    this.write(rows);
    return Promise.resolve(rows[at]);
  }

  protected override removeRow(key: number): Promise<void> {
    const rows = this.read();
    const at = rows.findIndex((r) => r.id === key);
    if (at < 0) return Promise.reject(data.DataError.create('MJD204', { operation: 'remove' }));
    rows.splice(at, 1);
    this.write(rows);
    return Promise.resolve();
  }

  private read(): Task[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Task[];
    } catch {
      return [];
    }
  }

  private write(rows: Task[]) {
    localStorage.setItem(KEY, JSON.stringify(rows));
  }
}
