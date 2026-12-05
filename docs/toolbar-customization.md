# Toolbar: Customization

> Toolbar · @motifx-community/ui 0.1.0-beta.26

With `customizable`, the user arranges a toolbar: hides, moves and renames its items, adds commands and separators, chooses what a button shows, sends commands to it from the menus of the page, and changes keyboard shortcuts. The items you give stay as they are; what the user changed is one object for the app to save.

## Changes by the user

The user right-clicks an item, or presses Shift+F10 or the Menu key on it, and the toolbar’s menu opens with what can be done there. An item with `customizable: false` stays shown and in its place, and nothing moves past it. JSX children (a text field, for example) are not part of the customization: they stay where they are and keep the browser’s own menu. The overflow menu follows the bar as the user arranged it.

```tsx
/** A small outline icon drawn from one path. */
function icon(d: string) {
  return () => (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export const BoldIcon = icon('M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z');
export const ItalicIcon = icon('M7 3h5M4 13h5M10 3L6 13');
export const UnderlineIcon = icon('M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3.5 14h9');
export const AlignLeftIcon = icon('M2.5 4h11M2.5 8h7M2.5 12h9');
export const AlignCenterIcon = icon('M2.5 4h11M4.5 8h7M3.5 12h9');
export const AlignRightIcon = icon('M2.5 4h11M6.5 8h7M4.5 12h9');
export const UndoIcon = icon('M5.5 3.5L2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7h-2');
export const RedoIcon = icon('M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7h2');
export const LinkIcon = icon('M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75');
export const ImageIcon = icon('M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6.25v.1');
```

| Command of the menu | What it does |
| --- | --- |
| `Hide “Bold”` | Hides an item of the app. On a command or separator the user added, “Remove” takes it away instead. |
| `Move left / Move right` | Moves the item one place along the bar, past hidden items (Move up and Move down in a vertical toolbar; left and right follow the page’s direction). |
| `Add a separator before` | Puts a separator before the item, unless one is there already. On a separator: “Remove the separator”. |
| `Display` | Icon only, text only, or icon and text, for a button that has both. |
| `Show the hidden items` | Shows every item the user hid. |
| `Customize…` | Opens the customizer (`customizer: false` leaves it out). |
| `Undo all changes` | Forgets everything the user changed. |

“Customize…” in that menu, or `openCustomizer()`, opens the customizer window. On a touch screen the window takes the whole screen.

| Page of the window | Content |
| --- | --- |
| `Items` | Every item in a list. Its check box shows or hides it; the toolbar adds a separator after the selected item, renames, deletes what the user added, moves items up and down, chooses what a button shows, and resets. Alt with an arrow moves the selected item, F2 renames it, Delete deletes it. |
| `Commands` | The commands given as `commands`, or the app’s commands (`commands.add`) that have a text when none are given. “Add” puts the chosen one after the item selected on the first page. |
| `Keyboard` | A [ShortcutEditor](shortcuteditor.md): the app’s keyboard shortcuts, to assign other keys. `customizerKeyboard: false` leaves the page out. |

## What a button shows

An item’s `display` says what its button shows: `icon`, `text`, or `both` (the default: whatever it is given). The user’s choice takes its place. A button that shows only its icon is named by its text, which also shows as its tooltip unless the item has a `hint`; in the overflow menu it keeps its text. A choice the button cannot follow (only the icon of a button without one) shows both.

```tsx
{ key: 'bold', type: 'toggle', text: '&Bold', icon: BoldIcon, display: 'icon' }
```

## Saving the changes

`onCustomized` reports everything the user changed so far as one plain object; assigning it to `customization` restores the changes, and `null` forgets them. An item of the app is named by its `key`, else by its position in `items`: give items a `key`, so a saved object still applies after the app adds or removes items. How the object is stored is up to the app.

```tsx
bar.customization = JSON.parse(localStorage.getItem('format-bar') ?? 'null');
bar.onCustomized((e) => localStorage.setItem('format-bar', JSON.stringify(e.customization)));
```

| Field | Type | Description |
| --- | --- | --- |
| `hidden` | `string[]` | The items the user hid. |
| `order` | `Record<string, string[]>` | The order the user gave, by key, under `''`. |
| `texts` | `Record<string, string>` | The names the user gave to items. |
| `added` | `ToolbarAddedItem[]` | The commands (`{ id, command }`) and separators (`{ id, separator: true }`) the user added, each with its `id` (`user:1`). |
| `display` | `Record<string, 'icon' \| 'text' \| 'both'>` | What the user chose a button shows. |

## Sending commands from menus

A menu item and a toolbar button that name the same command of the app (`command: 'save'`, see [Commands and shortcuts](commands.md)) are the same command: the button takes its text, icon, state and action from it. A customizable toolbar takes commands from the menus of the page: right-click an item of a [MenuBar](menus.md), a command of a [RibbonMenu](ribbonmenu-customization.md) or an item of an open [ContextMenu](menus-context.md) that names a command, and its menu offers “Add to the “Quick access” toolbar” for every such toolbar, or “Remove from…” where the command is shown already. Adding shows the toolbar’s own item of that command again when the user hid it, else adds the command as an item of the user’s; removing hides an item of the app and takes away one the user added. The saved object keeps only the command’s key, so it does not depend on the menus.

`acceptCommands: false` keeps a toolbar out of the menus. On each of the three menus, `toolbarTargets: false` leaves the lines out; on a menu bar and a ribbon menu they are there whether or not the menu itself is `customizable`, and a ribbon menu’s quick commands stay its own. A toolbar takes only commands it could offer in its customizer: those of `commands` when it is given, else the app’s.

```tsx
/** A small outline icon drawn from one path. */
function icon(d: string) {
  return () => (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export const BoldIcon = icon('M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z');
export const ItalicIcon = icon('M7 3h5M4 13h5M10 3L6 13');
export const UnderlineIcon = icon('M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3.5 14h9');
export const AlignLeftIcon = icon('M2.5 4h11M2.5 8h7M2.5 12h9');
export const AlignCenterIcon = icon('M2.5 4h11M4.5 8h7M3.5 12h9');
export const AlignRightIcon = icon('M2.5 4h11M6.5 8h7M4.5 12h9');
export const UndoIcon = icon('M5.5 3.5L2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7h-2');
export const RedoIcon = icon('M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7h2');
export const LinkIcon = icon('M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75');
export const ImageIcon = icon('M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6.25v.1');
```

## Commands of your own in the menu

`onCustomMenuOpening` occurs before the menu of a right-click opens, with the item, its name in the customization (`path`) and the commands about to be shown: add commands of your own, leave some out, or set `cancel`. It occurs without `customizable` too, with no commands of the toolbar, so a toolbar can have a right-click menu of the app’s own.

```tsx
<Toolbar
  label="Format"
  items={items}
  onCustomMenuOpening={(e) => {
    if (e.path === 'bold') e.items.push({ text: 'Bold settings…', click: () => this.openBoldSettings() });
  }}
/>
```

## Feedback

Loading issues…

## Example files

`CustomizableToolbar.tsx`

```tsx
import { reactive } from '@motifx/core';
import { Button, Stack, Toolbar, type ToolbarCustomization, type ToolbarItem } from '@motifx-community/ui';
import { BoldIcon, ImageIcon, ItalicIcon, LinkIcon, RedoIcon, UnderlineIcon, UndoIcon } from './icons';

/** Right-click an item, or press Shift+F10 on it, to hide, move or rename it; what the user changed is one object to save. */
export default function CustomizableToolbar() {
  const s = reactive({ saved: null as ToolbarCustomization | null, told: 'Nothing yet.' });
  const run = (what: string) => () => (s.told = what);
  let bar!: Toolbar;

  const items: ToolbarItem[] = [
    { key: 'undo', text: '&Undo', icon: UndoIcon, display: 'icon', click: run('Undo') },
    { key: 'redo', text: '&Redo', icon: RedoIcon, display: 'icon', click: run('Redo') },
    { key: 'edit-line', type: 'separator' },
    { key: 'bold', type: 'toggle', text: '&Bold', icon: BoldIcon, display: 'icon' },
    { key: 'italic', type: 'toggle', text: '&Italic', icon: ItalicIcon, display: 'icon' },
    { key: 'underline', type: 'toggle', text: 'U&nderline', icon: UnderlineIcon, display: 'icon' },
    { key: 'insert-line', type: 'separator' },
    { key: 'link', text: 'Insert &link', icon: LinkIcon, click: run('Insert link') },
    { key: 'image', text: 'Insert i&mage', icon: ImageIcon, click: run('Insert image') },
    { key: 'publish', text: '&Publish', tone: 'accent', customizable: false, click: run('Publish') },
  ];
  // Commands the user can add from the customizer.
  const offered: ToolbarItem[] = [
    { key: 'print', text: '&Print', click: run('Print') },
    { key: 'share', text: 'S&hare', click: run('Share') },
    { key: 'spelling', text: 'Check &spelling', click: run('Check spelling') },
  ];

  return (
    <Stack gap="md">
      <Toolbar
        ref={(b: Toolbar) => (bar = b)}
        label="Format"
        items={items}
        commands={offered}
        customizable
        onCustomized={(e) => (s.saved = e.customization)}
        style="inline-size: 100%"
      />
      <output class="tb-custom-told">{() => s.told}</output>
      <pre class="tb-custom-saved">{() => JSON.stringify(s.saved ?? {}, null, 2)}</pre>
      <Stack orientation="horizontal" gap="sm" wrap>
        <Button text="Customize…" variant="outline" onclick={() => bar.openCustomizer()} />
        <Button text="Forget the changes" variant="outline" onclick={() => (bar.customization = null)} />
        <Button text="Restore the saved changes" variant="outline" onclick={() => (bar.customization = s.saved)} />
      </Stack>
    </Stack>
  );
}
```

`icons.tsx`

```tsx
/** A small outline icon drawn from one path. */
function icon(d: string) {
  return () => (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export const BoldIcon = icon('M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z');
export const ItalicIcon = icon('M7 3h5M4 13h5M10 3L6 13');
export const UnderlineIcon = icon('M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3.5 14h9');
export const AlignLeftIcon = icon('M2.5 4h11M2.5 8h7M2.5 12h9');
export const AlignCenterIcon = icon('M2.5 4h11M4.5 8h7M3.5 12h9');
export const AlignRightIcon = icon('M2.5 4h11M6.5 8h7M4.5 12h9');
export const UndoIcon = icon('M5.5 3.5L2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7h-2');
export const RedoIcon = icon('M10.5 3.5l3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7h2');
export const LinkIcon = icon('M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.75.75M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.75-.75');
export const ImageIcon = icon('M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6.25v.1');
```

`SendToToolbar.tsx`

```tsx
import { reactive, type Component } from '@motifx/core';
import { ContextMenu, MenuBar, Stack, Toolbar, commands, type ToolbarCustomization } from '@motifx-community/ui';
import { RedoIcon, UndoIcon } from './icons';

const SHEET = 'padding: var(--mx-space-4); border: var(--mx-border-width-1) dashed var(--mx-color-stroke-card); border-radius: var(--mx-radius-lg)';

/**
 * Right-click a command in a menu to add it to the “Quick access” toolbar, or to take it away again: in the menu bar, or
 * in the page's own menu, opened with a right-click on the page. The menu items and the toolbar buttons name the same
 * commands of the app; the toolbar keeps only their keys.
 */
export default function SendToToolbar() {
  const s = reactive({ told: 'Nothing yet.', saved: null as ToolbarCustomization | null });
  const run = (what: string) => () => (s.told = what);
  let sheet: Component<HTMLDivElement> | null = null;

  return (
    <Stack
      gap="md"
      ref={(host: Stack) => {
        // Limited to this example (`scope`), and taken away with it.
        commands.add({ key: 'doc.new', text: '&New', scope: host, run: run('New') });
        commands.add({ key: 'doc.open', text: '&Open…', scope: host, run: run('Open') });
        commands.add({ key: 'doc.save', text: '&Save', scope: host, run: run('Save') });
        commands.add({ key: 'doc.print', text: '&Print…', scope: host, run: run('Print') });
        commands.add({ key: 'doc.undo', text: '&Undo', icon: UndoIcon, scope: host, run: run('Undo') });
        commands.add({ key: 'doc.redo', text: '&Redo', icon: RedoIcon, scope: host, run: run('Redo') });
        commands.add({ key: 'doc.find', text: '&Find', scope: host, run: run('Find') });
      }}
    >
      <MenuBar
        label="Document"
        items={[
          { key: 'file', text: '&File', items: [{ command: 'doc.new' }, { command: 'doc.open' }, { command: 'doc.save' }, { command: 'doc.print', beginGroup: true }] },
          { key: 'edit', text: '&Edit', items: [{ command: 'doc.undo' }, { command: 'doc.redo' }, { command: 'doc.find', beginGroup: true }] },
        ]}
      />
      <Toolbar
        label="Quick access"
        items={[
          { key: 'save', command: 'doc.save' },
          { key: 'undo', command: 'doc.undo', display: 'icon' },
        ]}
        customizable
        onCustomized={(e) => (s.saved = e.customization)}
      />
      <div class="tb-send-sheet" tabindex="0" style={SHEET} ref={(c: Component<HTMLDivElement>) => (sheet = c)}>
        The page: right-click here, then right-click a command of its menu.
      </div>
      <ContextMenu target={() => sheet} label="Page" items={[{ command: 'doc.find' }, { command: 'doc.redo' }, { command: 'doc.new', beginGroup: true }]} />
      <output class="tb-send-told">{() => s.told}</output>
      <pre class="tb-send-saved">{() => JSON.stringify(s.saved ?? {}, null, 2)}</pre>
    </Stack>
  );
}
```
