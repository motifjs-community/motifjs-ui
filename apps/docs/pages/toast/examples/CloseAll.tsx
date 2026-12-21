import { reactive } from '@motifx/core';
import { Button, Stack, Toaster } from '@motifx-community/ui';

/** A toaster with a "Close all" button once enough toasts are there, on screen and waiting. */
export default function CloseAll() {
  const s = reactive({ from: 2 as boolean | number, count: 0 });
  let reports: Toaster | null = null;

  const addFive = () => {
    for (let i = 0; i < 5; i++) reports?.info(`Report ${++s.count} is ready.`, { duration: 0 });
  };

  return (
    <>
      <Toaster ref={(t: Toaster) => (reports = t)} position="bottom-start" max={3} closeAllButton={() => s.from} text="Reports" />
      <Stack orientation="horizontal" wrap align="center">
        <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Close all button">
          {[
            { text: 'Off', from: false },
            { text: 'From 2', from: 2 },
            { text: 'From 4', from: 4 },
          ].map((choice) => (
            <Button
              key={choice.text}
              text={choice.text}
              size="sm"
              variant={() => (s.from === choice.from ? 'solid' : 'ghost')}
              aria-pressed={() => s.from === choice.from}
              onclick={() => (s.from = choice.from)}
            />
          ))}
        </Stack>
        <Button text="Add five" variant="outline" onclick={addFive} />
      </Stack>
    </>
  );
}
