import { createSignal, reactive } from '@motifx/core';
import { Button, DockPanel, Grid, Panel, Slider, Stack } from '@motifx-community/ui';

/**
 * A page laid out by its own width, not the window's: drag the width (wider than the page's column, it scrolls sideways).
 * The folders move from the side to the top, the cards go from three columns to one, the first card spans the row in
 * between, and the gaps narrow.
 */
export default function ResponsiveLayout() {
  const s = reactive({ width: 1000 });
  const cards = createSignal<Grid | null>(null);

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" gap="md">
        <Slider label="Width" x-model={() => s.width} min={320} max={1200} step={10} style="inline-size: 16rem" />
        <output class="layout-breakpoint">{() => `${s.width} px, the cards at ${cards.value?.breakpoint ?? '…'}`}</output>
      </Stack>
      <Panel scrollable="horizontal" text="Responsive page" style="inline-size: 100%">
        <Panel variant="outline" class="layout-responsive" style={() => `inline-size: ${s.width}px`}>
          <DockPanel gap={{ xs: 'xs', md: 'sm' }} padding="sm">
            <Stack dock={{ xs: 'top', md: 'start' }} orientation={{ xs: 'horizontal', md: 'vertical' }} wrap={{ xs: true, md: false }} gap="xs" role="group" aria-label="Folders">
              <Button text="Inbox" size="sm" variant="outline" />
              <Button text="Drafts" size="sm" variant="outline" />
              <Button text="Sent" size="sm" variant="outline" />
              <Button text="Archive" size="sm" variant="outline" />
            </Stack>
            <Grid columns={{ xs: 1, sm: 2, lg: 3 }} gap={{ xs: 'xs', md: 'sm' }} ref={(grid: Grid) => (cards.value = grid)}>
              <Panel variant="card" padding="sm" columnSpan={{ xs: 1, sm: 2, lg: 1 }}>
                <strong>Orders</strong>
                <p>128 this week, 12 waiting to ship.</p>
              </Panel>
              <Panel variant="card" padding="sm">
                <strong>Returns</strong>
                <p>4 open, 2 of them waiting for the parcel.</p>
              </Panel>
              <Panel variant="card" padding="sm">
                <strong>Reviews</strong>
                <p>31 new, the average is 4.6 stars.</p>
              </Panel>
              <Panel variant="card" padding="sm">
                <strong>Stock</strong>
                <p>6 products are below their reorder level.</p>
              </Panel>
              <Panel variant="card" padding="sm">
                <strong>Support</strong>
                <p>9 tickets open, the oldest is 2 days old.</p>
              </Panel>
            </Grid>
          </DockPanel>
        </Panel>
      </Panel>
    </>
  );
}
