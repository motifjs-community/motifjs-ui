import{I as e,ar as t,ir as n,n as r,or as i,rr as a}from"./next-id-sH4ItmBr.js";import{i as o,n as s,o as c,r as l,t as u}from"./docs-CYW29hXN.js";import{t as d}from"./sources-BXVvOiIY.js";import{t as f}from"./DateBox-BB05THD9.js";import{t as p}from"./Stack-DFIlUcWi.js";import{t as m}from"./ValidationGroup-B_ipgZG5.js";var h=new Date;function g(){let e=i({delivery:new Date(h.getFullYear(),h.getMonth(),h.getDate()+3),result:``}),o=0,s=null,c=()=>{let t=new f({label:`Due ${++o}`,locale:`tr-TR`,clearButton:!0});t.value=new Date(2026,9,25),t.onValueChanged(n=>e.result=`${t.label}: ${n.value?n.value.toDateString():`—`}`),s?.controls.add(t),t.focus()};return a(p,{gap:`sm`,runover:{},childs:[a(p,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[a(f,{label:`&Delivery`,clearButton:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.delivery,t=>{let n=e;n!=null&&typeof n.delivery!=`function`&&(n.delivery=t)})}},childs:[]}),a(`output`,{initializeComponent:r=>{r.class.add(`db-day`),r.bindings.ternary(()=>e.delivery,r=>{r.navigate(n({initializeComponent:n=>{n.bindings.method(()=>{try{return e.delivery.toDateString()}catch(e){t(e)}})}}))},e=>{e.navigate(a(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1)]}),a(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[a(r,{text:`Add a date box programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),a(`output`,{initializeComponent:t=>{t.class.add(`db-made`),t.bindings.method(()=>e.result)}},1)]}),a(p,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>s=e,runover:{},childs:[]})]})}var _=new Date,v=e=>new Date(_.getFullYear(),_.getMonth(),_.getDate()+e);function y(){let e=i({result:``}),t=new m,n=async()=>{let n=await t.validate();e.result=n.valid?`Booked.`:`Pick a weekday in the next 60 days.`};return a(p,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[a(f,{label:`Appointment`,required:!0,min:_,max:v(60),disabledDates:e=>e.getDay()===0||e.getDay()===6,helpText:`A weekday in the next 60 days.`,validationGroup:t,showTodayButton:!0,runover:{},childs:[]}),a(r,{text:`Check`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,n)}},childs:[]}),a(`output`,{initializeComponent:t=>{t.class.add(`db-check`),t.bindings.method(()=>e.result)}},1)]})}function b(){let e=i({trip:null});return n({initializeComponent:t=>{{let n=a(f,{label:`Türkçe`,locale:`tr-TR`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.trip,t=>{let n=e;n!=null&&typeof n.trip!=`function`&&(n.trip=t)})}},childs:[]});t.controls.add(n);let r=a(f,{label:`English (US)`,locale:`en-US`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.trip,t=>{let n=e;n!=null&&typeof n.trip!=`function`&&(n.trip=t)})}},childs:[]});t.controls.add(r);let i=a(f,{label:`日本語`,locale:`ja-JP`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.trip,t=>{let n=e;n!=null&&typeof n.trip!=`function`&&(n.trip=t)})}},childs:[]});t.controls.add(i)}}})}function x(){let t=i({lang:`en`}),n=()=>{t.lang=t.lang===`en`?`tr`:`en`,e.use(t.lang)};return a(r,{text:()=>t.lang===`en`?`Language: English`:`Dil: Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,n)}},childs:[]})}function S(){let e=i({meeting:null,alarm:null});return n({initializeComponent:t=>{{let n=a(f,{label:`Meeting`,type:`datetime`,timeStep:15,displayFormat:{dateStyle:`medium`,timeStyle:`short`},stretch:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.meeting,t=>{let n=e;n!=null&&typeof n.meeting!=`function`&&(n.meeting=t)})}},childs:[]});t.controls.add(n);let r=a(f,{label:`Alarm`,type:`time`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.alarm,t=>{let n=e;n!=null&&typeof n.alarm!=`function`&&(n.alarm=t)})}},childs:[]});t.controls.add(r)}}})}var C=d(Object.assign({"./examples/Limits.tsx":`import { reactive } from '@motifx/core';\r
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
`})),w=[[`value`,"`Bind<Date | null>`","`null`","The date. `x-model` provides two-way binding."],[`type`,"`Bind<'date' | 'time' | 'datetime'>`","`'date'`",`A date, a time of day, or both.`],[`locale`,"`Bind<string>`",`From the page`,"Sets the order of the parts (`25.10.2026`, `10/25/2026`), the month and day names, and the first day of the week."],[`min / max`,"`Bind<Date | null>`",`—`,`Limits for typing and picking, enforced by validation.`],[`disabledDates`,"`Bind<(date) => boolean>`",`—`,`Days that cannot be selected, such as weekends.`],[`displayFormat`,"`Bind<Intl.DateTimeFormatOptions | null>`",`—`,"How the value is displayed while the field is not being edited: `{ dateStyle: 'long' }`."],[`placeholder`,"`Bind<string>`","`''`",`Displayed when the field is empty and has no focus.`],[`clearButton`,"`Bind<boolean>`","`false`",`Clears the value. Escape does the same.`],[`showPickerButton`,"`Bind<boolean>`","`true`",`The button that opens the calendar or the list of times.`],[`timeStep`,"`Bind<number>`","`30`",`The interval between the times offered, in minutes.`],[`showSeconds`,"`Bind<boolean>`","`false`",`Includes seconds in the time.`],[`firstDayOfWeek, showWeekNumbers, showTodayButton`,`See Calendar`,``,`Passed to the calendar.`],[`label, helpText, required, rules, readOnly, size, variant, …`,`see TextBox`,``,`Field props shared by all editors.`]],T=[[`Digits`,`Fills in the mask and skips separators. The value changes once the date is complete and valid.`],[`Alt + Down, the button`,`Opens the calendar or the list of times, with focus on the selected day.`],[`In the calendar`,`Arrow keys, Home, End, Page Up and Page Down (with Shift, a year), and Enter to select. See Calendar.`],[`In the times`,`Up, Down, Home, End, Page Up, Page Down and Enter.`],[`Escape`,"Closes the picker. With `clearButton` and the picker closed, clears the value."]],E=[[`Field`,"A native `<input>` with its label. The format is the mask the user types into."],[`Button`,'`aria-haspopup="dialog"` and `aria-expanded`, named from `uiLocale` ("Choose date" or "Choose time").'],[`Picker`,'A `role="dialog"` containing the calendar grid (see Calendar) and a list of times (`role="listbox"`).'],[`Errors`,"A date that does not exist, falls outside `min` and `max`, or is disabled fails validation with a message from `uiLocale`."]];function D(){return n({initializeComponent:e=>{{let t=a(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=a(l,{text:"An input for a date, a time or both. Users can type through a mask in the locale's order, or pick from a calendar and a list of times. `min`, `max` and `disabledDates` apply to both methods.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=a(o,{anchor:`import`,title:`Import`,runover:{},childs:[a(c,{code:`
import { DateBox } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let r=a(o,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[a(s,{files:C(`Programmatic.tsx`),runover:{},childs:[a(g,{runover:{},childs:[]})]})]});e.controls.add(r);let i=a(o,{anchor:`locale`,title:`Locales`,runover:{},childs:[a(`p`,{initializeComponent:e=>{let t=a(l,{text:`The mask follows the locale, including the order of day, month and year and the separators. Month and day names in the calendar and the first day of the week also come from the locale.`,runover:{},childs:[]});e.controls.add(t)}},1),a(s,{files:C(`Locales.tsx`),runover:{},childs:[a(b,{runover:{},childs:[]})]})]});e.controls.add(i);let d=a(o,{anchor:`types`,title:`Time and date with time`,runover:{},childs:[a(s,{files:C(`TimeAndDate.tsx`),runover:{},childs:[a(S,{runover:{},childs:[]})]})]});e.controls.add(d);let f=a(o,{anchor:`limits`,title:`Limits and validation`,runover:{},childs:[a(s,{files:C(`Limits.tsx`),runover:{},childs:[a(y,{runover:{},childs:[]})]})]});e.controls.add(f);let p=a(o,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[a(u,{head:[`Key`,`Description`],rows:T,runover:{},childs:[]})]});e.controls.add(p);let m=a(o,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[a(u,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]})]});e.controls.add(m);let h=a(o,{anchor:`i18n`,title:`Localization`,runover:{},childs:[a(`p`,{initializeComponent:e=>{let t=a(l,{text:"Button names and messages come from `uiLocale.strings`. Dates and names come from `locale`.",runover:{},childs:[]});e.controls.add(t)}},1),a(s,{files:C(`Localization.tsx`),runover:{},childs:[a(x,{runover:{},childs:[]})]})]});e.controls.add(h);let _=a(o,{anchor:`styling`,title:`Styling`,runover:{},childs:[a(u,{head:[`Hook`,`Description`],rows:[[`.mx-date-box`,'Added to the field; `data-type="date|time|datetime"`.'],[`.mx-date-box__toggle, .mx-date-box__clear`,`The picker and clear buttons.`],[`.mx-date-box__popup, .mx-date-box__times`,`The picker and its list of times.`],[`date-box.times, date-box.popup-gap, date-box.calendar`,"The list of times (a unit: `focus`, `beside`), the space between the field and its popup, and the calendar as it appears in the popup (a place). Everything else comes from `field.*` and `calendar.*`."]],runover:{},childs:[]})]});e.controls.add(_);let v=a(o,{anchor:`api`,title:`API reference`,runover:{},childs:[a(`h3`,{initializeComponent:e=>{let t=a(l,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),a(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),a(`h3`,{initializeComponent:e=>{let t=a(l,{text:`Properties, methods, events`,runover:{},childs:[]});e.controls.add(t)}},1),a(u,{head:[`Member`,`Description`],rows:[[`unfinished`,`Indicates that the typed text is not yet a complete, valid date.`],[`opened, open(), close()`,`The picker.`],[`clear()`,`Clears the value.`],[`inputPart`,"The native `<input>`."],[`onValueChanged, onOpened, onClosed, onValidated`,`These work the same way as in DropDown and TextBox.`]],runover:{},childs:[]}),a(`p`,{initializeComponent:e=>{let t=a(l,{text:"The date helpers are shared: `datePatternOf(locale, kind)`, `dateToDigits`, `digitsToDate`.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(v)}}})}export{D as default};