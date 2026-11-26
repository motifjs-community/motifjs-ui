import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack } from '@motifx-community/ui';

interface Task {
  id: number;
  name: string;
}

/** Rows in memory whose next load can be made to fail, the way an unreachable service does. */
class FailingAdapter extends data.ArrayAdapter<Task, number> {
  failNext = false;

  override async load(options: data.LoadOptions = {}): Promise<data.LoadResult<Task>> {
    await new Promise((done) => setTimeout(done, 300));
    if (this.failNext) {
      this.failNext = false;
      throw new Error('The service did not answer');
    }
    return super.load(options);
  }
}

/** A load that fails: the status, the error it leaves, and a retry. */
export default function Errors() {
  const tasks: Task[] = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, name: `Scheduled task ${i + 1}` }));
  const service = new FailingAdapter({ data: tasks, key: 'id' });
  const source = new data.DataSource<Task, number>({ adapter: service, loadMode: 'all' });
  const s = reactive({ status: source.status, error: '', rows: [] as Task[] });
  source.onChanged(() => {
    s.status = source.status;
    s.error = source.error?.message ?? '';
    s.rows = [...source.rows];
  });
  void source.load();

  const fail = () => {
    service.failNext = true;
    void source.reload();
  };

  return (
    <Stack gap="sm">
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Fail the next load" variant="outline" onclick={fail} />
        <Button text="Retry" enabled={() => s.status === 'error'} onclick={() => void source.retry()} />
      </Stack>
      <output class="dls-errors-status" aria-live="polite">
        {() => (s.status === 'error' ? s.error : `${s.status} · ${s.rows.length} tasks`)}
      </output>
      <ul class="dls-errors-rows">
        {s.rows.map((t) => (
          <li key={t.id}>{t.name}</li>
        ))}
      </ul>
    </Stack>
  );
}
