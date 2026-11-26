import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, ListBox, Stack, TextBox } from '@motifx-community/ui';
import { TaskStore, type Task } from './task-store';

/** A list over the custom adapter: writes go to the browser's storage, the search runs in memory. */
export default function Tasks() {
  const form = reactive({ title: '', selected: null as number | null, open: 0 });
  const store = new TaskStore();
  const tasks = new data.DataSource<Task, number>({
    adapter: store,
    loadMode: 'all',
    sort: [{ field: 'title', dir: 'asc' }],
    searchFields: ['title'],
  });
  tasks.onChanged(() => (form.open = tasks.rows.filter((t) => !t.done).length));

  const add = () => {
    const title = form.title.trim();
    if (title) store.insert({ title, done: false }).then(() => (form.title = ''));
  };
  const toggle = () => {
    const row = tasks.rows.find((t) => t.id === form.selected);
    if (row) store.update(row.id, { done: !row.done });
  };
  const removeSelected = () => {
    if (form.selected === null) return;
    store.remove(form.selected).then(() => (form.selected = null));
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="end">
        <TextBox label="New task" x-model={() => form.title} />
        <Button text="Add" variant="outline" onclick={add} />
      </Stack>
      <ListBox
        label="Tasks"
        dataSource={tasks}
        textField={(t: Task) => (t.done ? `✓ ${t.title}` : t.title)}
        valueField="id"
        searchEnabled
        height={8}
        x-model={() => form.selected}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Done / not done" variant="outline" enabled={() => form.selected !== null} onclick={toggle} />
        <Button text="Delete" variant="outline" enabled={() => form.selected !== null} onclick={removeSelected} />
        <output class="api-tasks-open">{() => `${form.open} open in the list`}</output>
      </Stack>
    </>
  );
}
