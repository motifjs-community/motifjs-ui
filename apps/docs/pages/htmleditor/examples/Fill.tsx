import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack } from '@motifx-community/ui';

const LONG = Array.from({ length: 14 }, (_, i) => `<p>Line ${i + 1} of the message.</p>`).join('\n');

/**
 * `height="100%"`: the editor fills the place it stands in, whatever that place's size, and the text scrolls inside.
 * Here the place is a box of the page whose height the buttons change.
 */
export default function Fill() {
  const s = reactive({ height: 22 });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Shorter" variant="outline" onclick={() => (s.height = Math.max(12, s.height - 5))} />
        <Button text="Taller" variant="outline" onclick={() => (s.height = Math.min(40, s.height + 5))} />
        <output class="he-fill-size">{() => `${s.height}rem`}</output>
      </Stack>
      <div class="he-fill" style={() => ({ blockSize: `${s.height}rem` })}>
        <HtmlEditor label="Message" helpText="The editor takes the whole box." height="100%" value={LONG} />
      </div>
    </>
  );
}
