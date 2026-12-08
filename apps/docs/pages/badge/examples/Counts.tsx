import { reactive } from '@motifx/core';
import { Badge, NumberBox, Stack, Switch } from '@motifx-community/ui';

/** A count up to `max`, and `max+` beyond it. At 0 it is hidden unless `showZero` is set, and a dot indicates only that something is present. */
export default function Counts() {
  const s = reactive({ count: 120, max: 99, showZero: false });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="control">
        <NumberBox label="Count" min={0} x-model={() => s.count} style="inline-size: 8rem" />
        <NumberBox label="Max" min={1} x-model={() => s.max} style="inline-size: 8rem" />
        <Switch label="Show zero" x-model={() => s.showZero} />
      </Stack>
      <Stack orientation="horizontal" align="center">
        <Badge count={() => s.count} max={() => s.max} showZero={() => s.showZero} />
        <Badge count={() => s.count} max={() => s.max} showZero={() => s.showZero} variant="subtle" />
        <Badge count={() => s.count} dot label="Something new" />
      </Stack>
    </Stack>
  );
}
