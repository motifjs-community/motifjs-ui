import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./Stack-C8j7XL47.js";import{n as f,t as p}from"./show-toast-CPAiNEY4.js";function m(){let i=t({from:2,count:0}),a=null,o=()=>{for(let e=0;e<5;e++)a?.info(`Report ${++i.count} is ready.`,{duration:0})};return n({initializeComponent:t=>{{let n=e(f,{ref:e=>a=e,position:`bottom-start`,max:3,closeAllButton:()=>i.from,text:`Reports`,runover:{},childs:[]});t.controls.add(n);let s=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(d,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Close all button`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>[{text:`Off`,from:!1},{text:`From 2`,from:2},{text:`From 4`,from:4}],t=>e(r,{indexkey:()=>t.text,text:t.text,size:`sm`,variant:()=>i.from===t.from?`solid`:`ghost`,"aria-pressed":()=>i.from===t.from,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.from=t.from)}},childs:[]}))}})]}),e(r,{text:`Add five`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]})]});t.controls.add(s)}}})}function h(){let i=t({progress:0,uploading:!1}),a=()=>{if(i.uploading)return;i.uploading=!0,i.progress=0;let e=p.show({title:`report.pdf`,text:()=>`Uploading… ${i.progress}%`,duration:0,closeButton:!1}),t=setInterval(()=>{i.progress=Math.min(100,i.progress+10),i.progress<100||(clearInterval(t),i.uploading=!1,e.update({text:`Uploaded.`,tone:`success`,duration:4e3,closeButton:!0}))},300);e.closed.then(()=>clearInterval(t))};return n({initializeComponent:t=>{{let n=e(r,{text:`Upload a file`,variant:`outline`,enabled:()=>!i.uploading,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]});t.controls.add(n);let o=e(r,{text:`A toast that stays`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.caution(`This one stays until you close it.`,{duration:0}))}},childs:[]});t.controls.add(o);let s=e(r,{text:`Close all`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.closeAll())}},childs:[]});t.controls.add(s)}}})}function g(){let i=t({reason:``}),a=()=>{let e=p.show({title:`Export`,text:`Preparing the file…`,duration:0});setTimeout(()=>e.close(),2e3)},o=async()=>{i.reason=`waiting…`;let e=p.show({text:`Close me any way you like.`,duration:3e3,action:{text:`Done`}});i.reason=`closed by: ${await e.closed}`};return n({initializeComponent:t=>{{let n=e(r,{text:`Show a toast`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.success(`Your changes are saved.`,{title:`Saved`}))}},childs:[]});t.controls.add(n);let s=e(r,{text:`Export`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]});t.controls.add(s);let c=e(r,{text:`Watch how it closes`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(c);let l=e(`output`,{initializeComponent:e=>{e.class.add(`toast-reason`),e.bindings.method(()=>i.reason)}},1);t.controls.add(l)}}})}function _(){let a=t({lang:`en`}),o=()=>{a.lang=a.lang===`en`?`tr`:`en`,i.use(a.lang)};return n({initializeComponent:t=>{{let n=e(r,{text:()=>a.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]});t.controls.add(n);let i=e(r,{text:`Show a toast`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.info(a.lang===`en`?`Hello.`:`Merhaba.`))}},childs:[]});t.controls.add(i)}}})}function v(){let i=t({max:2,count:0}),a=null,o=()=>{for(let e=0;e<5;e++)a?.success(`photo-${++i.count}.jpg is uploaded.`,{duration:3e3})};return n({initializeComponent:t=>{{let n=e(f,{ref:e=>a=e,position:`top-start`,max:()=>i.max,text:`Demo notifications`,runover:{},childs:[]});t.controls.add(n);let s=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(d,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Max`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>[1,2,3],t=>e(r,{indexkey:()=>t,text:`max ${t}`,size:`sm`,variant:()=>i.max===t?`solid`:`ghost`,"aria-pressed":()=>i.max===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.max=t)}},childs:[]}))}})]}),e(r,{text:`Add five`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]})]});t.controls.add(s)}}})}var y=[`top-start`,`top`,`top-end`,`bottom-start`,`bottom`,`bottom-end`];function b(){return n({initializeComponent:t=>{t.bindings.list(()=>y??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.info(`At ${t}.`,{position:t}))}},childs:[]}))}})}var x=[{tone:`info`,text:`A new version is ready.`},{tone:`success`,text:`Your changes are saved.`},{tone:`caution`,text:`Your session ends in 5 minutes.`},{tone:`danger`,text:`The server did not answer.`}];function S(){return n({initializeComponent:t=>{t.bindings.list(()=>x??[],({tone:t,text:n})=>e(r,{indexkey:()=>t,text:t,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>p.show({tone:t,text:n}))}},childs:[]}))}})}function C(){let i=t({mails:[`Invoice #1042`,`Team lunch on Friday`,`Your order shipped`]}),a=()=>{let e=i.mails.shift();e&&p.info(`“${e}” archived.`,{action:{text:`Undo`,click:()=>i.mails.unshift(e)}})};return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`toast-mails`),t.bindings.ternary(()=>i.mails.length,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Inbox: ${i.mails.join(` · `)}`!==null&&`Inbox: ${i.mails.join(` · `)}`!==void 0)return typeof`Inbox: ${i.mails.join(` · `)}`==`function`?`Inbox: ${i.mails.join(` · `)}`():()=>`Inbox: ${i.mails.join(` · `)}`})}},1))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`The inbox is empty.`)}},1))})}},1);t.controls.add(n);let o=e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Archive the first`,variant:`outline`,enabled:()=>i.mails.length>0,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]})]});t.controls.add(o)}}})}var w=u(Object.assign({"./examples/CloseAll.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Toaster } from '@motifx-community/ui';\r
\r
/** A toaster with a "Close all" button once enough toasts are there, on screen and waiting. */\r
export default function CloseAll() {\r
  const s = reactive({ from: 2 as boolean | number, count: 0 });\r
  let reports: Toaster | null = null;\r
\r
  const addFive = () => {\r
    for (let i = 0; i < 5; i++) reports?.info(\`Report \${++s.count} is ready.\`, { duration: 0 });\r
  };\r
\r
  return (\r
    <>\r
      <Toaster ref={(t: Toaster) => (reports = t)} position="bottom-start" max={3} closeAllButton={() => s.from} text="Reports" />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Close all button">\r
          {[\r
            { text: 'Off', from: false },\r
            { text: 'From 2', from: 2 },\r
            { text: 'From 4', from: 4 },\r
          ].map((choice) => (\r
            <Button\r
              key={choice.text}\r
              text={choice.text}\r
              size="sm"\r
              variant={() => (s.from === choice.from ? 'solid' : 'ghost')}\r
              aria-pressed={() => s.from === choice.from}\r
              onclick={() => (s.from = choice.from)}\r
            />\r
          ))}\r
        </Stack>\r
        <Button text="Add five" variant="outline" onclick={addFive} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/DurationAndUpdate.tsx":`import { reactive } from '@motifx/core';\r
import { Button, toast } from '@motifx-community/ui';\r
\r
/** A toast with a live text that stays until the upload ends, then turns into a success; one that stays. */\r
export default function DurationAndUpdate() {\r
  const s = reactive({ progress: 0, uploading: false });\r
\r
  const upload = () => {\r
    if (s.uploading) return;\r
    s.uploading = true;\r
    s.progress = 0;\r
    const t = toast.show({ title: 'report.pdf', text: () => \`Uploading… \${s.progress}%\`, duration: 0, closeButton: false });\r
    const timer = setInterval(() => {\r
      s.progress = Math.min(100, s.progress + 10);\r
      if (s.progress < 100) return;\r
      clearInterval(timer);\r
      s.uploading = false;\r
      t.update({ text: 'Uploaded.', tone: 'success', duration: 4000, closeButton: true });\r
    }, 300);\r
    void t.closed.then(() => clearInterval(timer));\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Upload a file" variant="outline" enabled={() => !s.uploading} onclick={upload} />\r
      <Button text="A toast that stays" variant="outline" onclick={() => toast.caution('This one stays until you close it.', { duration: 0 })} />\r
      <Button text="Close all" variant="ghost" onclick={() => toast.closeAll()} />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, toast, uiLocale } from '@motifx-community/ui';\r
\r
/** Switches the names of the region and the close button. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
\r
  return (\r
    <>\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <Button text="Show a toast" variant="outline" onclick={() => toast.info(s.lang === 'en' ? 'Hello.' : 'Merhaba.')} />\r
    </>\r
  );\r
}\r
`,"./examples/OwnToaster.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Toaster } from '@motifx-community/ui';\r
\r
/** A toaster placed in the page, showing at most \`max\` toasts at once. */\r
export default function OwnToaster() {\r
  const s = reactive({ max: 2, count: 0 });\r
  let uploads: Toaster | null = null;\r
\r
  const addFive = () => {\r
    for (let i = 0; i < 5; i++) uploads?.success(\`photo-\${++s.count}.jpg is uploaded.\`, { duration: 3000 });\r
  };\r
\r
  return (\r
    <>\r
      <Toaster ref={(t: Toaster) => (uploads = t)} position="top-start" max={() => s.max} text="Demo notifications" />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Max">\r
          {[1, 2, 3].map((max) => (\r
            <Button\r
              key={max}\r
              text={\`max \${max}\`}\r
              size="sm"\r
              variant={() => (s.max === max ? 'solid' : 'ghost')}\r
              aria-pressed={() => s.max === max}\r
              onclick={() => (s.max = max)}\r
            />\r
          ))}\r
        </Stack>\r
        <Button text="Add five" variant="outline" onclick={addFive} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Positions.tsx":`import { Button, toast, type ToastPosition } from '@motifx-community/ui';\r
\r
const POSITIONS: ToastPosition[] = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'];\r
\r
/** A toast at each of the six positions. */\r
export default function Positions() {\r
  return (\r
    <>\r
      {POSITIONS.map((position) => (\r
        <Button key={position} text={position} size="sm" variant="outline" onclick={() => toast.info(\`At \${position}.\`, { position })} />\r
      ))}\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, toast, type Toast } from '@motifx-community/ui';\r
\r
/** Toasts shown programmatically. The returned Toast can be closed and awaited. */\r
export default function Programmatic() {\r
  const s = reactive({ reason: '' });\r
\r
  const exportFile = () => {\r
    const t = toast.show({ title: 'Export', text: 'Preparing the file…', duration: 0 });\r
    setTimeout(() => t.close(), 2000);\r
  };\r
\r
  const watch = async () => {\r
    s.reason = 'waiting…';\r
    const t: Toast = toast.show({ text: 'Close me any way you like.', duration: 3000, action: { text: 'Done' } });\r
    s.reason = \`closed by: \${await t.closed}\`;\r
  };\r
\r
  return (\r
    <>\r
      <Button text="Show a toast" tone="accent" onclick={() => toast.success('Your changes are saved.', { title: 'Saved' })} />\r
      <Button text="Export" variant="outline" onclick={exportFile} />\r
      <Button text="Watch how it closes" variant="outline" onclick={watch} />\r
      <output class="toast-reason">{() => s.reason}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Tones.tsx":`import { Button, toast, type ToastTone } from '@motifx-community/ui';\r
\r
const TONES: { tone: ToastTone; text: string }[] = [\r
  { tone: 'info', text: 'A new version is ready.' },\r
  { tone: 'success', text: 'Your changes are saved.' },\r
  { tone: 'caution', text: 'Your session ends in 5 minutes.' },\r
  { tone: 'danger', text: 'The server did not answer.' },\r
];\r
\r
/** A toast in each of the four tones. */\r
export default function Tones() {\r
  return (\r
    <>\r
      {TONES.map(({ tone, text }) => (\r
        <Button key={tone} text={tone} variant="outline" onclick={() => toast.show({ tone, text })} />\r
      ))}\r
    </>\r
  );\r
}\r
`,"./examples/Undo.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, toast } from '@motifx-community/ui';\r
\r
/** Archiving a mail at once, with an Undo button in the toast that brings it back. */\r
export default function Undo() {\r
  const s = reactive({ mails: ['Invoice #1042', 'Team lunch on Friday', 'Your order shipped'] });\r
\r
  const archive = () => {\r
    const mail = s.mails.shift();\r
    if (!mail) return;\r
    toast.info(\`“\${mail}” archived.\`, { action: { text: 'Undo', click: () => s.mails.unshift(mail) } });\r
  };\r
\r
  return (\r
    <>\r
      <p class="toast-mails">{() => (s.mails.length ? \`Inbox: \${s.mails.join(' · ')}\` : 'The inbox is empty.')}</p>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Archive the first" variant="outline" enabled={() => s.mails.length > 0} onclick={archive} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`})),T=[[`text`,"`Bind<string>`","`''`",`The message.`],[`title`,"`Bind<string>`","`''`",`A bold line above the message.`],[`tone`,"`Bind<ToastTone>`","`'info'`","`info`, `success`, `caution` or `danger`, which set the glyph, its color and how screen readers announce the toast."],[`icon`,"`Bind<IconSource | null>`",`The tone glyph`,"A custom icon, or `null` for none."],[`duration`,"`Bind<number>`","`5000`","The time it stays, in milliseconds. `0` keeps it open until it is closed."],[`action`,"`Bind<ToastAction | null>`",`—`,"`{ text, click }` adds a button to the toast, such as Undo. It runs `click(toast)` and then closes the toast."],[`closeButton`,"`Bind<boolean>`","`true`","Shows a close button named from `uiLocale`."],[`position`,"`Bind<ToastPosition>`",`From the toaster`,"The stacking position: `top-start`, `top`, `top-end`, `bottom-start`, `bottom` or `bottom-end`."],[`onClosed`,"`(reason) => void`",`—`,`See Events.`]],E=[[`toast.show(options | Toast)`,"`Toast`","Shows a toast on `Toaster.default`."],[`toast.info / success / caution / danger(text, options?)`,"`Toast`","Same as `show`, with the tone already set."],[`toast.closeAll(position?)`,"`void`","Closes every toast on `Toaster.default`, the waiting ones too, or only those at a position."],[`t.close(reason?)`,"`void`",`Closes the toast. A closed toast is disposed.`],[`t.update(options)`,"`void`",`Changes any options, restarts the timer and announces the toast again.`],[`t.closed`,"`Promise<ToastCloseReason>`","Resolves when the toast closes, with `timeout`, `button`, `escape`, `action`, `all` (the toaster's Close all button) or `code`."],[`t.onClosed(fn)`,`event`,`The same information as an event.`],[`t.text, t.tone, …`,`read/write, reactive`,`Every option is also a property that accepts a value or a function.`]],D=[[`position`,"`Bind<ToastPosition>`","`'bottom-end'`",`The stacking position, unless a toast specifies its own.`],[`max`,"`Bind<number>`","`3`",`The number of toasts shown at once in one position. The rest wait their turn.`],[`hotkey`,"`Bind<string>`","`'F8'`","Moves focus to the newest toast and back again. Use `''` for none."],[`pauseOnHover`,"`Bind<boolean>`","`true`",`Pauses timers while the pointer is over the toasts. Timers always stop while focus is inside them or the page is hidden.`],[`closeAllButton`,"`Bind<boolean | number>`","`false`","Shows a Close all button at a position once that many toasts are there, on screen and waiting together: `true` from 2, a number from that count, `false` or `0` never. See [Close all](/toast#close-all)."],[`text`,"`Bind<string>`","`uiLocale` strings",`The name of the region.`]],O=[[`Toaster.default`,`static, read/write`,"The toaster used by `toast`, created in `document.body` on first use, or the one you assign."],[`show, info, success, caution, danger, closeAll(position?)`,`methods`,"Same as on `toast`, for this toaster."],[`focusNewest()`,"`boolean`",`Moves focus to the newest toast.`],[`toasts`,`read-only`,`The toasts on screen, followed by the waiting ones.`],[`paused`,`read-only`,`Indicates whether the timers are currently paused.`]],k=[["F8 (`hotkey`)",`From anywhere on the page, moves focus to the newest toast. Inside a toast, returns focus to where it was.`],[`Tab`,`Moves through the toasts and their buttons, and the Close all button where there is one. The default toaster is the last element on the page, so Tab reaches it after the page content.`],[`Escape`,`With focus in a toast, closes it. Focus moves to the next toast, or back to where it came from.`]],A=[[`Region`,'`<section role="region">` named "Notifications" (`uiLocale`), with `aria-keyshortcuts` for the hotkey.'],[`Read out`,'Info and success toasts are announced politely (`role="status"`), and caution and danger toasts immediately (`role="alert"`). `update()` announces the toast again. A live `text` function does not, so a progress number is not read on every change.'],[`Focus`,`A toast never takes focus. Each one is a group named by its title and text, and has its own Tab stop, so toasts without buttons can also be reached.`],[`Time`,"Timers stop while the pointer or focus is on the toasts and while the page is hidden (WCAG 2.2.1). Use `duration: 0` for anything the user must act on."],[`Close all`,"A button named by its text (`uiLocale`), inside the region, so it is announced with the region's name. Pressing it returns focus to where it came from. When it goes away while focused, because toasts closed, focus moves to the newest toast left at its position."],[`Motion`,`It slides in and fades out using the motion tokens. When the user prefers reduced motion, it appears without animation.`]],j=[[`.mx-toaster`,`The region.`],[`.mx-toaster__stack`,"A stack at one position. `data-position`."],[`.mx-toast`,"A toast. `data-tone`, `data-state` (`entering`, `shown`, `leaving`)."],[`.mx-toast__icon, .mx-toast__body, .mx-toast__title, .mx-toast__text`,`The parts of the component.`],[`.mx-toast__action, .mx-toast__close`,"Its buttons (Button, `sm`)."],[`.mx-toaster__close-all, .mx-toaster__close-all-button`,"The Close all plate at a stack's inner end, and its button (Button, `sm`)."]],M=[[`toast.width`,`The width of a toast, which never exceeds the window.`],[`toast.inset, toast.slide, toast.slide-inline`,`The distance to the window edge, and how far the toast slides in from it (at a corner, also from the side).`],[`toast.buttons-align`,`The alignment of the action and close buttons.`],[`toast.stack, toast.surface`,"Units: the space between toasts, and the toast with its box per tone (`success`, `caution`, `danger`) and for keyboard focus (`focus`)."],[`toast.stripe, toast.timer`,`Optional units: a stripe along the start edge, and a line that shrinks with the remaining time, per tone.`],[`toast.icon, toast.plate, toast.mark`,`Units: the tone glyph and a plate behind it, per tone, and the tone's own mark.`],[`toast.close-all, toast.close-all-button`,`A unit and a place: the plate of the Close all button, a surface over the page so the button reads on anything, and the button's variant and size.`],[`toast.title, toast.message, toast.action-room, toast.close-room`,"Units: the title, the message and the spacing around the buttons. Their appearance comes from the `action` and `close` places."]];function N(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`Brief notifications at the edge of the window, with four tones, an optional action such as Undo, a custom duration or none, six positions and a limit on how many appear at once. Show them programmatically, or place a custom region in JSX.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { toast, Toast, Toaster, type ToastTone, type ToastPosition } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Programmatic and declarative use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`toast.show()` and its tone shortcuts return a `Toast` object that you can `close()`, `update()` or await. They use `Toaster.default`, which is created in `document.body` on first use. An application can place its own `Toaster` anywhere in JSX and make it the default.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`Programmatic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`tones`,title:`Tones`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`tone` sets the glyph, its color, and how screen readers announce the toast: politely for `info` and `success`, and immediately for `caution` and `danger`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`Tones.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`action`,title:`Action and Undo`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`action` adds a button that runs `click` and then closes the toast. Offering Undo is usually better than asking for confirmation first.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`Undo.tsx`),stack:!0,runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`duration`,title:`Duration and updates`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`duration` is 5 seconds by default, and `0` keeps the toast open until it is closed. Every option also accepts a function, and `update()` changes a visible toast and restarts its timer.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`DurationAndUpdate.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`positions`,title:`Positions`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"There are six positions, and start and end follow the reading direction. The newest toast is closest to the edge. A toast's `position` takes precedence over the toaster's.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`Positions.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(p);let y=e(a,{anchor:`toaster`,title:`Custom toaster and max`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A `Toaster` is the region toasts appear in. `max` limits how many appear at once in one position, and the rest wait until others close. This one is placed directly in the page, so Tab reaches its toasts after these buttons.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`OwnToaster.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(y);let x=e(a,{anchor:`close-all`,title:`Close all`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`closeAllButton` shows a Close all button once enough toasts are at a position, counting the waiting ones too: `true` from 2, or a number of your choice. It stands at the stack's inner end, away from the edge, and closes the toasts of its position, the waiting ones too, with the reason `all`. `closeAll()` does the same from code.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`CloseAll.tsx`),runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(x);let N=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:k,runover:{},childs:[]})]});t.controls.add(N);let P=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:A,runover:{},childs:[]})]});t.controls.add(P);let F=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The names of the region and the close button, and the text of the Close all button, come from `uiLocale.strings` (`notifications`, `close`, `toasterCloseAll`) and update immediately.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:w(`Localization.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(F);let I=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:j,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:M,runover:{},childs:[]})]});t.controls.add(I);let L=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Toast options and props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Option`,`Type`,`Default`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`toast and Toast`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Member`,`Returns`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Toaster props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Toaster members`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Member`,`Returns`,`Description`],rows:O,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`enabled`, `visible` and the other shared control properties work on both.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(L)}}})}export{N as default};