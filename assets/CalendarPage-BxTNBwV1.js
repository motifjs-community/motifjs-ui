import{er as e,n as t,nr as n,rr as r,tr as i}from"./next-id-CYBuPU0a.js";import{t as a}from"./Calendar-BX1y1VZG.js";import{t as o}from"./Stack-B4tMrwbN.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-DzjEcYzO.js";import{t as f}from"./sources-BXVvOiIY.js";var p=`import { Calendar } from '@motifx-community/ui';\r
\r
/** No day before today and no Sunday, in Turkish. */\r
export default function Limits() {\r
  return <Calendar min={new Date()} disabledDates={(d: Date) => d.getDay() === 0} locale="tr-TR" />;\r
}\r
`,m=`import { reactive } from '@motifx/core';\r
import { Button, Calendar, Stack } from '@motifx-community/ui';\r
\r
/** A calendar bound with x-model, and calendars created with \`new\`, added programmatically and moved to a month. */\r
export default function Programmatic() {\r
  const form = reactive({ day: new Date() as Date | null, result: '' });\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const calendar = new Calendar({ locale: 'tr-TR' });\r
    calendar.onValueChanged((e) => (form.result = e.value ? e.value.toDateString() : '—'));\r
    host?.controls.add(calendar);\r
    calendar.goTo(new Date(2027, 0, 1));\r
  };\r
\r
  return (\r
    <Stack gap="sm" align="start">\r
      <Calendar x-model={() => form.day} showWeekNumbers showTodayButton />\r
      <output class="cal-day">{() => (form.day ? form.day.toDateString() : '—')}</output>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a calendar programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="cal-made">{() => form.result}</output>\r
      </Stack>\r
      <Stack orientation="horizontal" wrap align="center" ref={(c: Stack) => (host = c)} />\r
    </Stack>\r
  );\r
}\r
`,h=`import { reactive } from '@motifx/core';\r
import { Button, Calendar, Stack, type CalendarView } from '@motifx-community/ui';\r
\r
const views: CalendarView[] = ['month', 'year', 'decade'];\r
\r
/** The view set from state, and a calendar whose choice is a month. */\r
export default function Views() {\r
  const s = reactive({ view: 'month' as CalendarView, month: null as Date | null });\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="View">\r
        {views.map((view) => (\r
          <Button key={view} text={view} size="sm" variant={() => (s.view === view ? 'solid' : 'ghost')} aria-pressed={() => s.view === view} onclick={() => (s.view = view)} />\r
        ))}\r
      </Stack>\r
      <Calendar currentView={() => s.view} />\r
      <Calendar minView="year" x-model={() => s.month} />\r
      <output>{() => (s.month ? s.month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '—')}</output>\r
    </>\r
  );\r
}\r
`;function g(){let s=r({day:new Date,result:``}),c=null,l=()=>{let e=new a({locale:`tr-TR`});e.onValueChanged(e=>s.result=e.value?e.value.toDateString():`—`),c?.controls.add(e),e.goTo(new Date(2027,0,1))};return e(o,{gap:`sm`,align:`start`,runover:{},childs:[e(a,{showWeekNumbers:!0,showTodayButton:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>s.day,e=>{let t=s;t!=null&&typeof t.day!=`function`&&(t.day=e)})}},childs:[]}),e(`output`,{initializeComponent:t=>{t.class.add(`cal-day`),t.bindings.ternary(()=>s.day,e=>{e.navigate(i({initializeComponent:e=>{e.bindings.method(()=>{try{return s.day.toDateString()}catch(e){n(e);return}})}}))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1),e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Add a calendar programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,l)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`cal-made`),e.bindings.method(()=>s.result)}},1)]}),e(o,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>c=e,runover:{},childs:[]})]})}function _(){return e(a,{min:new Date,disabledDates:e=>e.getDay()===0,locale:`tr-TR`,runover:{},childs:[]})}var v=[`month`,`year`,`decade`];function y(){let s=r({view:`month`,month:null});return i({initializeComponent:r=>{{let c=e(o,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`View`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>v??[],n=>e(t,{indexkey:()=>n,text:n,size:`sm`,variant:()=>s.view===n?`solid`:`ghost`,"aria-pressed":()=>s.view===n,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s.view=n)}},childs:[]}))}})]});r.controls.add(c);let l=e(a,{currentView:()=>s.view,runover:{},childs:[]});r.controls.add(l);let u=e(a,{minView:`year`,runover:{initializeComponent:e=>{e.bindings.model(()=>s.month,e=>{let t=s;t!=null&&typeof t.month!=`function`&&(t.month=e)})}},childs:[]});r.controls.add(u);let d=e(`output`,{initializeComponent:t=>{t.bindings.ternary(()=>s.month,e=>{e.navigate(i({initializeComponent:e=>{e.bindings.method(()=>{try{return s.month.toLocaleDateString(void 0,{month:`long`,year:`numeric`})}catch(e){n(e);return}})}}))},t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1);r.controls.add(d)}}})}var b=f(Object.assign({"./examples/Limits.tsx":p,"./examples/Programmatic.tsx":m,"./examples/Views.tsx":h})),x=[[`value`,"`Bind<Date | null>`","`null`","The selected date. `x-model` provides two-way binding."],[`min / max`,"`Bind<Date | null>`",`—`,`Days outside these limits cannot be selected, and the arrow keys stop there.`],[`disabledDates`,"`Bind<(date) => boolean>`",`—`,`Days that cannot be selected.`],[`locale`,"`Bind<string>`",`From the page`,`Sets the month and day names and the first day of the week.`],[`firstDayOfWeek`,"`Bind<number | null>`",`From the locale`,`0 (Sunday) through 6 (Saturday).`],[`showWeekNumbers`,"`Bind<boolean>`","`false`",`Shows ISO week numbers before each week.`],[`showOtherMonths`,"`Bind<boolean>`","`true`",`Shows days from the previous and next months.`],[`showTodayButton`,"`Bind<boolean>`","`false`",`Shows a Today button below the grid.`],[`currentView`,"`Bind<'month' | 'year' | 'decade'>`","`'month'`",`The current view. The title zooms out, and a selection zooms in.`],[`minView`,"`Bind<CalendarView>`","`'month'`","The view a selection is made in: `year` selects a month, and `decade` selects a year."]],S=[[`Left / Right`,`Moves to the previous or next day, mirrored on right-to-left pages. In the other views, moves by month or year.`],[`Up / Down`,`Moves to the same day one week earlier or later. In the other views, moves by four months or years.`],[`Home / End`,`Moves to the first or last day of the week. In the other views, moves to the start or end of the row.`],[`Page Up / Page Down`,`Moves to the previous or next month, or by a year with Shift. In the other views, moves by a year or a decade.`],[`Enter, Space`,`Selects the day. In the other views, opens the month or year.`]];function C(){return i({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(u,{text:`A month view for selecting a date, with year and decade views for quick navigation. It serves as the DateBox picker and can also be used on its own.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(s,{anchor:`import`,title:`Import`,runover:{},childs:[e(l,{code:`
import { Calendar } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(s,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(c,{files:b(`Programmatic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(s,{anchor:`limits`,title:`Limits`,runover:{},childs:[e(c,{files:b(`Limits.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(s,{anchor:`views`,title:`Views`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Clicking the title zooms out to the months of the year and then to twelve years, and making a selection zooms back in. `minView` makes a month or a year the final selection.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{files:b(`Views.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(o);let f=e(s,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(d,{head:[`Key`,`Description`],rows:S,runover:{},childs:[]})]});t.controls.add(f);let p=e(s,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(d,{head:[`Topic`,`Details`],rows:[[`Pattern`,'The APG date picker grid: `role="grid"`, one Tab stop on the focused day, and arrow keys inside.'],[`Cells`,'Each day has a full name ("Sunday, 25 October 2026"), with `aria-selected`, `aria-current="date"` for today and `aria-disabled`.'],[`Header`,"Weekday names carry their full form in `abbr`. The title is a live region, so a new month is announced."],[`Buttons`,"The previous and next buttons get names from `uiLocale` for the current view."]],runover:{},childs:[]})]});t.controls.add(p);let m=e(s,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(d,{head:[`Hook`,`Description`],rows:[[`.mx-calendar`,'`data-view="month|year|decade"`.'],[`.mx-calendar__header, __previous, __title, __next`,`The header.`],[`.mx-calendar__cell`,"`aria-selected`, `aria-disabled`, `data-today`, `data-outside`."],[`calendar.container, header, title, nav, nav-icon, weekday, week, cell, ring, foot, today`,"Units: every part in each state (for a cell: `block`, `hover`, `pressed`, `focus`, `outside`, `today`, `selected`, `disabled` …)."],[`calendar.day-size, calendar.view-cell-width-scale, calendar.view-cell-height-scale, calendar.previous-rotate, calendar.next-rotate`,`The size of a day, which the grid is built on, the cells of the zoomed-out views, and the arrow rotation.`]],runover:{},childs:[]})]});t.controls.add(m);let h=e(s,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Prop`,`Type`,`Default`,`Description`],rows:x,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Properties, methods, events`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Description`],rows:[[`focusedDate`,`The day with the Tab stop, whose month is on screen.`],[`goTo(date)`,`Shows the month of a date.`],[`canChoose(date)`,`Indicates whether a day can be selected.`],[`focus()`,`Sets focus on the day with the Tab stop.`],[`onValueChanged(e)`,"`{ value, previousValue, byUser, source, event? }`."]],runover:{},childs:[]})]});t.controls.add(h)}}})}export{C as default};