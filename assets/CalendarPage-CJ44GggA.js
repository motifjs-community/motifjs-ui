import{ar as e,ir as t,n,or as r,rr as i}from"./next-id-sH4ItmBr.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-CYW29hXN.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./Calendar-CqS-Ped9.js";import{t as f}from"./Stack-DFIlUcWi.js";function p(){let a=r({day:new Date,result:``}),o=null,s=()=>{let e=new d({locale:`tr-TR`});e.onValueChanged(e=>a.result=e.value?e.value.toDateString():`—`),o?.controls.add(e),e.goTo(new Date(2027,0,1))};return i(f,{gap:`sm`,align:`start`,runover:{},childs:[i(d,{showWeekNumbers:!0,showTodayButton:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>a.day,e=>{let t=a;t!=null&&typeof t.day!=`function`&&(t.day=e)})}},childs:[]}),i(`output`,{initializeComponent:n=>{n.class.add(`cal-day`),n.bindings.ternary(()=>a.day,n=>{n.navigate(t({initializeComponent:t=>{t.bindings.method(()=>{try{return a.day.toDateString()}catch(t){e(t)}})}}))},e=>{e.navigate(i(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1),i(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[i(n,{text:`Add a calendar programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),i(`output`,{initializeComponent:e=>{e.class.add(`cal-made`),e.bindings.method(()=>a.result)}},1)]}),i(f,{orientation:`horizontal`,wrap:!0,align:`center`,ref:e=>o=e,runover:{},childs:[]})]})}function m(){return i(d,{min:new Date,disabledDates:e=>e.getDay()===0,locale:`tr-TR`,runover:{},childs:[]})}var h=[`month`,`year`,`decade`];function g(){let a=r({view:`month`,month:null});return t({initializeComponent:r=>{{let o=i(f,{orientation:`horizontal`,wrap:!0,align:`center`,role:`group`,"aria-label":`View`,runover:{},childs:[i({initializeComponent:e=>{e.bindings.list(()=>h??[],e=>i(n,{indexkey:()=>e,text:e,size:`sm`,variant:()=>a.view===e?`solid`:`ghost`,"aria-pressed":()=>a.view===e,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>a.view=e)}},childs:[]}))}})]});r.controls.add(o);let s=i(d,{currentView:()=>a.view,runover:{},childs:[]});r.controls.add(s);let c=i(d,{minView:`year`,runover:{initializeComponent:e=>{e.bindings.model(()=>a.month,e=>{let t=a;t!=null&&typeof t.month!=`function`&&(t.month=e)})}},childs:[]});r.controls.add(c);let l=i(`output`,{initializeComponent:n=>{n.bindings.ternary(()=>a.month,n=>{n.navigate(t({initializeComponent:t=>{t.bindings.method(()=>{try{return a.month.toLocaleDateString(void 0,{month:`long`,year:`numeric`})}catch(t){e(t)}})}}))},e=>{e.navigate(i(`text`,{initializeComponent:e=>{e.setText(`—`)}},1))})}},1);r.controls.add(l)}}})}var _=u(Object.assign({"./examples/Limits.tsx":`import { Calendar } from '@motifx-community/ui';\r
\r
/** No day before today and no Sunday, in Turkish. */\r
export default function Limits() {\r
  return <Calendar min={new Date()} disabledDates={(d: Date) => d.getDay() === 0} locale="tr-TR" />;\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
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
`,"./examples/Views.tsx":`import { reactive } from '@motifx/core';\r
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
`})),v=[[`value`,"`Bind<Date | null>`","`null`","The selected date. `x-model` provides two-way binding."],[`min / max`,"`Bind<Date | null>`",`—`,`Days outside these limits cannot be selected, and the arrow keys stop there.`],[`disabledDates`,"`Bind<(date) => boolean>`",`—`,`Days that cannot be selected.`],[`locale`,"`Bind<string>`",`From the page`,`Sets the month and day names and the first day of the week.`],[`firstDayOfWeek`,"`Bind<number | null>`",`From the locale`,`0 (Sunday) through 6 (Saturday).`],[`showWeekNumbers`,"`Bind<boolean>`","`false`",`Shows ISO week numbers before each week.`],[`showOtherMonths`,"`Bind<boolean>`","`true`",`Shows days from the previous and next months.`],[`showTodayButton`,"`Bind<boolean>`","`false`",`Shows a Today button below the grid.`],[`currentView`,"`Bind<'month' | 'year' | 'decade'>`","`'month'`",`The current view. The title zooms out, and a selection zooms in.`],[`minView`,"`Bind<CalendarView>`","`'month'`","The view a selection is made in: `year` selects a month, and `decade` selects a year."]],y=[[`Left / Right`,`Moves to the previous or next day, mirrored on right-to-left pages. In the other views, moves by month or year.`],[`Up / Down`,`Moves to the same day one week earlier or later. In the other views, moves by four months or years.`],[`Home / End`,`Moves to the first or last day of the week. In the other views, moves to the start or end of the row.`],[`Page Up / Page Down`,`Moves to the previous or next month, or by a year with Shift. In the other views, moves by a year or a decade.`],[`Enter, Space`,`Selects the day. In the other views, opens the month or year.`]];function b(){return t({initializeComponent:e=>{{let t=i(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=i(c,{text:`A month view for selecting a date, with year and decade views for quick navigation. It serves as the DateBox picker and can also be used on its own.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=i(a,{anchor:`import`,title:`Import`,runover:{},childs:[i(s,{code:`
import { Calendar } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let r=i(a,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[i(o,{files:_(`Programmatic.tsx`),runover:{},childs:[i(p,{runover:{},childs:[]})]})]});e.controls.add(r);let u=i(a,{anchor:`limits`,title:`Limits`,runover:{},childs:[i(o,{files:_(`Limits.tsx`),runover:{},childs:[i(m,{runover:{},childs:[]})]})]});e.controls.add(u);let d=i(a,{anchor:`views`,title:`Views`,runover:{},childs:[i(`p`,{initializeComponent:e=>{let t=i(c,{text:"Clicking the title zooms out to the months of the year and then to twelve years, and making a selection zooms back in. `minView` makes a month or a year the final selection.",runover:{},childs:[]});e.controls.add(t)}},1),i(o,{files:_(`Views.tsx`),runover:{},childs:[i(g,{runover:{},childs:[]})]})]});e.controls.add(d);let f=i(a,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[i(l,{head:[`Key`,`Description`],rows:y,runover:{},childs:[]})]});e.controls.add(f);let h=i(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[i(l,{head:[`Topic`,`Details`],rows:[[`Pattern`,'The APG date picker grid: `role="grid"`, one Tab stop on the focused day, and arrow keys inside.'],[`Cells`,'Each day has a full name ("Sunday, 25 October 2026"), with `aria-selected`, `aria-current="date"` for today and `aria-disabled`.'],[`Header`,"Weekday names carry their full form in `abbr`. The title is a live region, so a new month is announced."],[`Buttons`,"The previous and next buttons get names from `uiLocale` for the current view."]],runover:{},childs:[]})]});e.controls.add(h);let b=i(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[i(l,{head:[`Hook`,`Description`],rows:[[`.mx-calendar`,'`data-view="month|year|decade"`.'],[`.mx-calendar__header, __previous, __title, __next`,`The header.`],[`.mx-calendar__cell`,"`aria-selected`, `aria-disabled`, `data-today`, `data-outside`."],[`calendar.container, header, title, nav, nav-icon, weekday, week, cell, ring, foot, today`,"Units: every part in each state (for a cell: `block`, `hover`, `pressed`, `focus`, `outside`, `today`, `selected`, `disabled` …)."],[`calendar.day-size, calendar.view-cell-width-scale, calendar.view-cell-height-scale, calendar.previous-rotate, calendar.next-rotate`,`The size of a day, which the grid is built on, the cells of the zoomed-out views, and the arrow rotation.`]],runover:{},childs:[]})]});e.controls.add(b);let x=i(a,{anchor:`api`,title:`API reference`,runover:{},childs:[i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),i(`h3`,{initializeComponent:e=>{let t=i(c,{text:`Properties, methods, events`,runover:{},childs:[]});e.controls.add(t)}},1),i(l,{head:[`Member`,`Description`],rows:[[`focusedDate`,`The day with the Tab stop, whose month is on screen.`],[`goTo(date)`,`Shows the month of a date.`],[`canChoose(date)`,`Indicates whether a day can be selected.`],[`focus()`,`Sets focus on the day with the Tab stop.`],[`onValueChanged(e)`,"`{ value, previousValue, byUser, source, event? }`."]],runover:{},childs:[]})]});e.controls.add(x)}}})}export{b as default};