import { reactive } from '@motifx/core';
import { ChatComposer, Stack } from '@motifx-community/ui';

/**
 * On its own, without a `Chat`: `onSend` gets the text and `busy` turns the send button into a stop button, which
 * raises `onStop`, as Escape does. Here an answer takes two seconds. Enter still sends while busy, and the box says it
 * queues: this app answers what was queued after the answer it is on. Stop also empties the queue.
 */
export default function Usage() {
  const s = reactive({ busy: false, last: '', queue: [] as string[] });
  let timer = 0;

  const answer = (text: string) => {
    s.busy = true;
    s.last = `Answering “${text}”`;
    timer = window.setTimeout(() => {
      s.last = `Answered “${text}”`;
      const next = s.queue.shift();
      if (next === undefined) s.busy = false;
      else answer(next);
    }, 2000);
  };

  return (
    <Stack>
      <ChatComposer
        placeholder="Ask about this page"
        busy={() => s.busy}
        onSend={(e) => (s.busy ? s.queue.push(e.text) : answer(e.text))}
        onStop={() => {
          window.clearTimeout(timer);
          s.queue.splice(0);
          s.busy = false;
          s.last = 'Stopped';
        }}
      />
      <output>{() => (s.last || 'Nothing sent yet.') + (s.queue.length ? ` · ${s.queue.length} waiting` : '')}</output>
    </Stack>
  );
}
