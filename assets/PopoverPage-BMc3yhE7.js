import{cr as e,dr as t,lr as n,n as r}from"./next-id-BwNDjCpS.js";import{i,n as a,o,r as s,t as c}from"./docs-pZyFwwqe.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Popover-C_XiUmnn.js";import{t as d}from"./Stack-C8j7XL47.js";import{t as f}from"./TextBox-CvilYyPJ.js";import{t as p}from"./TextArea-CiTbVbU6.js";import{t as m}from"./Avatar-BWaVk3QY.js";import{t as h}from"./CheckBox-CU7v3JNq.js";function g(){let n=t({open:!1,name:`Ada`,saved:``}),i,a,o=new u({title:`Programmatically`,content:new r({text:`OK`,variant:`outline`,onclick:()=>o.close()})});return e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{ref:e=>i=e,text:`Rename`,variant:`outline`,runover:{},childs:[]}),e(u,{target:()=>i,title:`New name`,showClose:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>n.open,e=>{let t=n;t!=null&&typeof t.open!=`function`&&(t.open=e)})}},childs:[e(d,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(f,{label:`Name`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.name,e=>{let t=n;t!=null&&typeof t.name!=`function`&&(t.name=e)})}},childs:[]}),e(r,{text:`Save`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>(n.saved=n.name,n.open=!1))}},childs:[]})]})]}),e(`output`,{initializeComponent:t=>{t.class.add(`po-saved`),t.bindings.ternary(()=>n.saved,t=>{t.navigate(e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(`Saved: ${n.saved}`!==null&&`Saved: ${n.saved}`!==void 0)return typeof`Saved: ${n.saved}`==`function`?`Saved: ${n.saved}`():()=>`Saved: ${n.saved}`})}},1))},r=>{t.bindings.ternaryCall(()=>n.open,()=>{r.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Open`)}},1))},()=>{r.navigate(e(`text`,{initializeComponent:e=>{e.setText(`Closed`)}},1))})})}},1),e(`a`,{ref:e=>a=e,initializeComponent:t=>{t.attr.add({href:`#from-code`}),t.class.add(`po-link`),t.motif.on(`click`,e=>{e.preventDefault(),o.target=a,o.toggle()});let n=e(`text`,{initializeComponent:e=>{e.setText(`A popover programmatically`)}},1);t.controls.add(n)}})]})}function _(){let n=t({note:``,told:``}),i,a;return e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(r,{ref:e=>i=e,text:`Add a note`,variant:`outline`,runover:{},childs:[]}),e(u,{ref:e=>a=e,target:()=>i,title:`Note`,closeOnOutside:!1,onClosing:e=>{e.reason===`escape`&&n.note.trim()!==``&&(e.cancel=!0,n.told=`Save or clear the note first.`)},onClosed:e=>n.told=`Closed: ${String(e)}`,runover:{},childs:[e(d,{gap:`sm`,runover:{},childs:[e(p,{label:`Text`,rows:3,runover:{initializeComponent:e=>{e.bindings.model(()=>n.note,e=>{let t=n;t!=null&&typeof t.note!=`function`&&(t.note=e)})}},childs:[]}),e(r,{text:`Save`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>(n.note=``,a.close()))}},childs:[]})]})]}),e(`output`,{initializeComponent:e=>{e.class.add(`po-told`),e.bindings.method(()=>n.told)}},1)]})}function v(){let t;return e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(`span`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.setText(`Reviewed by`)}},1);n.controls.add(r);let i=e(`text`,{initializeComponent:e=>{e.setText(` `)}},1);n.controls.add(i);let a=e(`a`,{ref:e=>t=e,initializeComponent:t=>{t.attr.add({href:`#ada`}),t.class.add(`po-person`),t.motif.on(`click`,e=>e.preventDefault());let n=e(`text`,{initializeComponent:e=>{e.setText(`Ada Lovelace`)}},1);t.controls.add(n)}});n.controls.add(a)}},1),e(u,{target:()=>t,showOn:`hover`,placement:`top`,label:`Ada Lovelace`,runover:{},childs:[e(d,{orientation:`horizontal`,align:`center`,runover:{},childs:[e(m,{name:`Ada Lovelace`,size:`lg`,runover:{},childs:[]}),e(d,{runover:{},childs:[e(`strong`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Ada Lovelace`)}},1);t.controls.add(n)}},1),e(`span`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Analytical Engine, Programs`)}},1);t.controls.add(n)}},1)]})]})]})]})}var y=[`top-start`,`top`,`top-end`,`start`,`end`,`bottom-start`,`bottom`,`bottom-end`];function b(){let n=t({arrow:!0,placement:`bottom`}),i;return e(d,{gap:`md`,runover:{},childs:[e(d,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>y??[],t=>e(r,{indexkey:()=>t,text:t,variant:()=>n.placement===t?`solid`:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.placement=t)}},childs:[]}))}}),e(h,{label:`Arrow`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.arrow,e=>{let t=n;t!=null&&typeof t.arrow!=`function`&&(t.arrow=e)})}},childs:[]})]}),e(`div`,{initializeComponent:t=>{t.style(`display: flex; justify-content: center; padding: 3rem 0`);let n=e(r,{ref:e=>i=e,text:`Open`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{target:()=>i,placement:()=>n.placement,arrow:()=>n.arrow,width:`16rem`,label:`Placement`,runover:{},childs:[e(`p`,{initializeComponent:e=>{e.bindings.method(()=>`Placed at ${n.placement}; it moves to the other side when there is no room.`)}},1)]})]})}var x=l(Object.assign({"./examples/Basic.tsx":`import { reactive, type Component } from '@motifx/core';\r
import { Button, Popover, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A popover with a title, a close button and a small form, and one created programmatically for a link. */\r
export default function Basic() {\r
    const s = reactive({ open: false, name: 'Ada', saved: '' });\r
    let button!: Button;\r
    let link!: Component<HTMLAnchorElement>;\r
    const coded = new Popover({ title: 'Programmatically', content: new Button({ text: 'OK', variant: 'outline', onclick: () => coded.close() }) });\r
\r
    return (\r
        <Stack orientation="horizontal" wrap align="center">\r
            <Button ref={(b: Button) => (button = b)} text="Rename" variant="outline" />\r
            <Popover target={() => button} title="New name" showClose x-model={() => s.open}>\r
                <Stack orientation="horizontal" align="control">\r
                    <TextBox label="Name" x-model={() => s.name} />\r
                    <Button text="Save" tone="accent" onclick={() => ((s.saved = s.name), (s.open = false))} />\r
                </Stack>\r
            </Popover>\r
            <output class="po-saved">{() => (s.saved ? \`Saved: \${s.saved}\` : s.open ? 'Open' : 'Closed')}</output>\r
            <a\r
                href="#from-code"\r
                class="po-link"\r
                ref={(c: Component<HTMLAnchorElement>) => (link = c)}\r
                onclick={(e: Event) => {\r
                    e.preventDefault();\r
                    coded.target = link;\r
                    coded.toggle();\r
                }}\r
            >\r
                A popover programmatically\r
            </a>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Events.tsx":`import { reactive } from '@motifx/core';\r
import { Button, Popover, Stack, TextArea } from '@motifx-community/ui';\r
\r
/** A click outside does not close it, and onClosing keeps it open while there is unsaved text. Escape and the button close it. */\r
export default function Events() {\r
    const s = reactive({ note: '', told: '' });\r
    let button!: Button;\r
    let pop!: Popover;\r
    return (\r
        <Stack orientation="horizontal" wrap align="center">\r
            <Button ref={(b: Button) => (button = b)} text="Add a note" variant="outline" />\r
            <Popover\r
                ref={(p: Popover) => (pop = p)}\r
                target={() => button}\r
                title="Note"\r
                closeOnOutside={false}\r
                onClosing={e => {\r
                    if (e.reason === 'escape' && s.note.trim() !== '') {\r
                        e.cancel = true;\r
                        s.told = 'Save or clear the note first.';\r
                    }\r
                }}\r
                onClosed={reason => (s.told = \`Closed: \${String(reason)}\`)}\r
            >\r
                <Stack gap="sm">\r
                    <TextArea label="Text" x-model={() => s.note} rows={3} />\r
                    <Button text="Save" tone="accent" onclick={() => ((s.note = ''), pop.close())} />\r
                </Stack>\r
            </Popover>\r
            <output class="po-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Hover.tsx":`import type { Component } from '@motifx/core';\r
import { Avatar, Popover, Stack } from '@motifx-community/ui';\r
\r
/** A card that opens while the pointer rests on a name, or when the name has keyboard focus. */\r
export default function Hover() {\r
    let name!: Component<HTMLAnchorElement>;\r
    return (\r
        <Stack orientation="horizontal" wrap align="center">\r
            <span>\r
                Reviewed by{' '}\r
                <a href="#ada" class="po-person" ref={(c: Component<HTMLAnchorElement>) => (name = c)} onclick={(e: Event) => e.preventDefault()}>\r
                    Ada Lovelace\r
                </a>\r
            </span>\r
            <Popover target={() => name} showOn="hover" placement="top" label="Ada Lovelace">\r
                <Stack orientation="horizontal" align="center">\r
                    <Avatar name="Ada Lovelace" size="lg" />\r
                    <Stack>\r
                        <strong>Ada Lovelace</strong>\r
                        <span>Analytical Engine, Programs</span>\r
                    </Stack>\r
                </Stack>\r
            </Popover>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Placements.tsx":`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, Popover, Stack, type PopupPlacement } from '@motifx-community/ui';\r
\r
const PLACEMENTS: PopupPlacement[] = ['top-start', 'top', 'top-end', 'start', 'end', 'bottom-start', 'bottom', 'bottom-end'];\r
\r
/** Every placement; the arrow where the language draws one, and a width of its own. */\r
export default function Placements() {\r
    const s = reactive({ arrow: true, placement: 'bottom' as PopupPlacement });\r
    let button!: Button;\r
    return (\r
        <Stack gap="md">\r
            <Stack orientation="horizontal" wrap align="center">\r
                {PLACEMENTS.map(placement => (\r
                    <Button key={placement} text={placement} variant={() => (s.placement === placement ? 'solid' : 'outline')} size="sm" onclick={() => (s.placement = placement)} />\r
                ))}\r
                <CheckBox label="Arrow" x-model={() => s.arrow} />\r
            </Stack>\r
            <div style="display: flex; justify-content: center; padding: 3rem 0">\r
                <Button ref={(b: Button) => (button = b)} text="Open" />\r
            </div>\r
            <Popover target={() => button} placement={() => s.placement} arrow={() => s.arrow} width="16rem" label="Placement">\r
                <p>{() => \`Placed at \${s.placement}; it moves to the other side when there is no room.\`}</p>\r
            </Popover>\r
        </Stack>\r
    );\r
}\r
`})),S=[[`target`,"`Bind<ComponentBase | null>`","`null`",`The component it opens next to.`],[`title`,"`Bind<string>`","`''`","A title in the header. This is the same property as `text`."],[`label`,"`Bind<string>`","`''`",`The accessible name when there is no title.`],[`content`,"`Bind<ComponentBase | null>`","`null`",`Content set programmatically, shown after the JSX children.`],[`showOn`,"`Bind<PopoverShowOn>`","`'click'`","`click` toggles it when the target is clicked, `hover` opens it on hover or keyboard focus, and `manual` leaves it to your code."],[`placement`,"`Bind<PopupPlacement>`","`'bottom'`",`The side and alignment. It opens on the opposite side if there is no room.`],[`arrow`,"`Bind<boolean>`","`true`",`Shows an arrow toward the target, where the design language includes one.`],[`showClose`,"`Bind<boolean>`","`false`",`Shows a close button in the header.`],[`width`,"`Bind<string | number | null>`","`null`",`A custom width, as a CSS length or in pixels.`],[`closeOnOutside`,"`Bind<boolean>`","`true`",`Closes the popover on a click outside it and its target.`],[`delay, hideDelay`,"`Bind<number>`","`300`, `200`","The time in milliseconds the pointer must rest on the target before it opens, and the time it stays after the pointer leaves both (`showOn: 'hover'`)."],[`value`,"`Bind<boolean>`","`false`","Indicates whether it is open. `x-model` provides two-way binding."]],C=[[`onOpened`,`event`,`Occurs when it opens.`],[`onClosing`,`event`,"Occurs before it closes (`reason`). Set `cancel = true` to keep it open."],[`onClosed`,`event`,"Occurs when it closes, with the reason: `escape`, `outside`, `focus`, `toggle`, `hover`, `close-button` or `code`."],[`open(), close(reason?), toggle()`,"`boolean` / `void`","Programmatic control. `open()` returns `false` if there is no target on the page or the popover is disabled."],[`place()`,"`void`",`Repositions it relative to its target after its content changes size.`],[`isOpen`,`read-only`,`Indicates whether it is currently open.`],[`closeButton, body`,`read-only`,`The kit close button, and the part that holds the content.`]],w=[[`Opening`,"The popover opens on target click, on hover (`hover`), or programmatically. It appears in the browser's top layer next to the target and follows it as the page scrolls."],[`Focus`,`When opened by a click or programmatically, focus moves to the first focusable element inside, or to the popover itself, and returns to the target when it closes. When opened by hover, focus stays where it is.`],[`Closing`,"It closes on Escape, a click outside it and its target, focus leaving both (Tab), the close button, another click on the target, or the pointer leaving both (`hover`). `onClosing` can keep it open."],[`Placement`,"`placement` sets the side and alignment, as in the kit's other popups. If there is no room on that side, it opens on the opposite side."],[`Where it lives`,`When created programmatically, it is placed in the nearest container of its target that can hold it, so it stays in the target's window and landmark.`]],T=[[`Role`,"`dialog`, named by its title or by `label`. Always provide one of them."],[`Target`,'`aria-controls` and `aria-expanded`, plus `aria-haspopup="dialog"` when a click opens it.'],[`Keyboard`,"Tab moves through the content and out, which closes the popover. Escape closes it and returns focus. A `hover` popover also opens on keyboard focus."],[`Arrow`,`Decorative.`]],E=[[`.mx-popover`,"The popover. `data-side` (`top`, `bottom`, `start`, `end`), `data-arrow`."],[`.mx-popover__arrow`,`The arrow.`],[`.mx-popover__header, .mx-popover__title, .mx-popover__close`,`The header, its title and the close button.`],[`.mx-popover__body`,`The content.`]],D=[[`popover.surface, .arrow, .header, .title, .body`,"Units: the surface (`focus`), the arrow (`display`, `size`, its fill and frame), the header, the title and the body."],[`popover.close`,"Place: the appearance of the close button (`variant`)."],[`popover.offset, .enter-offset, .header-gap`,`The gap to the target, the distance it animates in from, and the space between the title and close button.`]];function O(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`Displays content next to a related element, such as a title, a close button, a form or a card. It opens on click or on hover, follows its target, and points to it with an arrow where the design language includes one.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Popover } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"JSX children are the content, and `target` specifies the component it opens next to. Programmatically, `content` sets the content, and `open()`, `close()` and `toggle()` control it. `value` and `x-model` report whether it is open.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A control with `flush` in the content sits on its edges, over the padding and under the title (see [Control](/control#flush)).",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:x(`Basic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`hover`,title:`Opening on hover`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`showOn: 'hover'` opens the popover after `delay` while the pointer rests on the target, and when the target has keyboard focus. The pointer can move onto the popover, which closes `hideDelay` after the pointer leaves both.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:x(`Hover.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`placements`,title:`Placement, arrow and width`,runover:{},childs:[e(a,{stack:!0,files:x(`Placements.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`events`,title:`Keeping it open`,runover:{},childs:[e(a,{files:x(`Events.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(i,{anchor:`behaviour`,title:`Behavior`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:w,runover:{},childs:[]})]});t.controls.add(p);let m=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:T,runover:{},childs:[]})]});t.controls.add(m);let h=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(c,{head:[`Hook`,`Description`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`Description`],rows:D,runover:{},childs:[]})]});t.controls.add(h);let y=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events, properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]})]});t.controls.add(y)}}})}export{O as default};