# Card

> Display · @motifx-community/ui 0.1.0-beta.28

A surface for a single subject, with an optional image, a header with an avatar and titles, content and a row of actions. Empty parts are not rendered.

## Import

```tsx
import { Card } from '@motifx-community/ui';
```

## Declarative and programmatic

Every prop accepts a value or a function. When you create the component with `new`, set the same properties programmatically.

```tsx
import { reactive } from '@motifx/core';
import { Button, Card, Stack } from '@motifx-community/ui';

/** A card in JSX tracks its functions, and one created with `new` accepts the same properties programmatically. */
export default function Programmatic() {
  const s = reactive({ following: false });
  const coded = new Card({ title: 'Made in code', subtitle: 'new Card({ … })', variant: 'outline' });

  return (
    <Stack orientation="horizontal" wrap align="start" gap="lg">
      <Card
        title="Ada Lovelace"
        subtitle={() => (s.following ? 'Following' : 'Mathematician')}
        avatar={{ name: 'Ada Lovelace' }}
        footer={<Button text={() => (s.following ? 'Unfollow' : 'Follow')} onclick={() => (s.following = !s.following)} />}
        style="inline-size: 18rem"
      >
        First to publish an algorithm meant to be carried out by a machine.
      </Card>
      <span onConfig={(c) => c.controls.add(coded)} />
    </Stack>
  );
}
```

## Appearance

```tsx
import { Button, Card, Stack, type CardVariant } from '@motifx-community/ui';

const VARIANTS: CardVariant[] = ['elevated', 'filled', 'outline'];

/** Each appearance with a header, content and actions. */
export default function Variants() {
  return (
    <Stack orientation="horizontal" wrap align="start" gap="lg">
      {VARIANTS.map((variant) => (
        <Card
          key={variant}
          variant={variant}
          title={variant}
          subtitle="A card of this look"
          footer={
            <Stack orientation="horizontal" gap="sm">
              <Button text="Cancel" variant="ghost" />
              <Button text="Open" />
            </Stack>
          }
          style="inline-size: 16rem"
        >
          The same header, content and actions in each look.
        </Card>
      ))}
    </Stack>
  );
}
```

## Images

```tsx
import { Button, Card, Stack } from '@motifx-community/ui';
import { PICTURE } from './picture';

/** A picture above the rest, or at its start (`horizontal`); it runs to the card's edges and takes its corners. */
export default function Media() {
  return (
    <Stack orientation="horizontal" wrap align="start" gap="lg">
      <Card media={PICTURE} mediaAlt="A sunset over a field" title="Sunset" subtitle="Above the rest" style="inline-size: 16rem">
        The picture runs to the edges.
      </Card>
      <Card
        media={PICTURE}
        orientation="horizontal"
        title="Sunset"
        subtitle="At the start"
        footer={<Button text="Save" variant="outline" />}
        style="inline-size: 24rem"
      >
        As tall as the card.
      </Card>
    </Stack>
  );
}
```

## Clickable cards

```tsx
import { reactive } from '@motifx/core';
import { Card, Stack } from '@motifx-community/ui';

const PLACES = ['Istanbul', 'Lisbon', 'Kyoto'];

/** The whole card can be pressed: with the mouse, Enter or Space. */
export default function Clickable() {
  const s = reactive({ chosen: '' });

  return (
    <Stack gap="lg">
      <Stack orientation="horizontal" wrap align="start">
        {PLACES.map((place) => (
          <Card key={place} title={place} subtitle="Press to choose" clickable onclick={() => (s.chosen = place)} style="inline-size: 12rem" />
        ))}
      </Stack>
      <span>{() => (s.chosen ? `Chosen: ${s.chosen}` : 'Nothing chosen yet')}</span>
    </Stack>
  );
}
```

## Links and selection

```tsx
import { reactive } from '@motifx/core';
import { Button, Card, Stack } from '@motifx-community/ui';

const PLACES = ['Istanbul', 'Lisbon', 'Kyoto'];

/**
 * A link card: its title is the link, and a click anywhere on the card follows it (`rel="router"` hands it to the router).
 * Its own button stays a button. A selectable card toggles with a click or with its check box.
 */
export default function Links() {
  const s = reactive({ picked: [] as string[] });
  const toggle = (place: string, on: boolean) => {
    s.picked = on ? [...s.picked, place] : s.picked.filter((p) => p !== place);
  };

  return (
    <Stack gap="lg">
      <Stack orientation="horizontal" wrap align="start">
        <Card title="Tokens" subtitle="A link to the tokens page" href="/tokens" rel="router" footer={<Button text="Later" variant="ghost" />} style="inline-size: 14rem" />
        <Card title="Keyboard" subtitle="A link to the keyboard page" href="/keyboard" rel="router" style="inline-size: 14rem" />
      </Stack>
      <Stack orientation="horizontal" wrap align="start">
        {PLACES.map((place) => (
          <Card
            key={place}
            title={place}
            subtitle="Press to pick"
            selectable
            selected={() => s.picked.includes(place)}
            onSelectedChanged={(e) => e.byUser && toggle(place, e.selected)}
            style="inline-size: 12rem"
          />
        ))}
      </Stack>
      <span>{() => `Picked: ${s.picked.join(', ') || 'none'}`}</span>
    </Stack>
  );
}
```

## A toolbar in the header

A `Toolbar` as the `action` shares the header with the title: the two take the room evenly until either has all it needs, and the title takes what is left. So a short title keeps its width and a long one at least half, and the items that do not fit move into the toolbar's “more” menu. Any other action keeps its size.

```tsx
import { reactive } from '@motifx/core';
import { Card, Slider, Stack, Toolbar } from '@motifx-community/ui';

/**
 * A toolbar as the action: drag the width. The title and the toolbar share the header, a short title keeps its width,
 * and the items that do not fit move into the toolbar's "more" menu.
 */
export default function ToolbarAction() {
  const s = reactive({ width: 560 });

  return (
    <Stack gap="md">
      <Slider label="Width" x-model={() => s.width} min={240} max={640} step={10} style="inline-size: 16rem" />
      <Stack gap="sm" class="card-toolbar" style={() => `inline-size: ${s.width}px; max-inline-size: 100%`}>
        <Card title="Report definitions" subtitle="12 reports, 3 of them scheduled" action={<Toolbar items={[{ text: 'Choose from gallery' }, { text: 'Add' }]} />}>
          The title keeps at least half of the header, and the toolbar moves what does not fit into its menu.
        </Card>
        <Card title="People" action={<Toolbar items={[{ text: 'New' }, { text: 'Edit' }, { text: 'Delete' }, { text: 'Export' }]} />}>
          A short title keeps its width, and the toolbar takes the rest.
        </Card>
      </Stack>
    </Stack>
  );
}
```

## Content on the edges

A control with `flush` sits on the card's edges over its padding: on the sides, at the top when nothing is above it and at the bottom when nothing is under it. Its own frame and corners give way to the card's, so there is no double border. Every control takes `flush` (see [Control](control.md#flush)), and a `Panel`, a `GroupBox` and an `MxForm` window or dialog lay it out the same way.

```tsx
import { reactive } from '@motifx/core';
import { Card, DataGrid, ListBox, Stack } from '@motifx-community/ui';

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson'];

const rows = [
  { id: 1, city: 'İzmir', orders: 42 },
  { id: 2, city: 'Ankara', orders: 37 },
  { id: 3, city: 'Bursa', orders: 18 }
];

/**
 * `flush` sets a control on the card's edges: a list under the header, on the sides and the bottom; a table with
 * nothing above it, on the top and the sides. Their frames give way to the card's.
 */
export default function Flush() {
  const s = reactive({ person: 'Grace Hopper' as string | null });

  return (
    <Stack orientation="horizontal" gap="md" align="start" wrap class="card-flush">
      <Card title="Team" subtitle="4 people" style="inline-size: 18rem">
        <ListBox flush label="Person" labelMode="hidden" items={people} x-model={() => s.person} />
      </Card>
      <Card style="inline-size: 18rem">
        <DataGrid
          flush
          rows={rows}
          rowKey="id"
          label="Orders by city"
          columns={[
            { field: 'city', title: 'City', flex: 1 },
            { field: 'orders', title: 'Orders', type: 'number', width: 90 }
          ]}
        />
        <p>Three cities, 97 orders this week.</p>
      </Card>
    </Stack>
  );
}
```

## Sizes

```tsx
import { Card, Stack, type ControlSize } from '@motifx-community/ui';

const SIZES: ControlSize[] = ['sm', 'md', 'lg'];

/** The space in and between the parts, per size. */
export default function Sizes() {
  return (
    <Stack orientation="horizontal" wrap align="start" gap="lg">
      {SIZES.map((size) => (
        <Card key={size} size={size} title={`Size ${size}`} subtitle="Grace Hopper" avatar={{ name: 'Grace Hopper' }} style="inline-size: 15rem">
          Content of the card.
        </Card>
      ))}
    </Stack>
  );
}
```

## Accessibility

| Topic | Details |
| --- | --- |
| `Name` | A `group` named by its title (`aria-labelledby`). |
| `Picture` | Decorative unless `mediaAlt` describes it. |
| `Clickable cards` | A Tab stop that responds to Enter and Space. Buttons inside it remain independent. |
| `Link` | The title is a real link, and the card shows its focus state. The card's own buttons stay above it. |
| `Selectable` | A check box named “Select <title>” in the kit language. The card shows the selection with its frame. |

## Styling

| Hook | Description |
| --- | --- |
| `.mx-card` | The card. `data-variant`, `data-size`, `data-orientation`, `data-pressable`, `data-disabled`. |
| `.mx-card__media` | The image. |
| `.mx-card__body` | The header, content and actions. |
| `.mx-card__header, .mx-card__avatar, .mx-card__heading, .mx-card__title, .mx-card__subtitle, .mx-card__action` | The header and its parts. |
| `.mx-card__content, .mx-card__footer` | The content and the action row. |

### Component tokens

| Token | Description |
| --- | --- |
| `card.card` | Unit: the card at rest, then `elevated`, `filled`, `outline`, `selected`, `hover`, `pressed`, `focus` and `disabled`. |
| `card.title, card.subtitle, card.content` | Units: the title, the subtitle and the content text. |
| `card.padding.*, card.gap.*` | The spacing around and between the parts, per size. |
| `card.header-gap, card.footer-gap, card.media-width` | The spacing in the header and between actions, and the width of an image at the start. |
| `card.variant, card.footer-align` | The default appearance, and the action alignment (start in Fluent, end in the other design languages). |

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `Bind<string>` | `''` | The title, which also provides the accessible name of the card. |
| `subtitle` | `Bind<string>` | `''` | Text below the title. |
| `avatar` | `Bind<AvatarProps \| null>` | `null` | An avatar before the titles (its props). |
| `action` | `Bind<ComponentBase \| null>` | `null` | Content at the end of the header, such as a menu button or a badge. A `Toolbar` shares the header with the title (see [A toolbar in the header](#toolbar)). |
| `media` | `Bind<IconSource \| null>` | `null` | An image that extends to the card edges: an image address or a component. |
| `mediaAlt` | `Bind<string>` | `''` | Alternative text for the image when `media` is an image address. Without it, the image is decorative. |
| `content` | `Bind<ComponentBase \| null>` | `null` | The content, in addition to JSX children. |
| `footer` | `Bind<ComponentBase \| null>` | `null` | A row of actions below the content. A replaced component is removed from the card and stays under your control. |
| `variant` | `Bind<CardVariant>` | Set by the design language (`elevated`) | `elevated`, `filled`, `outline`. |
| `size` | `Bind<ControlSize>` | `'md'` | The spacing inside and between the parts: `sm`, `md` or `lg`. |
| `orientation` | `Bind<CardOrientation>` | `'vertical'` | `horizontal` places the image at the start. |
| `clickable` | `Bind<boolean>` | `false` | Makes the whole card pressable (`onclick`, Enter, Space). |
| `href` | `Bind<string \| null>` | `null` | Makes the whole card a link. The title is the link, and clicking anywhere on the card follows it. |
| `rel` | `Bind<string>` | `''` | The `rel` of the link. `router` lets the MotifJS router handle it. |
| `selectable` | `Bind<boolean>` | `false` | Adds a check box on the top end corner, and clicking the card toggles it. |
| `selected` | `Bind<boolean>` | `false` | Indicates whether the card is selected. |
| `onSelectedChanged` | `CardSelectedChangedEventArgs` |  | Occurs when the selection changes (`selected`), either by the user or programmatically (`byUser`). |
| `enabled, visible, tabStop, flush` | see Control |  | Properties shared by all controls. A control in the content with `flush` sits on the card's edges (see [Content on the edges](#flush)). |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write | Accepts a value or a function, the same as the prop. |
| `contentPart` | read-only | The part that holds the content, for adding to it programmatically. |
| `avatarControl` | read-only | The avatar before the titles, if there is one. |

## Feedback

Loading issues…
