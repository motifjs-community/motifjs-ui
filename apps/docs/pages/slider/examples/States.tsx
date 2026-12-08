import { reactive } from '@motifx/core';
import { Button, Slider, Stack } from '@motifx-community/ui';

/** The three sizes, read-only and disabled following state, and a range rule checked while it moves. */
export default function States() {
  const s = reactive({ editable: true, age: 16 });
  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <Slider label="Small" size="sm" value={30} style="inline-size: 12rem" />
        <Slider label="Medium" value={50} style="inline-size: 12rem" />
        <Slider label="Large" size="lg" value={70} style="inline-size: 12rem" />
      </Stack>
      <Button text="Toggle" variant="outline" onclick={() => (s.editable = !s.editable)} />
      <Stack orientation="horizontal" wrap align="control">
        <Slider label="Read-only" value={30} readOnly={() => !s.editable} />
        <Slider label="Disabled" range value={[20, 60]} enabled={() => s.editable} />
      </Stack>
      <Slider label="Age" max={99} validateOn="input" rules={[{ type: 'range', min: 18, message: 'You must be 18 or older.' }]} x-model={() => s.age} />
    </>
  );
}
