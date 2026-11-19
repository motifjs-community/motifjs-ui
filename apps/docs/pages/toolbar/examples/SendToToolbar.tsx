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
