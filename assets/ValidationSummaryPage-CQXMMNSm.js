import{er as e,n as t,rr as n,tr as r}from"./next-id-C6sniUmA.js";import{t as i}from"./TextBox-CIaVYMwp.js";import{t as a}from"./NumberBox-D1gnsIRQ.js";import{t as o}from"./ValidationGroup-DeHQ1iC-.js";import{t as s}from"./ValidationSummary-D9mp23w3.js";import{t as c}from"./Stack-DzzN6osM.js";import{i as l,n as u,o as d,r as f,t as p}from"./docs-BwZFy5Cc.js";import{t as m}from"./sources-BXVvOiIY.js";var h=`import { Button, NumberBox, Stack, TextBox, ValidationGroup, ValidationSummary } from '@motifx-community/ui';\r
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
`,g=`import { reactive } from '@motifx/core';\r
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
`;function _(){let n=new o;return e(c,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(s,{class:`vs-form`,group:n,runover:{},childs:[]}),e(i,{label:`Name`,required:!0,validationGroup:n,runover:{},childs:[]}),e(i,{label:`E-mail`,required:!0,rules:[{type:`email`}],validationGroup:n,runover:{},childs:[]}),e(a,{label:`Guests`,required:!0,rules:[{type:`range`,min:1,max:8}],validationGroup:n,runover:{},childs:[]}),e(c,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[e(t,{class:`vs-save`,text:`Save`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void n.validate({focus:!1}))}},childs:[]}),e(t,{class:`vs-reset`,text:`Start again`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.reset())}},childs:[]})]})]})}function v(){let r=new o,a=n({header:!0,told:``,count:0}),l=new s({group:r,header:`Before you send it`,showHeader:()=>a.header,onItemClick:e=>a.told=`pressed: ${e.text}`});return e(c,{gap:`md`,style:`inline-size: 100%; max-inline-size: 420px`,runover:{},childs:[e(`span`,{onConfig:e=>e.controls.add(l),initializeComponent:e=>{e.class.add(`vs-coded`)}}),e(i,{label:`Street`,required:!0,validationGroup:r,runover:{},childs:[]}),e(i,{label:`Town`,required:!0,validationGroup:r,runover:{},childs:[]}),e(c,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{class:`vs-coded-check`,text:`Check`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,async()=>{await r.validate({focus:!1}),a.count=l.count})}},childs:[]}),e(t,{text:`Header on and off`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a.header=!a.header)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`vs-coded-told`),e.bindings.method(()=>`${a.count} failed${a.told?`, ${a.told}`:``}`)}},1)]})]})}var y=m(Object.assign({"./examples/Form.tsx":h,"./examples/Programmatic.tsx":g})),b=[[`group`,"`Bind<ValidationGroup | null>`","`null`",`The group whose invalid fields are listed.`],[`header`,"`Bind<string>`",`The kit string “Please correct the following”`,`The text above the list.`],[`showHeader`,"`Bind<boolean>`","`true`",`Shows the header.`],[`focusOnClick`,"`Bind<boolean>`","`true`",`Clicking a line moves focus to its field.`]],x=[[`onItemClick`,`event`,"Occurs when a line is clicked (`target`, `text`)."],[`failed`,`read-only`,`The invalid targets currently listed, in group order.`],[`count`,`read-only`,`The number of lines.`],[`refresh()`,"`void`",`Redraws the lines from the current state of the fields.`]],S=[[`The summary`,"A live region (`polite`). The lines are announced when they appear, and the summary is hidden when there are no errors."],[`A line`,`A button with the field's label and message (“E-mail: Enter a valid e-mail address”). Clicking it moves focus to the field.`],[`Glyph`,`The icon before the header is decorative.`]],C=[[`.mx-validation-summary`,"The summary. `data-empty` while there are no errors."],[`.mx-validation-summary__header, .mx-validation-summary__icon, .mx-validation-summary__header-text`,`The header, its glyph and its text.`],[`.mx-validation-summary__list, .mx-validation-summary__line, .mx-validation-summary__item`,`The list, a line and the button inside it.`]],w=[[`validation-summary.box, .icon, .header, .item`,"Units: the box, the glyph before the header (`icon`), the header text and a line (`hover`, `focus`)."],[`validation-summary.gap, .line-gap`,`The space between the header and the list, and between the lines.`]];function T(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(f,{text:"Lists the invalid fields of a `ValidationGroup` under a header, with each field's label and message on its own line. Clicking a line moves focus to the field. The summary updates whenever a field in the group is validated or reset, and it is hidden when there are no errors.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(l,{anchor:`import`,title:`Import`,runover:{},childs:[e(d,{code:`
import { ValidationSummary, ValidationGroup } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(l,{anchor:`ways`,title:`Using a summary above a form`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(f,{text:"Set `group` to the group the fields join with `validationGroup`. After `group.validate()`, the invalid fields are listed. A field that becomes valid leaves the list, and `group.reset()` clears it. Clicking a line moves focus to the field (`focusOnClick`).",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{stack:!0,files:y(`Form.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(l,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(f,{text:"`header` sets the line above the list, and `showHeader` hides it. `onItemClick` reports which line was clicked, and `failed` and `count` report what is listed.",runover:{},childs:[]});t.controls.add(n)}},1),e(u,{stack:!0,files:y(`Programmatic.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(l,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(p,{head:[`Topic`,`Details`],rows:S,runover:{},childs:[]})]});t.controls.add(o);let s=e(l,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(p,{head:[`Hook`,`Description`],rows:C,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(f,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(p,{head:[`Token`,`Description`],rows:w,runover:{},childs:[]})]});t.controls.add(s);let c=e(l,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(f,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(p,{head:[`Prop`,`Type`,`Default`,`Description`],rows:b,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(f,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(p,{head:[`Member`,`Type`,`Description`],rows:x,runover:{},childs:[]})]});t.controls.add(c)}}})}export{T as default};