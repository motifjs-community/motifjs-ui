import { reactive } from '@motifx/core';
import { Grid, Panel, Slider } from '@motifx-community/ui';

/** As many columns as fit, each at least 10rem wide: drag the width. The first card spans two columns, or the one there is. */
export default function FitColumns() {
  const s = reactive({ width: 700 });
  return (
    <>
      <Slider label="Width" x-model={() => s.width} min={200} max={1200} step={10} style="inline-size: 16rem" />
      <Panel scrollable="horizontal" text="Cards" style="inline-size: 100%">
        <Grid class="layout-fit" columns="repeat(auto-fill, minmax(min(100%, 10rem), 1fr))" gap="xs" style={() => `inline-size: ${s.width}px`}>
          <Panel variant="card" padding="xs" columnSpan={2}>Orders</Panel>
          <Panel variant="card" padding="xs">Returns</Panel>
          <Panel variant="card" padding="xs">Reviews</Panel>
          <Panel variant="card" padding="xs">Stock</Panel>
          <Panel variant="card" padding="xs">Support</Panel>
        </Grid>
      </Panel>
    </>
  );
}
