import{cr as e,dr as t,lr as n,n as r,z as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./NumberBox-f21iY_US.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./kit-texts-D59sa6Q8.js";var m=e=>e===null?`null`:String(e);function h(){let r=t({weight:72.456});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Weight`,decimals:1,step:.1,suffix:`kg`,locale:`en`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.weight,e=>{let t=r;t!=null&&typeof t.weight!=`function`&&(t.weight=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-weight`),e.bindings.method(()=>`value: ${m(r.weight)}`)}},1)]});t.controls.add(n);let i=e(d,{label:`Guests`,min:1,allowEmpty:!1,locale:`en`,value:2,runover:{},childs:[]});t.controls.add(i)}}})}var g=e=>e===null?`null`:String(e);function _(){let r=t({price:1234.5,share:.125,dollars:99.99});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Price`,locale:`tr-TR`,min:0,format:{style:`currency`,currency:`TRY`},runover:{initializeComponent:e=>{e.bindings.model(()=>r.price,e=>{let t=r;t!=null&&typeof t.price!=`function`&&(t.price=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-price`),e.bindings.method(()=>`value: ${g(r.price)}`)}},1)]});t.controls.add(n);let i=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Share`,locale:`en`,min:0,max:1,step:.01,format:{style:`percent`,maximumFractionDigits:1},runover:{initializeComponent:e=>{e.bindings.model(()=>r.share,e=>{let t=r;t!=null&&typeof t.share!=`function`&&(t.share=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-share`),e.bindings.method(()=>`value: ${g(r.share)}`)}},1)]});t.controls.add(i);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Amount`,locale:`en-US`,format:{style:`currency`,currency:`USD`},runover:{initializeComponent:e=>{e.bindings.model(()=>r.dollars,e=>{let t=r;t!=null&&typeof t.dollars!=`function`&&(t.dollars=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.bindings.method(()=>`value: ${g(r.dollars)}`)}},1)]});t.controls.add(a)}}})}var v=e=>e===null?`null`:String(e);function y(){let i=t({quantity:3,log:``}),a=0,o=null,s=()=>{let e=new d({label:`Count ${++a}`,min:0,max:10,value:5,locale:`en`});e.onValueChanged(t=>i.log=`${e.label}: ${v(t.value)}`),o?.controls.add(e),e.stepUp(),e.focus()};return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`&Quantity`,min:1,max:99,locale:`en`,runover:{initializeComponent:e=>{e.bindings.model(()=>i.quantity,e=>{let t=i;t!=null&&typeof t.quantity!=`function`&&(t.quantity=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-quantity`),e.bindings.method(()=>`value: ${v(i.quantity)}`)}},1)]});t.controls.add(n);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a field programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-log`),e.bindings.method(()=>i.log)}},1)]});t.controls.add(a);let c=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>o=e,runover:{},childs:[]});t.controls.add(c)}}})}function b(){let n=t({lang:`en`}),a=()=>{n.lang=n.lang===`en`?`tr`:`en`,i.use(n.lang)};return e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:()=>n.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The up button reads `)}},1);t.controls.add(n);let r=e(`output`,{initializeComponent:e=>{e.class.add(`nb-increase`),e.bindings.method(()=>p.strings.increase)}},1);t.controls.add(r)}},1)]})}function x(){let r=t({score:50,age:null});return n({initializeComponent:t=>{{let n=e(d,{label:`Score`,min:0,max:100,locale:`en`,helpText:`Try 250.`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.score,e=>{let t=r;t!=null&&typeof t.score!=`function`&&(t.score=e)})}},childs:[]});t.controls.add(n);let i=e(d,{label:`Age`,min:18,max:120,clamp:!1,locale:`en`,helpText:`Try 12.`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.age,e=>{let t=r;t!=null&&typeof t.age!=`function`&&(t.age=e)})}},childs:[]});t.controls.add(i)}}})}var S=[`stacked`,`inline`];function C(){let i=t({seats:2,layout:`stacked`,spin:!0});return n({initializeComponent:t=>{{let n=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`Spin buttons`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>S??[],t=>e(r,{indexkey:()=>t,text:t,size:`sm`,variant:()=>i.spin&&i.layout===t?`solid`:`ghost`,"aria-pressed":()=>i.spin&&i.layout===t,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{i.layout=t,i.spin=!0})}},childs:[]}))}}),e(r,{text:`none`,size:`sm`,variant:()=>i.spin?`ghost`:`solid`,"aria-pressed":()=>!i.spin,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.spin=!1)}},childs:[]})]});t.controls.add(n);let a=e(d,{label:`Seats`,min:1,max:9,locale:`en`,spinLayout:()=>i.layout,showSpinButtons:()=>i.spin,runover:{initializeComponent:e=>{e.bindings.model(()=>i.seats,e=>{let t=i;t!=null&&typeof t.seats!=`function`&&(t.seats=e)})}},childs:[]});t.controls.add(a)}}})}var w=e=>e===null?`null`:String(e);function T(){let n=t({rate:.1});return e(f,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(d,{label:`Rate`,step:.1,min:0,max:5,wheel:!0,locale:`en`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.rate,e=>{let t=n;t!=null&&typeof t.rate!=`function`&&(t.rate=e)})}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`nb-rate`),e.bindings.method(()=>`value: ${w(n.rate)}`)}},1)]})}var E=u(Object.assign({"./examples/DecimalsAndEmpty.tsx":`import { reactive } from '@motifx/core';\r
import { NumberBox, Stack } from '@motifx-community/ui';\r
\r
const show = (value: number | null) => (value === null ? 'null' : String(value));\r
\r
/** Rounding to one decimal, and a field that cannot stay empty. */\r
export default function DecimalsAndEmpty() {\r
  const s = reactive({ weight: 72.456 as number | null });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Weight" decimals={1} step={0.1} suffix="kg" locale="en" x-model={() => s.weight} />\r
        <output class="nb-weight">{() => \`value: \${show(s.weight)}\`}</output>\r
      </Stack>\r
      <NumberBox label="Guests" min={1} allowEmpty={false} locale="en" value={2} />\r
    </>\r
  );\r
}\r
`,"./examples/Format.tsx":`import { reactive } from '@motifx/core';\r
import { NumberBox, Stack } from '@motifx-community/ui';\r
\r
const show = (value: number | null) => (value === null ? 'null' : String(value));\r
\r
/** A Turkish lira price, a percent edited as shown, and US dollars. */\r
export default function Format() {\r
  const s = reactive({ price: 1234.5 as number | null, share: 0.125 as number | null, dollars: 99.99 as number | null });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Price" locale="tr-TR" min={0} format={{ style: 'currency', currency: 'TRY' }} x-model={() => s.price} />\r
        <output class="nb-price">{() => \`value: \${show(s.price)}\`}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Share" locale="en" min={0} max={1} step={0.01} format={{ style: 'percent', maximumFractionDigits: 1 }} x-model={() => s.share} />\r
        <output class="nb-share">{() => \`value: \${show(s.share)}\`}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="Amount" locale="en-US" format={{ style: 'currency', currency: 'USD' }} x-model={() => s.dollars} />\r
        <output>{() => \`value: \${show(s.dollars)}\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** Switches the names of the spin buttons and the range messages. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />\r
      <span>\r
        The up button reads <output class="nb-increase">{() => kitTexts.strings.increase}</output>\r
      </span>\r
    </Stack>\r
  );\r
}\r
`,"./examples/MinMaxClamp.tsx":`import { reactive } from '@motifx/core';\r
import { NumberBox } from '@motifx-community/ui';\r
\r
/** A value brought inside its bounds, and one left as typed for the range check to report. */\r
export default function MinMaxClamp() {\r
  const s = reactive({ score: 50 as number | null, age: null as number | null });\r
  return (\r
    <>\r
      <NumberBox label="Score" min={0} max={100} locale="en" x-model={() => s.score} helpText="Try 250." />\r
      <NumberBox label="Age" min={18} max={120} clamp={false} locale="en" x-model={() => s.age} helpText="Try 12." />\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, NumberBox, Stack } from '@motifx-community/ui';\r
\r
const show = (value: number | null) => (value === null ? 'null' : String(value));\r
\r
/** A field bound to a number with x-model, and fields created with \`new\` and stepped programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ quantity: 3 as number | null, log: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const box = new NumberBox({ label: \`Count \${++added}\`, min: 0, max: 10, value: 5, locale: 'en' });\r
    box.onValueChanged((e) => (s.log = \`\${box.label}: \${show(e.value)}\`));\r
    host?.controls.add(box);\r
    box.stepUp();\r
    box.focus();\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="control">\r
        <NumberBox label="&Quantity" min={1} max={99} locale="en" x-model={() => s.quantity} />\r
        <output class="nb-quantity">{() => \`value: \${show(s.quantity)}\`}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a field programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="nb-log">{() => s.log}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/SpinButtons.tsx":`import { reactive } from '@motifx/core';\r
import { Button, NumberBox, Stack, type SpinLayout } from '@motifx-community/ui';\r
\r
const LAYOUTS: SpinLayout[] = ['stacked', 'inline'];\r
\r
/** Spin buttons on top of each other, side by side, or none. */\r
export default function SpinButtons() {\r
  const s = reactive({ seats: 2 as number | null, layout: 'stacked' as SpinLayout, spin: true });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Spin buttons">\r
        {LAYOUTS.map((layout) => (\r
          <Button\r
            key={layout}\r
            text={layout}\r
            size="sm"\r
            variant={() => (s.spin && s.layout === layout ? 'solid' : 'ghost')}\r
            aria-pressed={() => s.spin && s.layout === layout}\r
            onclick={() => {\r
              s.layout = layout;\r
              s.spin = true;\r
            }}\r
          />\r
        ))}\r
        <Button text="none" size="sm" variant={() => (s.spin ? 'ghost' : 'solid')} aria-pressed={() => !s.spin} onclick={() => (s.spin = false)} />\r
      </Stack>\r
      <NumberBox label="Seats" min={1} max={9} locale="en" spinLayout={() => s.layout} showSpinButtons={() => s.spin} x-model={() => s.seats} />\r
    </>\r
  );\r
}\r
`,"./examples/Steps.tsx":`import { reactive } from '@motifx/core';\r
import { NumberBox, Stack } from '@motifx-community/ui';\r
\r
const show = (value: number | null) => (value === null ? 'null' : String(value));\r
\r
/** A step of 0.1 without float noise, and the mouse wheel stepping while the field has focus. */\r
export default function Steps() {\r
  const s = reactive({ rate: 0.1 as number | null });\r
  return (\r
    <Stack orientation="horizontal" wrap align="control">\r
      <NumberBox label="Rate" step={0.1} min={0} max={5} wheel locale="en" x-model={() => s.rate} />\r
      <output class="nb-rate">{() => \`value: \${show(s.rate)}\`}</output>\r
    </Stack>\r
  );\r
}\r
`})),D=[[`value`,"`Bind<number | null>`","`null`","The number, or `null` when empty. `x-model` provides two-way binding."],[`min / max`,"`Bind<number | null>`","`null`","The limits. Steps stop there, Home and End go there, entered values are kept inside (see `clamp`), and the range is validated."],[`step`,"`Bind<number>`","`1`",`The amount added by the arrow keys, the spin buttons and the wheel.`],[`largeStep`,"`Bind<number>`","10 × `step`",`The amount added by PageUp and PageDown.`],[`showSpinButtons`,"`Bind<boolean>`","`true`",`Shows up and down buttons in the box.`],[`spinLayout`,"`Bind<SpinLayout>`","`'stacked'`","`stacked` shows arrows on top of each other, and `inline` shows − and + side by side."],[`wheel`,"`Bind<boolean>`","`false`",`The mouse wheel changes the value while the field has focus.`],[`format`,"`Bind<Intl.NumberFormatOptions>`","`{}`","The display format without focus: `{ style: 'currency', currency: 'TRY' }`, `{ style: 'percent' }`, `{ minimumFractionDigits: 2 }`…"],[`locale`,"`Bind<string>`","The page `lang`",`The locale of the format and of the input.`],[`decimals`,"`Bind<number | null>`","`null`",`The number of digits after the decimal point. Every value is rounded to this precision (half away from zero) regardless of its source, and displayed with exactly that many digits while the field is not being edited.`],[`clamp`,"`Bind<boolean>`","`true`","Brings a value outside `min` and `max` into range when entered. `false` leaves it to the range validation."],[`allowEmpty`,"`Bind<boolean>`","`true`","An empty field is `null`. `false` replaces it with `min` (or 0) when the field loses focus."],[`updateOn`,"`Bind<'input' | 'change'>`","`'input'`","With `input`, the value updates as soon as the text is a complete number in range. With `change`, it updates when the field loses focus or the user presses Enter."],[`placeholder`,"`Bind<string>`","`''`",`Displayed when the field is empty.`],[`selectOnFocus`,"`Bind<boolean>`","`false`",`Selects all text when the field receives focus.`],[`align`,"`Bind<'start' | 'center' | 'end'>`","`'start'`",`Text alignment.`],[`label, labelMode, helpText, hint, prefix, suffix, icon, buttons`,`see TextBox`,``,`Parts common to all fields.`],[`readOnly, required, size, variant, stretch`,`see TextBox`,``,`States and appearance common to all fields.`],[`rules, error, validateOn, validationGroup`,`see TextBox`,``,`Validation works the same way as for all fields.`],[`name, autocomplete`,"`Bind<string>`","—, `'off'`","Passed to the `<input>`."],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],O=[[`every prop above`,`read/write, reactive`,"Accepts a value or a function, the same as the prop. `locale` returns the locale in use."],[`formattedValue`,`read-only, reactive`,"The value as displayed without focus, or `''` when empty."],[`isValid, validationMessage, validating`,`read-only, reactive`,`The validation result.`],[`inputPart`,`read-only`,"The native `<input>`."]],k=[[`stepUp(times = 1)`,"`void`","Adds `step` × `times`, kept within `min` and `max`."],[`stepDown(times = 1)`,"`void`","Subtracts `step` × `times`."],[`validate()`,"`Promise<boolean>`",`Validates the value and displays the result.`],[`resetValidation()`,"`void`",`Clears the results of previous validation.`],[`focus()`,"`boolean`",`Sets focus on the input.`],[`select()`,"`void`",`Selects all text.`],[`typeText(text)`,"`void`","Puts `text` in the field as if the user typed it; characters a number is not written with are not taken."]],A=[[`onValueChanged(e)`,"Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`. A held spin button reports every step."],[`onValidated(e)`,"Occurs when validation finishes. `e`: `{ valid, message, source }`."],[`onEnter(e)`,"Occurs when the user presses Enter. `e`: `{ value, source, event }`."]],j=[[`Up / Down arrow`,"Adds or subtracts `step`."],[`PageUp / PageDown`,"Adds or subtracts `largeStep`."],[`Home / End`,"Goes to `min` or `max` when set. Otherwise, moves the caret."],[`Enter`,"Commits the typed text, rounded and within range, and raises `onEnter`."],[`Mouse wheel`,"With `wheel`, changes the value by one step while the field has focus."],["Alt + key (`&Name`)",`Moves focus to the field (Control + Option + key on Apple platforms).`]],M=[[`Role`,'`spinbutton` on a text `<input inputmode="decimal">`, so phones show a numeric keyboard and any locale can be typed.'],[`Value`,"`aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-valuetext` with the formatted value (`₺1.234,50`)."],[`Spin buttons`,"Named “Increase” and “Decrease” from `uiLocale`. They are not Tab stops, because the arrow keys do the same thing."],[`Errors`,'`aria-invalid="true"`. The message is a polite live region.']],N=[[`.mx-field.mx-number-box`,"The field. `data-spin` while spin buttons are shown, plus the field attributes."],[`.mx-number-box__spin`,'The spin buttons; `data-layout="stacked" | "inline"`.'],[`.mx-number-box__step`,'One spin button; `data-step="up" | "down"`.']],P=[[`number-box.spin, number-box.step, number-box.glyph`,"Units: the spin button group (`stacked`, `inline`, `disabled`), each step (`up`, `down`, `next`, `hover`, `pressed`, `disabled`) and its glyph."],[`number-box.spin-layout, number-box.spin-order`,`Where the steps are placed (stacked at the end, or one on each side) and their order.`],[`number-box.spin-inset`,`The space above and below stacked spin buttons.`],[`field.*`,`Everything else works as in TextBox.`]];function F(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`A numeric input with arrow key support, PageUp and PageDown, spin buttons that repeat while held, min and max limits, exact decimal stepping, display formats such as currency and percent, and locale-aware input.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { NumberBox, type NumberBoxProps } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`x-model` binds a number (`null` when empty). When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`steps`,title:`Steps and keyboard input`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Up and Down add `step`, PageUp and PageDown add `largeStep` (10 × `step` by default), and Home and End go to `min` and `max`. Steps are calculated on the decimal digits, so 0.1 + 0.2 equals 0.3. With `wheel`, the mouse wheel changes the value while the field has focus.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`Steps.tsx`),runover:{},childs:[e(T,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`spin`,title:`Spin buttons`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Clicking a spin button changes the value by one step. Holding it repeats until the button is released or a limit is reached. The buttons can be `stacked`, `inline` or hidden.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`SpinButtons.tsx`),stack:!0,runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`format`,title:`Format and locale`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Without focus, the value is displayed through `Intl.NumberFormat` using `format` and `locale` (the page `lang` by default). With focus, it switches to a plain number for editing. Input is parsed in the same locale: `1.234,5` in Turkish and `1,234.5` in English. A `.` also works as the decimal point where it cannot be a group separator. A percent is edited as displayed, so 0.125 is entered as 12.5.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`Format.tsx`),stack:!0,runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`range`,title:`Min, max and clamping`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"A value outside `min` and `max` is brought into range when the field loses focus. With `clamp={false}`, it stays as typed and the range validation reports it.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`MinMaxClamp.tsx`),runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(a,{anchor:`decimals`,title:`Decimals and empty values`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`decimals` rounds every value, whether set in code or entered by the user, and displays exactly that many digits while the field is not being edited (`72.50`). `format` can override how they are displayed. An empty field is `null`. With `allowEmpty={false}`, it receives `min` (or 0) when it loses focus.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`DecimalsAndEmpty.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(m);let g=e(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(l,{head:[`Key`,`Description`],rows:j,runover:{},childs:[]})]});t.controls.add(g);let v=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:M,runover:{},childs:[]})]});t.controls.add(v);let S=e(a,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"The spin button names and range messages come from `uiLocale.strings`. Numbers follow `locale`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{files:E(`Localization.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(S);let w=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:N,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:P,runover:{},childs:[]})]});t.controls.add(w);let F=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Property`,`Access`,`Description`],rows:O,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Method`,`Returns`,`Description`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Event`,`When`],rows:A,runover:{},childs:[]})]});t.controls.add(F)}}})}export{F as default};