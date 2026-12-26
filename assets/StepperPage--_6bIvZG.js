import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Stack-DFIlUcWi.js";import{t as d}from"./Stepper-BMAryRhT.js";import{t as f}from"./CheckBox-D2VDK4L7.js";function p(){let e=n({step:0,at:0,told:``}),i=new d({label:`Order`,items:[`Cart`,`Address`,`Payment`,`Done`],linear:!1,onStepChanged:t=>{e.at=t.index,e.told=`Step ${t.index+1}${t.byUser?`, pressed`:``}`}});return r(u,{gap:`lg`,style:`inline-size: 100%`,runover:{},childs:[r(d,{label:`Sign up`,items:[`Account`,`Profile`,`Review`],runover:{initializeComponent:t=>{t.bindings.model(()=>e.step,t=>{let n=e;n!=null&&typeof n.step!=`function`&&(n.step=t)})}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`st-value`),t.bindings.method(()=>`value: ${JSON.stringify(e.step)}`)}},1),r(`span`,{onConfig:e=>e.controls.add(i)}),r(u,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(t,{text:`Back`,variant:`outline`,enabled:()=>e.at>0,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void i.previous())}},childs:[]}),r(t,{text:`Next`,variant:`outline`,enabled:()=>e.at<3,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void i.next())}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`st-told`),t.bindings.method(()=>e.told)}},1)]})]})}function m(){let e=n({step:0,agreed:!1,note:``});return r(u,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[r(d,{label:`In order`,items:[`Terms`,`Details`,`Confirm`],onStepChanging:t=>{t.to>0&&!e.agreed?(t.cancel=!0,e.note=`Accept the terms first.`):e.note=``},runover:{initializeComponent:t=>{t.bindings.model(()=>e.step,t=>{let n=e;n!=null&&typeof n.step!=`function`&&(n.step=t)})}},childs:[]}),r(f,{label:`I accept the terms`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.agreed,t=>{let n=e;n!=null&&typeof n.agreed!=`function`&&(n.agreed=t)})}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`st-note`),t.bindings.method(()=>e.note)}},1)]})}var h=[{text:`Details`,description:`Name and e-mail`},{text:`Address`,description:`Where to send it`},{text:`Payment`,description:`Card or transfer`},{text:`Review`}];function g(){return r(u,{gap:`lg`,style:`inline-size: 100%`,runover:{},childs:[r(d,{label:`Texts under`,items:h,value:1,linear:!1,runover:{},childs:[]}),r(d,{label:`Texts after`,items:h.slice(0,3),value:1,labelPosition:`end`,linear:!1,runover:{},childs:[]}),r(`div`,{initializeComponent:e=>{e.style(`inline-size: 18rem`);let t=r(d,{label:`Standing`,items:h,value:1,orientation:`vertical`,linear:!1,runover:{},childs:[]});e.controls.add(t)}},1)]})}var _=[`Plan`,`Build`,`Ship`];function v(){return r(u,{gap:`lg`,style:`inline-size: 100%`,runover:{},childs:[r(d,{label:`Small`,items:_,value:1,size:`sm`,linear:!1,runover:{},childs:[]}),r(d,{label:`Medium`,items:_,value:1,linear:!1,runover:{},childs:[]}),r(d,{label:`Large`,items:_,value:1,size:`lg`,linear:!1,runover:{},childs:[]}),r(d,{label:`Dots`,items:_,value:1,showNumbers:!1,size:`sm`,labelPosition:`end`,linear:!1,runover:{},childs:[]})]})}var y=()=>r(`svg`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({viewBox:`0 0 16 16`,"aria-hidden":`true`});let t=r(`path`,{__isSvgElement:!0,initializeComponent:e=>{e.attr.add({d:`M11.5 2.5l2 2L5 13H3v-2z`,fill:`none`,stroke:`currentColor`,"stroke-width":`1.5`,"stroke-linejoin":`round`})}});e.controls.add(t)}});function b(){let e=n({paid:!1}),i=[{text:`Cart`,status:`done`},{text:`Address`,description:`Checked`,status:`done`},{text:`Payment`,description:()=>e.paid?`Paid`:`Card declined`,status:()=>e.paid?`done`:`error`},{text:`Gift note`,optional:!0,icon:y()},{text:`Pick-up`,enabled:!1},{text:`Done`}];return r(u,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[r(d,{label:`Statuses`,items:i,value:5,linear:!1,runover:{},childs:[]}),r(t,{text:()=>e.paid?`Decline the card`:`Take the payment`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.paid=!e.paid)}},childs:[]})]})}var x=l(Object.assign({"./examples/Linear.tsx":`import { reactive } from '@motifx/core';\r
import { CheckBox, Stack, Stepper } from '@motifx-community/ui';\r
\r
/** In linear order a step is reached only after the ones before it; \`onStepChanging\` refuses a step while the box is unchecked. */\r
export default function Linear() {\r
    const s = reactive({ step: 0 as string | number | null, agreed: false, note: '' });\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stepper\r
                label="In order"\r
                items={['Terms', 'Details', 'Confirm']}\r
                x-model={() => s.step}\r
                onStepChanging={e => {\r
                    if (e.to > 0 && !s.agreed) {\r
                        e.cancel = true;\r
                        s.note = 'Accept the terms first.';\r
                    } else {\r
                        s.note = '';\r
                    }\r
                }}\r
            />\r
            <CheckBox label="I accept the terms" x-model={() => s.agreed} />\r
            <output class="st-note">{() => s.note}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Orientations.tsx":`import { Stack, Stepper } from '@motifx-community/ui';\r
\r
const STEPS = [\r
    { text: 'Details', description: 'Name and e-mail' },\r
    { text: 'Address', description: 'Where to send it' },\r
    { text: 'Payment', description: 'Card or transfer' },\r
    { text: 'Review' }\r
];\r
\r
/** Horizontal with the texts under or after the indicators, and vertical. */\r
export default function Orientations() {\r
    return (\r
        <Stack gap="lg" style="inline-size: 100%">\r
            <Stepper label="Texts under" items={STEPS} value={1} linear={false} />\r
            <Stepper label="Texts after" items={STEPS.slice(0, 3)} value={1} labelPosition="end" linear={false} />\r
            <div style="inline-size: 18rem">\r
                <Stepper label="Standing" items={STEPS} value={1} orientation="vertical" linear={false} />\r
            </div>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Stepper } from '@motifx-community/ui';\r
\r
/** A stepper bound with x-model, and one created programmatically and moved with its methods. */\r
export default function Programmatic() {\r
    const s = reactive({ step: 0 as string | number | null, at: 0, told: '' });\r
    const coded = new Stepper({\r
        label: 'Order',\r
        items: ['Cart', 'Address', 'Payment', 'Done'],\r
        linear: false,\r
        onStepChanged: e => {\r
            s.at = e.index;\r
            s.told = \`Step \${e.index + 1}\${e.byUser ? ', pressed' : ''}\`;\r
        }\r
    });\r
\r
    return (\r
        <Stack gap="lg" style="inline-size: 100%">\r
            <Stepper label="Sign up" items={['Account', 'Profile', 'Review']} x-model={() => s.step} />\r
            <output class="st-value">{() => \`value: \${JSON.stringify(s.step)}\`}</output>\r
            <span onConfig={c => c.controls.add(coded)} />\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Back" variant="outline" enabled={() => s.at > 0} onclick={() => void coded.previous()} />\r
                <Button text="Next" variant="outline" enabled={() => s.at < 3} onclick={() => void coded.next()} />\r
                <output class="st-told">{() => s.told}</output>\r
            </Stack>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Sizes.tsx":`import { Stack, Stepper } from '@motifx-community/ui';\r
\r
const STEPS = ['Plan', 'Build', 'Ship'];\r
\r
/** Three sizes, and a stepper without numbers. */\r
export default function Sizes() {\r
    return (\r
        <Stack gap="lg" style="inline-size: 100%">\r
            <Stepper label="Small" items={STEPS} value={1} size="sm" linear={false} />\r
            <Stepper label="Medium" items={STEPS} value={1} linear={false} />\r
            <Stepper label="Large" items={STEPS} value={1} size="lg" linear={false} />\r
            <Stepper label="Dots" items={STEPS} value={1} showNumbers={false} size="sm" labelPosition="end" linear={false} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Statuses.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Stack, Stepper } from '@motifx-community/ui';\r
\r
const pencil = () => (\r
    <svg viewBox="0 0 16 16" aria-hidden="true">\r
        <path d="M11.5 2.5l2 2L5 13H3v-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />\r
    </svg>\r
);\r
\r
/** Completed and failed steps set by the items, an optional step, a disabled step, and an icon in place of the number. */\r
export default function Statuses() {\r
    const s = reactive({ paid: false });\r
    const items = [\r
        { text: 'Cart', status: 'done' as const },\r
        { text: 'Address', description: 'Checked', status: 'done' as const },\r
        { text: 'Payment', description: () => (s.paid ? 'Paid' : 'Card declined'), status: () => (s.paid ? 'done' : 'error') },\r
        { text: 'Gift note', optional: true, icon: pencil() },\r
        { text: 'Pick-up', enabled: false },\r
        { text: 'Done' }\r
    ];\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Stepper label="Statuses" items={items} value={5} linear={false} />\r
            <Button text={() => (s.paid ? 'Decline the card' : 'Take the payment')} variant="outline" onclick={() => (s.paid = !s.paid)} />\r
        </Stack>\r
    );\r
}\r
`})),S=[[`items`,"`Bind<readonly (StepperItem | string)[]>`","`[]`","The steps in order: `StepperItem` objects (`text`, `description`, `key`, `icon`, `status`, `optional`, `enabled`, `data`) or plain text."],[`value`,"`Bind<string | number | null>`","`0`","The current step, identified by its `key` or index, or `null` for none. `x-model` provides two-way binding."],[`linear`,"`Bind<boolean>`","`true`",`Lets the user reach a completed step or the one right after the last completed step. Optional steps can be skipped.`],[`orientation`,"`Bind<StepperOrientation>`","`'horizontal'`","`horizontal` or `vertical`."],[`labelPosition`,"`Bind<StepperLabelPosition>`","`'bottom'`","In the horizontal orientation, places the text below the indicator (`bottom`) or after it (`end`)."],[`size`,"`Bind<ControlSize>`","`'md'`","`sm`, `md`, `lg`."],[`clickable`,"`Bind<boolean>`","`true`","`false` makes the stepper display only, with no buttons or Tab stop."],[`showNumbers`,"`Bind<boolean>`","`true`",`Shows the number in the indicator of an upcoming step.`],[`label`,"`Bind<string>`",`The kit string “Steps”`,`The accessible name.`]],C=[[`onStepChanging`,`event`,"Occurs before the current step changes (`from`, `to`, `fromItem`, `toItem`, `byUser`). `cancel = true` keeps it. Setting `promise` to a `Promise<boolean>` waits, and the step changes when it resolves to `true`."],[`onStepChanged`,`event`,"Occurs after the current step changes (`index`, `item`, `previous`, `byUser`)."],[`selectedIndex`,`read-only`,`The index of the current step, or -1 if there is none.`],[`count`,`read-only`,`The number of steps.`],[`canGoNext, canGoPrevious`,`read-only`,`Indicates whether there is an enabled step after or before the current one.`],[`next(), previous()`,"`Promise<boolean>`","Moves to the next or previous enabled step. Returns `false` if there is none or the change was canceled."],[`goTo(step)`,"`Promise<boolean>`","Moves to a step by index or key, in any order. `onStepChanging` is raised first."],[`statusOf(index)`,"`StepperStatus`","`pending`, `current`, `done` or `error`, as displayed."],[`canReach(index)`,"`boolean`",`Indicates whether the user can reach the step.`],[`refresh()`,"`void`",`Re-reads the items after they have been changed in place.`]],w=[[`pending`,`A step not yet reached, with its number in the indicator.`],[`current`,'The active step, with `aria-current="step"`.'],[`done`,"Steps before the current one, and any step with `status: 'done'`. The indicator shows a check, and the line before it is filled."],[`error`,"A step with `status: 'error'`. The indicator shows a mark, the text uses the danger color, and it is announced as “Needs attention”."],[`optional`,`Shows “Optional” below the text. In linear mode, the step can be skipped.`],[`disabled`,"An item with `enabled: false`, or a step that linear mode does not reach yet. It has `aria-disabled` and is outside the Tab order."]],T=[[`Tab`,`One Tab stop: the step focused last, otherwise the current one, otherwise the first reachable step.`],[`Arrow keys`,`Left and Right (Up and Down when vertical) move between reachable steps and wrap at the ends. Home and End move to the first and last.`],[`Enter, Space`,"Selects the focused step, and `onStepChanging` can cancel it."]],E=[[`Landmark`,"A `nav` named “Steps” in the kit language, containing an ordered list. If a page has several, give each one its own `label`."],[`A step`,`A button whose name includes the position, text and status, such as “Step 2 of 4, Address, Where to send it, Completed”.`],[`Not clickable`,"Plain elements with nothing to press. The current step still has `aria-current`."],[`Lines and marks`,`Decorative and hidden from screen readers.`]],D=[[`.mx-stepper`,"The stepper. `data-orientation`, `data-labels`, `data-size`."],[`.mx-stepper__list, .mx-stepper__item`,"The list and each step with its connector. `data-status` is on the item."],[`.mx-stepper__step`,"The step, as a button or a div. `data-status`, `aria-current`, `aria-disabled`."],[`.mx-stepper__indicator, .mx-stepper__number, .mx-stepper__mark, .mx-stepper__icon`,`The circle, the number inside it, the check or error mark, and a custom icon.`],[`.mx-stepper__label, .mx-stepper__description, .mx-stepper__note`,`The text.`],[`.mx-stepper__line`,'The line to the next step. `data-status="done"` up to the current step.']],O=[[`stepper.step, .indicator, .mark, .label, .description, .note, .line`,"Units: the step (`hover`, `pressed`, `focus`, `disabled`, `current`, `done`, `error`), its indicator, the mark (`icon` per state), the text and the line (`done`). In a vertical stepper, the line rotates 90 degrees."],[`stepper.size.*, .font-size.*, .padding.*`,`The indicator, the text and the space around a step, per size.`],[`stepper.description-font-size, .gap, .line-gap, .line-min-length`,`The second line, the space between the indicator and text, and the margins and minimum length of the line.`]];function k(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`Shows the steps of a longer task and the user's progress through them. Each step has an indicator and text, with a line between steps, and steps before the current one are marked complete. [Wizard](/wizard) adds a page and navigation buttons to each step.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Stepper } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`value` is the current step, identified by its `key` or index, and `x-model` provides two-way binding. Programmatically, use `next()`, `previous()` and `goTo()`, and `onStepChanged` reports the change.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:x(`Programmatic.tsx`),runover:{},childs:[r(p,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`statuses`,title:`Step status`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Steps before the current one are completed automatically. An item can set `status: 'done'` or `'error'` regardless of the current step, be `optional` or disabled, or show an `icon` instead of its number. Its fields can be functions of your state.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Status`,`Details`],rows:w,runover:{},childs:[]}),r(a,{stack:!0,files:x(`Statuses.tsx`),runover:{},childs:[r(b,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`linear`,title:`Linear and free navigation`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`linear` (the default) lets the user reach only completed steps and the next one, while `linear={false}` allows any step. In both cases, `onStepChanging` is raised first. `cancel` keeps the current step, and `promise` waits for a validation or a server response.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:x(`Linear.tsx`),runover:{},childs:[r(m,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`orientations`,title:`Orientation`,runover:{},childs:[r(a,{stack:!0,files:x(`Orientations.tsx`),runover:{},childs:[r(g,{runover:{},childs:[]})]})]});e.controls.add(f);let h=r(i,{anchor:`sizes`,title:`Sizes`,runover:{},childs:[r(a,{stack:!0,files:x(`Sizes.tsx`),runover:{},childs:[r(v,{runover:{},childs:[]})]})]});e.controls.add(h);let _=r(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[r(c,{head:[`Key`,`Description`],rows:T,runover:{},childs:[]})]});e.controls.add(_);let y=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]})]});e.controls.add(y);let k=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});e.controls.add(k);let A=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Events, properties and methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]})]});e.controls.add(A)}}})}export{k as default};