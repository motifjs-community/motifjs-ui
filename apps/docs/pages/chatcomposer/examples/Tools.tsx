import { reactive } from '@motifx/core';
import { ChatComposer, Stack, type ChatContextItem, type ChatSendEventArgs } from '@motifx-community/ui';

const COMMANDS = [
  { name: 'summarize', description: 'Sum up the open file' },
  { name: 'translate', description: 'Translate the selection' },
];

const FILES = ['src/orders.ts', 'src/orders.test.ts', 'src/customers.ts', 'README.md'];

const MODES = [
  { value: 'ask', label: 'Ask before edits' },
  { value: 'auto', label: 'Edit automatically' },
  { value: 'plan', label: 'Plan mode', description: 'Reads, then plans' },
];

const MODELS = [
  { value: 'large', label: 'Large', description: 'The most capable' },
  { value: 'small', label: 'Small', description: 'The fastest' },
];

/**
 * Every tool: attach files (the button, paste or drop; text and images only), the open file as context (turn it off or
 * take it off), `/` for commands, `@` for files (the app answers after a short wait), the mode (Shift+Tab), the model
 * and its thinking, and how full the context is, which grows with each message. What a message carries shows under it.
 */
export default function Tools() {
  const context: ChatContextItem[] = [{ label: 'orders.ts', data: 'src/orders.ts' }];
  const s = reactive({ usage: 0.2, thinking: true, mode: 'ask', model: 'large', sent: '' });

  const describe = (e: ChatSendEventArgs) => {
    const files = e.attachments.map((f) => f.name).join(', ') || 'none';
    const added = e.contextItems.map((c) => c.label).join(', ') || 'none';
    return `“${e.text}” · files: ${files} · context: ${added} · ${s.mode}, ${s.model}${s.thinking ? ', thinking' : ''}`;
  };

  return (
    <Stack>
      <ChatComposer
        attachments
        accept="text/*,image/*,.md,.ts"
        contextItems={context}
        commands={COMMANDS}
        onMention={(e) =>
          (e.promise = new Promise((done) =>
            setTimeout(() => done(FILES.filter((f) => f.includes(e.query)).map((f) => ({ label: f.split('/').pop()!, value: f, description: f }))), 300),
          ))
        }
        modes={MODES}
        mode={() => s.mode}
        onModeChanged={(e) => (s.mode = e.value)}
        models={MODELS}
        model={() => s.model}
        onModelChanged={(e) => (s.model = e.value)}
        thinking={() => s.thinking}
        onThinkingChanged={(e) => (s.thinking = e.value)}
        usage={() => s.usage}
        onSend={(e) => {
          s.sent = describe(e);
          s.usage = Math.min(1, s.usage + 0.15);
        }}
      />
      <output>{() => s.sent || 'Nothing sent yet.'}</output>
    </Stack>
  );
}
