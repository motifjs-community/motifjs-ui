import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./NumberBox-Dfaf28vs.js";import{t as d}from"./Stack-DWR3HM66.js";import{t as f}from"./TextBox-rpjNbQEf.js";import{t as p}from"./ValidationGroup-BM3EFP0a.js";import{t as m}from"./ValidationSummary-BLSpAWbD.js";function h(){let n=new p;return e(d,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(m,{class:`vs-form`,group:n,runover:{},childs:[]}),e(f,{label:`Name`,required:!0,validationGroup:n,runover:{},childs:[]}),e(f,{label:`E-mail`,required:!0,rules:[{type:`email`}],validationGroup:n,runover:{},childs:[]}),e(u,{label:`Guests`,required:!0,rules:[{type:`range`,min:1,max:8}],validationGroup:n,runover:{},childs:[]}),e(d,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[e(t,{class:`vs-save`,text:`Save`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void n.validate({focus:!1}))}},childs:[]}),e(t,{class:`vs-reset`,text:`Start again`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.reset())}},childs:[]})]})]})}function g(){let r=new p,i=n({header:!0,told:``,count:0}),a=new m({group:r,header:`Before you send it`,showHeader:()=>i.header,onItemClick:e=>i.told=`pressed: ${e.text}`});return e(d,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(`span`,{onConfig:e=>e.controls.add(a),initializeComponent:e=>{e.class.add(`vs-coded`)}}),e(f,{label:`Street`,required:!0,validationGroup:r,runover:{},childs:[]}),e(f,{label:`Town`,required:!0,validationGroup:r,runover:{},childs:[]}),e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{class:`vs-coded-check`,text:`Check`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,async()=>{await r.validate({focus:!1}),i.count=a.count})}},childs:[]}),e(t,{text:`Header on and off`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>i.header=!i.header)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`vs-coded-told`),e.bindings.method(()=>`${i.count} failed${i.told?`, ${i.told}`:``}`)}},1)]})]})}var _=l(Object.assign({"./examples/Form.tsx":`import { Button, NumberBox, Stack, TextBox, ValidationGroup, ValidationSummary } from '@motifx-community/ui';\r
\r
/** The invalid fields of a form, listed above it after Save. Clicking a line moves to the field. */\r
export default function Form() {\r
    const group = new ValidationGroup();\r
    return (\r
        <Stack gap="md" style="inline-size: 100%; max-inline-size: 420px">\r
            <ValidationSummary class="vs-form" group={group} />\r
            <TextBox label="Name" required validationGroup={group} />\r
            <TextBox label="E-mail" required rules={[{ type: 'email' }]} validationGroup={group} />\r
            <NumberBox label="Guests" required rules={[{ type: 'range', min: 1, max: 8 }]} validationGroup={group} />\r
            <Stack orientation="horizontal" gap="sm">\r
                <Button class="vs-save" text="Save" tone="accent" onclick={() => void group.validate({ focus: false })} />\r
                <Button class="vs-reset" text="Start again" variant="outline" onclick={() => group.reset()} />\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextBox, ValidationGroup, ValidationSummary } from '@motifx-community/ui';\r
\r
/** A custom header or none. The lines report which field was clicked, and \`failed\` reports how many there are. */\r
export default function Programmatic() {\r
    const group = new ValidationGroup();\r
    const s = reactive({ header: true, told: '', count: 0 });\r
    const summary = new ValidationSummary({\r
        group,\r
        header: 'Before you send it',\r
        showHeader: () => s.header,\r
        onItemClick: e => (s.told = \`pressed: \${e.text}\`)\r
    });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%; max-inline-size: 420px">\r
            <span class="vs-coded" onConfig={c => c.controls.add(summary)} />\r
            <TextBox label="Street" required validationGroup={group} />\r
            <TextBox label="Town" required validationGroup={group} />\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button class="vs-coded-check" text="Check" tone="accent" onclick={async () => {\r
                    await group.validate({ focus: false });\r
                    s.count = summary.count;\r
                }} />\r
                <Button text="Header on and off" variant="outline" onclick={() => (s.header = !s.header)} />\r
                <output class="vs-coded-told">{() => \`\${s.count} failed\${s.told ? \`, \${s.told}\` : ''}\`}</output>\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`})),v=[[`group`,"`Bind<ValidationGroup | null>`","`null`",`The group whose invalid fields are listed.`],[`header`,"`Bind<string>`",`The kit string “Please correct the following”`,`The text above the list.`],[`showHeader`,"`Bind<boolean>`","`true`",`Shows the header.`],[`focusOnClick`,"`Bind<boolean>`","`true`",`Clicking a line moves focus to its field.`]],y=[[`onItemClick`,`event`,"Occurs when a line is clicked (`target`, `text`)."],[`failed`,`read-only`,`The invalid targets currently listed, in group order.`],[`count`,`read-only`,`The number of lines.`],[`refresh()`,"`void`",`Redraws the lines from the current state of the fields.`]],b=[[`The summary`,"A live region (`polite`). The lines are announced when they appear, and the summary is hidden when there are no errors."],[`A line`,`A button with the field's label and message (“E-mail: Enter a valid e-mail address”). Clicking it moves focus to the field.`],[`Glyph`,`The icon before the header is decorative.`]],x=[[`.mx-validation-summary`,"The summary. `data-empty` while there are no errors."],[`.mx-validation-summary__header, .mx-validation-summary__icon, .mx-validation-summary__header-text`,`The header, its glyph and its text.`],[`.mx-validation-summary__list, .mx-validation-summary__line, .mx-validation-summary__item`,`The list, a line and the button inside it.`]],S=[[`validation-summary.box, .icon, .header, .item`,"Units: the box, the glyph before the header (`icon`), the header text and a line (`hover`, `focus`)."],[`validation-summary.gap, .line-gap`,`The space between the header and the list, and between the lines.`]];function C(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:"Lists the invalid fields of a `ValidationGroup` under a header, with each field's label and message on its own line. Clicking a line moves focus to the field. The summary updates whenever a field in the group is validated or reset, and it is hidden when there are no errors.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { ValidationSummary, ValidationGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Using a summary above a form`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Set `group` to the group the fields join with `validationGroup`. After `group.validate()`, the invalid fields are listed. A field that becomes valid leaves the list, and `group.reset()` clears it. Clicking a line moves focus to the field (`focusOnClick`).",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{stack:!0,files:_(`Form.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`header` sets the line above the list, and `showHeader` hides it. `onItemClick` reports which line was clicked, and `failed` and `count` report what is listed.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{stack:!0,files:_(`Programmatic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:b,runover:{},childs:[]})]});t.controls.add(d);let f=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:x,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:S,runover:{},childs:[]})]});t.controls.add(f);let p=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Type`,`Description`],rows:y,runover:{},childs:[]})]});t.controls.add(p)}}})}export{C as default};