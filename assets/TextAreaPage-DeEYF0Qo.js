import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./TextArea-CiTbVbU6.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./kit-texts-D59sa6Q8.js";function m(){let n=t({story:``});return e(d,{label:`Story`,autoGrow:!0,minRows:2,maxRows:6,placeholder:`Type a few lines…`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>n.story,e=>{let t=n;t!=null&&typeof t.story!=`function`&&(t.story=e)})}},childs:[]})}function h(){let n=t({bio:``});return e(d,{label:`Bio`,maxLength:160,minLength:10,showCounter:!0,clearButton:!0,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>n.bio,e=>{let t=n;t!=null&&typeof t.bio!=`function`&&(t.bio=e)})}},childs:[]})}function g(){let r=t({message:``,sent:[]}),i=0,a=e=>{e.trim()&&(r.sent.push({id:++i,text:e}),r.message=``)};return n({initializeComponent:t=>{{let n=e(`ul`,{initializeComponent:t=>{t.class.add(`ta-sent`);let n=e({initializeComponent:t=>{t.bindings.list(()=>r&&r.sent!==null&&r.sent!==void 0?r.sent:[],t=>e(`li`,{indexkey:()=>t.id,initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`text`)},__childExpr:()=>t.text});n.controls.add(r)}}))}});t.controls.add(n)}},1);t.controls.add(n);let i=e(d,{label:`Message`,helpText:`Ctrl+Enter sends.`,autoGrow:!0,rows:1,maxRows:4,onEnter:e=>a(e.value),stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>r.message,e=>{let t=r;t!=null&&typeof t.message!=`function`&&(t.message=e)})}},childs:[]});t.controls.add(i)}}})}function _(){let i=t({comment:`MotifJS keeps the DOM it builds.`,log:``}),a=0,o=null,s=()=>{let e=new d({label:`Note ${++a}`,rows:2,autoGrow:!0,maxRows:5,clearButton:!0});e.onValueChanged(t=>i.log=`${e.label}: ${t.value.split(`
`).length} line(s)`),o?.controls.add(e),e.focus()};return n({initializeComponent:t=>{{let n=e(d,{label:`&Comment`,helpText:()=>`${i.comment.length} characters`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.comment,e=>{let t=i;t!=null&&typeof t.comment!=`function`&&(t.comment=e)})}},childs:[]});t.controls.add(n);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a note programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`ta-log`),e.bindings.method(()=>i.log)}},1)]});t.controls.add(a);let c=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>o=e,runover:{},childs:[]});t.controls.add(c)}}})}var v=[`top`,`side`,`floating`,`hidden`];function y(){let i=t({labelMode:`top`});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Label mode`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>v??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.labelMode===t?`solid`:`ghost`,"aria-pressed":()=>i.labelMode===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.labelMode=t)}},childs:[]}))}})]});t.controls.add(n);let a=e(d,{label:`Address`,labelMode:()=>i.labelMode,rows:2,runover:{},childs:[]});t.controls.add(a)}}})}function b(){let n=t({lang:`en`}),a=()=>{n.lang=n.lang===`en`?`tr`:`en`,i.use(n.lang)};return e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:()=>n.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The clear button reads `)}},1);t.controls.add(n);let r=e(`output`,{initializeComponent:e=>{e.bindings.method(()=>p.strings.clear)}},1);t.controls.add(r)}},1)]})}var x=[`none`,`vertical`,`both`];function S(){let i=t({resize:`vertical`});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Resize`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>x??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.resize===t?`solid`:`ghost`,"aria-pressed":()=>i.resize===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.resize=t)}},childs:[]}))}})]});t.controls.add(n);let a=e(d,{label:`Notes`,resize:()=>i.resize,rows:4,runover:{},childs:[]});t.controls.add(a)}}})}var C=`Line one of the terms.
Line two of the terms.`;function w(){let i=t({editing:!0});return n({initializeComponent:t=>{{let n=e(r,{text:`Toggle`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.editing=!i.editing)}},childs:[]});t.controls.add(n);let a=e(d,{label:`Terms`,readOnly:()=>!i.editing,value:C,rows:2,runover:{},childs:[]});t.controls.add(a);let o=e(d,{label:`Reason`,required:!0,enabled:()=>i.editing,rows:2,runover:{},childs:[]});t.controls.add(o)}}})}var T=u(Object.assign({"./examples/AutoGrow.tsx":`import { reactive } from '@motifx/core';\r
import { TextArea } from '@motifx-community/ui';\r
\r
/** A box that grows with the text from two lines to six, then scrolls. */\r
export default function AutoGrow() {\r
  const s = reactive({ story: '' });\r
  return <TextArea label="Story" autoGrow minRows={2} maxRows={6} placeholder="Type a few lines…" x-model={() => s.story} stretch />;\r
}\r
`,"./examples/CounterAndLimits.tsx":`import { reactive } from '@motifx/core';\r
import { TextArea } from '@motifx-community/ui';\r
\r
/** A limit while typing, a minimum checked on leaving, a counter and a clear button. */\r
export default function CounterAndLimits() {\r
  const s = reactive({ bio: '' });\r
  return <TextArea label="Bio" maxLength={160} minLength={10} showCounter clearButton x-model={() => s.bio} stretch />;\r
}\r
`,"./examples/CtrlEnter.tsx":`import { reactive } from '@motifx/core';\r
import { TextArea } from '@motifx-community/ui';\r
\r
/** A message box: Enter starts a new line, Ctrl+Enter sends. */\r
export default function CtrlEnter() {\r
  const s = reactive({ message: '', sent: [] as { id: number; text: string }[] });\r
  let sentCount = 0;\r
\r
  const send = (text: string) => {\r
    if (!text.trim()) return;\r
    s.sent.push({ id: ++sentCount, text });\r
    s.message = '';\r
  };\r
\r
  return (\r
    <>\r
      <ul class="ta-sent">\r
        {s.sent.map((m) => (\r
          <li key={m.id}>{m.text}</li>\r
        ))}\r
      </ul>\r
      <TextArea label="Message" helpText="Ctrl+Enter sends." autoGrow rows={1} maxRows={4} x-model={() => s.message} onEnter={(e) => send(e.value)} stretch />\r
    </>\r
  );\r
}\r
`,"./examples/LabelModes.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextArea, type FieldLabelMode } from '@motifx-community/ui';\r
\r
const MODES: FieldLabelMode[] = ['top', 'side', 'floating', 'hidden'];\r
\r
/** The label above the box, next to it, floating inside it, or only for screen readers. */\r
export default function LabelModes() {\r
  const s = reactive({ labelMode: 'top' as FieldLabelMode });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Label mode">\r
        {MODES.map((mode) => (\r
          <Button\r
            key={mode}\r
            text={mode}\r
            size="sm"\r
            variant={() => (s.labelMode === mode ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.labelMode === mode}\r
            onclick={() => (s.labelMode = mode)}\r
          />\r
        ))}\r
      </Stack>\r
      <TextArea label="Address" labelMode={() => s.labelMode} rows={2} />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the texts of every field on the page, the clear button's name included. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <span>\r
        The clear button reads <output>{() => kitTexts.strings.clear}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextArea } from '@motifx-community/ui';\r
\r
/** A textarea bound with x-model, and notes created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ comment: 'MotifJS keeps the DOM it builds.', log: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const note = new TextArea({ label: \`Note \${++added}\`, rows: 2, autoGrow: true, maxRows: 5, clearButton: true });\r
    note.onValueChanged((e) => (s.log = \`\${note.label}: \${e.value.split('\\n').length} line(s)\`));\r
    host?.controls.add(note);\r
    note.focus();\r
  };\r
\r
  return (\r
    <>\r
      <TextArea label="&Comment" x-model={() => s.comment} helpText={() => \`\${s.comment.length} characters\`} stretch />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a note programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="ta-log">{() => s.log}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/Resize.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextArea, type TextAreaResize } from '@motifx-community/ui';\r
\r
const RESIZES: TextAreaResize[] = ['none', 'vertical', 'both'];\r
\r
/** Which way the user can drag the box bigger. */\r
export default function Resize() {\r
  const s = reactive({ resize: 'vertical' as TextAreaResize });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Resize">\r
        {RESIZES.map((resize) => (\r
          <Button\r
            key={resize}\r
            text={resize}\r
            size="sm"\r
            variant={() => (s.resize === resize ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.resize === resize}\r
            onclick={() => (s.resize = resize)}\r
          />\r
        ))}\r
      </Stack>\r
      <TextArea label="Notes" resize={() => s.resize} rows={4} />\r
    </>\r
  );\r
}\r
`,"./examples/States.tsx":`import { reactive } from '@motifx/core';\r
import { Button, TextArea } from '@motifx-community/ui';\r
\r
const TERMS = 'Line one of the terms.\\nLine two of the terms.';\r
\r
/** Read-only and disabled, both following state, and a required field. */\r
export default function States() {\r
  const s = reactive({ editing: true });\r
  return (\r
    <>\r
      <Button text="Toggle" variant="outline" onclick={() => (s.editing = !s.editing)} />\r
      <TextArea label="Terms" readOnly={() => !s.editing} value={TERMS} rows={2} />\r
      <TextArea label="Reason" required enabled={() => s.editing} rows={2} />\r
    </>\r
  );\r
}\r
`})),E=[[`value`,"`Bind<string>`","`''`","The text, with lines separated by `\\n`. `x-model` provides two-way binding."],[`label`,"`Bind<string>`","`''`","The field label. Writing `&Name` assigns Alt+N as the access key. This is the same property as `text`."],[`labelMode`,"`Bind<FieldLabelMode>`","`'top'`","`top`, `side`, `floating`, `hidden`."],[`placeholder`,"`Bind<string>`","`''`",`Displayed when the field is empty.`],[`rows`,"`Bind<number>`","`3`",`The number of visible lines.`],[`autoGrow`,"`Bind<boolean>`","`false`","The box adjusts to its content, from `minRows` to `maxRows` lines, and then scrolls."],[`minRows`,"`Bind<number>`","`rows`","The minimum height with `autoGrow`."],[`maxRows`,"`Bind<number | null>`","`null`","The maximum height with `autoGrow`. Without it, the box grows without limit."],[`resize`,"`Bind<TextAreaResize>`","`'vertical'`","`none`, `vertical` or `both`: the directions the user can resize the box. This is `none` while `autoGrow` is on."],[`maxLength / minLength`,"`Bind<number>`",`—`,`Length limits. Both are enforced by validation.`],[`showCounter`,"`Bind<boolean>`","`false`","Shows `12/500` below the box (`12` without `maxLength`)."],[`clearButton`,"`Bind<boolean>`","`false`",`Shows a button that clears the field. Pressing Escape also clears it.`],[`updateOn`,"`Bind<'input' | 'change'>`","`'input'`","With `change`, the value updates when the field loses focus or the user presses Ctrl+Enter."],[`selectOnFocus`,"`Bind<boolean>`","`false`",`Selects all text when the field receives focus.`],[`wrap`,"`Bind<'soft' | 'hard' | 'off'>`","`'soft'`","`off` keeps long lines on one line and scrolls horizontally."],[`helpText, hint, prefix, suffix, icon, buttons`,`see TextBox`,``,`Parts common to all fields.`],[`readOnly, required, size, variant, stretch`,`see TextBox`,``,`States and appearance common to all fields.`],[`rules, error, validateOn, validationGroup`,`see TextBox`,``,`Validation works the same way as for all fields.`],[`spellcheck, name, autocomplete`,"`Bind<…>`",`—`,"Passed to the `<textarea>`."],[`enterKeyHint`,"`Bind<EnterKeyHint>`",`—`,"What the Enter key of an on-screen keyboard says: `enter`, `done`, `go`, `next`, `previous`, `search` or `send`. It does not change what Enter does."],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],D=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`isValid, validationMessage, validating`,`read-only, reactive`,`The validation result.`],[`textAreaPart`,`read-only`,"The native `<textarea>`."],[`selectionStart, selectionEnd`,`read-only`,`Where the selection starts and ends in the text; the caret when nothing is selected.`]],O=[[`validate()`,"`Promise<boolean>`",`Validates the value and displays the result.`],[`resetValidation()`,"`void`",`Clears the results of previous validation.`],[`focus()`,"`boolean`",`Sets focus on the textarea.`],[`select()`,"`void`",`Selects all text.`],[`setSelectionRange(start, end?)`,"`void`","Selects from `start` to `end`, or puts the caret at `start` alone."],[`clear()`,"`void`",`Clears the field, as the clear button does.`]],k=[[`onValueChanged(e)`,"Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`."],[`onValidated(e)`,"Occurs when validation finishes. `e`: `{ valid, message, source }`."],[`onEnter(e)`,"Occurs when the user presses Ctrl+Enter (Cmd+Enter). `e`: `{ value, source, event }`."],[`oninput, onchange, onkeydown, onfocusin, onfocusout`,`DOM events from the textarea bubble up to the field.`]],A=[[`Enter`,`Inserts a new line.`],[`Ctrl + Enter, Cmd + Enter`,'Commits the value (with `updateOn="change"`) and raises `onEnter`.'],[`Escape`,"With `clearButton`, clears a field that has a value. Otherwise, the key passes to the containing window."],["Alt + key (`&Name`)",`Moves focus to the field (Control + Option + key on Apple platforms).`],[`Tab`,`Moves focus out of the field. The clear button is not a Tab stop, because Escape does the same thing.`]],j=[[`Element`,"A native `<textarea>` associated with its `<label>` through `for`."],[`Description`,"`aria-describedby` references the prefix, the suffix and the help text."],[`Errors`,'`aria-invalid="true"`. The message is a polite live region.'],[`Required check boxes`,'`aria-required="true"`. The indicator after the label is hidden from screen readers.'],[`Ctrl + Enter`,`If Ctrl+Enter sends something, mention it in the label or help text, as the example above does.`]],M=[[`.mx-field.mx-text-area`,"The field. `data-resize`, `data-auto-grow` and the field attributes (`data-size`, `data-variant`, `data-label-mode`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`)."],[`.mx-field__box`,`The box, which carries the resize grip.`],[`.mx-field__input.mx-text-area__input`,`The textarea.`],[`.mx-text-area__clear`,`The clear button.`],[`.mx-field__message, .mx-field__counter`,`Help text below the box.`]];function N(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`A multi-line text input. The box can grow with its content or be resized by the user, and it supports a character counter, a clear button and Ctrl+Enter to submit, along with the label, help text and validation common to all fields.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { TextArea, type TextAreaProps } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the text. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`grow`,title:`Auto-grow`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"With `autoGrow`, the box adjusts to its content. It stays between `minRows` and `maxRows` lines and scrolls beyond that. When the box gets narrower, text wraps onto more lines and the box grows accordingly.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`AutoGrow.tsx`),runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`resize`,title:`Resizing`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The grip in the corner of the box lets the user resize it vertically (`vertical`, the default) or in both directions (`both`). Set `none` to disable resizing.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Resize.tsx`),stack:!0,runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`counter`,title:`Character counter and limits`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`maxLength` stops input at the limit, and `minLength` is checked when the field loses focus. `showCounter` displays the count below the box.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`CounterAndLimits.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`enter`,title:`Ctrl+Enter`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Enter starts a new line. Ctrl+Enter (Cmd+Enter on a Mac) raises `onEnter` with the value, which is the usual way to send a message or save a note.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`CtrlEnter.tsx`),stack:!0,runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(p);let v=e(a,{anchor:`label`,title:`Label`,runover:{},childs:[e(o,{files:T(`LabelModes.tsx`),stack:!0,runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(v);let x=e(a,{anchor:`states`,title:`Read-only, disabled and required`,runover:{},childs:[e(o,{files:T(`States.tsx`),runover:{},childs:[e(w,{runover:{},childs:[]})]})]});t.controls.add(x);let C=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:A,runover:{},childs:[]})]});t.controls.add(C);let N=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:j,runover:{},childs:[]})]});t.controls.add(N);let P=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The name of the clear button and the validation messages come from `uiLocale.strings`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:T(`Localization.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(P);let F=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"TextArea uses the field tokens (`field.*`, see TextBox) and has none of its own, so its first line aligns with a single-line field of the same size.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Hook`,`Description`],rows:M,runover:{},childs:[]})]});t.controls.add(F);let I=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:O,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:k,runover:{},childs:[]})]});t.controls.add(I)}}})}export{N as default};