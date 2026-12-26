# Chat

> AI chat · @motifx-community/ui 0.1.0-beta.34

A conversation with a model, drawn by turn: the user’s question, then what the model did, in order — its thinking, text, tool calls, to-do list — each with a dot at its start. The chat draws everything, and your app talks to the model and writes the reply. There is no built-in provider: any streaming API connects through `reply()`.

## Import

```tsx
import { Chat } from '@motifx-community/ui';
```

## Usage

```tsx
import type { ChatMessage, ChatPart, ChatPlanAnswer, ChatQuestion, ChatQuestionsAnswer, ChatTodoItem } from '@motifx-community/ui';
import { ModelError, type Model, type ModelEvent, type ModelMessage } from './model';

/** Waits, or rejects as soon as `signal` is aborted. */
export function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((done, fail) => {
    if (signal.aborted) {
      fail(signal.reason);
      return;
    }
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      fail(signal.reason);
    }, { once: true });
  });
}

/** Writes `text` a few characters at a time, as a model streams. */
export async function typed(write: (delta: string) => void, text: string, signal: AbortSignal): Promise<void> {
  for (let at = 0; at < text.length; ) {
    const piece = text.slice(at, at + 2 + Math.floor(Math.random() * 6));
    at += piece.length;
    write(piece);
    await pause(22, signal);
  }
}

const QUESTIONS: ChatQuestion[] = [
  {
    text: 'When should the call run?',
    header: 'Timing',
    options: [
      { label: 'After the last call', description: 'Waits until the calls stop', preview: '```\ncalls x xx   x\nruns     ●    ●\n```' },
      { label: 'On the first call', description: 'Runs at once, then waits', preview: '```\ncalls x xx   x\nruns  ●      ●\n```' }
    ]
  },
  { text: 'Anything else to add?', header: 'Extras', multiple: true, options: [{ label: 'A cancel() method' }, { label: 'A test for many calls' }] }
];

const TASKS = ['Read the debounce helper', 'Run its tests', 'Fix the failing case', 'Commit the fix'];

/** What a model that searches names as its sources. */
const SOURCES = [
  { title: 'clearTimeout()', url: 'https://developer.mozilla.org/docs/Web/API/Window/clearTimeout', snippet: 'Cancels a timeout previously established by calling setTimeout().' },
  { title: 'src/debounce.ts', snippet: 'The helper, as it was read.' }
];

const ANSWER = `Fixed. The returned function started a new timer on every call **without clearing the old one**, so each call ran:

\`\`\`ts
return () => {
  clearTimeout(timer);
  timer = setTimeout(run, wait);
};
\`\`\`

| Test | Before | After |
|:-----|:------:|:-----:|
| runs once after the wait | ✓ | ✓ |
| runs once for many calls | × | ✓ |

The two other callers (\`search.ts\`, \`resize.ts\`) need no change.[^1]`;

const NOTE = '[^1]: Both already wait for the last call: `search.ts` through its own timer, `resize.ts` through `requestAnimationFrame`.';

/** The to-do list with `done` tasks done and the next one under way. */
function tasks(done: number): ChatTodoItem[] {
  return TASKS.map((text, i) => ({ text, status: i < done ? 'done' : i === done ? 'active' : 'pending' }));
}

/**
 * Stands in for your model: a scripted agent that answers anything the same way, one step a request, reading what its
 * calls returned. It asks two questions, shows a plan, keeps a to-do list, reads a file, runs the tests (one fails),
 * edits the file (its arguments arrive in pieces), sends a sub-agent to look around, commits through a git server
 * that asks for the message, gives the runs as a file and a chart, and answers, naming its sources. What the user says
 * to the questions, the plan, the permission and the commit changes what it does. Its very first request is refused as
 * busy once, as a provider does at times: the agent tries it again.
 */
export class FakeModel implements Model {
  private calls = 0;
  private refused = false;

  async *stream(history: readonly ModelMessage[], signal: AbortSignal): AsyncIterable<ModelEvent> {
    if (!this.refused) {
      this.refused = true;
      await pause(300, signal);
      throw new ModelError('Overloaded', true);
    }
    // This turn: from the user's last message on.
    let start = history.length - 1;
    while (start > 0 && history[start].role !== 'user') start--;
    const turn = history.slice(start);
    const names = new Map<string, string>();
    const results = new Map<string, string>();
    for (const m of turn) {
      if (m.role === 'assistant') for (const c of m.calls) names.set(c.id, c.name);
      else if (m.role === 'tool') results.set(names.get(m.id) ?? '', m.result);
    }
    const asked = results.get('ask_user');
    const answers = asked ? (JSON.parse(asked) as ChatQuestionsAnswer) : null;
    const timing = ((!answers?.declined && answers?.answers.find((a) => a.id === '1')?.values[0]) || 'After the last call').toLowerCase();
    switch (turn.filter((m) => m.role === 'assistant').length) {
      case 0: {
        const question = turn[0].role === 'user' ? turn[0].text : '';
        yield* this.say('thinking', `The question: "${question}". Before I start I need to know how the helper should behave.`, signal);
        await pause(400, signal);
        yield* this.call('ask_user', { questions: QUESTIONS }, signal);
        return;
      }
      case 1:
        yield* this.call('plan', { plan: `1. Read \`src/debounce.ts\`\n2. Run its tests to see what fails\n3. Make it run **${timing}**\n4. Check the other callers` }, signal);
        return;
      case 2: {
        const plan = JSON.parse(results.get('plan') ?? '{}') as ChatPlanAnswer;
        if (plan.choice === 'no') {
          yield* this.say('text', plan.text ? `All right, I will plan again with that in mind: *${plan.text}*.` : 'All right: tell me what to change in the plan.', signal);
          return;
        }
        yield* this.call('todo', { items: tasks(0) }, signal);
        return;
      }
      case 3:
        yield* this.call('Read', { path: 'src/debounce.ts' }, signal);
        return;
      case 4:
        yield* this.call('todo', { items: tasks(1) }, signal);
        return;
      case 5:
        yield* this.call('Bash', { command: 'npm test -- debounce', description: 'Run the tests' }, signal);
        return;
      case 6: {
        const ran = results.get('Bash') ?? '';
        if (ran.startsWith('The user did not allow it')) {
          yield* this.say('text', 'I did not run the tests. What should I do instead?', signal);
          return;
        }
        yield* this.say('thinking', 'The returned function starts a new timer on every call and never clears the old one.', signal);
        yield* this.call('Edit', { path: 'src/debounce.ts', old: '    timer = setTimeout(run, wait);', new: '    clearTimeout(timer);\n    timer = setTimeout(run, wait);' }, signal, 4);
        return;
      }
      case 7:
        yield* this.call('Task', { description: 'Look for other callers' }, signal);
        return;
      case 8:
        yield* this.call('todo', { items: tasks(3) }, signal);
        return;
      case 9:
        yield* this.call('commit', {}, signal);
        return;
      case 10:
        yield* this.call('todo', { items: tasks(4) }, signal);
        return;
      case 11:
        yield* this.call('report', {}, signal);
        return;
      default: {
        const commit = results.get('commit') ?? '';
        yield* this.say('text', `${ANSWER}\n\nIt now runs ${timing}. ${commit}\n\n${NOTE}`, signal);
        for (const source of SOURCES) yield { type: 'source', ...source };
      }
    }
  }

  private async *say(type: 'thinking' | 'text', text: string, signal: AbortSignal): AsyncIterable<ModelEvent> {
    for (let at = 0; at < text.length; ) {
      const delta = text.slice(at, at + 2 + Math.floor(Math.random() * 6));
      at += delta.length;
      yield { type, delta };
      await pause(22, signal);
    }
  }

  /** A call, its arguments in `pieces` that take a while each, as a long argument arrives. */
  private async *call(name: string, args: unknown, signal: AbortSignal, pieces = 1): AsyncIterable<ModelEvent> {
    const id = `call-${++this.calls}`;
    yield { type: 'tool-start', id, name };
    const json = JSON.stringify(args);
    const size = Math.ceil(json.length / pieces);
    for (let at = 0; at < json.length; at += size) {
      yield { type: 'tool-args', id, delta: json.slice(at, at + size) };
      if (pieces > 1) await pause(350, signal);
    }
    yield { type: 'tool-end', id };
  }
}

const TOPICS = ['the router', 'the date box', 'a flaky test', 'the build', 'the grid filter', 'dark mode', 'the release notes', 'a slow page'];

/** One turn of an earlier conversation, as a server would return it. */
function turn(n: number, at: Date): ChatMessage[] {
  const topic = TOPICS[n % TOPICS.length];
  const parts: ChatPart[] = [{ kind: 'thinking', seconds: 1 + (n % 5), notes: [`Looking at ${topic}`] }];
  if (n % 2 === 0) parts.push({ kind: 'tool', id: `t${n}`, name: 'Read', title: `src/${topic.replace(/\s/g, '-')}.ts`, status: 'done', density: 'line', input: 'src/…', output: '…' });
  if (n % 5 === 0) {
    parts.push({
      kind: 'questions',
      id: `q${n}`,
      questions: [{ id: '1', text: 'Which file should I start with?', options: [{ label: 'The view' }, { label: 'The model' }] }],
      answer: { declined: false, answers: [{ id: '1', values: ['The model'] }] }
    });
  }
  if (n % 3 === 0) {
    parts.push({
      kind: 'tool',
      id: `b${n}`,
      name: 'Bash',
      title: 'Run the tests',
      status: 'done',
      look: 'terminal',
      input: 'npm test',
      output: ' ✓ 42 passed\n Tests  42 passed (42)',
      permission: { answer: { choice: 'yes' } }
    });
  }
  // Now and then a chart a tool made: a turn drawn again shows it as it was.
  if (n % 6 === 0) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    parts.push({ kind: 'chart', type: 'line', title: `Minutes on ${topic}`, categories: days, series: [{ name: 'Minutes', values: days.map((_, d) => 10 + ((n + d * 7) % 25)) }] });
  }
  let said = `Turn ${n}: looked at **${topic}**.${n % 4 === 0 ? `\n\n- checked the cause\n- wrote the fix\n- ran the tests\n\n\`\`\`ts\nexport const answer${n} = ${n};\n\`\`\`` : ' It is fine as it is.'}`;
  // A long block now and then: the chat shows its first lines (`codeLines`) and a button for the rest.
  if (n % 7 === 0) said += `\n\nThe whole file:\n\n\`\`\`ts\n${Array.from({ length: 24 }, (_, i) => `export const step${i + 1} = () => check('${topic}', ${i + 1});`).join('\n')}\n\`\`\``;
  parts.push({ kind: 'text', text: said });
  return [
    { id: `q${n}`, role: 'user', time: at, parts: [{ kind: 'text', text: `Can you check ${topic}? (${n})` }] },
    { id: `a${n}`, role: 'assistant', time: new Date(at.getTime() + 20_000), parts }
  ];
}

let first = 0;

/** The last `count` turns of a long conversation: the chat opens at its end. */
export function history(count: number): ChatMessage[] {
  const start = Date.now() - count * 120_000;
  first = 1000;
  const messages: ChatMessage[] = [];
  for (let i = 0; i < count; i++) messages.push(...turn(first + i, new Date(start + i * 120_000)));
  return messages;
}

/** The page of turns before the first one shown. */
export function olderPage(): ChatMessage[] {
  const messages: ChatMessage[] = [];
  const start = Date.now() - (first + 20) * 120_000;
  for (let i = 20; i > 0; i--) messages.push(...turn(first - i, new Date(start + (20 - i) * 120_000)));
  first -= 20;
  return messages;
}
```

## Streaming replies

Start a reply in `onSend` and write each piece with `text()` as it arrives. Each piece shows the moment it comes, and nothing already drawn is drawn again (see Markdown). Pass `signal` to the request so that stopping the reply, or removing the chat, cancels it.

```tsx
<Chat ref={(c) => (chat = c)} onSend={async (e) => {
  const reply = chat.reply();
  try {
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ text: e.text }), signal: reply.signal });
    const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
    for (let r = await reader.read(); !r.done; r = await reader.read()) reply.text(r.value);
    reply.done();
  } catch (error) {
    if (!reply.signal.aborted) reply.fail(error as Error);
  }
}} />
```

| ChatReply | Description |
| --- | --- |
| `text(delta)` | Adds markdown text. What it completes takes its form, and the rest shows as text at once (see Markdown). |
| `thinking(delta?)` | Adds to the thinking being written, or starts one. It shows “Thinking 3s” while it runs and “Thought for 3s” after; a click opens what it wrote. Anything else written ends it. A thinking with nothing written that ended within a second is not drawn. |
| `note(text)` | A short note on what the thinking is about. The newest stands beside the thinking line while it runs; all of them are inside it. |
| `tool(init)` | Starts a tool call and returns a `ChatToolCall` (below). `init` is a `ChatToolInit`: `name`, and optionally `id`, `label`, `title`, `input`, `look` (`text`, `terminal`, `diff`), `density` (`line`, `summary`, `full`) and `status` (`assembling` while its arguments still arrive; by default `running`). |
| `todo(items)` | The to-do list as it stands (`{ text, status: 'pending' \| 'active' \| 'done' }`). Written again right after, it changes in place. |
| `notice(tone, text?)` | A line in the flow: `retry`, `info`, `stopped` or `error`. |
| `retrying(seconds, { attempt?, attempts?, reason? })` | The request failed and is tried again in `seconds`: the line counts down to it, and says which try it is of how many and why (“Overloaded · Trying again in 4s · 3/4”). |
| `compaction(summary?)` | The conversation so far was summed up for the model: a line across the flow, “Conversation summarized”, which opens the summary. |
| `call.permission({ always? })` | Asks the user whether a tool call may run, and returns a `Promise<ChatPermissionAnswer>` (`{ choice: 'yes' \| 'always' \| 'no', text? }`). The call waits open, and its choices take the composer’s place: “Yes”, `always` when given (“Yes, and allow npm commands”), and “No” with a box for what to do instead. Then it runs or is denied. |
| `plan(text, choices?)` | Shows a plan (markdown) and asks to go on, its choices in the composer’s place. Returns a `Promise<ChatPlanAnswer>`: the `value` of the choice taken (by default one, “Yes, go ahead”, value `yes`), or `no` with what to change. |
| `questions(list)` | Asks the user questions and returns a `Promise<ChatQuestionsAnswer>`: `{ declined, answers: [{ id, values }] }`. The form takes the composer’s place; the flow keeps the questions and their answers. |
| `form(message, schema, { source? })` | Asks the user to fill in a form, as an MCP server’s elicitation asks: `schema` is its `requestedSchema`, `source` who asks. Returns a `Promise<ChatFormAnswer>`, the elicitation’s result: `{ action: 'accept', content }`, `decline` or `cancel`. On a tool call (`call.form()`) the flow keeps it inside the call. |
| `sources(items)` | The sources the reply names (`{ title, url?, snippet? }`), as numbered chips. Right after other sources they join them, each once. |
| `attachment(file)` | A file the reply gives the user, one a tool made (`{ name, type?, size?, url?, file? }`): a chip in the flow, an image with its picture. A click saves it, from `url` or from `file` (see “Files and charts”). |
| `chart(chart)` | A chart of values by category, as a tool gives them (`{ type?, title?, subtitle?, categories, series, horizontal?, stacked?, format? }`): drawn by `chartRenderer`, or without one shown as a table (see “Files and charts”). |
| `status(text)` | What the model does now, in a word or two. The line under the conversation says it, with the seconds since the reply started. |
| `done()` | The reply is complete. |
| `stop()` | Stops the reply where it is: `signal` is aborted, and the flow says it stopped. |
| `fail(error?)` | The reply failed: the flow says `error`, or the kit text, as an alert. |
| `signal` | An `AbortSignal`, aborted when the user stops the reply or the chat is disposed. Pass it to the request. |
| `message` | The message being written. Its `parts`, `status` and `error` are updated as the reply arrives. |
| `isOpen` | `true` until the reply is done, stopped or failed. |

### ChatToolCall

| ChatToolCall | Description |
| --- | --- |
| `progress(file?, bytes?)` | While the arguments arrive (`status: 'assembling'`): the file they name, and how many bytes came. The line says it. |
| `start(input?, title?)` | The arguments are complete and the call runs: what went in, and what the call does in a line. |
| `output(delta)` | Adds to what came out. |
| `done(output?)` | The call ended; `output`, when given, is all it returned. |
| `fail(error?)` | The call failed; `error`, when given, is what it says, in place of its output. |
| `permission({ always? })` | Asks the user whether the call may run (see “Waiting for the user”). |
| `form(message, schema, { source? })` | A form an MCP server asks for while the call runs; the flow keeps it inside the call (see “Waiting for the user”). |
| `text(), thinking(), note(), tool(), todo(), notice(), plan(), questions(), sources(), attachment(), chart()` | A sub-agent the call runs writes into it as a reply does, and what it writes is drawn inside the call. |
| `part` | The `ChatToolPart` in the message: `name`, `status` (`assembling`, `waiting`, `running`, `done`, `error`, `denied`), `input`, `output`, `file` and `bytes` while it is assembled, its `permission`, and the `parts` of a sub-agent. |
| `isOpen` | `true` while the call can be written: its reply is open and the call has not ended. |

### ChatMessage

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string \| number` | Identifies the message. |
| `role` | `'user' \| 'assistant' \| 'system'` | Who wrote it. Each user message starts a turn; the messages after it, up to the next one, are its flow. |
| `parts` | `ChatPart[]` | The pieces of the message, in order: `text` (markdown), `thinking`, `tool` (with `permission` when it asked), `todo`, `notice`, `plan`, `questions`, `form`, `sources`, `attachment`, `chart`, `compaction`. A request’s `answer` is written when the user answers, so a turn drawn again shows it. A user message shows its text as it was typed. |
| `time` | `Date` | Shown above the question, and above the first text of a reply. |
| `status` | `'streaming' \| 'done' \| 'stopped' \| 'error'` | The default is `done`. |
| `error` | `string` | Shown under a message whose status is `error`. |
| `feedback` | `'good' \| 'bad'` | What the user said of the reply with its buttons (`onFeedback`); a turn drawn again shows it. |

## The composer

The box and its tools sit in one field. Each tool shows when it is given, through the chat’s `composer` prop or `chat.composer`. Files (`attachments`, `accept`) are picked with the attach button, pasted or dropped, each a chip above the box, and go with the message (`e.attachments`). What the app adds by itself, such as the open file or a selection (`contextItems`), shows as chips the user turns off or takes off; those on go with the message (`e.contextItems`). Both show as chips under the question. `/` at the start of the box lists the `commands`, and `@` asks the app what fits the word after it (`onMention`, with `e.items` or `e.promise`). The mode (`modes`, Shift+Tab goes to the next), the model and its thinking (`models`, `thinking`) are menus; `usage` shows how full the context is. Arrow Up at the start of the box brings back what was sent.

```tsx
<Chat composer={{
  attachments: true,
  accept: 'image/*,.pdf,.md',
  contextItems: () => this.editor.selections,
  commands: [{ name: 'review', description: 'Review the changes' }],
  onMention: (e) => (e.promise = this.files.search(e.query)),
  modes: [{ value: 'ask', label: 'Ask before edits' }, { value: 'auto', label: 'Edit automatically' }],
  onModeChanged: (e) => (this.agent.mode = e.value),
  models: this.models,
  thinking: true,
  usage: () => this.agent.usage,
}} onSend={(e) => this.agent.answer(chat.reply(), e.text, e.attachments, e.contextItems)} />
```

## Actions and history

A question’s actions copy it, edit it in place and send it again, go back to before it (its text back in the box) and, with `onFork`, start another conversation from it. Going back and editing remove the question and what came after it: `onRewind` says what goes, so your model forgets it too. At the end of a turn the reply can be copied and, with `onFeedback`, called good or bad (pressed again, taken back; it is kept in `message.feedback`). The latest reply, when it failed or stopped, is tried again with `onRetry`, and with `onRegenerate` any latest reply that ended can be asked for again: it goes, and you write the new one. While a request is tried again, `reply.retrying()` counts down to it; `reply.compaction()` marks where the conversation was summed up.

```tsx
<Chat
  onRewind={(e) => this.agent.rewind(e.removed.filter((m) => m.role === 'user').length)}
  onFork={(e) => this.sessions.open(e.messages)}
  onRetry={() => void this.agent.again(chat.reply())}
  onRegenerate={() => void this.agent.again(chat.reply())}
  onFeedback={(e) => this.api.feedback(e.message.id, e.feedback)}
/>
```

## Search

Ctrl+F in the chat opens a search over every message, the turns that are not on the page too: what the user wrote, the model’s texts and its plans, without case. The result nearest the end shows first, as in a terminal; Enter goes up to older ones and Shift+Enter down. Going to a result draws its turn when it is off the page and marks the block that holds it: a paragraph, a heading, a code block, a table row or the question’s box. From code, `find()`, `findNext()` and `findPrevious()` do the same.

```tsx
const count = chat.find('timeout');
chat.findPrevious();
```

## Phones and tablets

On a touch screen Enter starts a new line and the send button sends, and the keyboard’s Enter key says so. While the user writes, an on-screen keyboard that covers the chat’s end gives the chat that much room at its end, so the box stands on the keyboard and the conversation, at its end, above it. The chat also keeps clear of the home indicator and the notch where the page lays out to the edges (`viewport-fit=cover`).

## Connecting a model

The chat has no provider. Your server, or the provider’s SDK, reads the model’s stream and gives five things, which most providers send in their own words: thinking, text, the start of a tool call, its arguments as they arrive, and its end; a model that searches names its sources too (`model.ts`). The loop below is the code to copy (`connect.ts`): it writes the stream into the reply as it comes, runs the calls the model made, asking first where a tool says so and remembering “always”, gives the model what they returned, and asks again until the model answers without calling anything. Asking the user, the plan and the to-do list are tools of your model too: their `run` calls `reply.questions()`, `reply.plan()` and `reply.todo()`, and what the user said goes back to the model as the tool’s result. A tool that makes a file or a chart for the user calls `reply.attachment()` or `reply.chart()`. The demo above runs this code against a model that stands in for yours (`fake-model.ts`, `demo-tools.ts`).

```tsx
import type { ChatReply, ChatToolCall, ChatToolDensity, ChatToolLook } from '@motifx-community/ui';
import { ModelError, type Model, type ModelCall, type ModelMessage } from './model';

/** How many times a request that failed before anything came is sent, in all; the waits double from a second. */
const TRIES = 4;

/** A tool of the app: how its call reads in the chat, whether it asks first, and what it does. */
export interface AppTool {
  /** The name a person reads; by default the tool's name. */
  label?: string;
  look?: ChatToolLook;
  density?: ChatToolDensity;
  /** What a call does, in a line, from its arguments: a file, a command. */
  title?: (args: Record<string, unknown>) => string;
  /** The call has no row of its own: the tool draws into the reply itself (questions, a plan, the to-do list). */
  quiet?: boolean;
  /** Asks the user before it runs. A text is the choice that stops asking ("Yes, and allow npm test"). */
  ask?: boolean | string;
  /** Runs the call; what it returns goes back to the model. `call` is its row: write output there as it comes. */
  run(args: Record<string, unknown>, reply: ChatReply, call: ChatToolCall | null): Promise<string>;
}

/** A call while it is read and run. */
interface Running extends ModelCall {
  call: ChatToolCall | null;
}

/**
 * Connects a chat to a model: the conversation the model reads, the tools it may call, and one turn. The model's
 * stream goes into the reply as it comes; then the calls it made run (asking first where a tool says so), what they
 * returned goes back, and the model is asked again, until it answers without calling anything. A request the provider
 * refused for a while (`ModelError.retryable`) is tried again after a wait the chat counts down, when nothing of it had
 * come yet.
 *
 * @example
 * const agent = new Agent(model, tools);
 * <Chat ref={c => (chat = c)} onSend={e => void agent.answer(chat.reply(), e.text)} />
 */
export class Agent {
  /** What the model reads. Load it with the conversation's messages when a saved one opens. */
  readonly history: ModelMessage[] = [];
  /** `auto`: the tools that ask first run without asking (the composer's mode, see `onModeChanged`). */
  mode = 'ask';
  /** Tools the user allowed for the rest of the conversation. */
  private readonly allowed = new Set<string>();

  constructor(private readonly model: Model, private readonly tools: Record<string, AppTool>) {}

  /** Answers what the user sent, into `reply`. */
  async answer(reply: ChatReply, text: string): Promise<void> {
    this.history.push({ role: 'user', text });
    await this.run(reply);
  }

  /** Answers the user's last message again, into `reply` (the chat's `onRetry`, `onRegenerate`): what the model said to it goes. */
  async again(reply: ChatReply): Promise<void> {
    this.history.splice(this.lastQuestion(0) + 1);
    await this.run(reply);
  }

  /** Forgets the user's last `questions` messages and what came after them, as the chat went back (`onRewind`). */
  rewind(questions: number): void {
    if (questions > 0) this.history.splice(Math.max(0, this.lastQuestion(questions - 1)));
  }

  /** Where the user's message is, `skip` of them back from the last; `-1` when there is none. */
  private lastQuestion(skip: number): number {
    for (let i = this.history.length - 1; i >= 0; i--) if (this.history[i].role === 'user' && skip-- === 0) return i;
    return -1;
  }

  private async run(reply: ChatReply): Promise<void> {
    try {
      for (let calls = await this.read(reply); calls.length; calls = await this.read(reply)) {
        for (const c of calls) this.history.push({ role: 'tool', id: c.id, result: await this.use(reply, c) });
      }
      reply.done();
    } catch (error) {
      // Stopped by the user: the chat already says so.
      if (!reply.signal.aborted) reply.fail(error as Error);
    }
  }

  /** One request, tried again while it fails before anything came and the provider says it may work later. */
  private async read(reply: ChatReply): Promise<Running[]> {
    for (let attempt = 1; ; attempt++) {
      const heard = { any: false };
      try {
        return await this.readOnce(reply, heard);
      } catch (error) {
        if (reply.signal.aborted || heard.any || attempt >= TRIES || !(error instanceof ModelError) || !error.retryable) throw error;
        const seconds = 2 ** (attempt - 1);
        reply.retrying(seconds, { attempt: attempt + 1, attempts: TRIES, reason: error.message });
        await this.wait(seconds * 1000, reply.signal);
      }
    }
  }

  /** One request: its events into the reply, and the calls it made. */
  private async readOnce(reply: ChatReply, heard: { any: boolean }): Promise<Running[]> {
    const calls = new Map<string, Running>();
    let said = '';
    reply.status('Thinking');
    for await (const e of this.model.stream(this.history, reply.signal)) {
      heard.any = true;
      switch (e.type) {
        case 'thinking':
          reply.thinking(e.delta);
          break;
        case 'text':
          said += e.delta;
          reply.text(e.delta);
          break;
        case 'tool-start': {
          const tool = this.tools[e.name];
          const call = tool?.quiet ? null : reply.tool({ id: e.id, name: e.name, label: tool?.label, look: tool?.look, density: tool?.density, status: 'assembling' });
          calls.set(e.id, { id: e.id, name: e.name, args: '', call });
          reply.status(tool?.label ?? e.name);
          break;
        }
        case 'tool-args': {
          const c = calls.get(e.id)!;
          c.args += e.delta;
          c.call?.progress(undefined, c.args.length);
          break;
        }
        case 'tool-end': {
          const c = calls.get(e.id)!;
          c.call?.start(c.args, this.tools[c.name]?.title?.(this.parse(c.args)));
          break;
        }
        case 'source':
          reply.sources([{ title: e.title, url: e.url, snippet: e.snippet }]);
          break;
      }
    }
    const made = [...calls.values()];
    this.history.push({ role: 'assistant', text: said, calls: made.map(({ id, name, args }) => ({ id, name, args })) });
    return made;
  }

  /** Runs a call, asking first when its tool says so and the user has not allowed it for good. */
  private async use(reply: ChatReply, c: Running): Promise<string> {
    const tool = this.tools[c.name];
    if (!tool) {
      c.call?.fail(`No tool named ${c.name}`);
      return `There is no tool named ${c.name}.`;
    }
    if (tool.ask && c.call && this.mode !== 'auto' && !this.allowed.has(c.name)) {
      const said = await c.call.permission({ always: typeof tool.ask === 'string' ? tool.ask : undefined });
      if (said.choice === 'always') this.allowed.add(c.name);
      if (said.choice === 'no') return said.text ? `The user did not allow it, and said: ${said.text}` : 'The user did not allow it.';
    }
    reply.status(tool.label ?? c.name);
    try {
      const out = await tool.run(this.parse(c.args), reply, c.call);
      c.call?.done(out);
      return out;
    } catch (error) {
      if (reply.signal.aborted) throw error;
      const said = error instanceof Error ? error.message : String(error);
      // What the call wrote as it ran stays; the model reads it with the error.
      const out = c.call?.part.output;
      c.call?.fail(out ? undefined : said);
      return out ? `${out}\n${said}` : `Failed: ${said}`;
    }
  }

  private wait(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((done, fail) => {
      const timer = setTimeout(done, ms);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        fail(signal.reason);
      }, { once: true });
    });
  }

  private parse(args: string): Record<string, unknown> {
    try {
      return JSON.parse(args || '{}') as Record<string, unknown>;
    } catch {
      return {};
    }
  }
}
```

```tsx
/**
 * What a model's stream gives, once read. Most providers send these five things, each in its own words, and a model
 * that searches names its sources too: your server, or the provider's SDK, turns its events into them, and the chat
 * never sees the provider.
 */
export type ModelEvent =
  | { type: 'thinking'; delta: string }
  | { type: 'text'; delta: string }
  | { type: 'tool-start'; id: string; name: string }
  | { type: 'tool-args'; id: string; delta: string }
  | { type: 'tool-end'; id: string }
  | { type: 'source'; title: string; url?: string; snippet?: string };

/** A call the model made: its arguments as JSON text. */
export interface ModelCall {
  id: string;
  name: string;
  args: string;
}

/** The conversation as the model reads it: what the user said, what the model said and called, what each call returned. */
export type ModelMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; calls: ModelCall[] }
  | { role: 'tool'; id: string; result: string };

/** A request that failed; `retryable`: it may work if sent again (the provider was busy, the network dropped). */
export class ModelError extends Error {
  constructor(message: string, readonly retryable = false) {
    super(message);
  }
}

/** A model: one request, and its events as they arrive. `signal` cancels it; a failure throws a `ModelError`. */
export interface Model {
  stream(history: readonly ModelMessage[], signal: AbortSignal): AsyncIterable<ModelEvent>;
}
```

## Waiting for the user

A reply can stop and ask. Each request returns a promise that resolves with what the user said, and the reply goes on from there. Every request takes the composer’s place until it is answered, so what waits for the user stands where they write; requests come one at a time, and the flow says which one waits, with “Answer” to go there. A tool call asks before it runs (`call.permission()`): it waits open, what goes in shown, and its choices take the composer’s place. A plan (`reply.plan()`) is drawn in its box, and the ways to go on take the composer’s place. Questions (`reply.questions()`) come one at a time, a tab for each when there are several, options with a line under them and a preview beside them, “Other” for the user’s own words, and “Decide for me” to leave it to the model. A form (`form()`, below) is the fields an MCP server asks for. The flow keeps every request and its answer, written into the message, so a turn drawn again shows them. When the reply stops first, a request resolves as `no` (questions as declined, a form as `cancel`) and the flow says nobody answered.

```tsx
const run = reply.tool({ name: 'Bash', title: 'Run the tests', input: 'npm test', look: 'terminal' });
const allowed = await run.permission({ always: 'Yes, and allow npm test from now on' });
if (allowed.choice === 'no') return model.toolResult(run.part.id, allowed.text ?? 'The user said no.');

// A tool of your model that asks the user: its arguments go in, the answer is the tool's result.
const answer = await reply.questions([
  { text: 'When should the call run?', header: 'Timing', options: [{ label: 'After the last call' }, { label: 'On the first call' }] },
  { text: 'Anything else?', multiple: true, options: [{ label: 'A cancel() method' }] },
]);
```

An MCP server asks the user through its client (elicitation): a message and the fields it wants, as a flat JSON schema. `form()` draws them as a form in the composer’s place, each field as a kit editor: a box for a text (email, address, date or time by its `format`), a number, round buttons or a drop-down for a choice of one (`enum`, `oneOf`), tags for several (`array`), a check box for a yes or no. The fields are checked as the schema says (`required`, lengths, ranges); “Submit” gives `accept` and what was written, a field left empty not with it, “Decline” `decline`, and “Cancel” or Escape `cancel`. The answer is the elicitation’s result, so it goes straight back to the server.

```tsx
// The MCP client's handler, while a tool call of that server runs.
client.setRequestHandler(ElicitRequestSchema, (request) =>
  call.form(request.params.message, request.params.requestedSchema, { source: 'git' }),
);
```

## Sources

A model that searches, or quotes documents, names its sources: Gemini’s grounding, Claude’s citations, OpenAI’s annotations. Give them to `reply.sources()` and they show as numbered chips after what was written, each with its title and its site, a link to its address (opened where `linkTarget` says), and what the reply took from it as its hint. Sources given right after others join them, each once.

```tsx
for (const chunk of response.candidates[0].groundingMetadata?.groundingChunks ?? []) {
  if (chunk.web) reply.sources([{ title: chunk.web.title, url: chunk.web.uri }]);
}
```

## Files and charts

A model’s tools make things the user should get from the reply itself: a file built from the records they read, numbers that read better as a chart. `reply.attachment()` puts a file in the flow as a chip, an image with its picture. A click, Enter or Space saves it: from `url`, the address of a file the app keeps (one of another site opens where `linkTarget` says), or from `file` while the page has it. A file the user sent saves from its chip under the question the same way.

`reply.chart()` gives values by category. The chat draws them through its chart door, `chartRenderer`: give it the kit’s `chatCharts` and each chart is a `Chart` — `bar` (the default), `line` or `area`, or the parts of one whole as a `pie` or a `donut` of the first series. A series of its own `type` draws as a line over the bars, `stacked` stacks them, `horizontal` lays them on their side, and `format` takes the browser’s number format options for the axis, the tooltip and the table, which is a button away. Without a door the chat carries no chart code, and a chart shows its values as a table, written with `format` in the kit language. Both are parts of the message (`attachment`, `chart`), so a turn drawn again shows them; the marks of a chart come in only while the reply is written. The demo above ends with both (`demo-tools.ts`).

```tsx
import { Chat, chatCharts } from '@motifx-community/ui';

<Chat chartRenderer={chatCharts} onSend={(e) => this.agent.answer(chat.reply(), e.text)} />

// A tool of your model that exports what it read, and shows the totals.
const csv = ['region,total', ...rows.map((r) => `${r.region},${r.total}`)].join('\n');
reply.attachment({ name: 'orders.csv', type: 'text/csv', file: new File([csv], 'orders.csv', { type: 'text/csv' }) });
reply.chart({
  title: 'Orders by region',
  categories: rows.map((r) => r.region),
  series: [{ name: 'Total', values: rows.map((r) => r.total) }],
  format: { style: 'currency', currency: 'EUR' },
});

// A file your server keeps: the chip saves it from there.
reply.attachment({ name: 'report.xlsx', size: 48_213, url: '/exports/report.xlsx' });
```

## Scrolling as a reply arrives

While the view is at the end, a growing reply keeps it there. If you scroll up, the view stays where you are and a button shows how many messages arrived. Click it to go back to the end. Sending a message always goes to the end.

While a reply is written, a line under the conversation says what the model does (`reply.status()`), for how long, and that Escape stops it. What the user sends meanwhile waits above the box, and goes when the replies end.

## Large conversations

Only the turns in and near the view are on the page. A turn is drawn from its messages when it comes near the view and disposed when it moves far away: only its messages and its measured height are kept, and it is drawn again when it comes back. A reply written into a turn far from the view writes its message, and the turn shows all of it when it comes back. Heights are estimated until measured, and the turn on screen stays in place while estimates become measurements. A turn that holds focus stays on the page. The chat opens at its end in one frame: until the turns at the end are placed it is laid out but not shown. A very long message is drawn a piece a frame (see Markdown), so the page never stops for it; when one is at the end, the chat shows once it is all there. With `codeLines`, a long code block shows its first lines and a button for the rest. The browser’s own find sees only the turns on the page; Ctrl+F in the chat searches them all (see Search).

## Loading older messages

With `hasOlder`, older messages are requested when the user goes up near the top — never when the chat opens — and also from the button above the first message for keyboard users. Add them with `prepend()`: the messages on screen stay in place, so the view does not jump. If loading fails, the button offers to try again, and the chat does not ask again on its own.

```tsx
<Chat hasOlder={() => this.history.more} onLoadOlder={(e) => {
  e.promise = this.history.before(e.before).then((page) => chat.prepend(page.messages));
}} />
```

## Keyboard

| Key | Action |
| --- | --- |
| `Enter` | Sends the message; while a reply is written, queues it. Pressing Enter to finish an input method’s composition never sends. On a touch screen with no pointer that hovers (a phone, a tablet without a mouse), Enter starts a new line and the send button sends, as in a phone’s messages; the keyboard’s Enter key says so. |
| `Shift+Enter` | Starts a new line. |
| `Escape` | Closes the menu of commands or mentions; otherwise stops the reply while one is being written, from the box, the form of questions or the choices of a request. In the box under the choices, goes back to its choice. |
| `/ at the start of the box, @` | Lists the commands, or what the app suggests for the word after `@`. Arrow Up and Down move in the list, Enter or Tab puts the active one in the text. |
| `Enter, Escape while a question is edited` | Sends it in place of the old one; goes back to it as it was. |
| `Enter, Escape in a form` | Enter in a box of the form sends it once its fields pass their checks; Escape dismisses it (`cancel`). |
| `Arrow Up, Arrow Down in the box` | At the start of the box, brings back what was sent before; on a text brought back, goes back or forward, down to what was being written. |
| `Shift+Tab in the box` | Goes to the next mode, when there are modes. |
| `Ctrl+F (Cmd+F)` | Opens the search, while the focus is in the chat. |
| `Enter, Shift+Enter, Escape in the search` | Goes up to the older result, down to the newer one; closes the search, and the focus goes back to the box. |
| `Page Down, Page Up in a turn` | Moves the focus to the next turn, or the one before; above the first, older messages are asked for. |
| `Ctrl+End, Ctrl+Home in a turn` | Moves the focus to the box (or the questions waiting), or to the conversation itself. |
| `1–9` | Takes the choice or the option with that number, while the focus is among them. |
| `Arrow Up / Arrow Down` | Moves between the choices of a request, or the options of a question. |
| `Tab` | Moves through the button for older messages, the conversation (it scrolls with the arrow keys), the line of each thinking and tool call (Enter or Space opens it), the button back to the latest message, the box and the send button. |

## Accessibility

| Topic | Details |
| --- | --- |
| `Conversation` | A focusable region named “Conversation” in the kit language. Its turns are a feed (`role="feed"`, `aria-busy` while older messages load): each turn is an `article` named by its question, with `aria-posinset` and `aria-setsize` (`-1` while older messages may still come) whether it is on the page or not, and `aria-busy` while its reply is written. |
| `Announcements` | Screen readers hear when a reply ends, stops or fails, and when it waits for the user, from a polite live region that is not shown. |
| `Search` | The search is a `search` landmark; its box is named “Search in conversation”, and the count of results is a polite live region. The result shown is marked (`data-found`) on the block that holds it. |
| `Thinking and tool calls` | Their lines are buttons with `aria-expanded` when they open something. |
| `Errors` | The notice of a failed reply has the role `alert`, so it is announced. |
| `Requests` | What takes the composer’s place is a group named by its question. The choices of a tool call or a plan are buttons; the options of a question are `radio` or `checkbox` items with `aria-checked`; with several questions the tabs have the role `tab` and `aria-selected`. When a request appears while the focus is in the chat, the focus goes to it; after the answer, to the next request or back to the box. In the flow, “Answer” by a waiting request takes the focus there. |
| `Buttons` | The send button says “Send” or “Stop”, and the button back to the latest message says how many messages arrived. |
| `Actions` | A question’s actions (copy, edit, go back, fork) and a reply’s (copy, good, bad, try again, regenerate) are buttons named by what they do; good and bad are toggle buttons with `aria-pressed`. Where a pointer can hover they show on hover or when the focus is in the question or the turn, and they are always in the Tab order. The button of a summary has `aria-expanded`. |
| `Forms and sources` | A form is a group named “Information request”; its fields are the kit’s editors with their labels, help and messages, checked as its schema says. The sources of a reply are a group named “Sources”; a chip with an address is a link. |
| `Files and charts` | A chip that saves a file is a button named “Download orders.csv” in the kit language; Enter and Space save it too. A chart of `chatCharts` is the kit’s `Chart`, named by its title, with its table a button away (see Chart); without a chart door, the values are a table. |
| `Composer` | The attach, commands and send buttons show their icon alone and are named (`aria-label`, and a tooltip). The box has `aria-autocomplete="list"` when it suggests, and `aria-activedescendant` points to the active line of the open menu. The context meter has the role `meter` with its percent. Files and context items are chips: their remove buttons, Delete and Backspace take them off. |

## Localization

| String | Used for |
| --- | --- |
| `chatLabel, chatYou, chatAssistant, chatSystem` | The conversation’s name, and the default author names. |
| `chatLoadEarlier, chatLoadFailed` | The button for older messages, and what it says when loading failed. |
| `chatNewMessages, chatJumpToLatest` | The button back to the latest message. |
| `chatSend, chatStop, chatPlaceholder` | The message box and its button. |
| `chatStopped, chatFailed` | The notices of a stopped or failed reply. |
| `chatThinking, chatThought, chatThoughtBrief, chatSeconds, chatKilobytes` | The thinking line, and what a tool call waits on. |
| `chatWorking, chatStopHint` | The line under the conversation while a reply is written. |
| `chatShowMore, chatShowLess, chatTasks` | The button of a long question, and the title of the to-do list. |
| `chatQueuePlaceholder, chatRemove` | The box while a reply is written, and the button that removes a queued message. |
| `chatAllowTool, chatAllow, chatDeny, chatDenyHint, chatAllowed, chatAllowedAlways, chatDenied, chatUnanswered` | A permission: its question, its choices, what the user said, and a request nobody answered. |
| `chatPlan, chatPlanReady, chatPlanApprove, chatPlanKeep, chatPlanHint, chatPlanApproved, chatPlanKept` | A plan: its title, its question, its choices and what the user said. |
| `chatQuestions, chatQuestionCount, chatWaitingAnswer, chatAnswered, chatDeclined, chatAnswer` | Requests in the flow: how many questions, where they stand, and the button to the composer’s place. |
| `chatOther, chatOtherHint, chatDecide, chatPrevious, chatNext, chatSubmitAnswers, chatRequired` | The form of questions. |
| `chatWaitingYou` | The line under the conversation while a reply waits for the user. |
| `chatAttach, chatAttachments, chatCommands` | The attach and commands buttons, and how many files a queued message carries. |
| `chatModeHint, chatModel, chatThinkingToggle, chatUsage` | The mode and model buttons, the thinking check box, and the context meter’s name. |
| `chatCopy, chatCopied, chatEdit, chatRewind, chatFork, chatCancel, chatRetry` | The actions of questions and replies, and editing a question. |
| `chatRetryingIn, chatRetried, chatCompacted` | A retry’s countdown, and the line where the conversation was summed up. |
| `chatReplied` | What screen readers hear when a reply ends. |
| `chatSearch, chatSearchCount, chatSearchNone, chatSearchPrevious, chatSearchNext` | The search: its box, “3 of 12”, no results, and its buttons. Its close button says the kit’s `close`. |
| `chatRegenerate, chatGood, chatBad` | The actions of a reply that ended: another reply, good and bad. |
| `chatSources` | The name of a reply’s sources. |
| `chatDownload` | The name of a chip that saves a file (“Download orders.csv”). |
| `chatForm, chatFormFrom, chatFormSubmit, chatFormDecline, chatFormCancel, chatFormDeclined, chatFormCancelled` | A form: its name, who asks (“git asks”), its buttons and what the user did. A yes or no in the flow says the kit’s `yes` and `no`. |

## Styling

| Hook | Description |
| --- | --- |
| `.mx-chat` | The component (`data-searching` while the search is open). An on-screen keyboard over its end gives it room there through `--_keyboard`, and it keeps clear of a phone’s edges (`env(safe-area-inset-*)`). |
| `.mx-chat__search, __search-box, __search-count, __search-previous, __search-next, __search-close` | The search at the top. |
| `[data-found], .mx-chat__live` | The block that holds the result shown; what is said to screen readers. |
| `.mx-chat__view, .mx-chat__scroller` | The part that scrolls (a `ScrollView`). |
| `.mx-chat__older, .mx-chat__older-button` | The button for older messages. |
| `.mx-chat__list, .mx-chat__turn` | The turns: only those in and near the view are on the page. |
| `.mx-chat__question-head, __question-actions, __action, __edit, __edit-box, __edit-actions, __edit-cancel, __edit-send, __turn-actions` | The actions of a question (over its box, with its time) and of a reply (at the end of its turn, `data-failed` when it can be tried again), and a question being edited (`data-editing` on the question). |
| `.mx-chat__compaction, __compaction-line, __compaction-head, __compaction-text` | Where the conversation was summed up (`data-expanded` on its entry). |
| `.mx-chat__question, __time, __bubble, __more` | The user’s question (`data-long`, `data-expanded`), its time, its box and the button for the rest. |
| `.mx-chat__flow, .mx-chat__entry, __dot, __entry-main` | What the model did: one entry per part, with `data-kind` (`text`, `thinking`, `tool`, `todo`, `notice`, `plan`, `questions`, `form`, `sources`, `attachment`, `chart`, `compaction`), and on a tool call `data-status`, `data-density`, `data-look` and `data-full`. |
| `.mx-chat__tool-head, __tool-name, __tool-title, __tool-wait, __tool-box, __tool-side, __tool-label, __tool-code, __diff-line` | A tool call: its line, what went in and came out, a diff’s lines (`data-line`). |
| `.mx-chat__thinking-head, __thinking-label, __thinking-note, __thinking-body, __thinking-item` | A thinking (`data-state`): its line, its newest note, what it wrote and its notes. |
| `.mx-chat__todo-title, __todo-list, __todo-item, __todo-glyph, __notice` | The to-do list (`data-status` on each task) and a notice (`data-tone`). |
| `.mx-chat__request, __answer` | What a tool call or a plan asks, in the flow: while it waits, the line that says so (`__asked-head`, `__asked-state`, `__asked-button`); then the answer (`data-answer`: `yes`, `always`, `no`, `none`). |
| `.mx-chat__plan, __plan-title, __plan-text` | A plan’s box. |
| `.mx-chat__asked-head, __asked-count, __asked-state, __asked-button, __asked-list, __asked-pair, __asked-question, __asked-answer` | Questions in the flow; the head and the button are a waiting request’s in every kind. |
| `.mx-chat__ask, __ask-header, __ask-tabs, __ask-tab, __ask-count, __ask-body, __ask-text, __ask-choice, __ask-options, __ask-option, __ask-key, __ask-label, __ask-description, __ask-check, __ask-preview, __ask-other, __ask-free, __ask-missing, __ask-actions` | The form of questions in the composer’s place; tabs carry `data-selected` and `data-answered`, options `data-checked`, the options area `data-preview`. The choices of a tool call or a plan are the same parts in `.mx-chat__ask[data-kind="choices"]`: its question (`__ask-text`), an option for each choice, and the box under them (`__ask-other`), its choice marked `data-checked`. |
| `.mx-chat__ask[data-kind="form"], __form-source, __form-fields, __form-cancel, __form-message` | A form in the composer’s place: who asks, its message (`__ask-text`), its fields (a `FormLayout`) and its buttons (`__form-cancel`, `__ask-decline`, `__ask-submit`); in the flow, an entry of the kind `form` with its message and the fields filled in (`__asked-*`). |
| `.mx-chat__sources, __source, __source-index, __source-title, __source-site` | The sources of a reply: an entry of the kind `sources`, a chip each. |
| `.mx-chat__status, __status-glyph, __status-text, __status-detail` | The line under the conversation while a reply is written (`data-waiting` while it waits for the user). |
| `.mx-chat__queue, __queued, __queued-text, __queued-remove` | The messages waiting above the box. |
| `.mx-chat__jump` | The button back to the latest message. |
| `.mx-chat-composer, __field, __files, __file, __box, __tools` | The composer (`data-busy` while a reply is written): the field (`data-dragover` while files are dragged over it) with the files above the box and the tools under it. |
| `.mx-chat-composer__attach, __commands, __context, __context-item, __mode, __model, __space, __usage, __usage-ring, __usage-text, __button` | The tools: attach, commands, the context chips, the mode and the model, the context meter (`data-high` when nearly full) and the send button. |
| `.mx-chat-composer__popup, __menu, __menu-label, __menu-description` | The menu of commands or mentions. |
| `.mx-chat__files, .mx-chat__file` | The files and context of a question, as chips under its box; a file in a reply is a chip of its own entry (`attachment`). |
| `.mx-chat__chart, .mx-chat__chart-table` | A chart in a reply, in an entry of the kind `chart`: the `Chart` of `chatCharts`, with its own hooks (see Chart), or without a chart door its values as a table (a `Markdown`). |

### Component tokens

| Token | Description |
| --- | --- |
| `chat.turns-gap, chat.jump-offset, chat.clamp-lines, chat.status-spin` | The space between turns, where the button back to the latest message sits, how many lines a long question and a summary show, and one turn of the status glyph. |
| `chat.list, turn, question, time, bubble, flow, entry, dot, main` | Units of the turns and their entries. The dot has a state per kind: `text`, `thinking`, `running`, `waiting`, `done`, `error`, `todo`, `notice`, `alert`. |
| `chat.tool-head, tool-name, tool-title, tool-wait, tool-box, tool-side, tool-label, tool-code, diff-line` | Units of a tool call; `diff-line` has `added` and `removed`. |
| `chat.thinking-head, thinking-note, thinking-body, thinking-item, todo-title, todo-list, todo-item, todo-glyph, notice` | Units of a thinking, the to-do list (`active`, `done`) and a notice (`error`). |
| `chat.status, status-glyph, status-detail, queue, queued, queued-text, older` | Units of the line under the conversation, the queue and the place of the button for older messages. |
| `chat.request, answer, plan, plan-title` | Units of a request in the flow; `answer` has `yes` and `no`. |
| `chat.asked-head, asked-count, asked-state, asked-list, asked-pair, asked-question, asked-answer` | Units of questions in the flow; the head and the state are a waiting request’s in every kind. |
| `chat.ask, ask-header, ask-tabs, ask-tab, ask-tab-check, ask-count, ask-body, ask-text, ask-choice, ask-options, ask-option, ask-key, ask-label, ask-description, ask-check, ask-preview, ask-missing, ask-actions` | Units of what takes the composer’s place: the form of questions, and the same units for the choices of a request; `ask-tab` has `selected`, `ask-option` has `checked`, both `hover` and `focus`. |
| `chat.question-head, question-actions, turn-actions, edit, edit-actions, compaction, compaction-line, compaction-head, compaction-text` | Units of the actions, of editing a question and of a summary; `compaction-head` has `hover` and `focus`. |
| `chat.question-action, chat.turn-action, chat.edit-cancel, chat.edit-send (places)` | The variant, tone and size of the action buttons and of the edit buttons. |
| `chat.search, search-count, found` | Units of the search, and of the block that holds the result shown. `turn` has `focus`, for Page Down and Page Up. |
| `chat.search-previous, chat.search-next, chat.search-close (places)` | The variant, tone and size of the search’s buttons. |
| `chat.sources, source, source-index, source-title, source-site` | Units of a reply’s sources; `source` has `hover` and `focus`. |
| `chat.form-source, form-message, chat.form-cancel (place)` | Who asks for a form, what a form in the flow asked for, and the button that dismisses it. The rest of a form is the questions’ `ask` units and places, and its fields a `FormLayout`’s. |
| `chat.older-button, chat.jump, chat.more, chat.queued-remove, chat.asked-button, chat.ask-previous, chat.ask-next, chat.ask-decline, chat.ask-submit (places)` | The variant, tone and size of those buttons. |
| `chat-composer.usage-fill, usage-high, usage-track` | The context meter’s ring: the part used, the part used once nearly full, and the rest. |
| `chat-composer.frame, field, files, tools, context, usage, usage-ring, menu-label, menu-description` | Units of the composer; `field` has `focus` and `dragover`. |
| `chat-composer.box, attach, commands, mode, model, send (places)` | The box with no frame of its own, and the variant, tone and size of the buttons. |

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `messages` | `Bind<ChatMessage[]>` | `[]` | The messages, oldest first. The chat keeps this array and its objects: `add`, `prepend` and `remove` change it, and replies are written into their messages. A different array is a new conversation, which opens at its end. |
| `hasOlder` | `Bind<boolean>` | `false` | There are older messages. They load near the top or from the button above the first message. |
| `placeholder` | `Bind<string>` | The kit string “Message” | The hint in the empty message box. |
| `highlighter` | `Bind<CodeHighlighter \| null>` | None | Colours the code blocks of messages drawn after it is set. |
| `mathRenderer` | `Bind<MathRenderer \| null>` | None | Draws the math of messages drawn after it is set (see Markdown). Without it, `$` is text. |
| `diagramRenderer` | `Bind<DiagramRenderer \| null>` | None | Draws the diagrams of messages drawn after it is set, such as a fenced `mermaid` block (see Markdown). |
| `chartRenderer` | `Bind<ChatChartRenderer \| null>` | None | Draws the charts of replies drawn after it is set (`reply.chart()`). Give the kit’s own, `chatCharts`, which draws them with `Chart`. Without it, a chart shows its values as a table, and the app carries no chart code. |
| `linkTarget` | `Bind<string>` | `'_blank'` | Where links in messages, and the links of sources, open. |
| `codeLines` | `Bind<number>` | `0` | A code block in a reply longer than this many lines shows that many, and a button under it shows them all (see Markdown). For messages drawn after it is set; `0` shows every line. |
| `label` | `Bind<string>` | The kit string “Conversation” | The accessible name of the conversation. |
| `composer` | `ChatComposerProps` |  | Props of the composer, given to it as they are (see “The composer”): `attachments`, `accept`, `contextItems`, `commands`, `onMention`, `modes`, `mode`, `models`, `model`, `thinking`, `usage`, `history` and their events. `onSend` and `onStop` are the chat’s. |
| `onSend` | `(e) => void` |  | A message of the user is sent (`e.text`, `e.message`). It is added unless `e.cancel` is set. Start the reply here. What the user sends while a reply is written waits above the box and is sent when the replies end. |
| `onStop` | `(e) => void` |  | The user stopped the reply. Its `signal` is already aborted. |
| `onRewind` | `(e: ChatRewindEventArgs) => void` |  | The conversation goes back to before a question (its edit or go-back button, `rewind()`, `resend()`): `e.removed` are it and what came after. Set `e.cancel` to keep them; forget them in your model’s history. |
| `onFork` | `(e: ChatForkEventArgs) => void` |  | Given, a question has a button that starts another conversation from it: open it with `e.messages`, those before `e.message`. |
| `onRetry` | `(e: ChatRetryEventArgs) => void` |  | Given, the latest reply, when it failed or stopped, has a button to try again: it is gone; write the new one with `reply()` (`e.question` is the message it answered). |
| `onRegenerate` | `(e: ChatRetryEventArgs) => void` |  | Given, the latest reply has a button that asks for another in its place once it ended (a failed one too, unless `onRetry` is given): it is gone; write the new one with `reply()`. |
| `onFeedback` | `(e: ChatFeedbackEventArgs) => void` |  | Given, a reply that ended has buttons to say it was good or bad. Pressed again, a button takes it back (`e.feedback` is `null`). It is written in `e.message.feedback` first. |
| `onLoadOlder` | `(e: ChatLoadOlderEventArgs) => void` |  | Older messages are needed. Call `chat.prepend()`, then `e.release()`, or set `e.promise`. Use `e.release(true)` when there are no more. If the promise rejects or you call `e.fail()`, a button appears to try again. |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write | Accepts a value or a function, the same as the prop. |
| `isBusy` | read-only | `true` while a reply is being written. |
| `queuedTexts` | read-only | The messages waiting above the box, in order. |
| `isWaiting` | read-only | `true` while a reply waits for the user: a permission, a plan, questions or a form. |
| `composer` | read-only | The `ChatComposer`, the box where the user writes. |

### Methods

| Method | Description |
| --- | --- |
| `reply(init?)` | Starts a reply from the model at the end and returns a `ChatReply`. |
| `add(message)` | Adds a message at the end. |
| `prepend(messages)` | Adds older messages before the first one. The messages on screen stay where they are. |
| `remove(message), clear()` | Removes one message, or all of them. `clear` also stops open replies. |
| `rewind(message)` | Goes back to before a question: it and everything after it go (`onRewind` can keep them), open replies among them stop, the queue empties, and its text goes back in the box. |
| `resend(message, text)` | Sends `text` in place of a question, with its files: back to before it, then sent. |
| `send(text)` | Sends `text` as the user, the same as the message box. Returns whether it was added. |
| `stop()` | Stops every open reply, the same as the stop button. |
| `loadOlder()` | Requests older messages now, the same as the button. |
| `scrollToEnd(smooth?)` | Goes to the end. From there, new messages keep the view at the end. |
| `openSearch(query?), closeSearch()` | Opens the search at the top (with `query` when given) and focuses it; closes it, and its mark goes. |
| `find(query)` | Searches every message for `query`, the turns off the page too, and goes to the result nearest the end. Returns how many it found. |
| `findNext(), findPrevious()` | Goes to the next result, down towards the end, or the one before, up; around the ends. |
| `focus()` | Focuses where the user writes: the questions or the form waiting, or the message box. |

`ChatComposer`, the message box, can also be used on its own: its props, events and methods are on the [ChatComposer page](chatcomposer.md).

## Feedback

Loading issues…

## Example files

`Conversation.tsx`

```tsx
import { Chat, chatCharts } from '@motifx-community/ui';
import { Agent } from './connect';
import { tools } from './demo-tools';
import { FakeModel, history, olderPage } from './fake-model';

const MODES = [
  { value: 'ask', label: 'Ask before edits' },
  { value: 'auto', label: 'Edit automatically' },
  { value: 'plan', label: 'Plan mode', description: 'Reads, then plans' }
];

const COMMANDS = [
  { name: 'review', description: 'Review the changes' },
  { name: 'compact', description: 'Sum up the conversation so far' },
  { name: 'clear', description: 'Start a new conversation' }
];

const FILES = ['src/debounce.ts', 'src/debounce.test.ts', 'src/search.ts', 'src/resize.ts', 'README.md'];

const MODELS = [
  { value: 'large', label: 'Large', description: 'The most capable' },
  { value: 'small', label: 'Small', description: 'The fastest' }
];

/**
 * A long conversation that opens at its end, and an agent connected the way a real one is (`connect.ts`), to a model
 * that stands in for yours: send anything and it asks two questions, shows a plan, keeps a to-do list, reads a file,
 * asks before running the tests (one fails), edits the file, sends a sub-agent, commits through a git server that
 * asks for the message in a form, gives the runs as a file and a chart, and answers with its sources. Send again while
 * it works: the message waits above the box. Escape stops it. Scroll up for older turns; some show a chart, and a long
 * code block shows its first lines. In the box: files to
 * attach (the button, paste or drop), the open file as context, `/` for commands, `@` for files; under it the mode
 * (Shift+Tab; "Edit automatically" runs the tests without asking), the model and its thinking, and how full the
 * context is. Hover a question to copy it, edit and send it again, go back to it, or start a new conversation from
 * it; hover a reply to copy it, say whether it was good, or ask for another. `/compact` sums the conversation up. The
 * model's first request is refused as busy once: the agent counts down and tries again.
 */
export default function Conversation() {
  let chat!: Chat;
  let pages = 0;
  let agent = new Agent(new FakeModel(), tools);
  // A real app sends what the user said of a reply to its server, with the message's id.
  const judged = new Map<string | number, string | null>();
  return (
    <Chat
      ref={(c: Chat) => (chat = c)}
      style="block-size: 36rem"
      messages={history(200)}
      hasOlder
      codeLines={12}
      chartRenderer={chatCharts}
      composer={{
        attachments: true,
        contextItems: [{ label: 'debounce.ts', data: 'src/debounce.ts' }],
        commands: COMMANDS,
        onMention: (e) => (e.items = FILES.filter((f) => f.includes(e.query)).map((f) => ({ label: f.split('/').pop()!, value: f, description: f }))),
        modes: MODES,
        onModeChanged: (e) => (agent.mode = e.value),
        models: MODELS,
        thinking: true,
        usage: 0.18
      }}
      onRewind={(e) => agent.rewind(e.removed.filter((m) => m.role === 'user').length)}
      onFork={(e) => {
        // Another conversation from that question: its messages before it, the question back in the box.
        const said = e.message.parts.map((p) => (p.kind === 'text' ? p.text : '')).join('');
        agent = new Agent(new FakeModel(), tools);
        agent.mode = chat.composer.mode;
        chat.messages = e.messages.slice();
        chat.composer.value = said;
      }}
      onRetry={() => void agent.again(chat.reply())}
      onRegenerate={() => void agent.again(chat.reply())}
      onFeedback={(e) => judged.set(e.message.id, e.feedback)}
      onSend={(e) => {
        if (e.text.trim() === '/compact') {
          const reply = chat.reply();
          reply.compaction('So far: the debounce helper started a new timer on every call; it now clears the old one first. Its two callers need no change.');
          reply.done();
          // A real app asks its model for the summary, and the model's history starts again from it.
          agent.history.length = 0;
          return;
        }
        // A real app sends the files and the context to its model too; this one only names them.
        const named = [...e.contextItems.map((c) => String(c.data)), ...e.attachments.map((f) => f.name)];
        const said = named.length ? `${e.text} (${named.join(', ')})` : e.text;
        void agent.answer(chat.reply(), said).then(() => (chat.composer.usage = Math.min(0.97, chat.composer.usage! + 0.21)));
      }}
      onLoadOlder={(e) => {
        e.promise = new Promise((done) => setTimeout(done, 600)).then(() => {
          chat.prepend(olderPage());
          if (++pages === 3) e.release(true);
        });
      }}
    />
  );
}
```

`connect.ts`

```tsx
import type { ChatReply, ChatToolCall, ChatToolDensity, ChatToolLook } from '@motifx-community/ui';
import { ModelError, type Model, type ModelCall, type ModelMessage } from './model';

/** How many times a request that failed before anything came is sent, in all; the waits double from a second. */
const TRIES = 4;

/** A tool of the app: how its call reads in the chat, whether it asks first, and what it does. */
export interface AppTool {
  /** The name a person reads; by default the tool's name. */
  label?: string;
  look?: ChatToolLook;
  density?: ChatToolDensity;
  /** What a call does, in a line, from its arguments: a file, a command. */
  title?: (args: Record<string, unknown>) => string;
  /** The call has no row of its own: the tool draws into the reply itself (questions, a plan, the to-do list). */
  quiet?: boolean;
  /** Asks the user before it runs. A text is the choice that stops asking ("Yes, and allow npm test"). */
  ask?: boolean | string;
  /** Runs the call; what it returns goes back to the model. `call` is its row: write output there as it comes. */
  run(args: Record<string, unknown>, reply: ChatReply, call: ChatToolCall | null): Promise<string>;
}

/** A call while it is read and run. */
interface Running extends ModelCall {
  call: ChatToolCall | null;
}

/**
 * Connects a chat to a model: the conversation the model reads, the tools it may call, and one turn. The model's
 * stream goes into the reply as it comes; then the calls it made run (asking first where a tool says so), what they
 * returned goes back, and the model is asked again, until it answers without calling anything. A request the provider
 * refused for a while (`ModelError.retryable`) is tried again after a wait the chat counts down, when nothing of it had
 * come yet.
 *
 * @example
 * const agent = new Agent(model, tools);
 * <Chat ref={c => (chat = c)} onSend={e => void agent.answer(chat.reply(), e.text)} />
 */
export class Agent {
  /** What the model reads. Load it with the conversation's messages when a saved one opens. */
  readonly history: ModelMessage[] = [];
  /** `auto`: the tools that ask first run without asking (the composer's mode, see `onModeChanged`). */
  mode = 'ask';
  /** Tools the user allowed for the rest of the conversation. */
  private readonly allowed = new Set<string>();

  constructor(private readonly model: Model, private readonly tools: Record<string, AppTool>) {}

  /** Answers what the user sent, into `reply`. */
  async answer(reply: ChatReply, text: string): Promise<void> {
    this.history.push({ role: 'user', text });
    await this.run(reply);
  }

  /** Answers the user's last message again, into `reply` (the chat's `onRetry`, `onRegenerate`): what the model said to it goes. */
  async again(reply: ChatReply): Promise<void> {
    this.history.splice(this.lastQuestion(0) + 1);
    await this.run(reply);
  }

  /** Forgets the user's last `questions` messages and what came after them, as the chat went back (`onRewind`). */
  rewind(questions: number): void {
    if (questions > 0) this.history.splice(Math.max(0, this.lastQuestion(questions - 1)));
  }

  /** Where the user's message is, `skip` of them back from the last; `-1` when there is none. */
  private lastQuestion(skip: number): number {
    for (let i = this.history.length - 1; i >= 0; i--) if (this.history[i].role === 'user' && skip-- === 0) return i;
    return -1;
  }

  private async run(reply: ChatReply): Promise<void> {
    try {
      for (let calls = await this.read(reply); calls.length; calls = await this.read(reply)) {
        for (const c of calls) this.history.push({ role: 'tool', id: c.id, result: await this.use(reply, c) });
      }
      reply.done();
    } catch (error) {
      // Stopped by the user: the chat already says so.
      if (!reply.signal.aborted) reply.fail(error as Error);
    }
  }

  /** One request, tried again while it fails before anything came and the provider says it may work later. */
  private async read(reply: ChatReply): Promise<Running[]> {
    for (let attempt = 1; ; attempt++) {
      const heard = { any: false };
      try {
        return await this.readOnce(reply, heard);
      } catch (error) {
        if (reply.signal.aborted || heard.any || attempt >= TRIES || !(error instanceof ModelError) || !error.retryable) throw error;
        const seconds = 2 ** (attempt - 1);
        reply.retrying(seconds, { attempt: attempt + 1, attempts: TRIES, reason: error.message });
        await this.wait(seconds * 1000, reply.signal);
      }
    }
  }

  /** One request: its events into the reply, and the calls it made. */
  private async readOnce(reply: ChatReply, heard: { any: boolean }): Promise<Running[]> {
    const calls = new Map<string, Running>();
    let said = '';
    reply.status('Thinking');
    for await (const e of this.model.stream(this.history, reply.signal)) {
      heard.any = true;
      switch (e.type) {
        case 'thinking':
          reply.thinking(e.delta);
          break;
        case 'text':
          said += e.delta;
          reply.text(e.delta);
          break;
        case 'tool-start': {
          const tool = this.tools[e.name];
          const call = tool?.quiet ? null : reply.tool({ id: e.id, name: e.name, label: tool?.label, look: tool?.look, density: tool?.density, status: 'assembling' });
          calls.set(e.id, { id: e.id, name: e.name, args: '', call });
          reply.status(tool?.label ?? e.name);
          break;
        }
        case 'tool-args': {
          const c = calls.get(e.id)!;
          c.args += e.delta;
          c.call?.progress(undefined, c.args.length);
          break;
        }
        case 'tool-end': {
          const c = calls.get(e.id)!;
          c.call?.start(c.args, this.tools[c.name]?.title?.(this.parse(c.args)));
          break;
        }
        case 'source':
          reply.sources([{ title: e.title, url: e.url, snippet: e.snippet }]);
          break;
      }
    }
    const made = [...calls.values()];
    this.history.push({ role: 'assistant', text: said, calls: made.map(({ id, name, args }) => ({ id, name, args })) });
    return made;
  }

  /** Runs a call, asking first when its tool says so and the user has not allowed it for good. */
  private async use(reply: ChatReply, c: Running): Promise<string> {
    const tool = this.tools[c.name];
    if (!tool) {
      c.call?.fail(`No tool named ${c.name}`);
      return `There is no tool named ${c.name}.`;
    }
    if (tool.ask && c.call && this.mode !== 'auto' && !this.allowed.has(c.name)) {
      const said = await c.call.permission({ always: typeof tool.ask === 'string' ? tool.ask : undefined });
      if (said.choice === 'always') this.allowed.add(c.name);
      if (said.choice === 'no') return said.text ? `The user did not allow it, and said: ${said.text}` : 'The user did not allow it.';
    }
    reply.status(tool.label ?? c.name);
    try {
      const out = await tool.run(this.parse(c.args), reply, c.call);
      c.call?.done(out);
      return out;
    } catch (error) {
      if (reply.signal.aborted) throw error;
      const said = error instanceof Error ? error.message : String(error);
      // What the call wrote as it ran stays; the model reads it with the error.
      const out = c.call?.part.output;
      c.call?.fail(out ? undefined : said);
      return out ? `${out}\n${said}` : `Failed: ${said}`;
    }
  }

  private wait(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((done, fail) => {
      const timer = setTimeout(done, ms);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        fail(signal.reason);
      }, { once: true });
    });
  }

  private parse(args: string): Record<string, unknown> {
    try {
      return JSON.parse(args || '{}') as Record<string, unknown>;
    } catch {
      return {};
    }
  }
}
```

`model.ts`

```tsx
/**
 * What a model's stream gives, once read. Most providers send these five things, each in its own words, and a model
 * that searches names its sources too: your server, or the provider's SDK, turns its events into them, and the chat
 * never sees the provider.
 */
export type ModelEvent =
  | { type: 'thinking'; delta: string }
  | { type: 'text'; delta: string }
  | { type: 'tool-start'; id: string; name: string }
  | { type: 'tool-args'; id: string; delta: string }
  | { type: 'tool-end'; id: string }
  | { type: 'source'; title: string; url?: string; snippet?: string };

/** A call the model made: its arguments as JSON text. */
export interface ModelCall {
  id: string;
  name: string;
  args: string;
}

/** The conversation as the model reads it: what the user said, what the model said and called, what each call returned. */
export type ModelMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; calls: ModelCall[] }
  | { role: 'tool'; id: string; result: string };

/** A request that failed; `retryable`: it may work if sent again (the provider was busy, the network dropped). */
export class ModelError extends Error {
  constructor(message: string, readonly retryable = false) {
    super(message);
  }
}

/** A model: one request, and its events as they arrive. `signal` cancels it; a failure throws a `ModelError`. */
export interface Model {
  stream(history: readonly ModelMessage[], signal: AbortSignal): AsyncIterable<ModelEvent>;
}
```

`demo-tools.ts`

```tsx
import type { ChatFormSchema, ChatQuestion, ChatTodoItem } from '@motifx-community/ui';
import type { AppTool } from './connect';
import { pause, typed } from './fake-model';

/** What the git server asks before it commits, as an MCP server's elicitation names its fields. */
const COMMIT: ChatFormSchema = {
  type: 'object',
  properties: {
    message: { type: 'string', title: 'Message', description: 'The first line of the commit', minLength: 5, default: 'Clear the old timer in debounce' },
    branch: { type: 'string', title: 'Branch', enum: ['main', 'fix/debounce'], enumNames: ['main', 'fix/debounce (new)'], default: 'fix/debounce' },
    push: { type: 'boolean', title: 'Push it', default: false }
  },
  required: ['message', 'branch']
};

const SOURCE = `export function debounce(run: () => void, wait = 300) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return () => {
    timer = setTimeout(run, wait);
  };
}`;

const TESTS = ['> vitest run debounce', '', ' ✓ runs once after the wait', ' ✓ uses the last call', ' × runs once for many calls', '   expected 1 call, got 3', '', ' Tests  1 failed | 2 passed (3)'];

const DIFF = `   return () => {
+    clearTimeout(timer);
     timer = setTimeout(run, wait);
   };`;

/** How many times the helper ran for a burst of calls, before the fix and after it. */
const RUNS = [
  { burst: '1 call', before: 1, after: 1 },
  { burst: '3 calls', before: 3, after: 1 },
  { burst: '10 calls', before: 10, after: 1 }
];

/**
 * The demo's tools. Asking the user, the plan, the to-do list and the report are tools of the model that draw into the
 * reply; the others stand in for reading a file, running a command, editing and a sub-agent, and take a while as real
 * ones do.
 */
export const tools: Record<string, AppTool> = {
  ask_user: {
    quiet: true,
    run: async (args, reply) => JSON.stringify(await reply.questions(args.questions as ChatQuestion[]))
  },
  plan: {
    quiet: true,
    run: async (args, reply) => JSON.stringify(await reply.plan(String(args.plan)))
  },
  todo: {
    quiet: true,
    run: async (args, reply) => {
      reply.todo(args.items as ChatTodoItem[]);
      return 'Saved.';
    }
  },
  Read: {
    density: 'line',
    title: (args) => String(args.path),
    run: async (_, reply) => {
      await pause(500, reply.signal);
      return SOURCE;
    }
  },
  Bash: {
    look: 'terminal',
    ask: 'Yes, and allow npm test from now on',
    title: (args) => String(args.description ?? args.command),
    run: async (_, reply, call) => {
      for (const line of TESTS) {
        call?.output(`${line}\n`);
        await pause(140, reply.signal);
      }
      throw new Error('Exit code 1');
    }
  },
  Edit: {
    look: 'diff',
    title: (args) => String(args.path),
    run: async (_, reply) => {
      await pause(300, reply.signal);
      return DIFF;
    }
  },
  Task: {
    label: 'Agent',
    title: (args) => String(args.description),
    // A real sub-agent is a model loop of its own, writing into `call` as the agent writes into the reply.
    run: async (_, reply, call) => {
      if (!call) return '';
      await typed((d) => call.text(d), 'Searching for other uses of `debounce`…', reply.signal);
      const grep = call.tool({ name: 'Grep', title: 'debounce(', input: 'debounce\\(', density: 'line' });
      await pause(500, reply.signal);
      grep.done('src/search.ts:12\nsrc/resize.ts:4');
      await typed((d) => call.text(d), ' Two callers; both pass a function and a wait, so nothing else changes.', reply.signal);
      return 'Two callers, no change needed.';
    }
  },
  // A tool of an MCP server that asks the user for what it needs: its elicitation is a form in the composer's place
  // (`call.form()`), and the answer goes to the server as the elicitation's result.
  commit: {
    label: 'Commit',
    title: () => 'git',
    run: async (_, reply, call) => {
      const said = await (call ?? reply).form('What should the commit say, and where should it go?', COMMIT, { source: 'git' });
      if (said.action !== 'accept') return said.action === 'decline' ? 'The user declined the commit.' : 'The user dismissed the commit.';
      await pause(400, reply.signal);
      const c = said.content ?? {};
      return `Committed "${String(c.message)}" to ${String(c.branch)}${c.push ? ', and pushed' : ''}.`;
    }
  },
  // What the user gets from the reply itself: the runs as a file to save, and as a chart.
  report: {
    quiet: true,
    run: async (_, reply) => {
      const csv = ['burst,before,after', ...RUNS.map((r) => `${r.burst},${r.before},${r.after}`)].join('\n');
      reply.attachment({ name: 'debounce-runs.csv', type: 'text/csv', size: csv.length, file: new File([csv], 'debounce-runs.csv', { type: 'text/csv' }) });
      reply.chart({
        title: 'Runs for a burst of calls',
        categories: RUNS.map((r) => r.burst),
        series: [
          { name: 'Before', values: RUNS.map((r) => r.before) },
          { name: 'After', values: RUNS.map((r) => r.after) }
        ]
      });
      return 'The user has the runs as a file and a chart.';
    }
  }
};
```

`fake-model.ts`

```tsx
import type { ChatMessage, ChatPart, ChatPlanAnswer, ChatQuestion, ChatQuestionsAnswer, ChatTodoItem } from '@motifx-community/ui';
import { ModelError, type Model, type ModelEvent, type ModelMessage } from './model';

/** Waits, or rejects as soon as `signal` is aborted. */
export function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((done, fail) => {
    if (signal.aborted) {
      fail(signal.reason);
      return;
    }
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      fail(signal.reason);
    }, { once: true });
  });
}

/** Writes `text` a few characters at a time, as a model streams. */
export async function typed(write: (delta: string) => void, text: string, signal: AbortSignal): Promise<void> {
  for (let at = 0; at < text.length; ) {
    const piece = text.slice(at, at + 2 + Math.floor(Math.random() * 6));
    at += piece.length;
    write(piece);
    await pause(22, signal);
  }
}

const QUESTIONS: ChatQuestion[] = [
  {
    text: 'When should the call run?',
    header: 'Timing',
    options: [
      { label: 'After the last call', description: 'Waits until the calls stop', preview: '```\ncalls x xx   x\nruns     ●    ●\n```' },
      { label: 'On the first call', description: 'Runs at once, then waits', preview: '```\ncalls x xx   x\nruns  ●      ●\n```' }
    ]
  },
  { text: 'Anything else to add?', header: 'Extras', multiple: true, options: [{ label: 'A cancel() method' }, { label: 'A test for many calls' }] }
];

const TASKS = ['Read the debounce helper', 'Run its tests', 'Fix the failing case', 'Commit the fix'];

/** What a model that searches names as its sources. */
const SOURCES = [
  { title: 'clearTimeout()', url: 'https://developer.mozilla.org/docs/Web/API/Window/clearTimeout', snippet: 'Cancels a timeout previously established by calling setTimeout().' },
  { title: 'src/debounce.ts', snippet: 'The helper, as it was read.' }
];

const ANSWER = `Fixed. The returned function started a new timer on every call **without clearing the old one**, so each call ran:

\`\`\`ts
return () => {
  clearTimeout(timer);
  timer = setTimeout(run, wait);
};
\`\`\`

| Test | Before | After |
|:-----|:------:|:-----:|
| runs once after the wait | ✓ | ✓ |
| runs once for many calls | × | ✓ |

The two other callers (\`search.ts\`, \`resize.ts\`) need no change.[^1]`;

const NOTE = '[^1]: Both already wait for the last call: `search.ts` through its own timer, `resize.ts` through `requestAnimationFrame`.';

/** The to-do list with `done` tasks done and the next one under way. */
function tasks(done: number): ChatTodoItem[] {
  return TASKS.map((text, i) => ({ text, status: i < done ? 'done' : i === done ? 'active' : 'pending' }));
}

/**
 * Stands in for your model: a scripted agent that answers anything the same way, one step a request, reading what its
 * calls returned. It asks two questions, shows a plan, keeps a to-do list, reads a file, runs the tests (one fails),
 * edits the file (its arguments arrive in pieces), sends a sub-agent to look around, commits through a git server
 * that asks for the message, gives the runs as a file and a chart, and answers, naming its sources. What the user says
 * to the questions, the plan, the permission and the commit changes what it does. Its very first request is refused as
 * busy once, as a provider does at times: the agent tries it again.
 */
export class FakeModel implements Model {
  private calls = 0;
  private refused = false;

  async *stream(history: readonly ModelMessage[], signal: AbortSignal): AsyncIterable<ModelEvent> {
    if (!this.refused) {
      this.refused = true;
      await pause(300, signal);
      throw new ModelError('Overloaded', true);
    }
    // This turn: from the user's last message on.
    let start = history.length - 1;
    while (start > 0 && history[start].role !== 'user') start--;
    const turn = history.slice(start);
    const names = new Map<string, string>();
    const results = new Map<string, string>();
    for (const m of turn) {
      if (m.role === 'assistant') for (const c of m.calls) names.set(c.id, c.name);
      else if (m.role === 'tool') results.set(names.get(m.id) ?? '', m.result);
    }
    const asked = results.get('ask_user');
    const answers = asked ? (JSON.parse(asked) as ChatQuestionsAnswer) : null;
    const timing = ((!answers?.declined && answers?.answers.find((a) => a.id === '1')?.values[0]) || 'After the last call').toLowerCase();
    switch (turn.filter((m) => m.role === 'assistant').length) {
      case 0: {
        const question = turn[0].role === 'user' ? turn[0].text : '';
        yield* this.say('thinking', `The question: "${question}". Before I start I need to know how the helper should behave.`, signal);
        await pause(400, signal);
        yield* this.call('ask_user', { questions: QUESTIONS }, signal);
        return;
      }
      case 1:
        yield* this.call('plan', { plan: `1. Read \`src/debounce.ts\`\n2. Run its tests to see what fails\n3. Make it run **${timing}**\n4. Check the other callers` }, signal);
        return;
      case 2: {
        const plan = JSON.parse(results.get('plan') ?? '{}') as ChatPlanAnswer;
        if (plan.choice === 'no') {
          yield* this.say('text', plan.text ? `All right, I will plan again with that in mind: *${plan.text}*.` : 'All right: tell me what to change in the plan.', signal);
          return;
        }
        yield* this.call('todo', { items: tasks(0) }, signal);
        return;
      }
      case 3:
        yield* this.call('Read', { path: 'src/debounce.ts' }, signal);
        return;
      case 4:
        yield* this.call('todo', { items: tasks(1) }, signal);
        return;
      case 5:
        yield* this.call('Bash', { command: 'npm test -- debounce', description: 'Run the tests' }, signal);
        return;
      case 6: {
        const ran = results.get('Bash') ?? '';
        if (ran.startsWith('The user did not allow it')) {
          yield* this.say('text', 'I did not run the tests. What should I do instead?', signal);
          return;
        }
        yield* this.say('thinking', 'The returned function starts a new timer on every call and never clears the old one.', signal);
        yield* this.call('Edit', { path: 'src/debounce.ts', old: '    timer = setTimeout(run, wait);', new: '    clearTimeout(timer);\n    timer = setTimeout(run, wait);' }, signal, 4);
        return;
      }
      case 7:
        yield* this.call('Task', { description: 'Look for other callers' }, signal);
        return;
      case 8:
        yield* this.call('todo', { items: tasks(3) }, signal);
        return;
      case 9:
        yield* this.call('commit', {}, signal);
        return;
      case 10:
        yield* this.call('todo', { items: tasks(4) }, signal);
        return;
      case 11:
        yield* this.call('report', {}, signal);
        return;
      default: {
        const commit = results.get('commit') ?? '';
        yield* this.say('text', `${ANSWER}\n\nIt now runs ${timing}. ${commit}\n\n${NOTE}`, signal);
        for (const source of SOURCES) yield { type: 'source', ...source };
      }
    }
  }

  private async *say(type: 'thinking' | 'text', text: string, signal: AbortSignal): AsyncIterable<ModelEvent> {
    for (let at = 0; at < text.length; ) {
      const delta = text.slice(at, at + 2 + Math.floor(Math.random() * 6));
      at += delta.length;
      yield { type, delta };
      await pause(22, signal);
    }
  }

  /** A call, its arguments in `pieces` that take a while each, as a long argument arrives. */
  private async *call(name: string, args: unknown, signal: AbortSignal, pieces = 1): AsyncIterable<ModelEvent> {
    const id = `call-${++this.calls}`;
    yield { type: 'tool-start', id, name };
    const json = JSON.stringify(args);
    const size = Math.ceil(json.length / pieces);
    for (let at = 0; at < json.length; at += size) {
      yield { type: 'tool-args', id, delta: json.slice(at, at + size) };
      if (pieces > 1) await pause(350, signal);
    }
    yield { type: 'tool-end', id };
  }
}

const TOPICS = ['the router', 'the date box', 'a flaky test', 'the build', 'the grid filter', 'dark mode', 'the release notes', 'a slow page'];

/** One turn of an earlier conversation, as a server would return it. */
function turn(n: number, at: Date): ChatMessage[] {
  const topic = TOPICS[n % TOPICS.length];
  const parts: ChatPart[] = [{ kind: 'thinking', seconds: 1 + (n % 5), notes: [`Looking at ${topic}`] }];
  if (n % 2 === 0) parts.push({ kind: 'tool', id: `t${n}`, name: 'Read', title: `src/${topic.replace(/\s/g, '-')}.ts`, status: 'done', density: 'line', input: 'src/…', output: '…' });
  if (n % 5 === 0) {
    parts.push({
      kind: 'questions',
      id: `q${n}`,
      questions: [{ id: '1', text: 'Which file should I start with?', options: [{ label: 'The view' }, { label: 'The model' }] }],
      answer: { declined: false, answers: [{ id: '1', values: ['The model'] }] }
    });
  }
  if (n % 3 === 0) {
    parts.push({
      kind: 'tool',
      id: `b${n}`,
      name: 'Bash',
      title: 'Run the tests',
      status: 'done',
      look: 'terminal',
      input: 'npm test',
      output: ' ✓ 42 passed\n Tests  42 passed (42)',
      permission: { answer: { choice: 'yes' } }
    });
  }
  // Now and then a chart a tool made: a turn drawn again shows it as it was.
  if (n % 6 === 0) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    parts.push({ kind: 'chart', type: 'line', title: `Minutes on ${topic}`, categories: days, series: [{ name: 'Minutes', values: days.map((_, d) => 10 + ((n + d * 7) % 25)) }] });
  }
  let said = `Turn ${n}: looked at **${topic}**.${n % 4 === 0 ? `\n\n- checked the cause\n- wrote the fix\n- ran the tests\n\n\`\`\`ts\nexport const answer${n} = ${n};\n\`\`\`` : ' It is fine as it is.'}`;
  // A long block now and then: the chat shows its first lines (`codeLines`) and a button for the rest.
  if (n % 7 === 0) said += `\n\nThe whole file:\n\n\`\`\`ts\n${Array.from({ length: 24 }, (_, i) => `export const step${i + 1} = () => check('${topic}', ${i + 1});`).join('\n')}\n\`\`\``;
  parts.push({ kind: 'text', text: said });
  return [
    { id: `q${n}`, role: 'user', time: at, parts: [{ kind: 'text', text: `Can you check ${topic}? (${n})` }] },
    { id: `a${n}`, role: 'assistant', time: new Date(at.getTime() + 20_000), parts }
  ];
}

let first = 0;

/** The last `count` turns of a long conversation: the chat opens at its end. */
export function history(count: number): ChatMessage[] {
  const start = Date.now() - count * 120_000;
  first = 1000;
  const messages: ChatMessage[] = [];
  for (let i = 0; i < count; i++) messages.push(...turn(first + i, new Date(start + i * 120_000)));
  return messages;
}

/** The page of turns before the first one shown. */
export function olderPage(): ChatMessage[] {
  const messages: ChatMessage[] = [];
  const start = Date.now() - (first + 20) * 120_000;
  for (let i = 20; i > 0; i--) messages.push(...turn(first - i, new Date(start + (20 - i) * 120_000)));
  first -= 20;
  return messages;
}
```
