import { reactive } from '@motifx/core';
import { Button, ListBox, Popover, Stack } from '@motifx-community/ui';

const FIELDS = ['Customer', 'Date', 'Amount', 'Status', 'Owner', 'Region'];

/**
 * A picker in a popover: the popover is the only frame, so its list has `flush`. The list draws no frame of its own
 * and keeps no room for one, so its search box and rows line up with the buttons under it.
 */
export default function FlushPicker() {
  const s = reactive({ open: false, field: 'Date' as string | null, shown: 'Date' });
  let button!: Button;

  return (
    <>
      <Button ref={(b: Button) => (button = b)} text={() => `Field: ${s.shown}`} variant="outline" />
      <Popover target={() => button} title="Choose a field" width="18rem" x-model={() => s.open}>
        <Stack class="ctl-flush-picker">
          <ListBox flush stretch searchEnabled label="Field" labelMode="hidden" items={FIELDS} x-model={() => s.field} />
          <Stack orientation="horizontal" justify="end">
            <Button text="Cancel" variant="outline" onclick={() => (s.open = false)} />
            <Button text="Apply" tone="accent" onclick={() => ((s.shown = s.field ?? s.shown), (s.open = false))} />
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}
