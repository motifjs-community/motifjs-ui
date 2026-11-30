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
