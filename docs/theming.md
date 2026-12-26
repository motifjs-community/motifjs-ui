# Your own theme

> Get started · @motifx-community/ui 0.1.0-beta.34

An app gives the kit its own look with one CSS file that writes tokens. Seven tokens bring a brand color, about thirty the colors, corners and font of a whole theme, and component tokens change a single component. No component is touched, and updates of the kit keep working.

## A brand color

The file comes after the kit's stylesheet. It is outside any `@layer`, so its values win over the kit's.

```tsx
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
```

`light-dark()` holds both colors of a token: the first for the light theme, the second for the dark one. It follows `data-theme` and, without it, the system. Older browsers (before 2024) need two rules instead, one for light and one for dark.

| Token | What it colors |
| --- | --- |
| `--mx-color-accent-solid` | The fill of an accent button, a checked box, a progress bar. |
| `--mx-color-accent-solid-hover` | That fill under the pointer. |
| `--mx-color-accent-solid-pressed` | That fill pressed. |
| `--mx-color-accent-on-solid` | Text and icons on that fill. |
| `--mx-color-accent-fg` | Links and accent text on the page. |
| `--mx-color-accent-subtle` | A quiet fill: a chosen part, a soft badge. |
| `--mx-color-accent-on-subtle` | Text on the quiet fill. |

Write all seven: hover, pressed and the quiet fill are not worked out from the main color.

## High contrast

People choose high contrast because other colors are hard for them to read, so a theme steps aside there. The selector above does it: a plain `:root { … }` would also win in the high contrast theme and put the brand colors back. The `@media (forced-colors: none)` around it leaves the colors of Windows contrast themes alone.

Component tokens are inherited. If one area of a themed page is in high contrast, set the component tokens of your theme to `initial` on it.

## Colors, corners and font

The same rule takes the other tokens of the design system. Write the ones your design changes; the rest keep the values of the design language in use.

| Tokens | What they change |
| --- | --- |
| `--mx-color-bg-*` | Surfaces, from the page (`canvas`) up to a window (`surface`), and bars (`bar`). |
| `--mx-color-fill-control-*` | The fill of buttons and fields: at rest (`default`), under the pointer, pressed and disabled. |
| `--mx-color-fg-*` | Text: `primary`, `secondary`, `tertiary`, `disabled`. |
| `--mx-color-stroke-*` | Frames and dividers. |
| `--mx-color-selection-*` | A chosen row of a list, a tree or a grid. |
| `--mx-color-chart-series-1 … 8` | The colors of charts. They do not follow the accent. |
| `--mx-radius-sm, -md, -lg, -xl` | The corners of small parts, controls, cards and windows. |
| `--mx-font-family-sans, -display, -mono` | The fonts of the text, of titles and of code. |

[Design tokens](tokens.md#semantic) lists them all with their light, dark and high contrast values. Sizes come from the design language and the density, so choose the [design language](tokens.md#design-language) closest to your design first and write the theme over it.

```tsx
import { reactive } from '@motifx/core';
import { Button, ButtonGroup, CheckBox, ProgressBar, Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';
import './harbor.css';

const THEMES = [
  { value: 'light', text: 'Light' },
  { value: 'dark', text: 'Dark' },
  { value: 'high-contrast', text: 'High contrast' },
];

/** One theme, light and dark; in high contrast it steps aside. */
export default function OwnTheme() {
  const s = reactive({ theme: 'light' as unknown, remember: true });

  return (
    <Stack gap="md">
      <ButtonGroup label="Theme" items={THEMES} x-model={() => s.theme} />
      <div class="harbor" data-theme={() => s.theme as string}>
        <Stack gap="md">
          <Tabs label="Berth">
            <Tab title="Arrivals">
              <p>Three ships are due before noon.</p>
            </Tab>
            <Tab title="Departures">
              <p>The ferry leaves at half past four.</p>
            </Tab>
            <Tab title="Notices">
              <p>No notices today.</p>
            </Tab>
          </Tabs>
          <TextBox label="Ship" value="Aurora" />
          <CheckBox text="Remember this berth" x-model={() => s.remember} />
          <ProgressBar label="Unloading" value={64} showValue stretch />
          <Stack orientation="horizontal" wrap>
            <Button text="Book the berth" tone="accent" />
            <Button text="Details" />
            <Button text="Cancel" variant="ghost" />
          </Stack>
        </Stack>
      </div>
    </Stack>
  );
}
```

## One component

Each component has tokens of its own, such as `--mx-button-face-radius` or `--mx-tabs-tab-selected-color`. [Design tokens](tokens.md#component) lists them. On `:root` they change every instance, on any other element only the ones inside it.

To remove a part, write its neutral value: `0px`, `transparent`, or `0 0 #0000` for a shadow. `none` does not work for a shadow, because the shadow is drawn in one list with the focus ring.

## Selecting text

Parts that are clicked or dragged do not let their text be selected, so that a click or a drag does not select it by mistake: buttons, tabs, menu items, tree rows, list items, chips, grid and pivot headers, appointments. `--mx-text-select` sets this. With `text` their text can be selected, on `:root` everywhere, on any other element only inside it.

```tsx
/* Every part's text can be selected */
:root {
  --mx-text-select: text;
}

/* Only in one panel */
.explorer {
  --mx-text-select: text;
}
```

When a drag starts, such as moving a column, a tab or a row, or resizing a pane, the text that its press selected is dropped, and nothing is selected until the drag ends. Drawing surfaces such as diagrams, the signature pad, sliders and the gallery keep their text unselectable, and so does a part while it is dragged. Inputs and editors always keep their own selection.

## Gradients

The `fill-image` tokens put an image, usually a gradient, over the fill of a part. No design language of the kit uses them.

```tsx
--mx-button-face-accent-fill-image: linear-gradient(light-dark(#147878, #8ae0d9), light-dark(#0f6b6b, #62c9c1));
--mx-button-face-accent-hover-fill-image: linear-gradient(light-dark(#127070, #9ae6e0), light-dark(#0d6060, #74d3cb));
--mx-button-face-accent-pressed-fill-image: linear-gradient(light-dark(#0b5454, #5fc4bc), light-dark(#0b5454, #5fc4bc));
```

| Token | States (before fill-image) | Part |
| --- | --- | --- |
| `--mx-button-face-solid-fill-image` | `-hover`, `-open`, `-pressed`, `-toggled`, `-toggled-hover` | A standard solid button. |
| `--mx-button-face-accent-fill-image` | the same | The accent button. Its shadow is `--mx-button-face-accent-shadow`. |
| `--mx-button-face-danger-fill-image` | the same | The danger button. Its shadow is `--mx-button-face-danger-shadow`. |
| `--mx-button-face-disabled-fill-image` |  | Any disabled button. |
| `--mx-tabs-tab-fill-image` | `-hover`, `-pressed`, `-selected` | A tab of `Tabs`. Pill tabs have their own: `--mx-tabs-tab-pill-fill-image`. |
| `--mx-tabdocs-tab-fill-image` | `-hover`, `-selected`, `-title`, `-title-active` | A tab of `TabDocumentManager`. |
| `--mx-window-bar-fill-image` | `-active`, `-dialog` | The title bar of a window: without focus, with focus, of a modal window. |
| `--mx-progress-bar-fill-image` | `-neutral`, `-success`, `-caution`, `-danger`, `-indeterminate` | The done part of a progress bar. |
| `--mx-progress-runner-fill-image` | `-neutral`, `-success`, `-caution`, `-danger` | The part that runs while the progress is not known. |

Under the pointer a part keeps its gradient. Pressed, switched on or selected, it shows the plain fill of the design language until you write a gradient for that state, so the state can always be seen. So does a disabled button. A progress bar with a tone does not take the gradient of the plain bar.

## What no token can do

For the rest, write CSS for the classes of the parts. Each component's page lists its classes under styling hooks; they are stable. Anything else in the markup may change.

```tsx
/* In theme.css, inside the same @media and selector rules as the tokens */
:root:not([data-theme='high-contrast']) .mx-group-box__legend {
  text-transform: uppercase;
}
```

Write scroll bar rules flat. Chrome ignores a state of `::-webkit-scrollbar-thumb` written in a nested rule (`&:hover`).

```tsx
:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb {
  background-color: #8aa0a6;
}

:root:not([data-theme='high-contrast']) ::-webkit-scrollbar-thumb:hover {
  background-color: #6d858c;
}
```

## Checking the theme

- Text needs a contrast of 4.5 to 1 against its background, large text and icons 3 to 1. The kit's own colors are checked when it is built; the ones you write are yours to check.

- Checkers such as axe do not judge text over a gradient. Check it against both ends.

- Look at light, dark and high contrast, and at each state: under the pointer, pressed, focused with the keyboard, selected, disabled.

- Look at selected rows with colored content of your own in them, such as badges and links.

## Limits

`setTheme` and `setDesignLanguage` know only the kit's own names. If an app switches between several themes, put an attribute of its own on `<html>` and add it to the selector, such as `:root[data-brand='harbor']:not([data-theme='high-contrast'])`.

## Feedback

Loading issues…

## Example files

`harbor.css`

```tsx
/* A theme for one part of a page. For a whole app, the selector is the one at the top of this page. */
@media (forced-colors: none) {
  .harbor:not([data-theme='high-contrast']) {
    /* The accent. */
    --mx-color-accent-solid: light-dark(#0f6b6b, #6fd3cb);
    --mx-color-accent-solid-hover: light-dark(#0d6060, #83dcd5);
    --mx-color-accent-solid-pressed: light-dark(#0b5454, #5fc4bc);
    --mx-color-accent-on-solid: light-dark(#ffffff, #06302e);
    --mx-color-accent-fg: light-dark(#0b5c5c, #8fe0da);
    --mx-color-accent-subtle: light-dark(#d3e9e7, #17403e);
    --mx-color-accent-on-subtle: light-dark(#0b5454, #b5ece8);

    /* Surfaces, fills and text. */
    --mx-color-bg-canvas: light-dark(#dfe5e8, #1c2225);
    --mx-color-bg-layer: light-dark(#e9eef0, #232a2e);
    --mx-color-bg-bar: light-dark(#e9eef0, #232a2e);
    --mx-color-bg-card: light-dark(#f4f7f8, #283034);
    --mx-color-bg-surface: light-dark(#f8fafb, #283034);
    --mx-color-fill-control-default: light-dark(#f4f7f8, #323b40);
    --mx-color-fill-control-secondary: light-dark(#e9eef0, #3d474c);
    --mx-color-fill-control-tertiary: light-dark(#dfe5e8, #283034);
    --mx-color-fill-control-disabled: light-dark(#e9eef0, #283034);
    --mx-color-fg-primary: light-dark(#151d20, #ffffff);
    --mx-color-fg-secondary: light-dark(#4c585d, #c6cfd2);

    /* Corners and type. */
    --mx-radius-sm: 2px;
    --mx-radius-md: 3px;
    --mx-radius-lg: 4px;
    --mx-item-radius: 2px;
    --mx-font-family-sans: 'Segoe UI', system-ui, sans-serif;

    /* Single components: a gradient on the accent button, the tabs and the progress bar. */
    --mx-button-face-accent-fill-image: linear-gradient(light-dark(#147878, #8ae0d9), light-dark(#0f6b6b, #62c9c1));
    --mx-button-face-accent-hover-fill-image: linear-gradient(light-dark(#127070, #9ae6e0), light-dark(#0d6060, #74d3cb));
    --mx-button-face-accent-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
    --mx-tabs-tab-selected-fill-image: linear-gradient(transparent, light-dark(#d3e9e7, #17403e));
    --mx-progress-bar-fill-image: linear-gradient(90deg, light-dark(#0b5454, #5fc4bc), light-dark(#2a9c98, #a4ebe5));
  }
}

/* The part itself: what `body` is for a whole app. */
.harbor {
  padding: 1.25rem;
  border-radius: var(--mx-radius-lg);
  background-color: var(--mx-color-bg-canvas);
  color: var(--mx-color-fg-primary);
  font-family: var(--mx-font-family-sans);
}
```

`OwnTheme.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, ButtonGroup, CheckBox, ProgressBar, Stack, Tab, Tabs, TextBox } from '@motifx-community/ui';
import './harbor.css';

const THEMES = [
  { value: 'light', text: 'Light' },
  { value: 'dark', text: 'Dark' },
  { value: 'high-contrast', text: 'High contrast' },
];

/** One theme, light and dark; in high contrast it steps aside. */
export default function OwnTheme() {
  const s = reactive({ theme: 'light' as unknown, remember: true });

  return (
    <Stack gap="md">
      <ButtonGroup label="Theme" items={THEMES} x-model={() => s.theme} />
      <div class="harbor" data-theme={() => s.theme as string}>
        <Stack gap="md">
          <Tabs label="Berth">
            <Tab title="Arrivals">
              <p>Three ships are due before noon.</p>
            </Tab>
            <Tab title="Departures">
              <p>The ferry leaves at half past four.</p>
            </Tab>
            <Tab title="Notices">
              <p>No notices today.</p>
            </Tab>
          </Tabs>
          <TextBox label="Ship" value="Aurora" />
          <CheckBox text="Remember this berth" x-model={() => s.remember} />
          <ProgressBar label="Unloading" value={64} showValue stretch />
          <Stack orientation="horizontal" wrap>
            <Button text="Book the berth" tone="accent" />
            <Button text="Details" />
            <Button text="Cancel" variant="ghost" />
          </Stack>
        </Stack>
      </div>
    </Stack>
  );
}
```
