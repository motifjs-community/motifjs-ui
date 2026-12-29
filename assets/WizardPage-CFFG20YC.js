import{cr as e,dr as t,er as n,lr as r,n as i}from"./next-id-BwNDjCpS.js";import{i as a,n as o,o as s,r as c,t as l}from"./docs-pZyFwwqe.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./CheckBox-CU7v3JNq.js";import{t as f}from"./Stack-C8j7XL47.js";import{t as p}from"./TextBox-CvilYyPJ.js";import{n as m,t as h}from"./Wizard-DQjmzlOu.js";import{t as g}from"./RadioGroup-DRvDuSSP.js";import{t as _}from"./Switch-D8T4-Lyk.js";import{t as v}from"./TextArea-CiTbVbU6.js";function y(){let n=t({name:``,email:``,city:``,agreed:!1,result:``});return e(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[e(h,{label:`Sign up`,onFinished:()=>n.result=`Welcome, ${n.name}.`,runover:{},childs:[e(m,{title:`Account`,description:`Who you are`,runover:{},childs:[e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(p,{label:`Name`,required:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>n.name,e=>{let t=n;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]}),e(p,{label:`E-mail`,required:!0,rules:[{type:`email`}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.email,e=>{let t=n;t!=null&&typeof t.email!=`function`&&(t.email=e)})}},childs:[]})]})]}),e(m,{title:`Address`,description:`Where you live`,runover:{},childs:[e(p,{label:`City`,required:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>n.city,e=>{let t=n;t!=null&&typeof t.city!=`function`&&(t.city=e)})}},childs:[]})]}),e(m,{title:`Review`,validate:()=>n.agreed,runover:{},childs:[e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`${n.name||`—`}, ${n.email||`—`}, ${n.city||`—`}`)}},1),e(d,{label:`Everything is right`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.agreed,e=>{let t=n;t!=null&&typeof t.agreed!=`function`&&(t.agreed=e)})}},childs:[]})]})]}),e(`output`,{initializeComponent:e=>{e.class.add(`wz-result`),e.bindings.method(()=>n.result)}},1)]})}function b(){let n=t({code:``,busy:!1,note:``}),r,a=()=>{n.note=``,r.finish().then(e=>n.note=e?`Saved.`:n.note||`Not finished.`)};return e(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[e(h,{ref:e=>r=e,label:`Redeem`,showNavigation:!1,labelPosition:`end`,onFinishing:e=>{n.busy=!0,e.promise=new Promise(e=>setTimeout(()=>e(n.code.toUpperCase()===`MOTIF`),600)).then(e=>(n.busy=!1,e||(n.note=`That code is not known.`),e))},runover:{},childs:[e(m,{title:`Code`,runover:{},childs:[e(p,{label:`Gift code`,required:!0,placeholder:`MOTIF`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.code,e=>{let t=n;t!=null&&typeof t.code!=`function`&&(t.code=e)})}},childs:[]})]}),e(m,{title:`Confirm`,runover:{},childs:[e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`Redeem “${n.code}”?`)}},1)]})]}),e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(i,{text:`Back`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void r.previous())}},childs:[]}),e(i,{text:`Next`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void r.next())}},childs:[]}),e(i,{text:`Redeem`,busy:()=>n.busy,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`wz-note`),e.bindings.method(()=>n.note)}},1)]})]})}var x=class extends n{view(){return e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,this.props,`text`)},__childExpr:()=>this.props.text});t.controls.add(n)}},1)}};x.elementTag=`div`;function S(){let n=t({told:``}),r=new h({label:`Setup`,steps:[{title:`Welcome`,content:()=>new x({text:`A page made by a factory, built when first shown.`})},{title:`Options`,description:`Pick what you need`,content:()=>new x({text:`The second page.`})},{title:`Done`,content:()=>new x({text:`The last page; Next reads Finish here.`})}],onStepChanged:e=>n.told=`Step ${e.index+1}: ${e.item.text}`,onFinished:()=>n.told=`Finished.`}),a=()=>{r.insert(2,new m({title:`Extra`,optional:!0,content:()=>new x({text:`Added programmatically.`})}))};return e(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[e(`span`,{onConfig:e=>e.controls.add(r)}),e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(i,{text:`Go to Done`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void r.goTo(r.steps.length-1))}},childs:[]}),e(i,{text:`Add a step`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`wz-told`),e.bindings.method(()=>n.told)}},1)]})]})}function C(){let n=t({plan:`Team`,notify:!0,note:``});return e(h,{label:`Subscription`,orientation:`vertical`,style:`min-block-size: 16rem; inline-size: 100%`,runover:{},childs:[e(m,{title:`Plan`,description:`What you pay for`,runover:{},childs:[e(g,{label:`Plan`,items:[`Solo`,`Team`,`Business`],runover:{initializeComponent:e=>{e.bindings.model(()=>n.plan,e=>{let t=n;t!=null&&typeof t.plan!=`function`&&(t.plan=e)})}},childs:[]})]}),e(m,{title:`Alerts`,description:`How we reach you`,runover:{},childs:[e(_,{label:`Send me a monthly summary`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.notify,e=>{let t=n;t!=null&&typeof t.notify!=`function`&&(t.notify=e)})}},childs:[]})]}),e(m,{title:`Notes`,optional:!0,runover:{},childs:[e(v,{label:`Anything else?`,rows:3,runover:{initializeComponent:e=>{e.bindings.model(()=>n.note,e=>{let t=n;t!=null&&typeof t.note!=`function`&&(t.note=e)})}},childs:[]})]})]})}var w=u(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
import { CheckBox, Stack, TextBox, Wizard, WizardStep } from '@motifx-community/ui';\r
\r
/** Three pages with kit fields: Next validates the page first, and Finish notifies the application. */\r
export default function Basic() {\r
    const s = reactive({ name: '', email: '', city: '', agreed: false, result: '' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Wizard label="Sign up" onFinished={() => (s.result = \`Welcome, \${s.name}.\`)}>\r
                <WizardStep title="Account" description="Who you are">\r
                    <Stack orientation="horizontal" wrap align="center">\r
                        <TextBox label="Name" x-model={() => s.name} required />\r
                        <TextBox label="E-mail" x-model={() => s.email} required rules={[{ type: 'email' }]} />\r
                    </Stack>\r
                </WizardStep>\r
                <WizardStep title="Address" description="Where you live">\r
                    <TextBox label="City" x-model={() => s.city} required />\r
                </WizardStep>\r
                <WizardStep title="Review" validate={() => s.agreed}>\r
                    <p>{() => \`\${s.name || '—'}, \${s.email || '—'}, \${s.city || '—'}\`}</p>\r
                    <CheckBox label="Everything is right" x-model={() => s.agreed} />\r
                </WizardStep>\r
            </Wizard>\r
            <output class="wz-result">{() => s.result}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Custom.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, TextBox, Wizard, WizardStep } from '@motifx-community/ui';\r
\r
/** No bar: custom buttons control it, and finishing waits for a promise (a server) and can be refused. */\r
export default function Custom() {\r
    const s = reactive({ code: '', busy: false, note: '' });\r
    let wizard!: Wizard;\r
    const finish = () => {\r
        s.note = '';\r
        void wizard.finish().then(ok => (s.note = ok ? 'Saved.' : s.note || 'Not finished.'));\r
    };\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Wizard\r
                ref={(w: Wizard) => (wizard = w)}\r
                label="Redeem"\r
                showNavigation={false}\r
                labelPosition="end"\r
                onFinishing={e => {\r
                    s.busy = true;\r
                    e.promise = new Promise<boolean>(resolve => setTimeout(() => resolve(s.code.toUpperCase() === 'MOTIF'), 600)).then(ok => {\r
                        s.busy = false;\r
                        if (!ok) s.note = 'That code is not known.';\r
                        return ok;\r
                    });\r
                }}\r
            >\r
                <WizardStep title="Code">\r
                    <TextBox label="Gift code" x-model={() => s.code} required placeholder="MOTIF" />\r
                </WizardStep>\r
                <WizardStep title="Confirm">\r
                    <p>{() => \`Redeem “\${s.code}”?\`}</p>\r
                </WizardStep>\r
            </Wizard>\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Back" variant="outline" onclick={() => void wizard.previous()} />\r
                <Button text="Next" variant="outline" onclick={() => void wizard.next()} />\r
                <Button text="Redeem" busy={() => s.busy} onclick={finish} />\r
                <output class="wz-note">{() => s.note}</output>\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { Component, reactive } from '@motifx/core';\r
import { Button, Stack, Wizard, WizardStep } from '@motifx-community/ui';\r
\r
// A page created programmatically: any MotifJS component.\r
class Note extends Component<HTMLDivElement, { text: string }> {\r
    override view() {\r
        return <p>{this.props.text}</p>;\r
    }\r
}\r
\r
/** A wizard created programmatically: its steps as props with content factories, moved with its methods, with a step added later. */\r
export default function Programmatic() {\r
    const s = reactive({ told: '' });\r
    const wizard = new Wizard({\r
        label: 'Setup',\r
        steps: [\r
            { title: 'Welcome', content: () => new Note({ text: 'A page made by a factory, built when first shown.' }) },\r
            { title: 'Options', description: 'Pick what you need', content: () => new Note({ text: 'The second page.' }) },\r
            { title: 'Done', content: () => new Note({ text: 'The last page; Next reads Finish here.' }) }\r
        ],\r
        onStepChanged: e => (s.told = \`Step \${e.index + 1}: \${(e.item as { text: string }).text}\`),\r
        onFinished: () => (s.told = 'Finished.')\r
    });\r
    const addStep = () => {\r
        wizard.insert(2, new WizardStep({ title: 'Extra', optional: true, content: () => new Note({ text: 'Added programmatically.' }) }));\r
    };\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <span onConfig={c => c.controls.add(wizard)} />\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Go to Done" variant="outline" onclick={() => void wizard.goTo(wizard.steps.length - 1)} />\r
                <Button text="Add a step" variant="outline" onclick={addStep} />\r
                <output class="wz-told">{() => s.told}</output>\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Vertical.tsx":`import { reactive } from '@motifx/core';\r
import { RadioGroup, Switch, TextArea, Wizard, WizardStep } from '@motifx-community/ui';\r
\r
/** The stepper beside the pages, the texts after the indicators. */\r
export default function Vertical() {\r
    const s = reactive({ plan: 'Team', notify: true, note: '' });\r
    return (\r
        <Wizard label="Subscription" orientation="vertical" style="min-block-size: 16rem; inline-size: 100%">\r
            <WizardStep title="Plan" description="What you pay for">\r
                <RadioGroup label="Plan" items={['Solo', 'Team', 'Business']} x-model={() => s.plan} />\r
            </WizardStep>\r
            <WizardStep title="Alerts" description="How we reach you">\r
                <Switch label="Send me a monthly summary" x-model={() => s.notify} />\r
            </WizardStep>\r
            <WizardStep title="Notes" optional>\r
                <TextArea label="Anything else?" x-model={() => s.note} rows={3} />\r
            </WizardStep>\r
        </Wizard>\r
    );\r
}\r
`})),T=[[`steps`,"`readonly WizardStepProps[]`","`[]`","Steps created programmatically, each as `WizardStep` props. JSX `WizardStep` children come first."],[`value`,"`Bind<string | number | null>`","`0`","The current step, identified by its `key` or index. `x-model` provides two-way binding."],[`linear`,"`Bind<boolean>`","`true`",`A step can be reached only after the previous ones, and optional steps can be skipped.`],[`orientation`,"`Bind<Responsive<StepperOrientation>>`","`'horizontal'`","`horizontal` places the stepper above the pages, and `vertical` places it next to them where the room the wizard is laid out in is as wide as the `sm` breakpoint, above them where it is narrower. Values per breakpoint are taken as they are."],[`labelPosition`,"`Bind<StepperLabelPosition>`","`'bottom'`",`The position of the stepper text, in the horizontal orientation only.`],[`size`,"`Bind<ControlSize>`","`'md'`",`The size of the stepper.`],[`showStepper, showNavigation`,"`Bind<boolean>`","`true`",`Shows the stepper, and the bar with the Back and Next buttons.`],[`clickable`,"`Bind<boolean>`","`true`",`Lets the user press the stepper steps.`],[`lazy`,"`Bind<boolean>`","`true`","Creates a page when first shown and then keeps it. A step's own `lazy` takes precedence."],[`keepAlive`,"`Bind<boolean>`","`true`","With `false`, content created by a step's `content` is disposed while hidden and recreated when shown. A step's own `keepAlive` takes precedence."],[`previousText, nextText, finishText`,"`Bind<string>`",`The kit strings “Back”, “Next” and “Finish”`,`The button text.`],[`label`,"`Bind<string>`",`The kit string “Steps”`,`The accessible name of the stepper.`]],E=[[`title`,"`Bind<string>`","`''`","The step text in the stepper. This is the same property as `text`."],[`description`,"`Bind<string>`","`''`",`A second line below the title.`],[`key`,"`Bind<string>`",`The index`,"Identifies the step in `value`. The JSX `key` also works."],[`icon`,"`Bind<IconSource | null>`","`null`",`Displayed in the indicator instead of the number.`],[`optional`,"`Bind<boolean>`","`false`",`Marks the step as optional, which appears below the title.`],[`enabled`,"`Bind<boolean>`","`true`","`false` prevents the step from being reached."],[`error`,"`Bind<boolean>`","`false`",`Shows the step with an error. The wizard sets it when the page fails validation and clears it when the page passes.`],[`validateFields`,"`Bind<boolean>`","`true`",`The kit fields on the page are validated before the wizard moves on, and the first invalid field receives focus.`],[`validate`,"`() => boolean | Promise<boolean>`",`—`,"Runs after the fields are validated. `false` keeps the page and marks the step."],[`lazy, keepAlive`,"`Bind<boolean | undefined>`",`From the wizard`,`See the wizard prop.`],[`content`,"`() => ComponentBase | ComponentBase[]`",`—`,`Creates the page programmatically when the page is created.`]],D=[[`onStepChanging, onStepChanged`,`event`,"The stepper events. `onStepChanging` (`cancel`, `promise`) runs before the page is validated."],[`onFinishing`,`event`,"Occurs when the last page is valid and the wizard is about to finish. `cancel = true` keeps it open, and `promise` waits and finishes on `true`."],[`onFinished`,`event`,`Occurs when the wizard finishes. Every step is shown as complete.`],[`next(), previous(), goTo(step)`,"`Promise<boolean>`","Next validates the page and finishes on the last step. Back does not validate. `goTo` validates when moving forward."],[`finish()`,"`Promise<boolean>`","Validates the page, raises `onFinishing`, and then finishes."],[`leaveCheck()`,"`Promise<boolean>`",`Validates the current page as Next does, without moving.`],[`add(step), insert(index, step), remove(step)`,"`WizardStep` / `boolean`",`Manage steps programmatically. A step from another wizard moves here.`],[`stepper, steps, currentStep, selectedIndex`,`read-only`,"The `Stepper`, the `WizardStep` objects in order, the current step and its index."],[`isLast, isFinished`,`read-only`,`Indicate whether the current step is the last reachable one (Next finishes), and whether the wizard has finished.`],[`previousButton, nextButton`,`read-only`,`The kit buttons in the bar, for a custom icon or appearance.`]],O=[[`Stepper`,"A `nav` of steps, as on the [Stepper](/stepper) page. Each step is a button with its position and status in its name, and there is one Tab stop."],[`Page`,"A `group` named after its step. Hidden pages are removed from the accessibility tree."],[`Validation`,`When validation fails, focus stays on the first invalid field with its message, and the step is announced as “Needs attention”.`],[`Buttons`,`Kit buttons named “Back”, “Next” and “Finish” in the kit language.`]],k=[[`.mx-wizard`,"The wizard. `data-orientation`."],[`.mx-wizard__stepper`,"The stepper (also `.mx-stepper`)."],[`.mx-wizard__pages, .mx-wizard__page`,"The pages and each page. A hidden page has `hidden`."],[`.mx-wizard__bar, .mx-wizard__previous, .mx-wizard__next`,`The bar and its buttons.`]],A=[[`wizard.frame, .page, .bar`,`Units: the root, a page and the bar (a divider above it and its padding).`],[`wizard.previous, wizard.next`,"Places: the appearance of the buttons in the bar (`variant`)."],[`wizard.gap, .bar-gap, .rail-width`,`The spacing between the stepper, pages and bar, and between the buttons, plus the stepper width when it is next to the pages.`]];function j(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(c,{text:`Guides the user through a multi-step task. It combines a [Stepper](/stepper) above or next to one page per step with Back and Next buttons below. Next validates the page first, and on the last step it finishes the wizard.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(a,{anchor:`import`,title:`Import`,runover:{},childs:[e(s,{code:`
import { Wizard, WizardStep } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(a,{anchor:`ways`,title:`Defining pages in JSX`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"Each `WizardStep` is a step and its page. Next validates the kit fields on the page and then runs the step's own `validate`. If validation fails, the wizard stays on the page, marks the step and focuses the first invalid field. On the last step, Next becomes Finish and raises `onFinished`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:w(`Basic.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(i);let u=e(a,{anchor:`code`,title:`Programmatic use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`steps` creates steps from props, and each page is created from a `content` factory when first shown. `add`, `insert` and `remove` change the steps later, and `next()`, `previous()`, `goTo()` and `finish()` navigate.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:w(`Programmatic.tsx`),runover:{},childs:[e(S,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(a,{anchor:`vertical`,title:`Vertical orientation`,runover:{},childs:[e(o,{stack:!0,files:w(`Vertical.tsx`),runover:{},childs:[e(C,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(a,{anchor:`custom`,title:`Custom buttons and asynchronous finish`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(c,{text:"`showNavigation={false}` removes the bar, so your own buttons can call the methods. `onFinishing` can set a `promise`, and the wizard finishes when it resolves to `true` and stays open otherwise.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{stack:!0,files:w(`Custom.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(a,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(l,{head:[`Topic`,`Details`],rows:O,runover:{},childs:[]})]});t.controls.add(p);let m=e(a,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(l,{head:[`Hook`,`Description`],rows:k,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Token`,`Description`],rows:A,runover:{},childs:[]})]});t.controls.add(m);let h=e(a,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Wizard props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`WizardStep props`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Prop`,`Type`,`Default`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(c,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(l,{head:[`Member`,`Type`,`Description`],rows:D,runover:{},childs:[]})]});t.controls.add(h)}}})}export{j as default};