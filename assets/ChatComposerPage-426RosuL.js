import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./ChatComposer-BzvrT5R7.js";import{t as d}from"./Stack-DFIlUcWi.js";function f(){let e=n({last:``}),i=new u({attachments:!0,modes:[{value:`ask`,label:`Ask before edits`},{value:`plan`,label:`Plan mode`}],onSend:t=>e.last=`Sent “${t.text}” with ${t.attachments.length} file(s)`});return r(d,{runover:{},childs:[r(`div`,{onConfig:e=>e.controls.add(i)}),r(d,{orientation:`horizontal`,wrap:!0,runover:{},childs:[r(t,{text:`Write a question`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.value=`Which orders are late?`)}},childs:[]}),r(t,{text:`Attach a file`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.attach([new File([`id,due
1042,2026-12-20
`],`orders.csv`,{type:`text/csv`})]))}},childs:[]}),r(t,{text:`Next mode`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.nextMode())}},childs:[]}),r(t,{text:`Send`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.send())}},childs:[]}),r(t,{text:`Focus`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.focus())}},childs:[]})]}),r(`output`,{initializeComponent:t=>{t.bindings.method(()=>e.last||`Nothing sent yet.`)}},1)]})}var p=[{name:`summarize`,description:`Sum up the open file`},{name:`translate`,description:`Translate the selection`}],m=[`src/orders.ts`,`src/orders.test.ts`,`src/customers.ts`,`README.md`],h=[{value:`ask`,label:`Ask before edits`},{value:`auto`,label:`Edit automatically`},{value:`plan`,label:`Plan mode`,description:`Reads, then plans`}],g=[{value:`large`,label:`Large`,description:`The most capable`},{value:`small`,label:`Small`,description:`The fastest`}];function _(){let e=[{label:`orders.ts`,data:`src/orders.ts`}],t=n({usage:.2,thinking:!0,mode:`ask`,model:`large`,sent:``}),i=e=>{let n=e.attachments.map(e=>e.name).join(`, `)||`none`,r=e.contextItems.map(e=>e.label).join(`, `)||`none`;return`“${e.text}” · files: ${n} · context: ${r} · ${t.mode}, ${t.model}${t.thinking?`, thinking`:``}`};return r(d,{runover:{},childs:[r(u,{attachments:!0,accept:`text/*,image/*,.md,.ts`,contextItems:e,commands:p,onMention:e=>e.promise=new Promise(t=>setTimeout(()=>t(m.filter(t=>t.includes(e.query)).map(e=>({label:e.split(`/`).pop(),value:e,description:e}))),300)),modes:h,mode:()=>t.mode,onModeChanged:e=>t.mode=e.value,models:g,model:()=>t.model,onModelChanged:e=>t.model=e.value,thinking:()=>t.thinking,onThinkingChanged:e=>t.thinking=e.value,usage:()=>t.usage,onSend:e=>{t.sent=i(e),t.usage=Math.min(1,t.usage+.15)},runover:{},childs:[]}),r(`output`,{initializeComponent:e=>{e.bindings.method(()=>t.sent||`Nothing sent yet.`)}},1)]})}function v(){let e=n({busy:!1,last:``,queue:[]}),t=0,i=n=>{e.busy=!0,e.last=`Answering “${n}”`,t=window.setTimeout(()=>{e.last=`Answered “${n}”`;let t=e.queue.shift();t===void 0?e.busy=!1:i(t)},2e3)};return r(d,{runover:{},childs:[r(u,{placeholder:`Ask about this page`,busy:()=>e.busy,onSend:t=>e.busy?e.queue.push(t.text):i(t.text),onStop:()=>{window.clearTimeout(t),e.queue.splice(0),e.busy=!1,e.last=`Stopped`},runover:{},childs:[]}),r(`output`,{initializeComponent:t=>{t.bindings.method(()=>(e.last||`Nothing sent yet.`)+(e.queue.length?` · ${e.queue.length} waiting`:``))}},1)]})}var y=l(Object.assign({"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ChatComposer, Stack } from '@motifx-community/ui';\r
\r
/** Created with \`new\`, the composer takes the same props, and its methods do what the user does. */\r
export default function Programmatic() {\r
  const s = reactive({ last: '' });\r
  const composer = new ChatComposer({\r
    attachments: true,\r
    modes: [\r
      { value: 'ask', label: 'Ask before edits' },\r
      { value: 'plan', label: 'Plan mode' },\r
    ],\r
    onSend: (e) => (s.last = \`Sent “\${e.text}” with \${e.attachments.length} file(s)\`),\r
  });\r
\r
  return (\r
    <Stack>\r
      <div onConfig={(c) => c.controls.add(composer)} />\r
      <Stack orientation="horizontal" wrap>\r
        <Button text="Write a question" variant="outline" onclick={() => (composer.value = 'Which orders are late?')} />\r
        <Button text="Attach a file" variant="outline" onclick={() => composer.attach([new File(['id,due\\n1042,2026-12-20\\n'], 'orders.csv', { type: 'text/csv' })])} />\r
        <Button text="Next mode" variant="outline" onclick={() => composer.nextMode()} />\r
        <Button text="Send" variant="outline" onclick={() => composer.send()} />\r
        <Button text="Focus" variant="outline" onclick={() => composer.focus()} />\r
      </Stack>\r
      <output>{() => s.last || 'Nothing sent yet.'}</output>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Tools.tsx":`import { reactive } from '@motifx/core';\r
import { ChatComposer, Stack, type ChatContextItem, type ChatSendEventArgs } from '@motifx-community/ui';\r
\r
const COMMANDS = [\r
  { name: 'summarize', description: 'Sum up the open file' },\r
  { name: 'translate', description: 'Translate the selection' },\r
];\r
\r
const FILES = ['src/orders.ts', 'src/orders.test.ts', 'src/customers.ts', 'README.md'];\r
\r
const MODES = [\r
  { value: 'ask', label: 'Ask before edits' },\r
  { value: 'auto', label: 'Edit automatically' },\r
  { value: 'plan', label: 'Plan mode', description: 'Reads, then plans' },\r
];\r
\r
const MODELS = [\r
  { value: 'large', label: 'Large', description: 'The most capable' },\r
  { value: 'small', label: 'Small', description: 'The fastest' },\r
];\r
\r
/**\r
 * Every tool: attach files (the button, paste or drop; text and images only), the open file as context (turn it off or\r
 * take it off), \`/\` for commands, \`@\` for files (the app answers after a short wait), the mode (Shift+Tab), the model\r
 * and its thinking, and how full the context is, which grows with each message. What a message carries shows under it.\r
 */\r
export default function Tools() {\r
  const context: ChatContextItem[] = [{ label: 'orders.ts', data: 'src/orders.ts' }];\r
  const s = reactive({ usage: 0.2, thinking: true, mode: 'ask', model: 'large', sent: '' });\r
\r
  const describe = (e: ChatSendEventArgs) => {\r
    const files = e.attachments.map((f) => f.name).join(', ') || 'none';\r
    const added = e.contextItems.map((c) => c.label).join(', ') || 'none';\r
    return \`“\${e.text}” · files: \${files} · context: \${added} · \${s.mode}, \${s.model}\${s.thinking ? ', thinking' : ''}\`;\r
  };\r
\r
  return (\r
    <Stack>\r
      <ChatComposer\r
        attachments\r
        accept="text/*,image/*,.md,.ts"\r
        contextItems={context}\r
        commands={COMMANDS}\r
        onMention={(e) =>\r
          (e.promise = new Promise((done) =>\r
            setTimeout(() => done(FILES.filter((f) => f.includes(e.query)).map((f) => ({ label: f.split('/').pop()!, value: f, description: f }))), 300),\r
          ))\r
        }\r
        modes={MODES}\r
        mode={() => s.mode}\r
        onModeChanged={(e) => (s.mode = e.value)}\r
        models={MODELS}\r
        model={() => s.model}\r
        onModelChanged={(e) => (s.model = e.value)}\r
        thinking={() => s.thinking}\r
        onThinkingChanged={(e) => (s.thinking = e.value)}\r
        usage={() => s.usage}\r
        onSend={(e) => {\r
          s.sent = describe(e);\r
          s.usage = Math.min(1, s.usage + 0.15);\r
        }}\r
      />\r
      <output>{() => s.sent || 'Nothing sent yet.'}</output>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Usage.tsx":`import { reactive } from '@motifx/core';\r
import { ChatComposer, Stack } from '@motifx-community/ui';\r
\r
/**\r
 * On its own, without a \`Chat\`: \`onSend\` gets the text and \`busy\` turns the send button into a stop button, which\r
 * raises \`onStop\`, as Escape does. Here an answer takes two seconds. Enter still sends while busy, and the box says it\r
 * queues: this app answers what was queued after the answer it is on. Stop also empties the queue.\r
 */\r
export default function Usage() {\r
  const s = reactive({ busy: false, last: '', queue: [] as string[] });\r
  let timer = 0;\r
\r
  const answer = (text: string) => {\r
    s.busy = true;\r
    s.last = \`Answering “\${text}”\`;\r
    timer = window.setTimeout(() => {\r
      s.last = \`Answered “\${text}”\`;\r
      const next = s.queue.shift();\r
      if (next === undefined) s.busy = false;\r
      else answer(next);\r
    }, 2000);\r
  };\r
\r
  return (\r
    <Stack>\r
      <ChatComposer\r
        placeholder="Ask about this page"\r
        busy={() => s.busy}\r
        onSend={(e) => (s.busy ? s.queue.push(e.text) : answer(e.text))}\r
        onStop={() => {\r
          window.clearTimeout(timer);\r
          s.queue.splice(0);\r
          s.busy = false;\r
          s.last = 'Stopped';\r
        }}\r
      />\r
      <output>{() => (s.last || 'Nothing sent yet.') + (s.queue.length ? \` · \${s.queue.length} waiting\` : '')}</output>\r
    </Stack>\r
  );\r
}\r
`})),b=[[`placeholder`,"`Bind<string>`",`The kit string “Message”`,"The hint in the empty box. While `busy` it says the kit string “Queue another message…”."],[`busy`,"`Bind<boolean>`","`false`","A reply is being written: the send button becomes a stop button, and Escape stops it too (`onStop`). Enter still sends, and the app decides what a text sent then does: a `Chat` queues it."],[`maxRows`,"`Bind<number>`","`8`",`The most lines the box grows to before it scrolls.`],[`attachments`,"`Bind<boolean>`","`false`","Files can be attached: picked with the attach button, pasted or dropped. Each shows as a chip above the box, and they go with the message (`e.attachments`)."],[`accept`,"`Bind<string>`",`Any file`,"The files taken, as the browser’s file input reads it: `.pdf`, `image/png`, `image/*`, comma-separated. A file it does not take is left out."],[`contextItems`,"`Bind<ChatContextItem[]>`","`[]`","What the app adds to the next message by itself (the open file, a selection), as chips among the tools. The composer keeps the array and its objects: a chip’s toggle writes `on`, and its remove button takes the item out."],[`commands`,"`Bind<readonly ChatCommand[]>`","`[]`","The commands `/` lists, typed at the start of the box or from the commands button, which shows when there are commands."],[`modes`,"`Bind<readonly ChatOption[]>`","`[]`",`The ways the model can work, as the app names them (“Ask before edits”, “Plan”). With them a button shows the one in use, and Shift+Tab in the box goes to the next.`],[`mode`,"`Bind<string>`",`The first mode`,"The `value` of the mode in use. The user changes it (`onModeChanged`)."],[`models`,"`Bind<readonly ChatOption[]>`","`[]`",`The models the user can pick. With them a button shows the one in use.`],[`model`,"`Bind<string>`",`The first model`,"The `value` of the model in use. The user changes it (`onModelChanged`)."],[`thinking`,"`Bind<boolean>`",`Not set`,"Whether the model thinks first. Set, the model’s menu has a check box for it (`onThinkingChanged`)."],[`usage`,"`Bind<number | null>`","`null`","How full the model’s context is, from `0` to `1`. Set, a ring shows it with its percent, marked from 80%; `null` hides it."],[`history`,"`Bind<readonly string[]>`","`[]`",`What was sent before, oldest first: Arrow Up at the start of the box brings it back. What is sent is added.`],[`enabled, visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],x=[[`onSend`,"`ChatSendEventArgs`","The user sends (Enter, or the send button): `text`, `attachments`, and the `contextItems` that are on. The box and the files empty unless `e.cancel` is set. Nothing is sent while both the text and the files are empty."],[`onStop`,"`{ source }`","The user stops the reply: the stop button, or Escape while `busy`."],[`onContextChanged`,"`ChatContextChangedEventArgs`","The user turns a context item on or off (`item.on`), or takes it off (`removed`: it left the array)."],[`onMention`,"`ChatMentionEventArgs`","The user writes after `@`: give what fits `e.query` in `e.items`, or a promise of them in `e.promise`. The menu shows the answer to the latest query only; with neither, it closes. Give it as a prop: without it `@` is text."],[`onModeChanged`,"`ChatValueChangedEventArgs<string>`",`The user picks another mode, from the menu or with Shift+Tab.`],[`onModelChanged`,"`ChatValueChangedEventArgs<string>`",`The user picks another model.`],[`onThinkingChanged`,"`ChatValueChangedEventArgs<boolean>`",`The user turns thinking on or off.`]],S=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`value`,`read/write`,`The text in the box.`],[`files`,`read-only`,`The files attached, in order.`],[`box`,`read-only`,"The `TextArea` the text is written in."]],C=[[`send()`,"`boolean`","Sends the text and the files, as Enter does. Returns whether it sent: not when both are empty, or when `onSend` set `e.cancel`."],[`stop()`,"`void`","Stops the reply, as the stop button does (`onStop`), while `busy`."],[`attach(files)`,"`void`","Attaches files, as picking, pasting or dropping them does; those `accept` does not take are left out."],[`detach(file)`,"`void`",`Takes a file off, as its chip’s remove button does.`],[`pick()`,"`void`","Opens the browser’s file picker, as the attach button does, when `attachments` is on."],[`nextMode()`,"`void`","Goes to the next mode, as Shift+Tab in the box does (`onModeChanged`)."],[`focus()`,"`boolean`",`Focuses the box.`]],w=[[`ChatContextItem`,"`{ label, icon?, on?, data? }`","A chip among the tools: `on` (by default `true`) says whether it goes with the message, `data` is the app’s own (a path, a range). By default it shows a file glyph."],[`ChatCommand`,"`{ name, description? }`","A command, `name` without the `/`."],[`ChatOption`,"`{ value, label, description? }`","A mode or a model; `description` is a dimmer line after the label."],[`ChatMention`,"`{ label, value?, description?, icon? }`","What the app suggests after `@`: a file, a symbol, a person. `value` goes in the text after `@`, by default `label`."]],T=[[`Enter`,`Sends. Pressing Enter to finish an input method’s composition never sends. On a touch screen with no pointer that hovers (a phone, a tablet without a mouse), Enter starts a new line and the send button sends, as in a phone’s messages; the keyboard’s Enter key says so.`],[`Shift+Enter`,`Starts a new line.`],[`Escape`,"Closes the menu of commands or mentions; otherwise stops the reply while `busy`."],[`/ at the start of the box, @`,"Lists the commands, or what the app suggests for the word after `@`. Arrow Up and Down move in the list, Enter or Tab puts the active one in the text."],[`Arrow Up, Arrow Down in the box`,`At the start of the box, brings back what was sent before; on a text brought back, goes back or forward, down to what was being written.`],[`Shift+Tab in the box`,`Goes to the next mode, when there are modes.`],[`Delete, Backspace on a chip`,`Takes a file or a context item off.`]],E=[[`Box`,'A text area named “Message” in the kit language, or by `placeholder`; its name is for screen readers only. It has `aria-autocomplete="list"` when it suggests, and `aria-activedescendant` points to the active line of the open menu.'],[`Buttons`,"The attach, commands and send buttons show their icon alone and are named (`aria-label`, and a tooltip); the send button says “Send” or “Stop”. The mode and model buttons open menus whose items are checked."],[`Context meter`,"The role `meter` with its percent, named “18% of the context used” in the kit language."],[`Files and context items`,"Chips: their remove buttons, Delete and Backspace take them off. A context item’s chip is a toggle button with `aria-pressed`."]],D=[[`chatSend, chatStop, chatPlaceholder, chatQueuePlaceholder`,"The send button, and the hint in the box, at rest and while `busy`."],[`chatAttach, chatCommands`,`The attach and commands buttons.`],[`chatModeHint, chatModel, chatThinkingToggle, chatUsage`,`The mode and model buttons, the thinking check box, and the context meter’s name.`]],O=[[`.mx-chat-composer, __field, __files, __file, __box, __tools`,"The composer (`data-busy` while a reply is written): the field (`data-dragover` while files are dragged over it) with the files above the box and the tools under it."],[`.mx-chat-composer__attach, __commands, __context, __context-item, __mode, __model, __space, __usage, __usage-ring, __usage-text, __button`,"The tools: attach, commands, the context chips, the mode and the model, the context meter (`data-high` when nearly full) and the send button."],[`.mx-chat-composer__popup, __menu, __menu-label, __menu-description`,`The menu of commands or mentions.`]],k=[[`chat-composer.usage-fill, usage-high, usage-track`,`The context meter’s ring: the part used, the part used once nearly full, and the rest.`],[`chat-composer.frame, field, files, tools, context, usage, usage-ring, menu-label, menu-description`,"Units of the composer; `field` has `focus` and `dragover`."],[`chat-composer.box, attach, commands, mode, model, send (places)`,`The box with no frame of its own, and the variant, tone and size of the buttons.`]];function A(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:"The box a message to a model is written in, in one frame with its tools under it: files to attach, what the app adds by itself, commands after `/`, suggestions after `@`, the mode, the model and its thinking, how full the context is, and the send button. A [Chat](/chat) has one; on its own it asks a model from anywhere in an app, or feeds a conversation the app draws itself.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { ChatComposer } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`usage`,title:`Usage`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`onSend` gives the text, and the box empties. While the answer is written, `busy` turns the send button into a stop button (`onStop`).",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:y(`Usage.tsx`),runover:{},childs:[r(v,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`tools`,title:`Tools`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Each tool shows when it is given. Files (`attachments`, `accept`) are picked with the attach button, pasted or dropped, each a chip above the box, and go with the message (`e.attachments`). What the app adds by itself, such as the open file or a selection (`contextItems`), shows as chips the user turns off or takes off; those on go with the message (`e.contextItems`). `/` at the start of the box lists the `commands`, and `@` asks the app what fits the word after it (`onMention`, with `e.items` or `e.promise`). The mode (`modes`, Shift+Tab goes to the next), the model and its thinking (`models`, `thinking`) are menus; `usage` shows how full the context is.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:y(`Tools.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically. `value` is the text in the box, and the methods do what the user does: `send()`, `attach()`, `nextMode()`.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:y(`Programmatic.tsx`),runover:{},childs:[r(f,{runover:{},childs:[]})]})]});e.controls.add(d);let p=r(i,{anchor:`chat`,title:`In a Chat`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A `Chat` makes its own composer and gives it the props of its `composer` prop as they are; `chat.composer` is the composer itself. Its `placeholder`, `onSend` and `onStop` are the chat’s, and the chat sets `busy` while a reply is written, queues what is sent then, and puts a waiting request in the composer’s place (see [The composer](/chat#composer)).",runover:{},childs:[]});e.controls.add(t)}},1),r(o,{code:`
<Chat composer={{
  attachments: true,
  commands: [{ name: 'review', description: 'Review the changes' }],
  models: this.models,
  usage: () => this.agent.usage,
}} onSend={(e) => this.agent.answer(chat.reply(), e.text, e.attachments, e.contextItems)} />
`,runover:{},childs:[]})]});e.controls.add(p);let m=r(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[r(c,{head:[`Key`,`Description`],rows:T,runover:{},childs:[]})]});e.controls.add(m);let h=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]})]});e.controls.add(h);let g=r(i,{anchor:`localization`,title:`Localization`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"The buttons, the hints and the meter say the kit strings, and change with the kit language (`uiLocale`).",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Kit string`,`Description`],rows:D,runover:{},childs:[]})]});e.controls.add(g);let A=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:O,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:k,runover:{},childs:[]})]});e.controls.add(A);let j=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:b,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Events`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Event`,`Arguments`,`Description`],rows:x,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Method`,`Returns`,`Description`],rows:C,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Types`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Type`,`Shape`,`Description`],rows:w,runover:{},childs:[]})]});e.controls.add(j)}}})}export{A as default};