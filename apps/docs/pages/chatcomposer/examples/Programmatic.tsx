import { reactive } from '@motifx/core';
import { Button, ChatComposer, Stack } from '@motifx-community/ui';

/** Created with `new`, the composer takes the same props, and its methods do what the user does. */
export default function Programmatic() {
  const s = reactive({ last: '' });
  const composer = new ChatComposer({
    attachments: true,
    modes: [
      { value: 'ask', label: 'Ask before edits' },
      { value: 'plan', label: 'Plan mode' },
    ],
    onSend: (e) => (s.last = `Sent “${e.text}” with ${e.attachments.length} file(s)`),
  });

  return (
    <Stack>
      <div onConfig={(c) => c.controls.add(composer)} />
      <Stack orientation="horizontal" wrap>
        <Button text="Write a question" variant="outline" onclick={() => (composer.value = 'Which orders are late?')} />
        <Button text="Attach a file" variant="outline" onclick={() => composer.attach([new File(['id,due\n1042,2026-12-20\n'], 'orders.csv', { type: 'text/csv' })])} />
        <Button text="Next mode" variant="outline" onclick={() => composer.nextMode()} />
        <Button text="Send" variant="outline" onclick={() => composer.send()} />
        <Button text="Focus" variant="outline" onclick={() => composer.focus()} />
      </Stack>
      <output>{() => s.last || 'Nothing sent yet.'}</output>
    </Stack>
  );
}
