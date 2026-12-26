import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Programmatic from './examples/Programmatic';
import Tools from './examples/Tools';
import Usage from './examples/Usage';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROPS = [
  ['placeholder', '`Bind<string>`', 'The kit string “Message”', 'The hint in the empty box. While `busy` it says the kit string “Queue another message…”.'],
  ['busy', '`Bind<boolean>`', '`false`', 'A reply is being written: the send button becomes a stop button, and Escape stops it too (`onStop`). Enter still sends, and the app decides what a text sent then does: a `Chat` queues it.'],
  ['maxRows', '`Bind<number>`', '`8`', 'The most lines the box grows to before it scrolls.'],
  ['attachments', '`Bind<boolean>`', '`false`', 'Files can be attached: picked with the attach button, pasted or dropped. Each shows as a chip above the box, and they go with the message (`e.attachments`).'],
  ['accept', '`Bind<string>`', 'Any file', 'The files taken, as the browser’s file input reads it: `.pdf`, `image/png`, `image/*`, comma-separated. A file it does not take is left out.'],
  ['contextItems', '`Bind<ChatContextItem[]>`', '`[]`', 'What the app adds to the next message by itself (the open file, a selection), as chips among the tools. The composer keeps the array and its objects: a chip’s toggle writes `on`, and its remove button takes the item out.'],
  ['commands', '`Bind<readonly ChatCommand[]>`', '`[]`', 'The commands `/` lists, typed at the start of the box or from the commands button, which shows when there are commands.'],
  ['modes', '`Bind<readonly ChatOption[]>`', '`[]`', 'The ways the model can work, as the app names them (“Ask before edits”, “Plan”). With them a button shows the one in use, and Shift+Tab in the box goes to the next.'],
  ['mode', '`Bind<string>`', 'The first mode', 'The `value` of the mode in use. The user changes it (`onModeChanged`).'],
  ['models', '`Bind<readonly ChatOption[]>`', '`[]`', 'The models the user can pick. With them a button shows the one in use.'],
  ['model', '`Bind<string>`', 'The first model', 'The `value` of the model in use. The user changes it (`onModelChanged`).'],
  ['thinking', '`Bind<boolean>`', 'Not set', 'Whether the model thinks first. Set, the model’s menu has a check box for it (`onThinkingChanged`).'],
  ['usage', '`Bind<number | null>`', '`null`', 'How full the model’s context is, from `0` to `1`. Set, a ring shows it with its percent, marked from 80%; `null` hides it.'],
  ['history', '`Bind<readonly string[]>`', '`[]`', 'What was sent before, oldest first: Arrow Up at the start of the box brings it back. What is sent is added.'],
  ['enabled, visible, tabStop', 'see Control', '', 'Properties shared by all controls.'],
];

const EVENTS = [
  ['onSend', '`ChatSendEventArgs`', 'The user sends (Enter, or the send button): `text`, `attachments`, and the `contextItems` that are on. The box and the files empty unless `e.cancel` is set. Nothing is sent while both the text and the files are empty.'],
  ['onStop', '`{ source }`', 'The user stops the reply: the stop button, or Escape while `busy`.'],
  ['onContextChanged', '`ChatContextChangedEventArgs`', 'The user turns a context item on or off (`item.on`), or takes it off (`removed`: it left the array).'],
  ['onMention', '`ChatMentionEventArgs`', 'The user writes after `@`: give what fits `e.query` in `e.items`, or a promise of them in `e.promise`. The menu shows the answer to the latest query only; with neither, it closes. Give it as a prop: without it `@` is text.'],
  ['onModeChanged', '`ChatValueChangedEventArgs<string>`', 'The user picks another mode, from the menu or with Shift+Tab.'],
  ['onModelChanged', '`ChatValueChangedEventArgs<string>`', 'The user picks another model.'],
  ['onThinkingChanged', '`ChatValueChangedEventArgs<boolean>`', 'The user turns thinking on or off.'],
];

const PROPERTIES = [
  ['every prop above', 'read/write', 'Accepts a value or a function, the same as the prop.'],
  ['value', 'read/write', 'The text in the box.'],
  ['files', 'read-only', 'The files attached, in order.'],
  ['box', 'read-only', 'The `TextArea` the text is written in.'],
];

const METHODS = [
  ['send()', '`boolean`', 'Sends the text and the files, as Enter does. Returns whether it sent: not when both are empty, or when `onSend` set `e.cancel`.'],
  ['stop()', '`void`', 'Stops the reply, as the stop button does (`onStop`), while `busy`.'],
  ['attach(files)', '`void`', 'Attaches files, as picking, pasting or dropping them does; those `accept` does not take are left out.'],
  ['detach(file)', '`void`', 'Takes a file off, as its chip’s remove button does.'],
  ['pick()', '`void`', 'Opens the browser’s file picker, as the attach button does, when `attachments` is on.'],
  ['nextMode()', '`void`', 'Goes to the next mode, as Shift+Tab in the box does (`onModeChanged`).'],
  ['focus()', '`boolean`', 'Focuses the box.'],
];

const TYPES = [
  ['ChatContextItem', '`{ label, icon?, on?, data? }`', 'A chip among the tools: `on` (by default `true`) says whether it goes with the message, `data` is the app’s own (a path, a range). By default it shows a file glyph.'],
  ['ChatCommand', '`{ name, description? }`', 'A command, `name` without the `/`.'],
  ['ChatOption', '`{ value, label, description? }`', 'A mode or a model; `description` is a dimmer line after the label.'],
  ['ChatMention', '`{ label, value?, description?, icon? }`', 'What the app suggests after `@`: a file, a symbol, a person. `value` goes in the text after `@`, by default `label`.'],
];

const KEYBOARD = [
  ['Enter', 'Sends. Pressing Enter to finish an input method’s composition never sends. On a touch screen with no pointer that hovers (a phone, a tablet without a mouse), Enter starts a new line and the send button sends, as in a phone’s messages; the keyboard’s Enter key says so.'],
  ['Shift+Enter', 'Starts a new line.'],
  ['Escape', 'Closes the menu of commands or mentions; otherwise stops the reply while `busy`.'],
  ['/ at the start of the box, @', 'Lists the commands, or what the app suggests for the word after `@`. Arrow Up and Down move in the list, Enter or Tab puts the active one in the text.'],
  ['Arrow Up, Arrow Down in the box', 'At the start of the box, brings back what was sent before; on a text brought back, goes back or forward, down to what was being written.'],
  ['Shift+Tab in the box', 'Goes to the next mode, when there are modes.'],
  ['Delete, Backspace on a chip', 'Takes a file or a context item off.'],
];

const A11Y = [
  ['Box', 'A text area named “Message” in the kit language, or by `placeholder`; its name is for screen readers only. It has `aria-autocomplete="list"` when it suggests, and `aria-activedescendant` points to the active line of the open menu.'],
  ['Buttons', 'The attach, commands and send buttons show their icon alone and are named (`aria-label`, and a tooltip); the send button says “Send” or “Stop”. The mode and model buttons open menus whose items are checked.'],
  ['Context meter', 'The role `meter` with its percent, named “18% of the context used” in the kit language.'],
  ['Files and context items', 'Chips: their remove buttons, Delete and Backspace take them off. A context item’s chip is a toggle button with `aria-pressed`.'],
];

const LOCALE = [
  ['chatSend, chatStop, chatPlaceholder, chatQueuePlaceholder', 'The send button, and the hint in the box, at rest and while `busy`.'],
  ['chatAttach, chatCommands', 'The attach and commands buttons.'],
  ['chatModeHint, chatModel, chatThinkingToggle, chatUsage', 'The mode and model buttons, the thinking check box, and the context meter’s name.'],
];

const HOOKS = [
  ['.mx-chat-composer, __field, __files, __file, __box, __tools', 'The composer (`data-busy` while a reply is written): the field (`data-dragover` while files are dragged over it) with the files above the box and the tools under it.'],
  ['.mx-chat-composer__attach, __commands, __context, __context-item, __mode, __model, __space, __usage, __usage-ring, __usage-text, __button', 'The tools: attach, commands, the context chips, the mode and the model, the context meter (`data-high` when nearly full) and the send button.'],
  ['.mx-chat-composer__popup, __menu, __menu-label, __menu-description', 'The menu of commands or mentions.'],
];

const TOKENS = [
  ['chat-composer.usage-fill, usage-high, usage-track', 'The context meter’s ring: the part used, the part used once nearly full, and the rest.'],
  ['chat-composer.frame, field, files, tools, context, usage, usage-ring, menu-label, menu-description', 'Units of the composer; `field` has `focus` and `dragover`.'],
  ['chat-composer.box, attach, commands, mode, model, send (places)', 'The box with no frame of its own, and the variant, tone and size of the buttons.'],
];

export default function ChatComposerPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The box a message to a model is written in, in one frame with its tools under it: files to attach, what the app adds by itself, commands after `/`, suggestions after `@`, the mode, the model and its thinking, how full the context is, and the send button. A [Chat](/chat) has one; on its own it asks a model from anywhere in an app, or feeds a conversation the app draws itself." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { ChatComposer } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="usage" title="Usage">
        <p>
          <Rich text="`onSend` gives the text, and the box empties. While the answer is written, `busy` turns the send button into a stop button (`onStop`)." />
        </p>
        <Example files={code('Usage.tsx')}>
          <Usage />
        </Example>
      </Section>

      <Section anchor="tools" title="Tools">
        <p>
          <Rich text="Each tool shows when it is given. Files (`attachments`, `accept`) are picked with the attach button, pasted or dropped, each a chip above the box, and go with the message (`e.attachments`). What the app adds by itself, such as the open file or a selection (`contextItems`), shows as chips the user turns off or takes off; those on go with the message (`e.contextItems`). `/` at the start of the box lists the `commands`, and `@` asks the app what fits the word after it (`onMention`, with `e.items` or `e.promise`). The mode (`modes`, Shift+Tab goes to the next), the model and its thinking (`models`, `thinking`) are menus; `usage` shows how full the context is." />
        </p>
        <Example files={code('Tools.tsx')}>
          <Tools />
        </Example>
      </Section>

      <Section anchor="ways" title="Declarative and programmatic">
        <p>
          <Rich text="Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically. `value` is the text in the box, and the methods do what the user does: `send()`, `attach()`, `nextMode()`." />
        </p>
        <Example files={code('Programmatic.tsx')}>
          <Programmatic />
        </Example>
      </Section>

      <Section anchor="chat" title="In a Chat">
        <p>
          <Rich text="A `Chat` makes its own composer and gives it the props of its `composer` prop as they are; `chat.composer` is the composer itself. Its `placeholder`, `onSend` and `onStop` are the chat’s, and the chat sets `busy` while a reply is written, queues what is sent then, and puts a waiting request in the composer’s place (see [The composer](/chat#composer))." />
        </p>
        <Code
          code={`
<Chat composer={{
  attachments: true,
  commands: [{ name: 'review', description: 'Review the changes' }],
  models: this.models,
  usage: () => this.agent.usage,
}} onSend={(e) => this.agent.answer(chat.reply(), e.text, e.attachments, e.contextItems)} />
`}
        />
      </Section>

      <Section anchor="keyboard" title="Keyboard">
        <ApiTable head={['Key', 'Description']} rows={KEYBOARD} />
      </Section>

      <Section anchor="a11y" title="Accessibility">
        <ApiTable head={['Topic', 'Details']} rows={A11Y} />
      </Section>

      <Section anchor="localization" title="Localization">
        <p>
          <Rich text="The buttons, the hints and the meter say the kit strings, and change with the kit language (`uiLocale`)." />
        </p>
        <ApiTable head={['Kit string', 'Description']} rows={LOCALE} />
      </Section>

      <Section anchor="styling" title="Styling">
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
        <h3>
          <Rich text="Component tokens" />
        </h3>
        <ApiTable head={['Token', 'Description']} rows={TOKENS} />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'Arguments', 'Description']} rows={EVENTS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
        <h3>
          <Rich text="Types" />
        </h3>
        <ApiTable head={['Type', 'Shape', 'Description']} rows={TYPES} />
      </Section>
    </>
  );
}
