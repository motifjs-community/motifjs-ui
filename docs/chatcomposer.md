# ChatComposer

> AI chat · @motifx-community/ui 0.1.0-beta.33

The box a message to a model is written in, in one frame with its tools under it: files to attach, what the app adds by itself, commands after `/`, suggestions after `@`, the mode, the model and its thinking, how full the context is, and the send button. A [Chat](chat.md) has one; on its own it asks a model from anywhere in an app, or feeds a conversation the app draws itself.

## Import

```tsx
import { ChatComposer } from '@motifx-community/ui';
```

## Usage

`onSend` gives the text, and the box empties. While the answer is written, `busy` turns the send button into a stop button (`onStop`).

```tsx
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
```

## Tools

Each tool shows when it is given. Files (`attachments`, `accept`) are picked with the attach button, pasted or dropped, each a chip above the box, and go with the message (`e.attachments`). What the app adds by itself, such as the open file or a selection (`contextItems`), shows as chips the user turns off or takes off; those on go with the message (`e.contextItems`). `/` at the start of the box lists the `commands`, and `@` asks the app what fits the word after it (`onMention`, with `e.items` or `e.promise`). The mode (`modes`, Shift+Tab goes to the next), the model and its thinking (`models`, `thinking`) are menus; `usage` shows how full the context is.

```tsx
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
```

## Declarative and programmatic

Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically. `value` is the text in the box, and the methods do what the user does: `send()`, `attach()`, `nextMode()`.

```tsx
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
```

## In a Chat

A `Chat` makes its own composer and gives it the props of its `composer` prop as they are; `chat.composer` is the composer itself. Its `placeholder`, `onSend` and `onStop` are the chat’s, and the chat sets `busy` while a reply is written, queues what is sent then, and puts a waiting request in the composer’s place (see [The composer](chat.md#composer)).

```tsx
<Chat composer={{
  attachments: true,
  commands: [{ name: 'review', description: 'Review the changes' }],
  models: this.models,
  usage: () => this.agent.usage,
}} onSend={(e) => this.agent.answer(chat.reply(), e.text, e.attachments, e.contextItems)} />
```

## Keyboard

| Key | Description |
| --- | --- |
| `Enter` | Sends. Pressing Enter to finish an input method’s composition never sends. On a touch screen with no pointer that hovers (a phone, a tablet without a mouse), Enter starts a new line and the send button sends, as in a phone’s messages; the keyboard’s Enter key says so. |
| `Shift+Enter` | Starts a new line. |
| `Escape` | Closes the menu of commands or mentions; otherwise stops the reply while `busy`. |
| `/ at the start of the box, @` | Lists the commands, or what the app suggests for the word after `@`. Arrow Up and Down move in the list, Enter or Tab puts the active one in the text. |
| `Arrow Up, Arrow Down in the box` | At the start of the box, brings back what was sent before; on a text brought back, goes back or forward, down to what was being written. |
| `Shift+Tab in the box` | Goes to the next mode, when there are modes. |
| `Delete, Backspace on a chip` | Takes a file or a context item off. |

## Accessibility

| Topic | Details |
| --- | --- |
| `Box` | A text area named “Message” in the kit language, or by `placeholder`; its name is for screen readers only. It has `aria-autocomplete="list"` when it suggests, and `aria-activedescendant` points to the active line of the open menu. |
| `Buttons` | The attach, commands and send buttons show their icon alone and are named (`aria-label`, and a tooltip); the send button says “Send” or “Stop”. The mode and model buttons open menus whose items are checked. |
| `Context meter` | The role `meter` with its percent, named “18% of the context used” in the kit language. |
| `Files and context items` | Chips: their remove buttons, Delete and Backspace take them off. A context item’s chip is a toggle button with `aria-pressed`. |

## Localization

The buttons, the hints and the meter say the kit strings, and change with the kit language (`uiLocale`).

| Kit string | Description |
| --- | --- |
| `chatSend, chatStop, chatPlaceholder, chatQueuePlaceholder` | The send button, and the hint in the box, at rest and while `busy`. |
| `chatAttach, chatCommands` | The attach and commands buttons. |
| `chatModeHint, chatModel, chatThinkingToggle, chatUsage` | The mode and model buttons, the thinking check box, and the context meter’s name. |

## Styling

| Hook | Description |
| --- | --- |
| `.mx-chat-composer, __field, __files, __file, __box, __tools` | The composer (`data-busy` while a reply is written): the field (`data-dragover` while files are dragged over it) with the files above the box and the tools under it. |
| `.mx-chat-composer__attach, __commands, __context, __context-item, __mode, __model, __space, __usage, __usage-ring, __usage-text, __button` | The tools: attach, commands, the context chips, the mode and the model, the context meter (`data-high` when nearly full) and the send button. |
| `.mx-chat-composer__popup, __menu, __menu-label, __menu-description` | The menu of commands or mentions. |

### Component tokens

| Token | Description |
| --- | --- |
| `chat-composer.usage-fill, usage-high, usage-track` | The context meter’s ring: the part used, the part used once nearly full, and the rest. |
| `chat-composer.frame, field, files, tools, context, usage, usage-ring, menu-label, menu-description` | Units of the composer; `field` has `focus` and `dragover`. |
| `chat-composer.box, attach, commands, mode, model, send (places)` | The box with no frame of its own, and the variant, tone and size of the buttons. |

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `Bind<string>` | The kit string “Message” | The hint in the empty box. While `busy` it says the kit string “Queue another message…”. |
| `busy` | `Bind<boolean>` | `false` | A reply is being written: the send button becomes a stop button, and Escape stops it too (`onStop`). Enter still sends, and the app decides what a text sent then does: a `Chat` queues it. |
| `maxRows` | `Bind<number>` | `8` | The most lines the box grows to before it scrolls. |
| `attachments` | `Bind<boolean>` | `false` | Files can be attached: picked with the attach button, pasted or dropped. Each shows as a chip above the box, and they go with the message (`e.attachments`). |
| `accept` | `Bind<string>` | Any file | The files taken, as the browser’s file input reads it: `.pdf`, `image/png`, `image/*`, comma-separated. A file it does not take is left out. |
| `contextItems` | `Bind<ChatContextItem[]>` | `[]` | What the app adds to the next message by itself (the open file, a selection), as chips among the tools. The composer keeps the array and its objects: a chip’s toggle writes `on`, and its remove button takes the item out. |
| `commands` | `Bind<readonly ChatCommand[]>` | `[]` | The commands `/` lists, typed at the start of the box or from the commands button, which shows when there are commands. |
| `modes` | `Bind<readonly ChatOption[]>` | `[]` | The ways the model can work, as the app names them (“Ask before edits”, “Plan”). With them a button shows the one in use, and Shift+Tab in the box goes to the next. |
| `mode` | `Bind<string>` | The first mode | The `value` of the mode in use. The user changes it (`onModeChanged`). |
| `models` | `Bind<readonly ChatOption[]>` | `[]` | The models the user can pick. With them a button shows the one in use. |
| `model` | `Bind<string>` | The first model | The `value` of the model in use. The user changes it (`onModelChanged`). |
| `thinking` | `Bind<boolean>` | Not set | Whether the model thinks first. Set, the model’s menu has a check box for it (`onThinkingChanged`). |
| `usage` | `Bind<number \| null>` | `null` | How full the model’s context is, from `0` to `1`. Set, a ring shows it with its percent, marked from 80%; `null` hides it. |
| `history` | `Bind<readonly string[]>` | `[]` | What was sent before, oldest first: Arrow Up at the start of the box brings it back. What is sent is added. |
| `enabled, visible, tabStop` | see Control |  | Properties shared by all controls. |

### Events

| Event | Arguments | Description |
| --- | --- | --- |
| `onSend` | `ChatSendEventArgs` | The user sends (Enter, or the send button): `text`, `attachments`, and the `contextItems` that are on. The box and the files empty unless `e.cancel` is set. Nothing is sent while both the text and the files are empty. |
| `onStop` | `{ source }` | The user stops the reply: the stop button, or Escape while `busy`. |
| `onContextChanged` | `ChatContextChangedEventArgs` | The user turns a context item on or off (`item.on`), or takes it off (`removed`: it left the array). |
| `onMention` | `ChatMentionEventArgs` | The user writes after `@`: give what fits `e.query` in `e.items`, or a promise of them in `e.promise`. The menu shows the answer to the latest query only; with neither, it closes. Give it as a prop: without it `@` is text. |
| `onModeChanged` | `ChatValueChangedEventArgs<string>` | The user picks another mode, from the menu or with Shift+Tab. |
| `onModelChanged` | `ChatValueChangedEventArgs<string>` | The user picks another model. |
| `onThinkingChanged` | `ChatValueChangedEventArgs<boolean>` | The user turns thinking on or off. |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write | Accepts a value or a function, the same as the prop. |
| `value` | read/write | The text in the box. |
| `files` | read-only | The files attached, in order. |
| `box` | read-only | The `TextArea` the text is written in. |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `send()` | `boolean` | Sends the text and the files, as Enter does. Returns whether it sent: not when both are empty, or when `onSend` set `e.cancel`. |
| `stop()` | `void` | Stops the reply, as the stop button does (`onStop`), while `busy`. |
| `attach(files)` | `void` | Attaches files, as picking, pasting or dropping them does; those `accept` does not take are left out. |
| `detach(file)` | `void` | Takes a file off, as its chip’s remove button does. |
| `pick()` | `void` | Opens the browser’s file picker, as the attach button does, when `attachments` is on. |
| `nextMode()` | `void` | Goes to the next mode, as Shift+Tab in the box does (`onModeChanged`). |
| `focus()` | `boolean` | Focuses the box. |

### Types

| Type | Shape | Description |
| --- | --- | --- |
| `ChatContextItem` | `{ label, icon?, on?, data? }` | A chip among the tools: `on` (by default `true`) says whether it goes with the message, `data` is the app’s own (a path, a range). By default it shows a file glyph. |
| `ChatCommand` | `{ name, description? }` | A command, `name` without the `/`. |
| `ChatOption` | `{ value, label, description? }` | A mode or a model; `description` is a dimmer line after the label. |
| `ChatMention` | `{ label, value?, description?, icon? }` | What the app suggests after `@`: a file, a symbol, a person. `value` goes in the text after `@`, by default `label`. |

## Feedback

Loading issues…
