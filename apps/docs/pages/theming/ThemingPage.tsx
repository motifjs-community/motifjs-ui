import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import OwnTheme from './examples/OwnTheme';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const ACCENT = [
  ['--mx-color-accent-solid', 'The fill of an accent button, a checked box, a progress bar.'],
  ['--mx-color-accent-solid-hover', 'That fill under the pointer.'],
  ['--mx-color-accent-solid-pressed', 'That fill pressed.'],
  ['--mx-color-accent-on-solid', 'Text and icons on that fill.'],
  ['--mx-color-accent-fg', 'Links and accent text on the page.'],
  ['--mx-color-accent-subtle', 'A quiet fill: a chosen part, a soft badge.'],
  ['--mx-color-accent-on-subtle', 'Text on the quiet fill.'],
];

const REST = [
  ['--mx-color-bg-*', 'Surfaces, from the page (`canvas`) up to a window (`surface`), and bars (`bar`).'],
  ['--mx-color-fill-control-*', 'The fill of buttons and fields: at rest (`default`), under the pointer, pressed and disabled.'],
  ['--mx-color-fg-*', 'Text: `primary`, `secondary`, `tertiary`, `disabled`.'],
  ['--mx-color-stroke-*', 'Frames and dividers.'],
  ['--mx-color-selection-*', 'A chosen row of a list, a tree or a grid.'],
  ['--mx-color-chart-series-1 … 8', 'The colors of charts. They do not follow the accent.'],
  ['--mx-radius-sm, -md, -lg, -xl', 'The corners of small parts, controls, cards and windows.'],
  ['--mx-font-family-sans, -display, -mono', 'The fonts of the text, of titles and of code.'],
];

const FILLS = [
  ['--mx-button-face-solid-fill-image', '`-hover`, `-open`, `-pressed`, `-toggled`, `-toggled-hover`', 'A standard solid button.'],
  ['--mx-button-face-accent-fill-image', 'the same', 'The accent button. Its shadow is `--mx-button-face-accent-shadow`.'],
  ['--mx-button-face-danger-fill-image', 'the same', 'The danger button. Its shadow is `--mx-button-face-danger-shadow`.'],
  ['--mx-button-face-disabled-fill-image', '', 'Any disabled button.'],
  ['--mx-tabs-tab-fill-image', '`-hover`, `-pressed`, `-selected`', 'A tab of `Tabs`. Pill tabs have their own: `--mx-tabs-tab-pill-fill-image`.'],
  ['--mx-tabdocs-tab-fill-image', '`-hover`, `-selected`, `-title`, `-title-active`', 'A tab of `TabDocumentManager`.'],
  ['--mx-window-bar-fill-image', '`-active`, `-dialog`', 'The title bar of a window: without focus, with focus, of a modal window.'],
  ['--mx-progress-bar-fill-image', '`-neutral`, `-success`, `-caution`, `-danger`, `-indeterminate`', 'The done part of a progress bar.'],
  ['--mx-progress-runner-fill-image', '`-neutral`, `-success`, `-caution`, `-danger`', 'The part that runs while the progress is not known.'],
];

const THEME = `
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
`;

const GRADIENT = `
--mx-button-face-accent-fill-image: linear-gradient(light-dark(#147878, #8ae0d9), light-dark(#0f6b6b, #62c9c1));
--mx-button-face-accent-hover-fill-image: linear-gradient(light-dark(#127070, #9ae6e0), light-dark(#0d6060, #74d3cb));
--mx-button-face-accent-pressed-fill-image: linear-gradient(light-dark(#0b5454, #5fc4bc), light-dark(#0b5454, #5fc4bc));
`;

const TEXT_SELECT = `
/* Every part's text can be selected */
:root {
  --mx-text-select: text;
}

/* Only in one panel */
.explorer {
  --mx-text-select: text;
}
`;

const CLASSES = `
/* In theme.css, inside the same @media and selector rules as the tokens */
:root:not([data-theme='high-contrast']) .mx-group-box__legend {
  text-transform: uppercase;
}
`;

const SCROLLBAR = `
:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb {
  background-color: #8aa0a6;
}

:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb:hover {
  background-color: #6d858c;
}
`;

export default function ThemingPage() {
  return (
    <>
      <p class="lead">
        <Rich text="An app gives the kit its own look with one CSS file that writes tokens. Seven tokens bring a brand color, about thirty the colors, corners and font of a whole theme, and component tokens change a single component. No component is touched, and updates of the kit keep working." />
      </p>

      <Section anchor="start" title="A brand color">
        <p>
          <Rich text="The file comes after the kit's stylesheet. It is outside any `@layer`, so its values win over the kit's." />
        </p>
        <Code lang="css" code={THEME} />
        <p>
          <Rich text="`light-dark()` holds both colors of a token: the first for the light theme, the second for the dark one. It follows `data-theme` and, without it, the system. Older browsers (before 2024) need two rules instead, one for light and one for dark." />
        </p>
        <ApiTable head={['Token', 'What it colors']} rows={ACCENT} />
        <p>
          <Rich text="Write all seven: hover, pressed and the quiet fill are not worked out from the main color." />
        </p>
      </Section>

      <Section anchor="high-contrast" title="High contrast">
        <p>
          <Rich text="People choose high contrast because other colors are hard for them to read, so a theme steps aside there. The selector above does it: a plain `:root { … }` would also win in the high contrast theme and put the brand colors back. The `@media (forced-colors: none)` around it leaves the colors of Windows contrast themes alone." />
        </p>
        <p>
          <Rich text="Component tokens are inherited. If one area of a themed page is in high contrast, set the component tokens of your theme to `initial` on it." />
        </p>
      </Section>

      <Section anchor="theme" title="Colors, corners and font">
        <p>
          <Rich text="The same rule takes the other tokens of the design system. Write the ones your design changes; the rest keep the values of the design language in use." />
        </p>
        <ApiTable head={['Tokens', 'What they change']} rows={REST} />
        <p>
          <Rich text="[Design tokens](/tokens#semantic) lists them all with their light, dark and high contrast values. Sizes come from the design language and the density, so choose the [design language](/tokens#design-language) closest to your design first and write the theme over it." />
        </p>
        <Example title="Harbor, a theme in one file" files={code('harbor.css', 'OwnTheme.tsx')} stack>
          <OwnTheme />
        </Example>
      </Section>

      <Section anchor="components" title="One component">
        <p>
          <Rich text="Each component has tokens of its own, such as `--mx-button-face-radius` or `--mx-tabs-tab-selected-color`. [Design tokens](/tokens#component) lists them. On `:root` they change every instance, on any other element only the ones inside it." />
        </p>
        <p>
          <Rich text="To remove a part, write its neutral value: `0px`, `transparent`, or `0 0 #0000` for a shadow. `none` does not work for a shadow, because the shadow is drawn in one list with the focus ring." />
        </p>
      </Section>

      <Section anchor="text-select" title="Selecting text">
        <p>
          <Rich text="Parts that are clicked or dragged do not let their text be selected, so that a click or a drag does not select it by mistake: buttons, tabs, menu items, tree rows, list items, chips, grid and pivot headers, appointments. `--mx-text-select` sets this. With `text` their text can be selected, on `:root` everywhere, on any other element only inside it." />
        </p>
        <Code lang="css" code={TEXT_SELECT} />
        <p>
          <Rich text="When a drag starts, such as moving a column, a tab or a row, or resizing a pane, the text that its press selected is dropped, and nothing is selected until the drag ends. Drawing surfaces such as diagrams, the signature pad, sliders and the gallery keep their text unselectable, and so does a part while it is dragged. Inputs and editors always keep their own selection." />
        </p>
      </Section>

      <Section anchor="gradients" title="Gradients">
        <p>
          <Rich text="The `fill-image` tokens put an image, usually a gradient, over the fill of a part. No design language of the kit uses them." />
        </p>
        <Code lang="css" code={GRADIENT} />
        <ApiTable head={['Token', 'States (before fill-image)', 'Part']} rows={FILLS} />
        <p>
          <Rich text="Under the pointer a part keeps its gradient. Pressed, switched on or selected, it shows the plain fill of the design language until you write a gradient for that state, so the state can always be seen. So does a disabled button. A progress bar with a tone does not take the gradient of the plain bar." />
        </p>
      </Section>

      <Section anchor="classes" title="What no token can do">
        <p>
          <Rich text="For the rest, write CSS for the classes of the parts. Each component's page lists its classes under styling hooks; they are stable. Anything else in the markup may change." />
        </p>
        <Code lang="css" code={CLASSES} />
        <p>
          <Rich text="Write scroll bar rules flat. Chrome ignores a state of `::-webkit-scrollbar-thumb` written in a nested rule (`&:hover`)." />
        </p>
        <Code lang="css" code={SCROLLBAR} />
      </Section>

      <Section anchor="check" title="Checking the theme">
        <ul>
          <li>
            <Rich text="Text needs a contrast of 4.5 to 1 against its background, large text and icons 3 to 1. The kit's own colors are checked when it is built; the ones you write are yours to check." />
          </li>
          <li>
            <Rich text="Checkers such as axe do not judge text over a gradient. Check it against both ends." />
          </li>
          <li>
            <Rich text="Look at light, dark and high contrast, and at each state: under the pointer, pressed, focused with the keyboard, selected, disabled." />
          </li>
          <li>
            <Rich text="Look at selected rows with colored content of your own in them, such as badges and links." />
          </li>
        </ul>
      </Section>

      <Section anchor="limits" title="Limits">
        <p>
          <Rich text="`setTheme` and `setDesignLanguage` know only the kit's own names. If an app switches between several themes, put an attribute of its own on `<html>` and add it to the selector, such as `:root[data-brand='harbor']:not([data-theme='high-contrast'])`." />
        </p>
      </Section>
    </>
  );
}
