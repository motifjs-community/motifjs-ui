var e=`import { reactive } from '@motifx/core';\r
import { NumberBox, Scheduler } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/**\r
 * The coming days as a list: each day with its appointments in time order, a day with none left\r
 * out. Up and Down move over the rows, Space shows the tooltip, Enter opens the form, Delete\r
 * deletes. Previous and next move by the days shown.\r
 */\r
export default function Agenda() {\r
  const s = reactive({ days: 7 });\r
  return (\r
    <div class="sched-demo">\r
      <NumberBox label="Days" labelMode="side" min={1} max={31} x-model={() => s.days} />\r
      <Scheduler<Meeting> appointments={sampleAppointments()} views={['agenda', 'week', 'month']} currentView="agenda" agendaDuration={() => s.days} />\r
    </div>\r
  );\r
}\r
`,t=`import { Button, Scheduler, type AgendaRowContext, type TooltipTemplateContext } from '@motifx-community/ui';\r
import { jobs, members, type Job } from './timeline-data';\r
\r
/**\r
 * An agenda row drawn by \`agendaRowTemplate\` (the person's name after the job), and a tooltip of\r
 * its own (\`appointmentTooltipTemplate\`) with the time and a button to open the form. The row\r
 * keeps its color, keys and accessible name.\r
 */\r
export default function AgendaTemplates() {\r
  const resources = [{ field: 'ownerId', label: 'Person', items: members, useColorAsDefault: true }];\r
  const person = (job: Job) => members.find((m) => m.id === job.ownerId)?.text ?? '';\r
  const row = (c: AgendaRowContext<Job>) => (\r
    <span class="sched-agenda-row">\r
      <strong>{c.time}</strong>\r
      <span>{c.text}</span>\r
      <small>{person(c.appointment)}</small>\r
    </span>\r
  );\r
  const tip = (c: TooltipTemplateContext<Job>) => (\r
    <div class="sched-tip">\r
      <strong>{() => c.text}</strong>\r
      <span>{() => c.time}</span>\r
      <span>{() => (c.appointment ? person(c.appointment) : '')}</span>\r
      <Button text="Open" visible={() => c.canEdit} onclick={() => c.edit()} />\r
    </div>\r
  );\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        views={[{ type: 'agenda', agendaDuration: 2 }, 'week']}\r
        currentView="agenda"\r
        agendaRowTemplate={row}\r
        appointmentTooltipTemplate={tip}\r
      />\r
    </div>\r
  );\r
}\r
`,n=`import { reactive } from '@motifx/core';\r
import { RadioGroup, Scheduler, type SchedulerBlockedTime, type SchedulerTimeCheck } from '@motifx-community/ui';\r
import { bookings, rooms, type Booking } from './resource-data';\r
\r
/**\r
 * When a booking may go: Bosphorus is open 10 to 18 (its own work hours), lunch is blocked every\r
 * weekday, Cappadocia is closed tomorrow. Outside the hours nothing goes (\`allowOffHours\`); the\r
 * choice says whether bookings in a room may overlap, or a rule of its own lets two at once.\r
 */\r
export default function Availability() {\r
  const s = reactive({ overlap: 'no', said: '' });\r
  const today = new Date();\r
  const day = (offset: number, hour = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour);\r
  const blocked: SchedulerBlockedTime[] = [\r
    { start: day(0, 12), end: day(0, 13), text: 'Lunch', recurrenceRule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },\r
    { start: day(1), end: day(1), allDay: true, text: 'Closed for cleaning', resources: { roomId: 3 } },\r
  ];\r
  /** Two at once fit in a room, but never over a blocked time or out of its hours. */\r
  const twoAtOnce = (check: SchedulerTimeCheck<Booking>) => !check.blocked.length && !check.offHours && check.overlapping.length < 2;\r
  return (\r
    <div class="sched-demo">\r
      <RadioGroup\r
        label="Bookings in a room"\r
        orientation="horizontal"\r
        items={[\r
          { value: 'no', text: 'May not overlap' },\r
          { value: 'two', text: 'Two at once (a rule)' },\r
          { value: 'yes', text: 'May overlap' },\r
        ]}\r
        itemText="text"\r
        itemValue="value"\r
        x-model={() => s.overlap}\r
      />\r
      <Scheduler<Booking>\r
        appointments={bookings()}\r
        resources={[{ field: 'roomId', label: 'Room', items: rooms }]}\r
        groups={['roomId']}\r
        currentView="day"\r
        views={[{ type: 'day', intervalCount: 2 }]}\r
        startDayHour={8}\r
        endDayHour={19}\r
        blockedTimes={blocked}\r
        allowOffHours={false}\r
        allowOverlap={() => (s.overlap === 'two' ? twoAtOnce : s.overlap === 'yes')}\r
        onMoving={(e) => (s.said = e.cancel ? 'Not free there.' : '')}\r
        onMoveEnd={() => (s.said = '')}\r
      />\r
      <p class="sched-log">{() => s.said}</p>\r
    </div>\r
  );\r
}\r
`,r=`import { reactive } from '@motifx/core';\r
import { Scheduler } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** A week of appointments. Double-click an appointment or a time, and the log shows your selection. */\r
export default function Basics() {\r
  const state = reactive({\r
    appointments: sampleAppointments(),\r
    said: 'Double-click an appointment or a time.',\r
  });\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Meeting>\r
        appointments={state.appointments}\r
        startDayHour={7}\r
        endDayHour={21}\r
        onAppointmentDblClick={(e) => (state.said = \`Open: \${e.appointment.text}\`)}\r
        onCellDblClick={(e) => (state.said = \`New at \${e.cell.start.toLocaleString()}\`)}\r
      />\r
      <p class="sched-log" role="status">\r
        {() => state.said}\r
      </p>\r
    </div>\r
  );\r
}\r
`,i=`import { reactive } from '@motifx/core';\r
import { Scheduler } from '@motifx-community/ui';\r
import { machines, tasks, type Task } from './big-data';\r
\r
/**\r
 * 1,000 resources and 10,000 tasks in a timeline week. Only the rows in view are built (through\r
 * \`Virtualization\`, each as tall as its lanes), and in each row only the cells and tasks of the part\r
 * of the week in view. The numbers under it are measured as it shows and as you scroll.\r
 */\r
export default function BigTimeline() {\r
  const resources = [{ field: 'resourceId', label: 'Line', items: machines(1000), useColorAsDefault: true }];\r
  const s = reactive({ shown: '', nodes: 0 });\r
  const started = performance.now();\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Task>\r
        ref={(scheduler: Scheduler<Task>) => (scheduler.appointments = tasks(10_000, 1000, scheduler.firstDayOfWeek))}\r
        resources={resources}\r
        groups={['resourceId']}\r
        views={['timelineWeek', 'timelineDay']}\r
        currentView="timelineWeek"\r
        cellDuration={60}\r
        onContentReady={(e) => {\r
          // Shown: the frame after its first appointments are on the page.\r
          const look = () => {\r
            const el = e.source.element;\r
            if (!el.querySelector('.mx-scheduler__scroll .mx-scheduler__appointment')) return void requestAnimationFrame(look);\r
            requestAnimationFrame(() => {\r
              if (!s.shown) s.shown = \`\${Math.round(performance.now() - started)} ms\`;\r
              s.nodes = el.querySelectorAll('*').length;\r
            });\r
          };\r
          look();\r
        }}\r
      />\r
      <p class="sched-log">{() => (s.shown ? \`Shown in \${s.shown}; \${s.nodes.toLocaleString()} elements on the page.\` : 'Building…')}</p>\r
    </div>\r
  );\r
}\r
`,a=`import { reactive } from '@motifx/core';\r
import { Scheduler } from '@motifx-community/ui';\r
import { machines, tasks, type Task } from './big-data';\r
\r
/**\r
 * 200 groups in a week: 1,400 columns of 48 cells. Only the columns in view (and a screen on each\r
 * side) are built; scroll sideways and they follow.\r
 */\r
export default function BigWeek() {\r
  const resources = [{ field: 'resourceId', label: 'Line', items: machines(200), useColorAsDefault: true }];\r
  const s = reactive({ shown: '', nodes: 0 });\r
  const started = performance.now();\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Task>\r
        ref={(scheduler: Scheduler<Task>) => (scheduler.appointments = tasks(4000, 200, scheduler.firstDayOfWeek))}\r
        resources={resources}\r
        groups={['resourceId']}\r
        views={['week', 'day']}\r
        currentView="week"\r
        onContentReady={(e) => {\r
          // Shown: the frame after its first appointments are on the page.\r
          const look = () => {\r
            const el = e.source.element;\r
            if (!el.querySelector('.mx-scheduler__scroll .mx-scheduler__appointment')) return void requestAnimationFrame(look);\r
            requestAnimationFrame(() => {\r
              if (!s.shown) s.shown = \`\${Math.round(performance.now() - started)} ms\`;\r
              s.nodes = el.querySelectorAll('*').length;\r
            });\r
          };\r
          look();\r
        }}\r
      />\r
      <p class="sched-log">{() => (s.shown ? \`Shown in \${s.shown}; \${s.nodes.toLocaleString()} elements on the page.\` : 'Building…')}</p>\r
    </div>\r
  );\r
}\r
`,o=`import { Scheduler, type SchedulerForm } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking } from './resource-data';\r
\r
type Catered = Booking & { catering?: boolean; guests?: number };\r
\r
/**\r
 * Fields for one appointment only, each a function of the form: catering shows only for\r
 * Cappadocia (the big room), the number of guests only with catering; a booking that has begun\r
 * keeps its room; the people are needed for an interview.\r
 */\r
export default function ConditionalFields() {\r
  const now = new Date();\r
  const form: SchedulerForm<Catered> = {\r
    items: [\r
      'text',\r
      'start',\r
      'end',\r
      { field: 'roomId', readOnly: (f) => !f.isNew && !!f.appointment && f.appointment.startDate < now, helpText: (f) => (!f.isNew && !!f.appointment && f.appointment.startDate < now ? 'It has begun: the room stays.' : '') },\r
      { field: 'catering', label: 'Catering', editor: 'switch', visible: (f) => f.data.roomId === 3 },\r
      { field: 'guests', label: 'Guests', editor: 'number', editorProps: { min: 1, max: 40 }, visible: (f) => f.data.roomId === 3 && !!f.data.catering, required: true },\r
      { field: 'ownerIds', required: (f) => /interview/i.test(String(f.data.text)) },\r
      'description',\r
    ],\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Catered>\r
        appointments={bookings()}\r
        resources={[\r
          { field: 'roomId', label: 'Room', items: rooms, useColorAsDefault: true },\r
          { field: 'ownerIds', label: 'People', items: people, allowMultiple: true },\r
        ]}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={18}\r
        editing={{ allowRecurrence: false, form }}\r
      />\r
    </div>\r
  );\r
}\r
`,s=`import { reactive } from '@motifx/core';\r
import { Scheduler, Slider, type AppointmentFormContext, type FormTemplateContext, type SchedulerForm } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking } from './resource-data';\r
\r
type Rated = Booking & { priority?: number };\r
\r
const COLORS = ['#1565c0', '#2e7d32', '#ad1457', '#ef6c00', '#455a64'];\r
\r
/** A custom component as an editor: a row of colors bound to the form's data. */\r
function ColorChoice(form: AppointmentFormContext<Rated>, place: FormTemplateContext) {\r
  const data = form.data as Record<string, unknown>;\r
  return (\r
    <div class="sched-colors" role="group" aria-label="Colour">\r
      <span class="sched-colors__label">Colour</span>\r
      {COLORS.map((color) => (\r
        <button\r
          key={color}\r
          type="button"\r
          class="sched-colors__swatch"\r
          style={{ background: color }}\r
          aria-label={color}\r
          aria-pressed={() => data[place.field] === color}\r
          onclick={() => (data[place.field] = data[place.field] === color ? '' : color)}\r
        />\r
      ))}\r
    </div>\r
  );\r
}\r
\r
/**\r
 * Editors of your own: a slider made by a function (it takes the props a named editor gets, so it\r
 * is checked with the form), and a row of colours from a template. A rule of the form's own: an\r
 * interview needs two people.\r
 */\r
export default function CustomEditors() {\r
  const form: SchedulerForm<Rated> = {\r
    items: [\r
      'text',\r
      'start',\r
      'end',\r
      { field: 'priority', label: 'Priority', editor: (props) => new Slider({ ...props, min: 1, max: 5, step: 1 }), colSpan: 'all' },\r
      { field: 'color', colSpan: 'all', template: ColorChoice },\r
      'roomId',\r
      {\r
        field: 'ownerIds',\r
        rules: (f) => [\r
          {\r
            type: 'custom',\r
            ignoreEmpty: false,\r
            check: (value: unknown) => !/interview/i.test(String(f.data.text)) || (Array.isArray(value) && value.length >= 2) || 'An interview needs two people.',\r
          },\r
        ],\r
      },\r
      'description',\r
    ],\r
  };\r
  const appointments = reactive(bookings().map((b) => ({ ...b, priority: 3 }))) as Rated[];\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Rated>\r
        appointments={appointments}\r
        resources={[\r
          { field: 'roomId', label: 'Room', items: rooms },\r
          { field: 'ownerIds', label: 'People', items: people, allowMultiple: true },\r
        ]}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={18}\r
        editing={{ allowRecurrence: false, form }}\r
      />\r
    </div>\r
  );\r
}\r
`,c=`import { Scheduler, type FormOpeningEventArgs } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
type Booking = Meeting & { room?: string };\r
\r
const rooms = [\r
  { value: 'blue', text: 'Blue room' },\r
  { value: 'green', text: 'Green room' },\r
  { value: 'online', text: 'Online' },\r
];\r
\r
/** The form gets a field of its own (a room) and loses the description; the room is written to the appointment's \`room\` field. */\r
export default function CustomForm() {\r
  const opening = (e: FormOpeningEventArgs<Booking>) => {\r
    e.data.room = e.appointment?.room ?? 'online';\r
    e.items.splice(\r
      e.items.findIndex((item) => item.field === 'description'),\r
      1,\r
    );\r
    e.items.push({ field: 'room', label: 'Room', editor: 'dropdown', editorProps: { items: rooms }, colSpan: 'all' });\r
    e.form.title = e.appointment ? \`Edit \${e.appointment.text}\` : 'Book a room';\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Booking> appointments={sampleAppointments()} currentView="day" startDayHour={8} endDayHour={18} onFormOpening={opening} />\r
    </div>\r
  );\r
}\r
`,l=`import { Scheduler, type SchedulerForm } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking } from './resource-data';\r
\r
/**\r
 * The form set up by \`editing.form\` alone: the title on top with a rule of its own, then three tabs.\r
 * Built-in items and resources are named by their fields; the time zone row (\`timeZone\`) and the\r
 * recurrence editor are items like the others. Double-click a booking.\r
 */\r
export default function DeclaredForm() {\r
  const form: SchedulerForm<Booking> = {\r
    columns: 2,\r
    items: [\r
      { field: 'text', label: 'Subject', rules: [{ type: 'length', min: 3, message: 'At least three letters.' }] },\r
      {\r
        tabs: [\r
          { title: 'When', items: ['start', 'end', 'timeZone', 'allDay', 'recurrenceRule'] },\r
          { title: 'Where and who', columns: 1, items: ['roomId', 'ownerIds'] },\r
          { title: 'Notes', columns: 1, items: [{ field: 'description', label: 'Agenda' }] },\r
        ],\r
      },\r
    ],\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Booking>\r
        appointments={bookings()}\r
        resources={[\r
          { field: 'roomId', label: 'Room', items: rooms, useColorAsDefault: true },\r
          { field: 'ownerIds', label: 'People', items: people, allowMultiple: true },\r
        ]}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={18}\r
        editing={{ allowTimeZones: true, form }}\r
      />\r
    </div>\r
  );\r
}\r
`,u=`import { reactive } from '@motifx/core';\r
import { Button, Scheduler } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** The same changes programmatically: add, move, delete, open the form for a new one. */\r
export default function EditProgrammatically() {\r
  const state = reactive({ appointments: sampleAppointments(), said: '' });\r
  let scheduler: Scheduler<Meeting> | null = null;\r
  const tomorrow = (hour: number) => {\r
    const t = new Date();\r
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1, hour);\r
  };\r
  const planning = () => state.appointments.find((m) => m.text === 'Planning');\r
  const add = async () => {\r
    const added = await scheduler?.addAppointment({ id: Date.now(), text: 'Planning', startDate: tomorrow(11), endDate: tomorrow(12), color: '#6a1b9a' });\r
    state.said = added ? \`Added \${added.text}\` : 'Not added';\r
  };\r
  const later = async () => {\r
    const item = planning();\r
    if (!item) {\r
      state.said = 'Add it first';\r
      return;\r
    }\r
    const hour = 3_600_000;\r
    const ok = await scheduler?.updateAppointment(item, {\r
      startDate: new Date(item.startDate.getTime() + hour),\r
      endDate: new Date(item.endDate.getTime() + hour),\r
    });\r
    state.said = ok ? 'Moved an hour later' : 'Not moved';\r
  };\r
  const remove = async () => {\r
    const item = planning();\r
    state.said = item && (await scheduler?.deleteAppointment(item)) ? 'Deleted' : 'Nothing to delete';\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <div class="docs-flow">\r
        <Button text="Add tomorrow 11:00" variant="outline" onclick={add} />\r
        <Button text="An hour later" variant="outline" onclick={later} />\r
        <Button text="Delete it" variant="outline" onclick={remove} />\r
        <Button\r
          text="New in the form"\r
          variant="outline"\r
          onclick={() => void scheduler?.showAppointmentForm(null, { start: tomorrow(15), end: tomorrow(16), allDay: false })}\r
        />\r
      </div>\r
      <p class="sched-log" role="status">\r
        {() => state.said}\r
      </p>\r
      <Scheduler<Meeting> appointments={state.appointments} startDayHour={8} endDayHour={19} ref={(c: Scheduler<Meeting>) => (scheduler = c)} />\r
    </div>\r
  );\r
}\r
`,d=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** Drag an appointment, pull its edges, Ctrl-drag a copy, double-click to edit, click for its tooltip. Every switch is live. */\r
export default function Editing() {\r
  const s = reactive({ drag: true, resize: true, copy: true, ask: true, quarter: false, log: [] as string[] });\r
  const say = (text: string) => {\r
    s.log.unshift(text);\r
    if (s.log.length > 6) s.log.pop();\r
  };\r
  const time = (d: Date) => d.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });\r
  return (\r
    <div class="sched-demo">\r
      <div class="docs-flow">\r
        <Switch label="Drag" x-model={() => s.drag} />\r
        <Switch label="Resize" x-model={() => s.resize} />\r
        <Switch label="Ctrl copies" x-model={() => s.copy} />\r
        <Switch label="Ask before deleting" x-model={() => s.ask} />\r
        <Switch label="15-minute steps" x-model={() => s.quarter} />\r
      </div>\r
      <Scheduler<Meeting>\r
        appointments={sampleAppointments()}\r
        startDayHour={8}\r
        endDayHour={19}\r
        editing={() => ({ allowDragging: s.drag, allowResizing: s.resize, allowCopying: s.copy, confirmDelete: s.ask })}\r
        snapMinutes={() => (s.quarter ? 15 : 30)}\r
        onMoveEnd={(e) => say(\`\${e.copy ? 'Copied' : 'Moved'} \${e.appointment.text} to \${time(e.start)}\${e.byKeys ? ' (keys)' : ''}\`)}\r
        onResizeEnd={(e) => say(\`\${e.appointment.text} now \${time(e.start)} – \${time(e.end)}\`)}\r
        onAppointmentAdded={(e) => say(\`Added \${e.appointment.text}\`)}\r
        onAppointmentUpdated={(e) => say(\`Saved \${e.appointment.text}\`)}\r
        onAppointmentDeleted={(e) => say(\`Deleted \${e.appointment.text}\`)}\r
      />\r
      <ol class="sched-events" aria-label="What happened">\r
        {s.log.map((line, i) => (\r
          <li key={\`\${i}-\${line}\`}>{line}</li>\r
        ))}\r
      </ol>\r
    </div>\r
  );\r
}\r
`,f=`import { reactive } from '@motifx/core';\r
import { Button, Scheduler, Stack, TextArea } from '@motifx-community/ui';\r
import { recurringAppointments, type Booking } from './recurring-appointments';\r
\r
/**\r
 * The appointments as an iCalendar file (RFC 5545): the days shown or all of them. A series goes\r
 * whole with its rule, the times left out of it and the one moved apart (\`RECURRENCE-ID\`); every zone\r
 * used comes with its \`VTIMEZONE\`. Open the file in any calendar application.\r
 */\r
export default function ExportCalendar() {\r
  const s = reactive({ text: '', url: '' });\r
  const scheduler = (<Scheduler<Booking> appointments={recurringAppointments()} startDayHour={8} endDayHour={18} label="Team calendar" />) as Scheduler<Booking>;\r
  const write = (range: 'visible' | 'all') => {\r
    s.text = scheduler.exportICalendar({ range }) ?? '';\r
    if (s.url) URL.revokeObjectURL(s.url);\r
    s.url = URL.createObjectURL(new Blob([s.text], { type: 'text/calendar' }));\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Export the days shown" variant="outline" onclick={() => write('visible')} />\r
        <Button text="Export all" variant="outline" onclick={() => write('all')} />\r
        <a href={() => s.url || null} download="team-calendar.ics" x-display={() => !!s.url}>\r
          Download team-calendar.ics\r
        </a>\r
      </Stack>\r
      {scheduler}\r
      <TextArea label="The file" rows={10} readOnly spellcheck={false} wrap="off" x-model={() => s.text} />\r
    </div>\r
  );\r
}\r
`,p=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Scheduler } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** Appointments from a data source that responds with a delay, like a server. Only the displayed days are requested. */\r
export default function FromSource() {\r
  const asked = reactive({ text: '' });\r
  const adapter = new SlowAdapter<Meeting, number>({ data: sampleAppointments(), key: 'id' }, 600);\r
  const source = new data.DataSource<Meeting, number>({\r
    adapter,\r
    // 'all': a view needs every appointment of its days, and the scheduler requests only those days.\r
    loadMode: 'all',\r
  });\r
  source.onChanged((e) => {\r
    if (e.reason !== 'loading') return;\r
    const filter = JSON.stringify(source.filter);\r
    asked.text = \`Asked: \${filter.length > 140 ? filter.slice(0, 140) + '…' : filter}\`;\r
  });\r
  return (\r
    <div class="sched-demo" onDisposing={() => source.dispose()}>\r
      <Scheduler<Meeting> dataSource={source} currentView="month" />\r
      <p class="sched-log">{() => asked.text}</p>\r
    </div>\r
  );\r
}\r
`,m=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking } from './resource-data';\r
\r
/**\r
 * Columns grouped by room, then by the people of each room (\`parentExpr\`: a person's room). Drag a\r
 * booking to another person: only that person changes, the others stay on it. "Group by date" puts\r
 * the people under each day.\r
 */\r
export default function Grouped() {\r
  const s = reactive({ byDate: false });\r
  const resources = [\r
    { field: 'roomId', label: 'Room', items: rooms },\r
    { field: 'ownerIds', label: 'People', items: people, allowMultiple: true, parentExpr: 'roomId', useColorAsDefault: true },\r
  ];\r
  return (\r
    <div class="sched-demo">\r
      <Switch label="Group by date" x-model={() => s.byDate} />\r
      <Scheduler<Booking>\r
        appointments={bookings()}\r
        resources={resources}\r
        groups={['roomId', 'ownerIds']}\r
        groupByDate={() => s.byDate}\r
        views={['day', { type: 'workWeek', name: 'workWeek' }, 'month']}\r
        currentView="day"\r
        startDayHour={8}\r
        endDayHour={18}\r
      />\r
    </div>\r
  );\r
}\r
`,h=`import { Scheduler } from '@motifx-community/ui';\r
import { jobs, members, teams, type Job } from './timeline-data';\r
\r
/** With \`groups\`, each team's days under its name, the jobs coloured by their person. */\r
export default function GroupedAgenda() {\r
  const resources = [\r
    { field: 'teamId', label: 'Team', items: teams },\r
    { field: 'ownerId', label: 'Person', items: members, useColorAsDefault: true },\r
  ];\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        views={[{ type: 'agenda', agendaDuration: 3, groups: ['teamId'] }, 'timelineDay']}\r
        currentView="agenda"\r
      />\r
    </div>\r
  );\r
}\r
`,g=`import { Scheduler, type ResourceHeaderContext } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking, type Person } from './resource-data';\r
\r
/** A person's header drawn by a template: their initials in their color, their name and their room. */\r
function PersonHead(context: ResourceHeaderContext) {\r
  const person = context.item as Person;\r
  const initials = context.text\r
    .split(' ')\r
    .map((part) => part[0])\r
    .join('');\r
  const room = rooms.find((r) => r.id === person.roomId)?.text ?? '';\r
  return (\r
    <div class="sched-person">\r
      <span class="sched-person__avatar" style={{ '--person-color': context.color }} aria-hidden="true">\r
        {initials}\r
      </span>\r
      <span class="sched-person__name">\r
        <strong>{context.text}</strong>\r
        <small>{room}</small>\r
      </span>\r
    </div>\r
  );\r
}\r
\r
/** Grouped by person, with each header created by \`resourceHeaderTemplate\`. */\r
export default function HeaderTemplate() {\r
  const resources = [{ field: 'ownerIds', label: 'People', items: people, allowMultiple: true, useColorAsDefault: true }];\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Booking>\r
        appointments={bookings()}\r
        resources={resources}\r
        groups={['ownerIds']}\r
        currentView="day"\r
        startDayHour={8}\r
        endDayHour={18}\r
        resourceHeaderTemplate={(context: ResourceHeaderContext) => PersonHead(context)}\r
      />\r
    </div>\r
  );\r
}\r
`,_=`import { reactive } from '@motifx/core';\r
import { Button, Scheduler, Stack, TextArea } from '@motifx-community/ui';\r
import type { Booking } from './recurring-appointments';\r
\r
const pad = (n: number) => String(n).padStart(2, '0');\r
const today = new Date();\r
const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));\r
const date = (offset: number) => {\r
  const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + offset);\r
  return \`\${d.getFullYear()}\${pad(d.getMonth() + 1)}\${pad(d.getDate())}\`;\r
};\r
\r
/** A typical calendar export: a zone with its Windows name and VTIMEZONE, a weekly series with one excluded day, an all-day event, and folded, escaped text. */\r
const FILE = [\r
  'BEGIN:VCALENDAR',\r
  'VERSION:2.0',\r
  'PRODID:-//Example//Calendar//EN',\r
  'BEGIN:VTIMEZONE',\r
  'TZID:W. Europe Standard Time',\r
  'BEGIN:STANDARD',\r
  'DTSTART:16010101T030000',\r
  'TZOFFSETFROM:+0200',\r
  'TZOFFSETTO:+0100',\r
  'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10',\r
  'END:STANDARD',\r
  'BEGIN:DAYLIGHT',\r
  'DTSTART:16010101T020000',\r
  'TZOFFSETFROM:+0100',\r
  'TZOFFSETTO:+0200',\r
  'RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3',\r
  'END:DAYLIGHT',\r
  'END:VTIMEZONE',\r
  'BEGIN:VEVENT',\r
  'UID:sync-1@example.com',\r
  'DTSTAMP:20260101T000000Z',\r
  \`DTSTART;TZID=W. Europe Standard Time:\${date(0)}T100000\`,\r
  \`DTEND;TZID=W. Europe Standard Time:\${date(0)}T110000\`,\r
  'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=12',\r
  \`EXDATE;TZID=W. Europe Standard Time:\${date(2)}T100000\`,\r
  'SUMMARY:Sync with Berlin',\r
  'DESCRIPTION:Agenda:\\n1. Status\\, risks\\n2. Next steps',\r
  'END:VEVENT',\r
  'BEGIN:VEVENT',\r
  'UID:offsite-1@example.com',\r
  'DTSTAMP:20260101T000000Z',\r
  \`DTSTART;VALUE=DATE:\${date(3)}\`,\r
  \`DTEND;VALUE=DATE:\${date(5)}\`,\r
  'SUMMARY:Team offsite',\r
  'END:VEVENT',\r
  'BEGIN:VEVENT',\r
  'UID:call-1@example.com',\r
  'DTSTAMP:20260101T000000Z',\r
  \`DTSTART:\${date(1)}T130000Z\`,\r
  'DURATION:PT45M',\r
  'SUMMARY:Call with the customer about the long running rollout of the new pl',\r
  ' anning tool',\r
  'END:VEVENT',\r
  'END:VCALENDAR',\r
].join('\\r\\n');\r
\r
/**\r
 * A file read in: each event is added through the data layer as any new appointment is (here an\r
 * array; a data source gets the same adds through its adapter), with \`onAppointmentAdding\` first.\r
 * Read it in again: an event whose UID is there already changes that appointment.\r
 */\r
export default function ImportCalendar() {\r
  const s = reactive({ text: FILE, said: '' });\r
  const scheduler = (<Scheduler<Booking> appointments={reactive([] as Booking[])} startDayHour={8} endDayHour={18} />) as Scheduler<Booking>;\r
  const read = async () => {\r
    const result = await scheduler.importICalendar(s.text);\r
    s.said = result ? \`\${result.added.length} added, \${result.updated.length} changed, \${result.failed.length} refused\` : 'Not read in';\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <TextArea label="iCalendar file" rows={8} spellcheck={false} wrap="off" x-model={() => s.text} />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Read in" tone="accent" onclick={() => void read()} />\r
        <output class="sched-log">{() => s.said}</output>\r
      </Stack>\r
      {scheduler}\r
    </div>\r
  );\r
}\r
`,v=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch } from '@motifx-community/ui';\r
import { jobs, members, teams, type Job } from './timeline-data';\r
\r
/**\r
 * Rows grouped by team, then by the people of each team (\`parentExpr\`). Up and Down on a job move it\r
 * to the row above or below; Left and Right move it along the time. "Right to left" mirrors the\r
 * time and the resource column.\r
 */\r
export default function NestedTimeline() {\r
  const s = reactive({ rtl: false });\r
  const resources = [\r
    { field: 'teamId', label: 'Team', items: teams },\r
    { field: 'ownerId', label: 'Person', items: members, parentExpr: 'teamId', useColorAsDefault: true },\r
  ];\r
  return (\r
    <div class="sched-demo" dir={() => (s.rtl ? 'rtl' : 'ltr')}>\r
      <Switch label="Right to left" x-model={() => s.rtl} />\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        groups={['teamId', 'ownerId']}\r
        views={['timelineDay', 'timelineWorkWeek']}\r
        currentView="timelineDay"\r
        startDayHour={7}\r
        endDayHour={21}\r
      />\r
    </div>\r
  );\r
}\r
`,y=`import { reactive } from '@motifx/core';\r
import { Button, FormLayout, MxForm, Scheduler, Stack, type FormOpeningEventArgs } from '@motifx-community/ui';\r
import { bookings, rooms, type Booking } from './resource-data';\r
\r
/**\r
 * A form of your own: \`onFormOpening\` cancels the scheduler's and opens a short one (a title and a\r
 * room), then saves through the scheduler, so its events and its checks still run.\r
 */\r
export default function OwnForm() {\r
  const opening = async (e: FormOpeningEventArgs<Booking>) => {\r
    e.cancel = true;\r
    const data = reactive({ text: String(e.data.text), roomId: (e.data.roomId as number | null) ?? 1 });\r
    const form = new MxForm({ title: e.appointment ? 'Quick edit' : 'Quick booking', modal: true });\r
    let layout: FormLayout<typeof data> | null = null;\r
    form.content = (\r
      <FormLayout<typeof data>\r
        data={data}\r
        ref={(c: FormLayout<typeof data>) => (layout = c)}\r
        items={[\r
          { field: 'text', label: 'Title', required: true },\r
          { field: 'roomId', label: 'Room', editor: 'radio', editorProps: { items: rooms, itemText: 'text', itemValue: 'id', orientation: 'horizontal' } },\r
        ]}\r
      />\r
    );\r
    form.footer = (\r
      <Stack orientation="horizontal" justify="end">\r
        <Button text="Save" tone="accent" onclick={async () => layout && (await layout.validate()).valid && form.close('ok')} />\r
        <Button text="Cancel" onclick={() => form.close('cancel')} />\r
      </Stack>\r
    );\r
    if ((await form.showDialog(e.source)) !== 'ok') return;\r
    if (e.appointment) await e.source.updateAppointment(e.appointment, { text: data.text, roomId: data.roomId });\r
    else await e.source.addAppointment({ text: data.text, roomId: data.roomId, startDate: e.data.start ?? new Date(), endDate: e.data.end ?? new Date() });\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Booking>\r
        appointments={bookings()}\r
        resources={[{ field: 'roomId', label: 'Room', items: rooms, useColorAsDefault: true }]}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={18}\r
        onFormOpening={(e) => void opening(e)}\r
      />\r
    </div>\r
  );\r
}\r
`,b=`import { reactive, type Component } from '@motifx/core';\r
import { Button, Scheduler, Stack } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/**\r
 * A scheduler that goes by its own width (\`presentation: 'auto'\`), in a frame the size of a phone:\r
 * under 560 pixels it shows as on a phone, under 1024 as on a tablet (here by the width alone,\r
 * \`tabletWhen: 'width'\`, so a mouse shows it too). Drag the frame's corner, or pick a width.\r
 */\r
export default function PhoneFrame() {\r
  const s = reactive({ shown: '' });\r
  let frame!: Component<HTMLDivElement>;\r
  const width = (px: string) => (frame.element.style.inlineSize = px);\r
  return (\r
    <div class="sched-demo">\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="390 px" variant="outline" onclick={() => width('390px')} />\r
        <Button text="820 px" variant="outline" onclick={() => width('820px')} />\r
        <Button text="Full width" variant="outline" onclick={() => width('100%')} />\r
        <output class="sched-log">{() => s.shown}</output>\r
      </Stack>\r
      <div ref={(c: Component<HTMLDivElement>) => (frame = c)} class="sched-phone-frame">\r
        <Scheduler<Meeting>\r
          appointments={sampleAppointments()}\r
          views={['day', 'week', 'month', 'agenda']}\r
          tabletWhen="width"\r
          startDayHour={7}\r
          onPresentationChanged={(e) => (s.shown = \`\${e.to} at \${e.width} px\`)}\r
        />\r
      </div>\r
    </div>\r
  );\r
}\r
`,x=`import { reactive } from '@motifx/core';\r
import { RadioGroup, Scheduler, Stack, type SchedulerPresentation } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/**\r
 * One scheduler shown three ways. As on a phone it shows the agenda (a day where it has none), the\r
 * bar holds the month, Today and a menu of the views, the tooltip and the form come up from the\r
 * bottom. Going back, it shows the view it had. The appointments and the date stay the same.\r
 */\r
export default function Presentations() {\r
  const s = reactive({ presentation: 'phone' as SchedulerPresentation, said: '' });\r
  const scheduler = (\r
    <Scheduler<Meeting>\r
      appointments={sampleAppointments()}\r
      views={['day', 'week', 'month', 'agenda']}\r
      presentation={() => s.presentation}\r
      startDayHour={7}\r
      onPresentationChanged={(e) => (s.said = \`\${e.from} → \${e.to}\${e.width ? \` (\${e.width} px wide)\` : ''}\`)}\r
    />\r
  ) as Scheduler<Meeting>;\r
  return (\r
    <div class="sched-demo">\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <RadioGroup\r
          label="Presentation"\r
          orientation="horizontal"\r
          items={[\r
            { value: 'auto', text: 'By its width' },\r
            { value: 'desktop', text: 'Desktop' },\r
            { value: 'tablet', text: 'Tablet' },\r
            { value: 'phone', text: 'Phone' },\r
          ]}\r
          itemText="text"\r
          itemValue="value"\r
          x-model={() => s.presentation}\r
        />\r
        <output class="sched-log">{() => (s.said ? \`Shown: \${s.said}\` : \`Shown as: \${scheduler.currentPresentation}\`)}</output>\r
      </Stack>\r
      {scheduler}\r
    </div>\r
  );\r
}\r
`,S=`import { reactive } from '@motifx/core';\r
import { Button, Scheduler, Stack } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/**\r
 * \`print()\` prints the scheduler alone: the days shown, every hour and every row, nothing scrolled,\r
 * the colours kept and the bar left out. The browser's own print prints it the same way, with the\r
 * rest of the page.\r
 */\r
export default function PrintCalendar() {\r
  const s = reactive({ said: '' });\r
  const scheduler = (\r
    <Scheduler<Meeting>\r
      appointments={sampleAppointments()}\r
      views={['day', 'week', 'month', 'timelineWeek', 'agenda']}\r
      startDayHour={8}\r
      endDayHour={18}\r
      onPrinting={() => (s.said = 'Printing…')}\r
      onPrinted={() => (s.said = 'The print dialog closed.')}\r
    />\r
  ) as Scheduler<Meeting>;\r
  return (\r
    <div class="sched-demo">\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Print" tone="accent" onclick={() => void scheduler.print()} />\r
        <output class="sched-log">{() => s.said}</output>\r
      </Stack>\r
      {scheduler}\r
    </div>\r
  );\r
}\r
`,C=`import { reactive } from '@motifx/core';\r
import { Button, Scheduler, Stack } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** A scheduler created with \`new\`, added programmatically and controlled through its methods. */\r
export default function Programmatic() {\r
  const state = reactive({ said: '' });\r
  let host: Stack | null = null;\r
  let scheduler: Scheduler<Meeting> | null = null;\r
\r
  const make = () => {\r
    if (scheduler) return;\r
    scheduler = new Scheduler<Meeting>({\r
      appointments: sampleAppointments(),\r
      currentView: 'workWeek',\r
      locale: 'tr-TR',\r
      firstDayOfWeek: 1,\r
    });\r
    scheduler.onDateChanged(\r
      (e) => (state.said = \`Shows \${e.range.start.toLocaleDateString('tr-TR')} – \${new Date(e.range.end.getTime() - 1).toLocaleDateString('tr-TR')}\`),\r
    );\r
    scheduler.onSelectionChanged(\r
      (e) =>\r
        (state.said = e.selection\r
          ? \`Selected \${e.selection.start.toLocaleString('tr-TR')} – \${e.selection.end.toLocaleTimeString('tr-TR')}\`\r
          : 'Nothing selected'),\r
    );\r
    host?.controls.add(scheduler);\r
  };\r
  // The work week shows Monday to Friday: the next of those days.\r
  const nextWorkday = () => {\r
    const t = new Date();\r
    let start = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1, 9);\r
    while (start.getDay() === 0 || start.getDay() === 6) start = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1, 9);\r
    scheduler?.showDate(start);\r
    scheduler?.selectCells({\r
      start,\r
      end: new Date(start.getTime() + 90 * 60_000),\r
      allDay: false,\r
    });\r
    scheduler?.scrollToTime(8);\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <div class="docs-flow">\r
        <Button text="Create" variant="outline" onclick={make} />\r
        <Button text="Previous" variant="outline" onclick={() => scheduler?.previous()} />\r
        <Button text="Next" variant="outline" onclick={() => scheduler?.next()} />\r
        <Button text="Select the next workday 9:00–10:30" variant="outline" onclick={nextWorkday} />\r
        <Button text="Month" variant="outline" onclick={() => scheduler?.showView('month')} />\r
      </div>\r
      <p class="sched-log" role="status">\r
        {() => state.said}\r
      </p>\r
      <Stack ref={(c: Stack) => (host = c)} />\r
    </div>\r
  );\r
}\r
`,w=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch } from '@motifx-community/ui';\r
import { recurringAppointments, type Booking } from './recurring-appointments';\r
\r
/** Series with a rule each, one day excluded from the standup and one edited individually. Click one, and its tooltip describes how it repeats. */\r
export default function Recurring() {\r
  const s = reactive({ marks: true });\r
  return (\r
    <div class="sched-demo">\r
      <div class="docs-flow">\r
        <Switch label="Marks" x-model={() => s.marks} />\r
      </div>\r
      <Scheduler<Booking> appointments={recurringAppointments()} startDayHour={8} endDayHour={18} recurrenceMarks={() => s.marks} editing={false} />\r
    </div>\r
  );\r
}\r
`,T=`import { reactive } from '@motifx/core';\r
import { RadioGroup, Scheduler } from '@motifx-community/ui';\r
import { bookings, people, rooms, type Booking } from './resource-data';\r
\r
/**\r
 * Two kinds of resources: a booking has one room and one or more people. Their colours paint the\r
 * bookings; the choice says which kind does (\`useColorAsDefault\`, a function, so it follows).\r
 * Click a booking: the tooltip names its room and its people.\r
 */\r
export default function Resources() {\r
  const s = reactive({ by: 'room' });\r
  const resources = [\r
    { field: 'roomId', label: 'Room', items: rooms, useColorAsDefault: () => s.by === 'room' },\r
    { field: 'ownerIds', label: 'People', items: people, allowMultiple: true, useColorAsDefault: () => s.by === 'people' },\r
  ];\r
  return (\r
    <div class="sched-demo">\r
      <RadioGroup\r
        label="Colour by"\r
        orientation="horizontal"\r
        items={[\r
          { value: 'room', text: 'Room' },\r
          { value: 'people', text: 'People' },\r
        ]}\r
        itemText="text"\r
        itemValue="value"\r
        x-model={() => s.by}\r
      />\r
      <Scheduler<Booking> appointments={bookings()} resources={resources} currentView="week" startDayHour={8} endDayHour={18} />\r
    </div>\r
  );\r
}\r
`,E=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { CheckBox, Scheduler } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
import { bookings, rooms, type Booking, type Room } from './resource-data';\r
\r
/**\r
 * The rooms and the bookings both come from data sources that answer late. The rooms load once and\r
 * are followed: filter them and the groups change. Grouped by room, the bookings are asked for the\r
 * days and the rooms shown only.\r
 */\r
export default function ResourcesFromSource() {\r
  const s = reactive({ two: false, asked: '' });\r
  const roomSource = new data.DataSource<Room, number>({ adapter: new SlowAdapter<Room, number>({ data: rooms, key: 'id' }, 400), loadMode: 'all' });\r
  const source = new data.DataSource<Booking, number>({ adapter: new SlowAdapter<Booking, number>({ data: bookings(), key: 'id' }, 600), loadMode: 'all' });\r
  source.onChanged((e) => {\r
    if (e.reason !== 'loading') return;\r
    const rooms = JSON.stringify((source.filter as { and?: unknown[] } | null)?.and?.slice(2) ?? []);\r
    s.asked = \`Asked for the rooms: \${rooms}\`;\r
  });\r
  const onlyTwo = (on: boolean) => void roomSource.setFilter(on ? { field: 'id', op: 'in', value: [1, 2] } : null);\r
  return (\r
    <div\r
      class="sched-demo"\r
      onDisposing={() => {\r
        source.dispose();\r
        roomSource.dispose();\r
      }}\r
    >\r
      <CheckBox\r
        label="Only Atlas and Bosphorus"\r
        x-model={() => s.two}\r
        onValueChanged={(e: { value: boolean | null }) => onlyTwo(!!e.value)}\r
      />\r
      <Scheduler<Booking>\r
        dataSource={source}\r
        resources={[{ field: 'roomId', label: 'Room', items: roomSource }]}\r
        groups={['roomId']}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={18}\r
      />\r
      <p class="sched-log">{() => s.asked}</p>\r
    </div>\r
  );\r
}\r
`,D=`import { reactive } from '@motifx/core';\r
import { RecurrenceEditor } from '@motifx-community/ui';\r
\r
/** The standalone editor: it reads and writes the rule text, and describes it in words below. */\r
export default function RuleEditor() {\r
  const s = reactive({ rule: 'FREQ=MONTHLY;BYDAY=2TU;COUNT=6' });\r
  return (\r
    <div class="sched-demo sched-rule">\r
      <RecurrenceEditor x-model={() => s.rule} start={new Date()} />\r
      <p class="sched-log">\r
        <code>{() => s.rule || '(none)'}</code>\r
      </p>\r
    </div>\r
  );\r
}\r
`,O=`import { reactive } from '@motifx/core';\r
import { Scheduler, type DragEventArgs } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
type Locked = Meeting & { allowDrag?: boolean; allowResize?: boolean };\r
\r
/** Nothing may go over lunch (12:00–13:00) or onto a weekend: the drag shows it cannot drop there. "Lunch with Ana" is locked in place. */\r
export default function Rules() {\r
  const list = sampleAppointments() as Locked[];\r
  const lunch = list.find((m) => m.text === 'Lunch with Ana');\r
  if (lunch) {\r
    lunch.allowDrag = false;\r
    lunch.allowResize = false;\r
  }\r
  const s = reactive({ said: '' });\r
  const allowed = (e: DragEventArgs<Locked>) => {\r
    const weekend = [0, 6].includes(e.start.getDay());\r
    const noon = new Date(e.start.getFullYear(), e.start.getMonth(), e.start.getDate(), 12);\r
    const overLunch = !e.allDay && e.start < new Date(noon.getTime() + 3_600_000) && e.end > noon;\r
    e.cancel = weekend || overLunch;\r
    s.said = weekend ? 'Not on a weekend.' : overLunch ? 'Not over lunch.' : '';\r
  };\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Locked> appointments={list} startDayHour={8} endDayHour={19} onMoving={allowed} onResizing={allowed} />\r
      <p class="sched-log" role="status">\r
        {() => s.said}\r
      </p>\r
    </div>\r
  );\r
}\r
`,k=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Scheduler } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** A service that saves late and refuses every third change. */\r
class PickyService extends SlowAdapter<Meeting, number> {\r
  private changes = 0;\r
\r
  protected override async updateRow(key: number, changes: Partial<Meeting>): Promise<Partial<Meeting>> {\r
    await new Promise((done) => setTimeout(done, 700));\r
    if (++this.changes % 3 === 0) throw new Error('The server said no.');\r
    return super.updateRow(key, changes);\r
  }\r
}\r
\r
/** Move an appointment: it waits in place while the server saves, and reverts if saving fails. */\r
export default function Saving() {\r
  const s = reactive({ said: 'Move an appointment: it waits for the server; every third change fails.' });\r
  const source = new data.DataSource<Meeting, number>({ adapter: new PickyService({ data: sampleAppointments(), key: 'id' }, 300), loadMode: 'all' });\r
  return (\r
    <div class="sched-demo" onDisposing={() => source.dispose()}>\r
      <Scheduler<Meeting>\r
        dataSource={source}\r
        currentView="workWeek"\r
        startDayHour={8}\r
        endDayHour={19}\r
        onAppointmentUpdated={(e) => (s.said = \`Saved: \${e.appointment.text}\`)}\r
        onDataError={(e) => (s.said = \`Not saved (\${(e.error as Error).message}); it is back where it was.\`)}\r
      />\r
      <p class="sched-log" role="status">\r
        {() => s.said}\r
      </p>\r
    </div>\r
  );\r
}\r
`,A=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { RadioGroup, Scheduler, type SeriesEditMode } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
import { recurringAppointments, type Booking } from './recurring-appointments';\r
\r
/**\r
 * The series come from a data source, as from a server. Drag an occurrence, change it in its form or\r
 * delete it: the scheduler asks what the change reaches, unless the setting answers, and writes\r
 * it through the adapter (an occurrence changed apart is a row of its own).\r
 */\r
export default function SeriesQuestion() {\r
  const s = reactive({ mode: 'ask' as SeriesEditMode, log: [] as string[] });\r
  let next = 100;\r
  const adapter = new SlowAdapter<Booking, number>({ data: recurringAppointments(), key: 'id', createKey: () => next++ }, 200);\r
  const source = new data.DataSource<Booking, number>({ adapter, loadMode: 'all' });\r
  const say = (text: string) => {\r
    s.log.unshift(text);\r
    if (s.log.length > 6) s.log.pop();\r
  };\r
  return (\r
    <div class="sched-demo" onDisposing={() => source.dispose()}>\r
      <RadioGroup\r
        label="A change to an occurrence reaches"\r
        orientation="horizontal"\r
        items={[\r
          { value: 'ask', text: 'Ask' },\r
          { value: 'occurrence', text: 'This one' },\r
          { value: 'following', text: 'This and following' },\r
          { value: 'series', text: 'The whole series' },\r
        ]}\r
        x-model={() => s.mode}\r
      />\r
      <Scheduler<Booking>\r
        dataSource={source}\r
        startDayHour={8}\r
        endDayHour={18}\r
        seriesEdit={() => s.mode}\r
        onSeriesAnswered={(e) => say(\`Asked about \${e.appointment.text} (\${e.action}): \${e.scope ?? 'cancelled'}\`)}\r
        onAppointmentUpdated={(e) => say(\`Saved \${e.appointment.text}\${e.scope ? \`, \${e.scope}\` : ''}\`)}\r
        onAppointmentDeleted={(e) => say(\`Deleted \${e.appointment.text}\${e.scope ? \`, \${e.scope}\` : ''}\`)}\r
        onDataError={(e) => say(\`Not saved: \${String(e.error)}\${e.undone ? '' : ' (part of it was)'}\`)}\r
      />\r
      <ol class="sched-events" aria-label="What happened">\r
        {s.log.map((line, i) => (\r
          <li key={\`\${i}-\${line}\`}>{line}</li>\r
        ))}\r
      </ol>\r
    </div>\r
  );\r
}\r
`,j=`import { Scheduler, type AppointmentTemplateContext } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** The content of each appointment drawn by a template. The scheduler still positions it, colors it and provides its name. */\r
export default function Templates() {\r
  const template = (c: AppointmentTemplateContext<Meeting>) =>\r
    c.allDay ? (\r
      <strong>{c.text}</strong>\r
    ) : (\r
      <div class="sched-card">\r
        <strong>{c.text}</strong>\r
        <span>{c.allDay ? 'All day' : c.time}</span>\r
        {c.appointment.color ? <span class="sched-tag">{c.appointment.color === '#c62828' ? 'urgent' : 'team'}</span> : <span class="sched-tag">personal</span>}\r
      </div>\r
    );\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Meeting> appointments={sampleAppointments()} currentView="day" startDayHour={8} endDayHour={18} appointmentTemplate={template} />\r
    </div>\r
  );\r
}\r
`,M=`import { reactive } from '@motifx/core';\r
import { Scheduler } from '@motifx-community/ui';\r
import type { Booking } from './recurring-appointments';\r
\r
/**\r
 * The same appointments on two clocks. The call repeats at 09:00 in New York, so in Istanbul it moves an hour when America\r
 * changes its clocks. The flight leaves on Istanbul's clock and lands on New York's: open it, its form has a separate end time zone.\r
 */\r
export default function TimeZones() {\r
  const today = new Date();\r
  const at = (hour: number) => new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), hour));\r
  const appointments = reactive([\r
    // 09:00 in New York, every weekday, in New York's time zone.\r
    { id: 1, text: 'Call with New York', startDate: at(13), endDate: at(14), startDateTimeZone: 'America/New_York', recurrenceRule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },\r
    { id: 2, text: 'Istanbul lunch', startDate: at(9), endDate: at(10), startDateTimeZone: 'Europe/Istanbul' },\r
    // 08:00 in Istanbul to 16:00 in New York.\r
    { id: 3, text: 'Flight to New York', startDate: at(5), endDate: at(20), startDateTimeZone: 'Europe/Istanbul', endDateTimeZone: 'America/New_York' },\r
  ]) as Booking[];\r
  const views = [{ type: 'day' as const, intervalCount: 3 }];\r
  return (\r
    <div class="sched-zones">\r
      <div class="sched-card">\r
        <span class="sched-tag">Europe/Istanbul</span>\r
        <Scheduler<Booking> appointments={appointments} views={views} timeZone="Europe/Istanbul" startDayHour={6} endDayHour={22} editing={{ allowTimeZones: true }} />\r
      </div>\r
      <div class="sched-card">\r
        <span class="sched-tag">America/New_York</span>\r
        <Scheduler<Booking> appointments={appointments} views={views} timeZone="America/New_York" startDayHour={0} endDayHour={16} editing={{ allowTimeZones: true }} />\r
      </div>\r
    </div>\r
  );\r
}\r
`,N=`import { Scheduler } from '@motifx-community/ui';\r
import { jobs, members, type Job } from './timeline-data';\r
\r
/**\r
 * The four timeline views, a row per person. Jobs at the same time stack in their row, and the row\r
 * grows. Drag one along its row or to another person; drag its ends to change its time.\r
 */\r
export default function Timeline() {\r
  const resources = [{ field: 'ownerId', label: 'Person', items: members, useColorAsDefault: true }];\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        groups={['ownerId']}\r
        views={['timelineDay', 'timelineWeek', 'timelineWorkWeek', 'timelineMonth']}\r
        currentView="timelineWeek"\r
        startDayHour={7}\r
        endDayHour={20}\r
        cellDuration={60}\r
      />\r
    </div>\r
  );\r
}\r
`,P=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch, type MoreListContext } from '@motifx-community/ui';\r
import { jobs, members, type Job } from './timeline-data';\r
\r
/** A short list of its own for "+N more": the day and each job's name. */\r
function Jobs(context: MoreListContext<Job>) {\r
  return (\r
    <div class="sched-more">\r
      <strong>{() => context.date?.toLocaleDateString() ?? ''}</strong>\r
      {context.appointments.map((job) => (\r
        <button key={job.id} type="button" class="sched-more__item" onclick={(e: MouseEvent) => context.choose(job, e)}>\r
          {job.text}\r
        </button>\r
      ))}\r
    </div>\r
  );\r
}\r
\r
/**\r
 * Views with settings of their own: a working day in half hours, a fortnight in four-hour cells\r
 * counted from a fixed Monday (\`startDate\`), and a month of days with at most two lanes a row\r
 * ("+N more" opens a list of its own). A setting not given is the scheduler's.\r
 */\r
export default function TimelineSettings() {\r
  const s = reactive({ dim: true });\r
  const resources = [{ field: 'ownerId', label: 'Person', items: members, useColorAsDefault: true }];\r
  const monday = new Date(2026, 0, 5);\r
  return (\r
    <div class="sched-demo">\r
      <Switch label="Ended ones quieter" x-model={() => s.dim} />\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        groups={['ownerId']}\r
        views={[\r
          { type: 'timelineDay', name: 'workday', text: 'Workday', startDayHour: 8, endDayHour: 18, cellDuration: 30 },\r
          { type: 'timelineWeek', name: 'fortnight', text: 'Fortnight', intervalCount: 2, startDate: monday, cellDuration: 240 },\r
          { type: 'timelineMonth', name: 'month', text: 'Month', maxAppointmentsPerCell: 2, moreListTemplate: Jobs },\r
        ]}\r
        currentView="fortnight"\r
        dimPast={() => s.dim}\r
      />\r
    </div>\r
  );\r
}\r
`,F=`import { Scheduler, type AppointmentTemplateContext, type CellTemplateContext, type DateTemplateContext, type ResourceHeaderContext, type TimeTemplateContext } from '@motifx-community/ui';\r
import { jobs, members, type Job, type Member } from './timeline-data';\r
\r
/**\r
 * Templates, for the scheduler and for one view: the person's head with their hours, each day's\r
 * head, the hours, a mark on the cells outside the work hours (in the week only: a view's own\r
 * template wins) and the job's content.\r
 */\r
export default function TimelineTemplates() {\r
  const resources = [{ field: 'ownerId', label: 'Person', items: members, useColorAsDefault: true }];\r
  const head = (c: ResourceHeaderContext) => {\r
    const person = c.item as Member;\r
    return (\r
      <div class="sched-person">\r
        <span class="sched-person__avatar" style={{ '--person-color': c.color }} aria-hidden="true">\r
          {c.text\r
            .split(' ')\r
            .map((p) => p[0])\r
            .join('')}\r
        </span>\r
        <span class="sched-person__name">\r
          <strong>{c.text}</strong>\r
          <small>{\`\${person.workStartHour ?? 9}:00–\${person.workEndHour ?? 17}:00\`}</small>\r
        </span>\r
      </div>\r
    );\r
  };\r
  const date = (c: DateTemplateContext) => <span class="sched-date">{\`\${c.weekday} \${c.number}\`}</span>;\r
  const time = (c: TimeTemplateContext) => <span class="sched-time">{c.text}</span>;\r
  const cell = (c: CellTemplateContext) => <span class="sched-off" data-off={() => (!c.work ? '' : null)} aria-hidden="true" />;\r
  const job = (c: AppointmentTemplateContext<Job>) => (\r
    <span class="sched-job">\r
      <strong>{c.text}</strong> <span>{c.time}</span>\r
    </span>\r
  );\r
  return (\r
    <div class="sched-demo">\r
      <Scheduler<Job>\r
        appointments={jobs()}\r
        resources={resources}\r
        groups={['ownerId']}\r
        views={['timelineDay', { type: 'timelineWeek', dataCellTemplate: cell }]}\r
        currentView="timelineWeek"\r
        startDayHour={7}\r
        endDayHour={20}\r
        cellDuration={60}\r
        resourceHeaderTemplate={head}\r
        dateCellTemplate={date}\r
        timeCellTemplate={time}\r
        appointmentTemplate={job}\r
      />\r
    </div>\r
  );\r
}\r
`,I=`import { reactive } from '@motifx/core';\r
import { NumberBox, Scheduler, Stack, Switch } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/**\r
 * A finger: hold an appointment to lift it and drag it; let go and its handles stay, drag one to\r
 * resize. Swipe sideways for the next or the previous days; pinch to zoom the hours. Tap a free\r
 * cell, then tap it again for a new appointment.\r
 */\r
export default function Touch() {\r
  const s = reactive({ swipe: true, pinch: true, zoom: 1, said: '' });\r
  return (\r
    <div class="sched-demo">\r
      <Stack orientation="horizontal" wrap align="center" gap="lg">\r
        <Switch label="Swipe between days" x-model={() => s.swipe} />\r
        <Switch label="Pinch to zoom" x-model={() => s.pinch} />\r
        <NumberBox label="Zoom" labelMode="side" min={0.5} max={4} step={0.25} x-model={() => s.zoom} />\r
        <output class="sched-log">{() => s.said}</output>\r
      </Stack>\r
      <Scheduler<Meeting>\r
        appointments={sampleAppointments()}\r
        views={['day', 'week', 'timelineDay']}\r
        currentView="week"\r
        presentation="tablet"\r
        swipeNavigation={() => s.swipe}\r
        pinchZoom={() => s.pinch}\r
        timeZoom={() => s.zoom}\r
        onTimeZoomChanged={(e) => {\r
          s.zoom = e.to;\r
          s.said = \`Zoomed from \${e.from.toFixed(2)} to \${e.to.toFixed(2)}\`;\r
        }}\r
        onMoveEnd={(e) => (s.said = \`\${e.appointment.text} moved\`)}\r
        onDateChanged={(e) => (s.said = e.byUser ? \`Moved to \${e.to.toDateString()}\` : s.said)}\r
      />\r
    </div>\r
  );\r
}\r
`,L=`import { reactive } from '@motifx/core';\r
import { Scheduler, Switch } from '@motifx-community/ui';\r
import { sampleAppointments, type Meeting } from './sample-appointments';\r
\r
/** Views of its own (three days, two weeks) next to the built-in ones, and settings bound to switches. */\r
export default function Views() {\r
  const s = reactive({\r
    allDay: true,\r
    dim: true,\r
    cascade: false,\r
    quarter: false,\r
    holidays: true,\r
  });\r
  // Every Friday is a holiday here, to show the appearance.\r
  const friday = (date: Date) => date.getDay() === 5;\r
  return (\r
    <div class="sched-demo">\r
      <div class="docs-flow">\r
        <Switch label="All-day panel" x-model={() => s.allDay} />\r
        <Switch label="Ended ones quieter" x-model={() => s.dim} />\r
        <Switch label="Cascade" x-model={() => s.cascade} />\r
        <Switch label="15-minute cells" x-model={() => s.quarter} />\r
        <Switch label="Fridays off" x-model={() => s.holidays} />\r
      </div>\r
      <Scheduler<Meeting>\r
        appointments={sampleAppointments()}\r
        views={[\r
          'day',\r
          { type: 'day', name: 'threeDays', text: '3 days', intervalCount: 3 },\r
          'workWeek',\r
          { type: 'week', name: 'twoWeeks', text: '2 weeks', intervalCount: 2 },\r
          'month',\r
        ]}\r
        currentView="threeDays"\r
        startDayHour={8}\r
        endDayHour={20}\r
        allDayPanel={() => s.allDay}\r
        dimPast={() => s.dim}\r
        overlapMode={() => (s.cascade ? 'cascade' : 'columns')}\r
        cellDuration={() => (s.quarter ? 15 : 30)}\r
        isHoliday={() => (s.holidays ? friday : null)}\r
      />\r
    </div>\r
  );\r
}\r
`,R=`import { reactive } from '@motifx/core';\r
\r
export interface Task {\r
  id: number;\r
  text: string;\r
  startDate: Date;\r
  endDate: Date;\r
  resourceId: number;\r
}\r
\r
export interface Machine {\r
  id: number;\r
  text: string;\r
  color: string;\r
}\r
\r
const COLORS = ['#1565c0', '#2e7d32', '#6a1b9a', '#ad1457', '#ef6c00', '#00838f', '#455a64', '#5d4037'];\r
const WORK = ['Cut', 'Weld', 'Paint', 'Check', 'Pack', 'Load', 'Clean', 'Test'];\r
\r
/** \`count\` resources, named and coloured in turn. */\r
export function machines(count: number): Machine[] {\r
  return Array.from({ length: count }, (_, i) => ({ id: i + 1, text: \`Line \${String(i + 1).padStart(4, '0')}\`, color: COLORS[i % COLORS.length] }));\r
}\r
\r
/**\r
 * \`count\` tasks over the week of \`day\` that starts on \`firstDay\` (0 Sunday … 6 Saturday; a scheduler's\r
 * \`firstDayOfWeek\`, so they fill the week it shows), spread over the resources: each one an hour or a few long, in\r
 * the working hours, some over each other (a pseudo-random spread, the same each time).\r
 */\r
export function tasks(count: number, resources: number, firstDay: number, day = new Date()): Task[] {\r
  const first = new Date(day.getFullYear(), day.getMonth(), day.getDate() - ((day.getDay() - firstDay + 7) % 7));\r
  let seed = 7;\r
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;\r
  const out: Task[] = [];\r
  for (let i = 0; i < count; i++) {\r
    const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() + Math.floor(next() * 7), 6 + Math.floor(next() * 12), next() < 0.5 ? 0 : 30);\r
    const end = new Date(start.getTime() + (1 + Math.floor(next() * 4)) * 3_600_000);\r
    out.push({ id: i + 1, text: \`\${WORK[i % WORK.length]} \${i + 1}\`, startDate: start, endDate: end, resourceId: 1 + (i % resources) });\r
  }\r
  return reactive(out) as Task[];\r
}\r
`,z=`import { reactive } from '@motifx/core';\r
import { formatRuleDate } from '@motifx-community/ui';\r
\r
export interface Booking {\r
  id: number;\r
  text: string;\r
  startDate: Date;\r
  endDate: Date;\r
  allDay?: boolean;\r
  color?: string;\r
  recurrenceRule?: string;\r
  recurrenceException?: string;\r
  recurrenceId?: number;\r
  startDateTimeZone?: string;\r
  endDateTimeZone?: string;\r
}\r
\r
/** Series around this week: a daily standup with one excluded day and one moved, a review every other week, a report on the last Friday, and an all-day Friday. */\r
export function recurringAppointments(): Booking[] {\r
  const today = new Date();\r
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));\r
  const day = (offset: number, hour = 0, minute = 0) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + offset, hour, minute);\r
  return reactive([\r
    {\r
      id: 1,\r
      text: 'Team standup',\r
      startDate: day(-21, 9),\r
      endDate: day(-21, 9, 30),\r
      recurrenceRule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',\r
      // This Tuesday is excluded, and this Wednesday's occurrence is moved (appointment 2).\r
      recurrenceException: [day(1, 9), day(2, 9)].map((d) => formatRuleDate({ time: d.getTime(), utc: true, dateOnly: false })).join(','),\r
    },\r
    { id: 2, text: 'Team standup', startDate: day(2, 11), endDate: day(2, 11, 30), recurrenceId: 1 },\r
    {\r
      id: 3,\r
      text: 'Design review',\r
      startDate: day(-11, 14),\r
      endDate: day(-11, 15, 30),\r
      color: '#7c4dff',\r
      recurrenceRule: 'FREQ=WEEKLY;INTERVAL=2;BYDAY=TH',\r
    },\r
    {\r
      id: 4,\r
      text: 'Monthly report',\r
      startDate: day(-60, 16),\r
      endDate: day(-60, 17),\r
      color: '#c62828',\r
      recurrenceRule: 'FREQ=MONTHLY;BYDAY=-1FR',\r
    },\r
    {\r
      id: 5,\r
      text: 'Remote day',\r
      startDate: day(-3),\r
      endDate: day(-2),\r
      allDay: true,\r
      color: '#00838f',\r
      recurrenceRule: 'FREQ=WEEKLY;BYDAY=FR;COUNT=12',\r
    },\r
    { id: 6, text: 'Lunch with Ana', startDate: day(3, 12, 30), endDate: day(3, 13, 30), color: '#2e7d32' },\r
  ]) as Booking[];\r
}\r
`,B=`import { reactive } from '@motifx/core';\r
\r
export interface Booking {\r
  id: number;\r
  text: string;\r
  startDate: Date;\r
  endDate: Date;\r
  allDay?: boolean;\r
  roomId?: number;\r
  ownerIds?: number[];\r
  color?: string;\r
  description?: string;\r
}\r
\r
export interface Room {\r
  id: number;\r
  text: string;\r
  color: string;\r
  workStartHour?: number;\r
  workEndHour?: number;\r
}\r
\r
export interface Person {\r
  id: number;\r
  text: string;\r
  color: string;\r
  /** The room the person works in. */\r
  roomId: number;\r
  workDays?: number[];\r
}\r
\r
export const rooms: Room[] = [\r
  { id: 1, text: 'Atlas', color: '#1565c0' },\r
  // Open from 10 to 18.\r
  { id: 2, text: 'Bosphorus', color: '#2e7d32', workStartHour: 10, workEndHour: 18 },\r
  { id: 3, text: 'Cappadocia', color: '#6a1b9a' },\r
];\r
\r
export const people: Person[] = [\r
  { id: 1, text: 'Ana Silva', color: '#ad1457', roomId: 1 },\r
  { id: 2, text: 'Ben Okafor', color: '#ef6c00', roomId: 1 },\r
  // Works Monday to Thursday.\r
  { id: 3, text: 'Cem Yılmaz', color: '#00838f', roomId: 2, workDays: [1, 2, 3, 4] },\r
  { id: 4, text: 'Dana Ivanova', color: '#455a64', roomId: 3 },\r
];\r
\r
/** A week of bookings around today: each in a room, with one or more people. */\r
export function bookings(): Booking[] {\r
  const today = new Date();\r
  const day = (offset: number, hour: number, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour, minute);\r
  return reactive([\r
    { id: 1, text: 'Team standup', startDate: day(0, 9), endDate: day(0, 9, 30), roomId: 1, ownerIds: [1, 2] },\r
    { id: 2, text: 'Design review', startDate: day(0, 10), endDate: day(0, 11, 30), roomId: 1, ownerIds: [1] },\r
    { id: 3, text: 'Supplier call', startDate: day(0, 14), endDate: day(0, 15), roomId: 2, ownerIds: [3] },\r
    { id: 4, text: 'Hiring panel', startDate: day(1, 13), endDate: day(1, 15), roomId: 3, ownerIds: [4, 2] },\r
    { id: 5, text: 'Budget', startDate: day(1, 10), endDate: day(1, 11), roomId: 2, ownerIds: [3] },\r
    { id: 6, text: 'Workshop', startDate: day(2, 9), endDate: day(2, 12), roomId: 3, ownerIds: [4] },\r
    { id: 7, text: 'One-on-one', startDate: day(2, 15), endDate: day(2, 15, 30), roomId: 1, ownerIds: [2] },\r
    { id: 8, text: 'Offsite', startDate: day(3, 0), endDate: day(5, 0), allDay: true, roomId: 3, ownerIds: [1, 4] },\r
    { id: 9, text: 'Retro', startDate: day(-1, 16), endDate: day(-1, 17), roomId: 1, ownerIds: [1, 2] },\r
    { id: 10, text: 'Customer visit', startDate: day(-2, 11), endDate: day(-2, 12, 30), roomId: 2, ownerIds: [3, 1] },\r
  ]) as Booking[];\r
}\r
`,V=`import { reactive } from '@motifx/core';\r
\r
export interface Meeting {\r
  id: number;\r
  text: string;\r
  startDate: Date;\r
  endDate: Date;\r
  allDay?: boolean;\r
  color?: string;\r
  description?: string;\r
}\r
\r
/** A week of appointments around today, so the examples always show something. */\r
export function sampleAppointments(): Meeting[] {\r
  const today = new Date();\r
  const day = (offset: number, hour: number, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour, minute);\r
  return reactive([\r
    {\r
      id: 1,\r
      text: 'Team standup',\r
      startDate: day(0, 9),\r
      endDate: day(0, 9, 15),\r
    },\r
    {\r
      id: 2,\r
      text: 'Design review',\r
      startDate: day(0, 10),\r
      endDate: day(0, 11, 30),\r
      color: '#7c4dff',\r
    },\r
    {\r
      id: 3,\r
      text: 'Lunch with Ana',\r
      startDate: day(0, 12, 30),\r
      endDate: day(0, 13, 30),\r
      color: '#2e7d32',\r
    },\r
    {\r
      id: 4,\r
      text: 'Release planning',\r
      startDate: day(0, 10, 30),\r
      endDate: day(0, 12),\r
    },\r
    {\r
      id: 5,\r
      text: 'Customer call',\r
      startDate: day(1, 14),\r
      endDate: day(1, 15),\r
      color: '#c62828',\r
    },\r
    {\r
      id: 6,\r
      text: 'Conference',\r
      startDate: day(-1, 0),\r
      endDate: day(1, 0),\r
      allDay: true,\r
      color: '#ef6c00',\r
    },\r
    {\r
      id: 7,\r
      text: 'Code freeze',\r
      startDate: day(2, 0),\r
      endDate: day(2, 0),\r
      allDay: true,\r
    },\r
    {\r
      id: 8,\r
      text: 'Night deploy',\r
      startDate: day(2, 22),\r
      endDate: day(3, 1, 30),\r
      color: '#455a64',\r
    },\r
    {\r
      id: 9,\r
      text: 'One-on-one',\r
      startDate: day(-2, 16),\r
      endDate: day(-2, 16, 30),\r
    },\r
    {\r
      id: 10,\r
      text: 'Workshop',\r
      startDate: day(3, 9),\r
      endDate: day(3, 12),\r
      color: '#00838f',\r
    },\r
    { id: 11, text: 'Interview', startDate: day(3, 10), endDate: day(3, 11) },\r
    { id: 12, text: 'Retro', startDate: day(4, 15), endDate: day(4, 16) },\r
    {\r
      id: 13,\r
      text: 'Board meeting',\r
      startDate: day(7, 9),\r
      endDate: day(7, 11),\r
    },\r
    {\r
      id: 14,\r
      text: 'Trip to Izmir',\r
      startDate: day(8, 0),\r
      endDate: day(11, 0),\r
      allDay: true,\r
      color: '#ad1457',\r
    },\r
    {\r
      id: 15,\r
      text: 'Dentist',\r
      startDate: day(-5, 8, 30),\r
      endDate: day(-5, 9, 15),\r
    },\r
  ]) as Meeting[];\r
}\r
`,H=`import { reactive } from '@motifx/core';\r
\r
export interface Job {\r
  id: number;\r
  text: string;\r
  startDate: Date;\r
  endDate: Date;\r
  allDay?: boolean;\r
  teamId?: number;\r
  ownerId?: number;\r
  color?: string;\r
  recurrenceRule?: string;\r
}\r
\r
export interface Team {\r
  id: number;\r
  text: string;\r
  color: string;\r
}\r
\r
export interface Member {\r
  id: number;\r
  text: string;\r
  color: string;\r
  /** The team the person is in. */\r
  teamId: number;\r
  workStartHour?: number;\r
  workEndHour?: number;\r
}\r
\r
export const teams: Team[] = [\r
  { id: 1, text: 'Field service', color: '#1565c0' },\r
  { id: 2, text: 'Workshop', color: '#2e7d32' },\r
  { id: 3, text: 'Support desk', color: '#6a1b9a' },\r
];\r
\r
export const members: Member[] = [\r
  { id: 1, text: 'Ana Silva', color: '#ad1457', teamId: 1 },\r
  { id: 2, text: 'Ben Okafor', color: '#ef6c00', teamId: 1 },\r
  { id: 3, text: 'Cem Yılmaz', color: '#00838f', teamId: 1, workStartHour: 7, workEndHour: 15 },\r
  { id: 4, text: 'Dana Ivanova', color: '#455a64', teamId: 2 },\r
  { id: 5, text: 'Emil Novak', color: '#5d4037', teamId: 2 },\r
  { id: 6, text: 'Fatma Demir', color: '#c62828', teamId: 3, workStartHour: 12, workEndHour: 20 },\r
  { id: 7, text: 'Gus Moreau', color: '#283593', teamId: 3 },\r
];\r
\r
const WORK = ['Install', 'Repair', 'Inspection', 'Calls', 'Delivery', 'Training', 'Planning', 'Visit'];\r
\r
/** A fortnight of jobs around today: a few a day for each person, some over each other, some over days. */\r
export function jobs(): Job[] {\r
  const today = new Date();\r
  const day = (offset: number, hour: number, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, hour, minute);\r
  const out: Job[] = [];\r
  let id = 1;\r
  for (const member of members) {\r
    for (let offset = -7; offset <= 7; offset++) {\r
      // A stable spread: each person's day has its own hours.\r
      const seed = (member.id * 31 + offset * 17 + 400) % 97;\r
      if (seed % 5 === 0) continue;\r
      const start = 8 + (seed % 6);\r
      const length = 1 + (seed % 3);\r
      out.push({ id: id++, text: WORK[seed % WORK.length], startDate: day(offset, start), endDate: day(offset, start + length, seed % 2 ? 30 : 0), teamId: member.teamId, ownerId: member.id });\r
      if (seed % 4 === 1) out.push({ id: id++, text: WORK[(seed + 3) % WORK.length], startDate: day(offset, start + 1), endDate: day(offset, start + 2, 30), teamId: member.teamId, ownerId: member.id });\r
    }\r
  }\r
  out.push({ id: id++, text: 'Trade fair', startDate: day(1, 0), endDate: day(3, 0), allDay: true, teamId: 1, ownerId: 1 });\r
  out.push({ id: id++, text: 'Night shift', startDate: day(0, 20), endDate: day(1, 6), teamId: 3, ownerId: 7 });\r
  out.push({ id: id++, text: 'Stand-up', startDate: day(-7, 9), endDate: day(-7, 9, 15), teamId: 2, ownerId: 4, recurrenceRule: 'FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR' });\r
  return reactive(out) as Job[];\r
}\r
`;export{p as A,r as B,b as C,g as D,_ as E,c as F,t as H,s as I,o as L,d as M,u as N,h as O,l as P,a as R,x as S,v as T,e as U,n as V,E as _,R as a,C as b,F as c,M as d,j as f,D as g,O as h,z as i,f as j,m as k,P as l,k as m,V as n,L as o,A as p,B as r,I as s,H as t,N as u,T as v,y as w,S as x,w as y,i as z};