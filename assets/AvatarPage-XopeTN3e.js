import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Avatar-DytjaEl9.js";import{t as d}from"./Stack-DFIlUcWi.js";import{t as f}from"./AvatarGroup-aNZuM_6a.js";var p=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#3b5bdb"/><stop offset="1" stop-color="#f08c00"/></linearGradient></defs><rect width="64" height="64" fill="url(#sky)"/><circle cx="32" cy="40" r="12" fill="#ffd43b"/><path d="M0 46h64v18H0z" fill="#2b8a3e"/></svg>`)}`;function m(){return r(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(u,{name:`Ada Lovelace`,src:p,runover:{},childs:[]}),r(u,{name:`Ada Lovelace`,runover:{},childs:[]}),r(u,{name:`Alan Turing`,src:`does-not-exist.png`,runover:{},childs:[]}),r(u,{initials:`QA`,label:`Quality team`,runover:{},childs:[]}),r(u,{runover:{},childs:[]})]})}var h=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`],g=[`online`,`away`,`busy`,`offline`];function _(){let e=n({person:0,status:0}),i=new u({name:`Edsger Dijkstra`,tone:`success`,shape:`square`});return r(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(u,{name:()=>h[e.person],status:()=>g[e.status],runover:{},childs:[]}),r(t,{text:`Next person`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.person=(e.person+1)%h.length)}},childs:[]}),r(t,{text:`Next presence`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.status=(e.status+1)%g.length)}},childs:[]}),r(`span`,{onConfig:e=>e.controls.add(i)})]})}var v=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`,`Edsger Dijkstra`,`Barbara Liskov`];function y(){return r(d,{gap:`lg`,runover:{},childs:[r(f,{max:3,label:`Team`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>v??[],e=>r(u,{indexkey:()=>e,name:e,runover:{},childs:[]}))}})]}),r(f,{layout:`spread`,size:`sm`,label:`Team`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>v??[],e=>r(u,{indexkey:()=>e,name:e,runover:{},childs:[]}))}})]}),r(f,{size:`lg`,total:42,label:`Followers`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>{let e;return v&&v.slice&&(e=v.slice(0,3))!=null?typeof e==`function`?e():e:[]},e=>r(u,{indexkey:()=>e,name:e,runover:{},childs:[]}))}})]})]})}var b=[`xs`,`sm`,`md`,`lg`,`xl`],x=[`online`,`away`,`busy`,`offline`];function S(){return r(d,{runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>x??[],e=>r(d,{indexkey:()=>e,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r({initializeComponent:t=>{t.bindings.list(()=>b??[],t=>r(u,{indexkey:()=>t,name:`Grace Hopper`,size:t,status:e,runover:{},childs:[]}))}})]}))}})]})}var C=[`standard`,`accent`,`info`,`success`,`caution`,`danger`],w=[`circle`,`square`],T=[`Ada Lovelace`,`Alan Turing`,`Grace Hopper`,`Edsger Dijkstra`,`Barbara Liskov`,`Linus Torvalds`];function E(){return r(d,{runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>w??[],e=>r(d,{indexkey:()=>e,orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r({initializeComponent:t=>{t.bindings.list(()=>C??[],t=>r(u,{indexkey:()=>t,name:t,tone:t,shape:e,label:`${t}, ${e}`,runover:{},childs:[]}))}})]}))}}),r(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>T??[],e=>r(u,{indexkey:()=>e,name:e,tone:`auto`,runover:{},childs:[]}))}})]})]})}var D=l(Object.assign({"./examples/Content.tsx":`import { Avatar, Stack } from '@motifx-community/ui';\r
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
`,"./examples/Groups.tsx":`import { Avatar, AvatarGroup, Stack } from '@motifx-community/ui';\r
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
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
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
`,"./examples/Sizes.tsx":`import { Avatar, Stack, type AvatarSize, type AvatarStatus } from '@motifx-community/ui';\r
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
`,"./examples/Tones.tsx":`import { Avatar, Stack, type AvatarShape, type AvatarTone } from '@motifx-community/ui';\r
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
`})),O=[[`src`,"`Bind<string | null>`","`null`",`The picture. Until it loads, or if it fails, the initials appear, or the person icon if there are none.`],[`name`,"`Bind<string>`","`''`",`The person's name. It is used to create the initials and is announced by screen readers.`],[`initials`,"`Bind<string>`","`''`","Custom initials that replace the ones created from `name`."],[`label`,"`Bind<string>`","`''`",`The text screen readers announce instead of the name.`],[`size`,"`Bind<AvatarSize>`","`'md'`","`xs`, `sm`, `md`, `lg` or `xl`. In a group, the group's size applies."],[`shape`,"`Bind<AvatarShape>`","Set by the design language (`circle`)","`circle` or `square` (using the design language's corner radius for the size)."],[`tone`,"`Bind<AvatarTone>`",`Set by the design language`,"`standard`, `accent`, `info`, `success`, `caution`, `danger`, or `auto`, which derives a tone from the name so the same name always has the same tone. Material and Lilac use `accent`, and the others use `standard`."],[`status`,"`Bind<AvatarStatus | null>`","`null`","`online`, `away`, `busy` or `offline`: a presence dot on the lower end corner."],[`visible, tabStop`,`see Control`,``,`Properties shared by all controls.`]],k=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`shownInitials`,`read-only`,`The displayed initials: the ones provided, otherwise the ones created from the name.`],[`showsPicture`,`read-only`,`Indicates whether the picture has loaded and is currently shown.`]],A=[[`size`,"`Bind<AvatarSize>`","`'md'`",`The size of every avatar in the group.`],[`layout`,"`Bind<AvatarGroupLayout>`","Set by the design language (`stack`)","`stack` overlaps each avatar on the previous one, and `spread` places them side by side."],[`max`,"`Bind<number | null>`","`null`","The maximum number of avatars shown. The others are counted in a `+N` after them."],[`total`,"`Bind<number | null>`","`null`","The total number of people when only some are provided. The rest are counted in the `+N`."],[`label`,"`Bind<string>`","`''`",`The accessible name of the group (“Members”).`]],j=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`members`,`read-only`,"The provided avatars in order, including those from JSX lists. The `+N` is not included."],[`hiddenCount`,`read-only`,"The number of people counted in the `+N`, or 0 when it is not shown."]],M=[[`initialsOf(name, locale)`,"`string`",`Creates initials from a name: the first letters of the first and last words, using the capitalization rules of the language.`]],N=[[`Name`,'With a name or label, the avatar is an image with that name (`role="img"`), and the presence follows it (“Ada Lovelace, Away”).'],[`No name`,`An avatar with no name, label or presence is hidden from screen readers.`],[`Picture`,"The picture has an empty `alt`, because the avatar carries the name."],[`Group`,'`role="group"` with its label. The `+N` states how many people are not shown (“8 more people”).'],[`Colour`,`Presence is not conveyed by color alone. It is included in the name screen readers announce, and Fluent draws a mark in the dot.`]],P=[[`.mx-avatar`,"The avatar. `data-size`, `data-shape`, `data-tone`."],[`.mx-avatar__image`,"The picture. `data-pending` until it loads."],[`.mx-avatar__initials, .mx-avatar__icon`,`The initials, and the person icon shown without them.`],[`.mx-avatar__status`,"The presence dot. `data-status`."],[`.mx-avatar-group`,"The group. `data-size`, `data-layout`. An avatar that is not shown has `data-beyond`."],[`.mx-avatar-group__more`,"The `+N` avatar."]],F=[[`avatar.avatar`,`Unit: the avatar at rest (the standard tone) and in each tone.`],[`avatar.icon, avatar.status, avatar.status-icon`,`Units: the person icon, the presence dot and its ring per status, and a mark inside the dot per status.`],[`avatar.size.*, avatar.font-size.*, avatar.icon-size.*, avatar.status-size.*, avatar.square-radius.*`,`The avatar, its initials, its icon, its dot and its square corners, per size.`],[`avatar.tone, avatar.shape`,`The default tone and shape.`],[`avatar-group.stacked`,`Unit: the ring that separates a stacked avatar from the one it overlaps.`],[`avatar-group.overlap.*, avatar-group.gap.*, avatar-group.layout`,`The overlap of stacked avatars, the gap between spread avatars, and the default layout.`]];function I(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`Represents a person with a picture, initials or an icon, with an optional presence indicator on its corner. A group stacks or spreads avatars and counts the ones it does not show.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Avatar, AvatarGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:D(`Programmatic.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`content`,title:`Picture, initials and icon`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:`The picture appears once it has loaded. Until then, or if it fails to load, the initials appear. Without a name, the person icon appears.`,runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:D(`Content.tsx`),runover:{},childs:[r(m,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`tones`,title:`Tones and shapes`,runover:{},childs:[r(a,{files:D(`Tones.tsx`),runover:{},childs:[r(E,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`sizes`,title:`Sizes and presence`,runover:{},childs:[r(a,{files:D(`Sizes.tsx`),runover:{},childs:[r(S,{runover:{},childs:[]})]})]});e.controls.add(f);let p=r(i,{anchor:`groups`,title:`Groups`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`max` sets how many avatars are shown, and the rest are counted in a `+N`. `total` also counts people who are not provided. The group sets the size of all its avatars.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:D(`Groups.tsx`),runover:{},childs:[r(y,{runover:{},childs:[]})]})]});e.controls.add(p);let h=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:N,runover:{},childs:[]})]});e.controls.add(h);let g=r(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Initials use the capitalization rules of the kit language (`uiLocale`), so “ilgin” becomes “İ” in Turkish. The presence and `+N` strings are kit strings (`presenceOnline` … `presenceOffline`, `avatarPresence`, `moreItems`, `avatarGroupMore`) and change with the language.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(g);let v=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:P,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:F,runover:{},childs:[]})]});e.controls.add(v);let b=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Avatar props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:O,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Avatar properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:k,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`AvatarGroup props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:A,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`AvatarGroup properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:j,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Functions`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Function`,`Returns`,`Description`],rows:M,runover:{},childs:[]})]});e.controls.add(b)}}})}export{I as default};