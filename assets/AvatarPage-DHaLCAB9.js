import{er as e,n as t,rr as n,tr as r}from"./next-id-C6sniUmA.js";import{t as i}from"./Avatar-C3KUHtO_.js";import{t as a}from"./AvatarGroup-65Jls1W9.js";import{t as o}from"./Stack-DzzN6osM.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-BwZFy5Cc.js";import{t as f}from"./sources-BXVvOiIY.js";var p=`import { Avatar, Stack } from '@motifx-community/ui';\r
\r
// An inline SVG sunset, so that the example needs no network access.\r
const PICTURE = \`data:image/svg+xml,\${encodeURIComponent(\r
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="sky" x2="0" y2="1">' +\r
    '<stop offset="0" stop-color="#3b5bdb"/><stop offset="1" stop-color="#f08c00"/></linearGradient></defs>' +\r
    '<rect width="64" height="64" fill="url(#sky)"/><circle cx="32" cy="40" r="12" fill="#ffd43b"/>' +\r
    '<path d="M0 46h64v18H0z" fill="#2b8a3e"/></svg>',\r
)}\`;\r
\r
/** A picture; initials when there is none or it cannot load; a person icon without a name. */\r
export default function Content() {\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Avatar name="Ada Lovelace" src={PICTURE} />\r
      <Avatar name="Ada Lovelace" />\r
      <Avatar name="Alan Turing" src="does-not-exist.png" />\r
      <Avatar initials="QA" label="Quality team" />\r
      <Avatar />\r
    </Stack>\r
  );\r
}\r
`,m=`import { Avatar, AvatarGroup, Stack } from '@motifx-community/ui';\r
\r
const TEAM = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov'];\r
\r
/** Stacked with the rest counted, side by side, and a total larger than the avatars given. */\r
export default function Groups() {\r
  return (\r
    <Stack gap="lg">\r
      <AvatarGroup max={3} label="Team">\r
        {TEAM.map((name) => (\r
          <Avatar key={name} name={name} />\r
        ))}\r
      </AvatarGroup>\r
      <AvatarGroup layout="spread" size="sm" label="Team">\r
        {TEAM.map((name) => (\r
          <Avatar key={name} name={name} />\r
        ))}\r
      </AvatarGroup>\r
      <AvatarGroup size="lg" total={42} label="Followers">\r
        {TEAM.slice(0, 3).map((name) => (\r
          <Avatar key={name} name={name} />\r
        ))}\r
      </AvatarGroup>\r
    </Stack>\r
  );\r
}\r
`,h=`import { reactive } from '@motifx/core';\r
import { Avatar, Button, Stack, type AvatarStatus } from '@motifx-community/ui';\r
\r
const PEOPLE = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper'];\r
const STATUSES: AvatarStatus[] = ['online', 'away', 'busy', 'offline'];\r
\r
/** An avatar in JSX tracks its functions, and one created with \`new\` accepts the same properties programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ person: 0, status: 0 });\r
  const coded = new Avatar({ name: 'Edsger Dijkstra', tone: 'success', shape: 'square' });\r
\r
  return (\r
    <Stack orientation="horizontal" wrap align="center">\r
      <Avatar name={() => PEOPLE[s.person]} status={() => STATUSES[s.status]} />\r
      <Button text="Next person" variant="outline" onclick={() => (s.person = (s.person + 1) % PEOPLE.length)} />\r
      <Button text="Next presence" variant="outline" onclick={() => (s.status = (s.status + 1) % STATUSES.length)} />\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`,g=`import { Avatar, Stack, type AvatarSize, type AvatarStatus } from '@motifx-community/ui';\r
\r
const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];\r
const STATUSES: AvatarStatus[] = ['online', 'away', 'busy', 'offline'];\r
\r
/** Each size, with each presence. */\r
export default function Sizes() {\r
  return (\r
    <Stack>\r
      {STATUSES.map((status) => (\r
        <Stack key={status} orientation="horizontal" wrap align="center">\r
          {SIZES.map((size) => (\r
            <Avatar key={size} name="Grace Hopper" size={size} status={status} />\r
          ))}\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,_=`import { Avatar, Stack, type AvatarShape, type AvatarTone } from '@motifx-community/ui';\r
\r
const TONES: AvatarTone[] = ['standard', 'accent', 'info', 'success', 'caution', 'danger'];\r
const SHAPES: AvatarShape[] = ['circle', 'square'];\r
const PEOPLE = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov', 'Linus Torvalds'];\r
\r
/** Every tone in each shape; \`auto\` takes a tone from the name, the same for the same name. */\r
export default function Tones() {\r
  return (\r
    <Stack>\r
      {SHAPES.map((shape) => (\r
        <Stack key={shape} orientation="horizontal" wrap align="center">\r
          {TONES.map((tone) => (\r
            <Avatar key={tone} name={tone} tone={tone} shape={shape} label={\`\${tone}, \${shape}\`} />\r
          ))}\r
        </Stack>\r
      ))}\r
      <Stack orientation="horizontal" wrap align="center">\r
        {PEOPLE.map((name) => (\r
          <Avatar key={name} name={name} tone="auto" />\r
        ))}\r
      </Stack>\r
    </Stack>\r
  );\r
}\r
`,v=`data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%233b5bdb%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f08c00%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22url(%23sky)%22%2F%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2240%22%20r%3D%2212%22%20fill%3D%22%23ffd43b%22%2F%3E%3Cpath%20d%3D%22M0%2046h64v18H0z%22%20fill%3D%22%232b8a3e%22%2F%3E%3C%2Fsvg%3E`;function y(){return e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(i,{name:`Ada Lovelace`,src:v,runover:{},childs:[]}),e(i,{name:`Ada Lovelace`,runover:{},childs:[]}),e(i,{name:`Alan Turing`,src:`does-not-exist.png`,runover:{},childs:[]}),e(i,{initials:`QA`,label:`Quality team`,runover:{},childs:[]}),e(i,{runover:{},childs:[]})]})}var b=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`],x=[`online`,`away`,`busy`,`offline`];function S(){let r=n({person:0,status:0}),a=new i({name:`Edsger Dijkstra`,tone:`success`,shape:`square`});return e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(i,{name:()=>b[r.person],status:()=>x[r.status],runover:{},childs:[]}),e(t,{text:`Next person`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.person=(r.person+1)%b.length)}},childs:[]}),e(t,{text:`Next presence`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.status=(r.status+1)%x.length)}},childs:[]}),e(`span`,{onConfig:e=>e.controls.add(a)})]})}var C=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`,`Edsger Dijkstra`,`Barbara Liskov`];function w(){return e(o,{gap:`lg`,runover:{},childs:[e(a,{max:3,label:`Team`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>C??[],t=>e(i,{indexkey:()=>t,name:t,runover:{},childs:[]}))}})]}),e(a,{layout:`spread`,size:`sm`,label:`Team`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>C??[],t=>e(i,{indexkey:()=>t,name:t,runover:{},childs:[]}))}})]}),e(a,{size:`lg`,total:42,label:`Followers`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>{let e;return C&&C.slice&&(e=C.slice(0,3))!=null?typeof e==`function`?e():e:[]},t=>e(i,{indexkey:()=>t,name:t,runover:{},childs:[]}))}})]})]})}var T=[`xs`,`sm`,`md`,`lg`,`xl`],E=[`online`,`away`,`busy`,`offline`];function D(){return e(o,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>E??[],t=>e(o,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>T??[],n=>e(i,{indexkey:()=>n,name:`Grace Hopper`,size:n,status:t,runover:{},childs:[]}))}})]}))}})]})}var O=[`standard`,`accent`,`info`,`success`,`caution`,`danger`],k=[`circle`,`square`],A=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`,`Edsger Dijkstra`,`Barbara Liskov`,`Linus Torvalds`];function j(){return e(o,{runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>k??[],t=>e(o,{indexkey:()=>t,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>O??[],n=>e(i,{indexkey:()=>n,name:n,tone:n,shape:t,label:`${n}, ${t}`,runover:{},childs:[]}))}})]}))}}),e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>A??[],t=>e(i,{indexkey:()=>t,name:t,tone:`auto`,runover:{},childs:[]}))}})]})]})}var M=f(Object.assign({"./examples/Content.tsx":p,"./examples/Groups.tsx":m,"./examples/Programmatic.tsx":h,"./examples/Sizes.tsx":g,"./examples/Tones.tsx":_})),N=[[`src`,"`Bind<string | null>`","`null`",`The picture. Until it loads, or if it fails, the initials appear, or the person icon if there are none.`],[`name`,"`Bind<string>`","`''`",`The person's name. It is used to create the initials and is announced by screen readers.`],[`initials`,"`Bind<string>`","`''`","Custom initials that replace the ones created from `name`."],[`label`,"`Bind<string>`","`''`",`The text screen readers announce instead of the name.`],[`size`,"`Bind<AvatarSize>`","`'md'`","`xs`, `sm`, `md`, `lg` or `xl`. In a group, the group's size applies."],[`shape`,"`Bind<AvatarShape>`","Set by the design language (`circle`)","`circle` or `square` (using the design language's corner radius for the size)."],[`tone`,"`Bind<AvatarTone>`",`Set by the design language`,"`standard`, `accent`, `info`, `success`, `caution`, `danger`, or `auto`, which derives a tone from the name so the same name always has the same tone. Material and Lilac use `accent`, and the others use `standard`."],[`status`,"`Bind<AvatarStatus | null>`","`null`","`online`, `away`, `busy` or `offline`: a presence dot on the lower end corner."],[`visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],P=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`shownInitials`,`read-only`,`The displayed initials: the ones provided, otherwise the ones created from the name.`],[`showsPicture`,`read-only`,`Indicates whether the picture has loaded and is currently shown.`]],F=[[`size`,"`Bind<AvatarSize>`","`'md'`",`The size of every avatar in the group.`],[`layout`,"`Bind<AvatarGroupLayout>`","Set by the design language (`stack`)","`stack` overlaps each avatar on the previous one, and `spread` places them side by side."],[`max`,"`Bind<number | null>`","`null`","The maximum number of avatars shown. The others are counted in a `+N` after them."],[`total`,"`Bind<number | null>`","`null`","The total number of people when only some are provided. The rest are counted in the `+N`."],[`label`,"`Bind<string>`","`''`",`The accessible name of the group (“Members”).`]],I=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`members`,`read-only`,"The provided avatars in order, including those from JSX lists. The `+N` is not included."],[`hiddenCount`,`read-only`,"The number of people counted in the `+N`, or 0 when it is not shown."]],L=[[`initialsOf(name, locale)`,"`string`",`Creates initials from a name: the first letters of the first and last words, using the capitalization rules of the language.`]],R=[[`Name`,'With a name or label, the avatar is an image with that name (`role="img"`), and the presence follows it (“Ada Lovelace, Away”).'],[`No name`,`An avatar with no name, label or presence is hidden from screen readers.`],[`Picture`,"The picture has an empty `alt`, because the avatar carries the name."],[`Group`,'`role="group"` with its label. The `+N` states how many people are not shown (“8 more people”).'],[`Colour`,`Presence is not conveyed by color alone. It is included in the name screen readers announce, and Fluent draws a mark in the dot.`]],z=[[`.mx-avatar`,"The avatar. `data-size`, `data-shape`, `data-tone`."],[`.mx-avatar__image`,"The picture. `data-pending` until it loads."],[`.mx-avatar__initials, .mx-avatar__icon`,`The initials, and the person icon shown without them.`],[`.mx-avatar__status`,"The presence dot. `data-status`."],[`.mx-avatar-group`,"The group. `data-size`, `data-layout`. An avatar that is not shown has `data-beyond`."],[`.mx-avatar-group__more`,"The `+N` avatar."]],B=[[`avatar.avatar`,`Unit: the avatar at rest (the standard tone) and in each tone.`],[`avatar.icon, avatar.status, avatar.status-icon`,`Units: the person icon, the presence dot and its ring per status, and a mark inside the dot per status.`],[`avatar.size.*, avatar.font-size.*, avatar.icon-size.*, avatar.status-size.*, avatar.square-radius.*`,`The avatar, its initials, its icon, its dot and its square corners, per size.`],[`avatar.tone, avatar.shape`,`The default tone and shape.`],[`avatar-group.stacked`,`Unit: the ring that separates a stacked avatar from the one it overlaps.`],[`avatar-group.overlap.*, avatar-group.gap.*, avatar-group.layout`,`The overlap of stacked avatars, the gap between spread avatars, and the default layout.`]];function V(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(u,{text:`Represents a person with a picture, initials or an icon, with an optional presence indicator on its corner. A group stacks or spreads avatars and counts the ones it does not show.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(s,{anchor:`import`,title:`Import`,runover:{},childs:[e(l,{code:`
import { Avatar, AvatarGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(s,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{files:M(`Programmatic.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(s,{anchor:`content`,title:`Picture, initials and icon`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:`The picture appears once it has loaded. Until then, or if it fails to load, the initials appear. Without a name, the person icon appears.`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{files:M(`Content.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(s,{anchor:`tones`,title:`Tones and shapes`,runover:{},childs:[e(c,{files:M(`Tones.tsx`),runover:{},childs:[e(j,{runover:{},childs:[]})]})]});t.controls.add(o);let f=e(s,{anchor:`sizes`,title:`Sizes and presence`,runover:{},childs:[e(c,{files:M(`Sizes.tsx`),runover:{},childs:[e(D,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(s,{anchor:`groups`,title:`Groups`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`max` sets how many avatars are shown, and the rest are counted in a `+N`. `total` also counts people who are not provided. The group sets the size of all its avatars.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{files:M(`Groups.tsx`),runover:{},childs:[e(w,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(s,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(d,{head:[`Topic`,`Details`],rows:R,runover:{},childs:[]})]});t.controls.add(m);let h=e(s,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Initials use the capitalization rules of the kit language (`uiLocale`), so “ilgin” becomes “İ” in Turkish. The presence and `+N` strings are kit strings (`presenceOnline` … `presenceOffline`, `avatarPresence`, `moreItems`, `avatarGroupMore`) and change with the language.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(h);let g=e(s,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(d,{head:[`Hook`,`Description`],rows:z,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Token`,`Description`],rows:B,runover:{},childs:[]})]});t.controls.add(g);let _=e(s,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Avatar props`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Prop`,`Type`,`Default`,`Description`],rows:N,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Avatar properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Property`,`Access`,`Description`],rows:P,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`AvatarGroup props`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Prop`,`Type`,`Default`,`Description`],rows:F,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`AvatarGroup properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Property`,`Access`,`Description`],rows:I,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:`Functions`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Function`,`Returns`,`Description`],rows:L,runover:{},childs:[]})]});t.controls.add(_)}}})}export{V as default};