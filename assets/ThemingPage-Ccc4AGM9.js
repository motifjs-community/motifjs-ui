import{cr as e,dr as t,lr as n,n as r}from"./next-id-BwNDjCpS.js";import{i,n as a,o,r as s,t as c}from"./docs-pZyFwwqe.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./ButtonGroup-3KIScfif.js";import{t as d}from"./CheckBox-CU7v3JNq.js";import{t as f}from"./ProgressBar-Bu82BBj3.js";import{t as p}from"./Stack-C8j7XL47.js";import{n as m,t as h}from"./Tabs-DhSDEb3N.js";import{t as g}from"./TextBox-CvilYyPJ.js";var _=[{value:`light`,text:`Light`},{value:`dark`,text:`Dark`},{value:`high-contrast`,text:`High contrast`}];function v(){let n=t({theme:`light`,remember:!0});return e(p,{gap:`md`,runover:{},childs:[e(u,{label:`Theme`,items:_,runover:{initializeComponent:e=>{e.bindings.model(()=>n.theme,e=>{let t=n;t!=null&&typeof t.theme!=`function`&&(t.theme=e)})}},childs:[]}),e(`div`,{initializeComponent:t=>{t.attr.add({"data-theme":()=>n.theme}),t.class.add(`harbor`);let i=e(p,{gap:`md`,runover:{},childs:[e(h,{label:`Berth`,runover:{},childs:[e(m,{title:`Arrivals`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Three ships are due before noon.`)}},1);t.controls.add(n)}},1)]}),e(m,{title:`Departures`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`The ferry leaves at half past four.`)}},1);t.controls.add(n)}},1)]}),e(m,{title:`Notices`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`No notices today.`)}},1);t.controls.add(n)}},1)]})]}),e(g,{label:`Ship`,value:`Aurora`,runover:{},childs:[]}),e(d,{text:`Remember this berth`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.remember,e=>{let t=n;t!=null&&typeof t.remember!=`function`&&(t.remember=e)})}},childs:[]}),e(f,{label:`Unloading`,value:64,showValue:!0,stretch:!0,runover:{},childs:[]}),e(p,{orientation:`horizontal`,wrap:!0,runover:{},childs:[e(r,{text:`Book the berth`,tone:`accent`,runover:{},childs:[]}),e(r,{text:`Details`,runover:{},childs:[]}),e(r,{text:`Cancel`,variant:`ghost`,runover:{},childs:[]})]})]});t.controls.add(i)}},1)]})}var y=l(Object.assign({"./examples/OwnTheme.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ButtonGroup, CheckBox, ProgressBar, Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';\r
import './harbor.css';\r
\r
const THEMES = [\r
  { value: 'light', text: 'Light' },\r
  { value: 'dark', text: 'Dark' },\r
  { value: 'high-contrast', text: 'High contrast' },\r
];\r
\r
/** One theme, light and dark; in high contrast it steps aside. */\r
export default function OwnTheme() {\r
  const s = reactive({ theme: 'light' as unknown, remember: true });\r
\r
  return (\r
    <Stack gap="md">\r
      <ButtonGroup label="Theme" items={THEMES} x-model={() => s.theme} />\r
      <div class="harbor" data-theme={() => s.theme as string}>\r
        <Stack gap="md">\r
          <Tabs label="Berth">\r
            <Tab title="Arrivals">\r
              <p>Three ships are due before noon.</p>\r
            </Tab>\r
            <Tab title="Departures">\r
              <p>The ferry leaves at half past four.</p>\r
            </Tab>\r
            <Tab title="Notices">\r
              <p>No notices today.</p>\r
            </Tab>\r
          </Tabs>\r
          <TextBox label="Ship" value="Aurora" />\r
          <CheckBox text="Remember this berth" x-model={() => s.remember} />\r
          <ProgressBar label="Unloading" value={64} showValue stretch />\r
          <Stack orientation="horizontal" wrap>\r
            <Button text="Book the berth" tone="accent" />\r
            <Button text="Details" />\r
            <Button text="Cancel" variant="ghost" />\r
          </Stack>\r
        </Stack>\r
      </div>\r
    </Stack>\r
  );\r
}\r
`,"./examples/harbor.css":`/* A theme for one part of a page. For a whole app, the selector is the one at the top of this page. */\r
@media (forced-colors: none) {\r
  .harbor:not([data-theme='high-contrast']) {\r
    /* The accent. */\r
    --mx-color-accent-solid: light-dark(#0f6b6b, #6fd3cb);\r
    --mx-color-accent-solid-hover: light-dark(#0d6060, #83dcd5);\r
    --mx-color-accent-solid-pressed: light-dark(#0b5454, #5fc4bc);\r
    --mx-color-accent-on-solid: light-dark(#ffffff, #06302e);\r
    --mx-color-accent-fg: light-dark(#0b5c5c, #8fe0da);\r
    --mx-color-accent-subtle: light-dark(#d3e9e7, #17403e);\r
    --mx-color-accent-on-subtle: light-dark(#0b5454, #b5ece8);\r
\r
    /* Surfaces, fills and text. */\r
    --mx-color-bg-canvas: light-dark(#dfe5e8, #1c2225);\r
    --mx-color-bg-layer: light-dark(#e9eef0, #232a2e);\r
    --mx-color-bg-bar: light-dark(#e9eef0, #232a2e);\r
    --mx-color-bg-card: light-dark(#f4f7f8, #283034);\r
    --mx-color-bg-surface: light-dark(#f8fafb, #283034);\r
    --mx-color-fill-control-default: light-dark(#f4f7f8, #323b40);\r
    --mx-color-fill-control-secondary: light-dark(#e9eef0, #3d474c);\r
    --mx-color-fill-control-tertiary: light-dark(#dfe5e8, #283034);\r
    --mx-color-fill-control-disabled: light-dark(#e9eef0, #283034);\r
    --mx-color-fg-primary: light-dark(#151d20, #ffffff);\r
    --mx-color-fg-secondary: light-dark(#4c585d, #c6cfd2);\r
\r
    /* Corners and type. */\r
    --mx-radius-sm: 2px;\r
    --mx-radius-md: 3px;\r
    --mx-radius-lg: 4px;\r
    --mx-item-radius: 2px;\r
    --mx-font-family-sans: 'Segoe UI', system-ui, sans-serif;\r
\r
    /* Single components: a gradient on the accent button, the tabs and the progress bar. */\r
    --mx-button-face-accent-fill-image: linear-gradient(light-dark(#147878, #8ae0d9), light-dark(#0f6b6b, #62c9c1));\r
    --mx-button-face-accent-hover-fill-image: linear-gradient(light-dark(#127070, #9ae6e0), light-dark(#0d6060, #74d3cb));\r
    --mx-button-face-accent-shadow: 0 1px 3px rgb(0 0 0 / 0.25);\r
    --mx-tabs-tab-selected-fill-image: linear-gradient(transparent, light-dark(#d3e9e7, #17403e));\r
    --mx-progress-bar-fill-image: linear-gradient(90deg, light-dark(#0b5454, #5fc4bc), light-dark(#2a9c98, #a4ebe5));\r
  }\r
}\r
\r
/* The part itself: what \`body\` is for a whole app. */\r
.harbor {\r
  padding: 1.25rem;\r
  border-radius: var(--mx-radius-lg);\r
  background-color: var(--mx-color-bg-canvas);\r
  color: var(--mx-color-fg-primary);\r
  font-family: var(--mx-font-family-sans);\r
}\r
`})),b=[[`--mx-color-accent-solid`,`The fill of an accent button, a checked box, a progress bar.`],[`--mx-color-accent-solid-hover`,`That fill under the pointer.`],[`--mx-color-accent-solid-pressed`,`That fill pressed.`],[`--mx-color-accent-on-solid`,`Text and icons on that fill.`],[`--mx-color-accent-fg`,`Links and accent text on the page.`],[`--mx-color-accent-subtle`,`A quiet fill: a chosen part, a soft badge.`],[`--mx-color-accent-on-subtle`,`Text on the quiet fill.`]],x=[[`--mx-color-bg-*`,"Surfaces, from the page (`canvas`) up to a window (`surface`), and bars (`bar`)."],[`--mx-color-fill-control-*`,"The fill of buttons and fields: at rest (`default`), under the pointer, pressed and disabled."],[`--mx-color-fg-*`,"Text: `primary`, `secondary`, `tertiary`, `disabled`."],[`--mx-color-stroke-*`,`Frames and dividers.`],[`--mx-color-selection-*`,`A chosen row of a list, a tree or a grid.`],[`--mx-color-chart-series-1 … 8`,`The colors of charts. They do not follow the accent.`],[`--mx-radius-sm, -md, -lg, -xl`,`The corners of small parts, controls, cards and windows.`],[`--mx-font-family-sans, -display, -mono`,`The fonts of the text, of titles and of code.`]],S=[[`--mx-button-face-solid-fill-image`,"`-hover`, `-open`, `-pressed`, `-toggled`, `-toggled-hover`",`A standard solid button.`],[`--mx-button-face-accent-fill-image`,`the same`,"The accent button. Its shadow is `--mx-button-face-accent-shadow`."],[`--mx-button-face-danger-fill-image`,`the same`,"The danger button. Its shadow is `--mx-button-face-danger-shadow`."],[`--mx-button-face-disabled-fill-image`,``,`Any disabled button.`],[`--mx-tabs-tab-fill-image`,"`-hover`, `-pressed`, `-selected`","A tab of `Tabs`. Pill tabs have their own: `--mx-tabs-tab-pill-fill-image`."],[`--mx-tabdocs-tab-fill-image`,"`-hover`, `-selected`, `-title`, `-title-active`","A tab of `TabDocumentManager`."],[`--mx-window-bar-fill-image`,"`-active`, `-dialog`",`The title bar of a window: without focus, with focus, of a modal window.`],[`--mx-progress-bar-fill-image`,"`-neutral`, `-success`, `-caution`, `-danger`, `-indeterminate`",`The done part of a progress bar.`],[`--mx-progress-runner-fill-image`,"`-neutral`, `-success`, `-caution`, `-danger`",`The part that runs while the progress is not known.`]],C=`
/* theme.css, imported after '@motifx-community/ui/styles.css' */
@media (forced-colors: none) {
  :root:not([data-theme='high-contrast']),
  [data-theme='light'],
  [data-theme='dark'] {
    --mx-color-accent-solid: light-dark(#0f6b6b, #6fd3cb);
    --mx-color-accent-solid-hover: light-dark(#0d6060, #83dcd5);
    --mx-color-accent-solid-pressed: light-dark(#0b5454, #5fc4bc);
    --mx-color-accent-on-solid: light-dark(#ffffff, #06302e);
    --mx-color-accent-fg: light-dark(#0b5c5c, #8fe0da);
    --mx-color-accent-subtle: light-dark(#d3e9e7, #17403e);
    --mx-color-accent-on-subtle: light-dark(#0b5454, #b5ece8);
  }
}
`,w=`
--mx-button-face-accent-fill-image: linear-gradient(light-dark(#147878, #8ae0d9), light-dark(#0f6b6b, #62c9c1));
--mx-button-face-accent-hover-fill-image: linear-gradient(light-dark(#127070, #9ae6e0), light-dark(#0d6060, #74d3cb));
--mx-button-face-accent-pressed-fill-image: linear-gradient(light-dark(#0b5454, #5fc4bc), light-dark(#0b5454, #5fc4bc));
`,T=`
/* Every part's text can be selected */
:root {
  --mx-text-select: text;
}

/* Only in one panel */
.explorer {
  --mx-text-select: text;
}
`,E=`
/* In theme.css, inside the same @media and selector rules as the tokens */
:root:not([data-theme='high-contrast']) .mx-group-box__legend {
  text-transform: uppercase;
}
`,D=`
:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb {
  background-color: #8aa0a6;
}

:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb:hover {
  background-color: #6d858c;
}
`;function O(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`An app gives the kit its own look with one CSS file that writes tokens. Seven tokens bring a brand color, about thirty the colors, corners and font of a whole theme, and component tokens change a single component. No component is touched, and updates of the kit keep working.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`start`,title:`A brand color`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The file comes after the kit's stylesheet. It is outside any `@layer`, so its values win over the kit's.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{lang:`css`,code:C,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`light-dark()` holds both colors of a token: the first for the light theme, the second for the dark one. It follows `data-theme` and, without it, the system. Older browsers (before 2024) need two rules instead, one for light and one for dark.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Token`,`What it colors`],rows:b,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`Write all seven: hover, pressed and the quiet fill are not worked out from the main color.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(r);let l=e(i,{anchor:`high-contrast`,title:`High contrast`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"People choose high contrast because other colors are hard for them to read, so a theme steps aside there. The selector above does it: a plain `:root { … }` would also win in the high contrast theme and put the brand colors back. The `@media (forced-colors: none)` around it leaves the colors of Windows contrast themes alone.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Component tokens are inherited. If one area of a themed page is in high contrast, set the component tokens of your theme to `initial` on it.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(l);let u=e(i,{anchor:`theme`,title:`Colors, corners and font`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:`The same rule takes the other tokens of the design system. Write the ones your design changes; the rest keep the values of the design language in use.`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Tokens`,`What they change`],rows:x,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`[Design tokens](/tokens#semantic) lists them all with their light, dark and high contrast values. Sizes come from the design language and the density, so choose the [design language](/tokens#design-language) closest to your design first and write the theme over it.`,runover:{},childs:[]});t.controls.add(n)}},1),e(a,{title:`Harbor, a theme in one file`,files:y(`harbor.css`,`OwnTheme.tsx`),stack:!0,runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`components`,title:`One component`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Each component has tokens of its own, such as `--mx-button-face-radius` or `--mx-tabs-tab-selected-color`. [Design tokens](/tokens#component) lists them. On `:root` they change every instance, on any other element only the ones inside it.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"To remove a part, write its neutral value: `0px`, `transparent`, or `0 0 #0000` for a shadow. `none` does not work for a shadow, because the shadow is drawn in one list with the focus ring.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(d);let f=e(i,{anchor:`text-select`,title:`Selecting text`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Parts that are clicked or dragged do not let their text be selected, so that a click or a drag does not select it by mistake: buttons, tabs, menu items, tree rows, list items, chips, grid and pivot headers, appointments. `--mx-text-select` sets this. With `text` their text can be selected, on `:root` everywhere, on any other element only inside it.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{lang:`css`,code:T,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`When a drag starts, such as moving a column, a tab or a row, or resizing a pane, the text that its press selected is dropped, and nothing is selected until the drag ends. Drawing surfaces such as diagrams, the signature pad, sliders and the gallery keep their text unselectable, and so does a part while it is dragged. Inputs and editors always keep their own selection.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(f);let p=e(i,{anchor:`gradients`,title:`Gradients`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The `fill-image` tokens put an image, usually a gradient, over the fill of a part. No design language of the kit uses them.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{lang:`css`,code:w,runover:{},childs:[]}),e(c,{head:[`Token`,`States (before fill-image)`,`Part`],rows:S,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`Under the pointer a part keeps its gradient. Pressed, switched on or selected, it shows the plain fill of the design language until you write a gradient for that state, so the state can always be seen. So does a disabled button. A progress bar with a tone does not take the gradient of the plain bar.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(p);let m=e(i,{anchor:`classes`,title:`What no token can do`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:`For the rest, write CSS for the classes of the parts. Each component's page lists its classes under styling hooks; they are stable. Anything else in the markup may change.`,runover:{},childs:[]});t.controls.add(n)}},1),e(o,{lang:`css`,code:E,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Write scroll bar rules flat. Chrome ignores a state of `::-webkit-scrollbar-thumb` written in a nested rule (`&:hover`).",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{lang:`css`,code:D,runover:{},childs:[]})]});t.controls.add(m);let h=e(i,{anchor:`check`,title:`Checking the theme`,runover:{},childs:[e(`ul`,{initializeComponent:t=>{let n=e(`li`,{initializeComponent:t=>{let n=e(s,{text:`Text needs a contrast of 4.5 to 1 against its background, large text and icons 3 to 1. The kit's own colors are checked when it is built; the ones you write are yours to check.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(`li`,{initializeComponent:t=>{let n=e(s,{text:`Checkers such as axe do not judge text over a gradient. Check it against both ends.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(r);let i=e(`li`,{initializeComponent:t=>{let n=e(s,{text:`Look at light, dark and high contrast, and at each state: under the pointer, pressed, focused with the keyboard, selected, disabled.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(i);let a=e(`li`,{initializeComponent:t=>{let n=e(s,{text:`Look at selected rows with colored content of your own in them, such as badges and links.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(a)}},1)]});t.controls.add(h);let g=e(i,{anchor:`limits`,title:`Limits`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`setTheme` and `setDesignLanguage` know only the kit's own names. If an app switches between several themes, put an attribute of its own on `<html>` and add it to the selector, such as `:root[data-brand='harbor']:not([data-theme='high-contrast'])`.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(g)}}})}export{O as default};