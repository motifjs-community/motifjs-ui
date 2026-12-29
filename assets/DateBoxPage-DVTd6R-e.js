import{cr as e,dr as t,lr as n,n as r,ur as i,z as a}from"./next-id-BwNDjCpS.js";import{i as o,n as s,o as c,r as l,t as u}from"./docs-pZyFwwqe.js";import{t as d}from"./sources-BXVvOiIY.js";import{t as f}from"./DateBox-HizqyImy.js";import{t as p}from"./Stack-C8j7XL47.js";import{t as m}from"./ValidationGroup-CDflMFXv.js";var h=new Date;function g(){let a=t({delivery:new Date(h.getFullYear(),h.getMonth(),h.getDate()+3),result:``}),o=0,s=null,c=()=>{let e=new f({label:`Due ${++o}`,locale:`tr-TR`,clearButton:!0});e.value=new Date(2026,9,25),e.onValueChanged(t=>a.result=`${e.label}: ${t.value?t.value.toDateString():`—`}`),s?.controls.add(e),e.focus()};return e(p,{gap:`sm`,runover:{},childs:[e(p,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(f,{label:`&Delivery`,clearButton:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>a.delivery,e=>{let t=a;t!=null&&typeof t.delivery!=`function`&&(t.delivery=e)})}},childs:[]}),e(`output`,{initializeComponent:t=>{t.class.add(`db-day`),t.bindings.ternary(()=>a.delivery,e=>{e.navigate(n({initializeComponent:e=>{e.bindings.method(()=>{try{return a.delivery.toDateString()}catch(e){i(e)}})}}))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1)]}),e(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{text:`Add a date box programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`db-made`),e.bindings.method(()=>a.result)}},1)]}),e(p,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>s=e,runover:{},childs:[]})]})}var _=new Date,v=e=>new Date(_.getFullYear(),_.getMonth(),_.getDate()+e);function y(){let n=t({result:``}),i=new m,a=async()=>{let e=await i.validate();n.result=e.valid?`Booked.`:`Pick a weekday in the next 60 days.`};return e(p,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[e(f,{label:`Appointment`,required:!0,min:_,max:v(60),disabledDates:e=>e.getDay()===0||e.getDay()===6,helpText:`A weekday in the next 60 days.`,validationGroup:i,showTodayButton:!0,runover:{},childs:[]}),e(r,{text:`Check`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`db-check`),e.bindings.method(()=>n.result)}},1)]})}function b(){let r=t({trip:null});return n({initializeComponent:t=>{{let n=e(f,{label:`Türkçe`,locale:`tr-TR`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.trip,e=>{let t=r;t!=null&&typeof t.trip!=`function`&&(t.trip=e)})}},childs:[]});t.controls.add(n);let i=e(f,{label:`English (US)`,locale:`en-US`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.trip,e=>{let t=r;t!=null&&typeof t.trip!=`function`&&(t.trip=e)})}},childs:[]});t.controls.add(i);let a=e(f,{label:`日本語`,locale:`ja-JP`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.trip,e=>{let t=r;t!=null&&typeof t.trip!=`function`&&(t.trip=e)})}},childs:[]});t.controls.add(a)}}})}function x(){let n=t({lang:`en`}),i=()=>{n.lang=n.lang===`en`?`tr`:`en`,a.use(n.lang)};return e(r,{text:()=>n.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,i)}},childs:[]})}function S(){let r=t({meeting:null,alarm:null});return n({initializeComponent:t=>{{let n=e(f,{label:`Meeting`,type:`datetime`,timeStep:15,displayFormat:{dateStyle:`medium`,timeStyle:`short`},stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>r.meeting,e=>{let t=r;t!=null&&typeof t.meeting!=`function`&&(t.meeting=e)})}},childs:[]});t.controls.add(n);let i=e(f,{label:`Alarm`,type:`time`,runover:{initializeComponent:e=>{e.bindings.model(()=>r.alarm,e=>{let t=r;t!=null&&typeof t.alarm!=`function`&&(t.alarm=e)})}},childs:[]});t.controls.add(i)}}})}var C=d(Object.assign({"./examples/Limits.tsx":`import { reactive } from '@motifx/core';\r
import { Button, DateBox, Stack, ValidationGroup } from '@motifx-community/ui';\r
\r
const today = new Date();\r
const inDays = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);\r
\r
/** A required weekday in the next 60 days: \`min\`, \`max\` and \`disabledDates\` limit typing and picking, a group checks it. */\r
export default function Limits() {\r
  const s = reactive({ result: '' });\r
  const group = new ValidationGroup();\r
\r
  const check = async () => {\r
    const result = await group.validate();\r
    s.result = result.valid ? 'Booked.' : 'Pick a weekday in the next 60 days.';\r
  };\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="control">\r
      <DateBox\r
        label="Appointment"\r
        required\r
        min={today}\r
        max={inDays(60)}\r
        disabledDates={(d: Date) => d.getDay() === 0 || d.getDay() === 6}\r
        helpText="A weekday in the next 60 days."\r
        validationGroup={group}\r
        showTodayButton\r
      />\r
      <Button text="Check" variant="outline" onclick={check} />\r
      <output class="db-check">{() => s.result}</output>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Locales.tsx":`import { reactive } from '@motifx/core';\r
import { DateBox } from '@motifx-community/ui';\r
\r
/** One date in three locales: each types and shows it in its own order and separators. */\r
export default function Locales() {\r
  const s = reactive({ trip: null as Date | null });\r
  return (\r
    <>\r
      <DateBox label="Türkçe" locale="tr-TR" x-model={() => s.trip} />\r
      <DateBox label="English (US)" locale="en-US" x-model={() => s.trip} />\r
      <DateBox label="日本語" locale="ja-JP" x-model={() => s.trip} />\r
    </>\r
  );\r
}\r
`,"./examples/Localization.tsx":`import { reactive } from '@motifx/core';\r
import { Button, uiLocale } from '@motifx-community/ui';\r
\r
/** Switches the button names and messages of every date box on the page. */\r
export default function Localization() {\r
  const s = reactive({ lang: 'en' });\r
  const toggle = () => {\r
    s.lang = s.lang === 'en' ? 'tr' : 'en';\r
    void uiLocale.use(s.lang);\r
  };\r
  return <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />;\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, DateBox, Stack } from '@motifx-community/ui';\r
\r
const today = new Date();\r
\r
/** A date box bound with x-model, and date boxes created with \`new\`, given a value and added programmatically. */\r
export default function Programmatic() {\r
  const order = reactive({ delivery: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3) as Date | null, result: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const due = new DateBox({ label: \`Due \${++added}\`, locale: 'tr-TR', clearButton: true });\r
    due.value = new Date(2026, 9, 25);\r
    due.onValueChanged((e) => (order.result = \`\${due.label}: \${e.value ? e.value.toDateString() : '—'}\`));\r
    host?.controls.add(due);\r
    due.focus();\r
  };\r
\r
  return (\r
    <Stack gap="sm">\r
      <Stack orientation="horizontal" wrap align="control">\r
        <DateBox label="&Delivery" x-model={() => order.delivery} clearButton />\r
        <output class="db-day">{() => (order.delivery ? order.delivery.toDateString() : '—')}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a date box programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="db-made">{() => order.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/TimeAndDate.tsx":`import { reactive } from '@motifx/core';\r
import { DateBox } from '@motifx-community/ui';\r
\r
/** A date with a time in steps of 15 minutes, and a time alone. */\r
export default function TimeAndDate() {\r
  const s = reactive({ meeting: null as Date | null, alarm: null as Date | null });\r
  return (\r
    <>\r
      <DateBox label="Meeting" type="datetime" timeStep={15} displayFormat={{ dateStyle: 'medium', timeStyle: 'short' }} x-model={() => s.meeting} stretch />\r
      <DateBox label="Alarm" type="time" x-model={() => s.alarm} />\r
    </>\r
  );\r
}\r
`})),w=[[`value`,"`Bind<Date | null>`","`null`","The date. `x-model` provides two-way binding."],[`type`,"`Bind<'date' | 'time' | 'datetime'>`","`'date'`",`A date, a time of day, or both.`],[`locale`,"`Bind<string>`",`From the page`,"Sets the order of the parts (`25.10.2026`, `10/25/2026`), the month and day names, and the first day of the week."],[`min / max`,"`Bind<Date | null>`",`—`,`Limits for typing and picking, enforced by validation.`],[`disabledDates`,"`Bind<(date) => boolean>`",`—`,`Days that cannot be selected, such as weekends.`],[`displayFormat`,"`Bind<Intl.DateTimeFormatOptions | null>`",`—`,"How the value is displayed while the field is not being edited: `{ dateStyle: 'long' }`."],[`placeholder`,"`Bind<string>`","`''`",`Displayed when the field is empty and has no focus.`],[`clearButton`,"`Bind<boolean>`","`false`",`Clears the value. Escape does the same.`],[`showPickerButton`,"`Bind<boolean>`","`true`",`The button that opens the calendar or the list of times.`],[`timeStep`,"`Bind<number>`","`30`",`The interval between the times offered, in minutes.`],[`showSeconds`,"`Bind<boolean>`","`false`",`Includes seconds in the time.`],[`firstDayOfWeek, showWeekNumbers, showTodayButton`,`See Calendar`,``,`Passed to the calendar.`],[`label, helpText, required, rules, readOnly, size, variant, …`,`see TextBox`,``,`Field props shared by all editors.`]],T=[[`Digits`,`Fills in the mask and skips separators. The value changes once the date is complete and valid.`],[`Alt + Down, the button`,`Opens the calendar or the list of times, with focus on the selected day.`],[`In the calendar`,`Arrow keys, Home, End, Page Up and Page Down (with Shift, a year), and Enter to select. See Calendar.`],[`In the times`,`Up, Down, Home, End, Page Up, Page Down and Enter.`],[`Escape`,"Closes the picker. With `clearButton` and the picker closed, clears the value."]],E=[[`Field`,"A native `<input>` with its label. The format is the mask the user types into."],[`Button`,'`aria-haspopup="dialog"` and `aria-expanded`, named from `uiLocale` ("Choose date" or "Choose time").'],[`Picker`,'A `role="dialog"` containing the calendar grid (see Calendar) and a list of times (`role="listbox"`).'],[`Errors`,"A date that does not exist, falls outside `min` and `max`, or is disabled fails validation with a message from `uiLocale`."]];function D(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(l,{text:"An input for a date, a time or both. Users can type through a mask in the locale's order, or pick from a calendar and a list of times. `min`, `max` and `disabledDates` apply to both methods.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(o,{anchor:`import`,title:`Import`,runover:{},childs:[e(c,{code:`
import { DateBox } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(o,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(s,{files:C(`Programmatic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(o,{anchor:`locale`,title:`Locales`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:`The mask follows the locale, including the order of day, month and year and the separators. Month and day names in the calendar and the first day of the week also come from the locale.`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{files:C(`Locales.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(a);let d=e(o,{anchor:`types`,title:`Time and date with time`,runover:{},childs:[e(s,{files:C(`TimeAndDate.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(o,{anchor:`limits`,title:`Limits and validation`,runover:{},childs:[e(s,{files:C(`Limits.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(o,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(u,{head:[`Key`,`Description`],rows:T,runover:{},childs:[]})]});t.controls.add(p);let m=e(o,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(u,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]})]});t.controls.add(m);let h=e(o,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"Button names and messages come from `uiLocale.strings`. Dates and names come from `locale`.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{files:C(`Localization.tsx`),runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(h);let _=e(o,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(u,{head:[`Hook`,`Description`],rows:[[`.mx-date-box`,'Added to the field; `data-type="date|time|datetime"`.'],[`.mx-date-box__toggle, .mx-date-box__clear`,`The picker and clear buttons.`],[`.mx-date-box__popup, .mx-date-box__times`,`The picker and its list of times.`],[`date-box.times, date-box.popup-gap, date-box.calendar`,"The list of times (a unit: `focus`, `beside`), the space between the field and its popup, and the calendar as it appears in the popup (a place). Everything else comes from `field.*` and `calendar.*`."]],runover:{},childs:[]})]});t.controls.add(_);let v=e(o,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Properties, methods, events`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Member`,`Description`],rows:[[`unfinished`,`Indicates that the typed text is not yet a complete, valid date.`],[`opened, open(), close()`,`The picker.`],[`clear()`,`Clears the value.`],[`inputPart`,"The native `<input>`."],[`onValueChanged, onOpened, onClosed, onValidated`,`These work the same way as in DropDown and TextBox.`]],runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(l,{text:"The date helpers are shared: `datePatternOf(locale, kind)`, `dateToDigits`, `digitsToDate`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(v)}}})}export{D as default};